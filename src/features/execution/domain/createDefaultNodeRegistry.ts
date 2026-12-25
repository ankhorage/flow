import type { Capability } from '@ankhorage/contracts/capability';
import type { FlowDataRef, FlowNodeConfigValue } from '@ankhorage/contracts/flow';

import type { FlowNodeOperation, FlowNodeOperationResolver } from '../../../types/execution.js';

import { createFlowNodeOperationResolver } from './createFlowNodeOperationResolver.js';

/*** Create the built-in operations that have no provider or host dependency. */
export const createDefaultNodeRegistry = (): FlowNodeOperationResolver => {
  const entries: Readonly<Record<string, FlowNodeOperation>> = {
    condition: { effect: { kind: 'internal' }, executeAsync: () => Promise.resolve({}) },
    noop: { effect: { kind: 'internal' }, executeAsync: () => Promise.resolve({}) },
    transform: { effect: { kind: 'internal' }, executeAsync: transformAsync },
  };
  return createFlowNodeOperationResolver({
    capabilityRegistry: {
      getCapability: (node) =>
        node.capability.providerId !== 'flow' || entries[node.capability.capabilityId] === undefined
          ? undefined
          : capability(node.capability.capabilityId),
    },
    capabilityResolver: {
      getExecutor: (descriptor) => entries[descriptor.id.slice('flow.'.length)],
    },
  });
};

/** Describe a Flow-owned internal operation with the canonical published capability contract. */
const capability = (id: string): Capability => ({
  access: ['invoke'],
  binding: { bindableAs: ['target'], kind: 'action' },
  id: `flow.${id}`,
  owner: '@ankhorage/flow',
});

/*** Copy configured inline or artifact values to matching output ports without evaluating code. */
const transformAsync: FlowNodeOperation['executeAsync'] = ({ config, node }) => {
  const outputIds = new Set(
    node.ports.filter((port) => port.direction === 'output').map(({ id }) => id),
  );
  const output = Object.fromEntries(
    Object.entries(config ?? {}).filter(
      (entry): entry is [string, FlowDataRef] => outputIds.has(entry[0]) && isDataRef(entry[1]),
    ),
  );
  return Promise.resolve({ output });
};

/*** Narrow a configuration value to data that may safely leave a node. */
const isDataRef = (value: FlowNodeConfigValue): value is FlowDataRef => value.kind !== 'secret';
