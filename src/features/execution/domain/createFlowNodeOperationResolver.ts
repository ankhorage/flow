import { parseCapability } from '@ankhorage/capability';

import type {
  FlowCapabilityRegistryPort,
  FlowCapabilityResolverPort,
  FlowNodeOperationResolver,
  FlowNodeRegistry,
} from '../../../types/execution.js';

/** Compose trusted capability descriptor and executor ports into Flow's one node-operation boundary. */
export const createFlowNodeOperationResolver = (dependencies: {
  readonly capabilityRegistry: FlowCapabilityRegistryPort;
  readonly capabilityResolver: FlowCapabilityResolverPort;
}): FlowNodeOperationResolver => ({
  resolve: (node) => {
    const capability = parseCapability(dependencies.capabilityRegistry.getCapability(node));
    if (!capability?.access.includes('invoke')) return undefined;
    return dependencies.capabilityResolver.getExecutor(capability);
  },
});

/** Resolve either the canonical capability ports or a pre-existing internal operation catalog. */
export const resolveFlowNodeOperation = (
  node: Parameters<FlowCapabilityRegistryPort['getCapability']>[0],
  resolver: FlowNodeOperationResolver,
) => {
  if ('resolve' in resolver && typeof resolver.resolve === 'function')
    return resolver.resolve(node);
  return (resolver as FlowNodeRegistry)[
    `${node.capability.providerId}:${node.capability.capabilityId}`
  ];
};
