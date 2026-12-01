import { describe, expect, test } from 'bun:test';
import type { Capability } from '@ankhorage/contracts/capability';
import type { FlowDefinition } from '@ankhorage/contracts/flow';

import {
  compileFlowGraph,
  createFlowNodeOperationResolver,
  executeFlowAsync,
} from '../src/index.js';

const clock = { now: () => new Date('2026-12-01T12:00:00.000Z') };

describe('generic registered capability execution', () => {
  test('executes unrelated registered capabilities through the same Flow boundary', async () => {
    const calls: string[] = [];
    const descriptors: Readonly<Record<string, Capability>> = {
      email: capability('mail.send', '@example/mail'),
      storage: capability('archive.store', '@example/archive'),
    };
    const resolver = createFlowNodeOperationResolver({
      capabilityRegistry: { getCapability: (node) => descriptors[node.id] },
      capabilityResolver: {
        getExecutor: (descriptor) => ({
          effect: { kind: 'internal' },
          executeAsync: async ({ effect }) => {
            calls.push(`${descriptor.id}:${effect.idempotencyKey}`);
            return { output: {} };
          },
        }),
      },
    });
    const definition: FlowDefinition = {
      edges: [],
      id: 'generic-capabilities',
      nodes: [node('email', 'mail', 'send'), node('storage', 'archive', 'store')],
      title: 'Generic capabilities',
      triggers: [{ id: 'manual', kind: 'manual' }],
      version: 1,
    };

    const result = await executeFlowAsync(
      compileFlowGraph(definition, resolver),
      resolver,
      { runId: 'generic-run', triggerId: 'manual' },
      clock,
    );

    expect(result.run.status).toBe('succeeded');
    expect(calls).toEqual([
      'mail.send:generic-run:step:email',
      'archive.store:generic-run:step:storage',
    ]);
  });

  test('fails closed when the registry returns an invalid descriptor or the resolver has no executor', () => {
    const definition: FlowDefinition = {
      edges: [],
      id: 'invalid-capability',
      nodes: [node('unknown', 'unknown', 'operation')],
      title: 'Invalid capability',
      triggers: [{ id: 'manual', kind: 'manual' }],
      version: 1,
    };
    const invalid = createFlowNodeOperationResolver({
      capabilityRegistry: { getCapability: () => ({ id: 'not-valid' }) },
      capabilityResolver: { getExecutor: () => undefined },
    });
    const missing = createFlowNodeOperationResolver({
      capabilityRegistry: {
        getCapability: () => capability('unknown.operation', '@example/unknown'),
      },
      capabilityResolver: { getExecutor: () => undefined },
    });

    expect(() => compileFlowGraph(definition, invalid)).toThrow('FLOW_OPERATION_UNREGISTERED');
    expect(() => compileFlowGraph(definition, missing)).toThrow('FLOW_OPERATION_UNREGISTERED');
  });
});

/** Create one persisted graph node without leaking executor implementation into the graph. */
const node = (id: string, providerId: string, capabilityId: string) => ({
  capability: { capabilityId, providerId },
  id,
  ports: [],
});

/** Describe a fixture capability using the published portable contract. */
const capability = (id: Capability['id'], owner: string): Capability => ({
  access: ['invoke'],
  binding: { bindableAs: ['target'], kind: 'action' },
  id,
  owner,
});
