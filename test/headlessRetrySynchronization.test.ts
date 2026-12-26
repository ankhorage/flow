import type { FlowDefinition } from '@ankhorage/contracts/flow';
import { describe, expect, it } from 'bun:test';

import {
  InMemoryFlowPersistenceAdapter,
  InMemoryFlowRuntimeStore,
  createFlowRuntime,
} from '../src/index.js';
import type { FlowSecurityPort } from '../src/index.js';

const scope = { projectId: 'project', tenantId: 'tenant' };
const definition: FlowDefinition = {
  edges: [],
  id: 'retried',
  nodes: [{ capability: { capabilityId: 'write', providerId: 'fixture' }, id: 'write', ports: [] }],
  title: 'Retried',
  triggers: [{ id: 'manual', kind: 'manual' }],
  version: 1,
};

/*** Exercise public run projection across retry deliveries, whose work identifiers omit the step. */
describe('headless Flow retry synchronization', () => {
  it('projects the terminal failure once retries are exhausted', async () => {
    const { clock, run, runtime } = await triggerProtectedRunAsync(Number.POSITIVE_INFINITY);

    for (const expected of ['pending', 'pending', 'failed'] as const) {
      expect(await runtime.runWorkerTickAsync()).toEqual([]);
      expect((await runtime.getRunAsync(scope, run.id))?.status).toBe(expected);
      clock.advance(60_000);
    }
    expect((await runtime.getRunAsync(scope, run.id))?.completedAt).toBeDefined();
    expect((await runtime.readEventsAsync(scope, 0, run.id)).map((event) => event.type)).toEqual([
      'run_queued',
      'run_completed',
    ]);
  });

  it('projects success and reports the run identity when a retry succeeds', async () => {
    const { clock, run, runtime } = await triggerProtectedRunAsync(1);

    expect(await runtime.runWorkerTickAsync()).toEqual([]);
    clock.advance(60_000);
    expect(await runtime.runWorkerTickAsync()).toEqual([run.id]);
    expect((await runtime.getRunAsync(scope, run.id))?.status).toBe('succeeded');
  });
});

/** Fail loudly if execution reaches secret management, which this flow never requires. */
const unused = () => Promise.reject(new Error('FLOW_TEST_UNUSED'));

/** Trigger one protected run whose authorization is rejected a fixed number of times. */
const triggerProtectedRunAsync = async (rejections: number) => {
  const state = { now: new Date('2026-11-15T10:00:00.000Z'), rejections };
  const clock = {
    advance: (milliseconds: number) => {
      state.now = new Date(state.now.getTime() + milliseconds);
    },
    now: () => state.now,
  };
  const security: FlowSecurityPort = {
    authorizeAsync: async (operation) => {
      if (state.rejections-- > 0) throw new Error('FLOW_TEST_AUTHORIZATION_UNAVAILABLE');
      return {
        executeAsync: (execute) => execute({}),
        operation: { ...operation, secretRefs: [] },
      };
    },
    createSecretAsync: unused,
    getSecretMetadataAsync: unused,
    revokeSecretAsync: unused,
  };
  const runtime = createFlowRuntime({
    clock,
    nodeRegistry: {
      'fixture:write': {
        effect: {
          createSecurityOperation: ({ effect }) => ({
            actor: { environment: 'test', id: 'actor', projectId: 'project', tenantId: 'tenant' },
            capability: 'fixture:write',
            idempotencyKey: effect.idempotencyKey,
            operationId: effect.idempotencyKey,
          }),
          kind: 'protected',
        },
        executeAsync: async () => ({ output: {} }),
      },
    },
    persistence: InMemoryFlowPersistenceAdapter(),
    security,
    store: InMemoryFlowRuntimeStore(),
  });
  await runtime.createDraftAsync(scope, definition);
  await runtime.publishAsync(scope, definition.id, definition.version);
  const run = await runtime.triggerAsync({
    flowId: definition.id,
    idempotencyKey: 'retried',
    scope,
    triggerId: 'manual',
  });
  return { clock, run, runtime };
};
