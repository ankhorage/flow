import type { Capability } from '@ankhorage/contracts/capability';
import type { DataSchemaRegistry } from '@ankhorage/contracts/data';
import type {
  FlowDataRef,
  FlowDefinition,
  FlowEdge,
  FlowNode,
  FlowNodeConfig,
  FlowPortId,
  FlowRunSnapshot,
} from '@ankhorage/contracts/flow';

import type { FlowSecurityOperation } from './security.js';

export interface FlowClock {
  readonly now: () => Date;
}
export interface FlowNodeOperationResult {
  readonly output?: Readonly<Record<FlowPortId, FlowDataRef>>;
}
/** A stable execution-owner identity for one logical node effect, independent of delivery attempts. */
export interface FlowNodeEffectIdentity {
  readonly idempotencyKey: string;
}
/** Trusted provider metadata that determines whether a node can cross a security boundary. */
export type FlowNodeEffect =
  | { readonly kind: 'internal' }
  | {
      readonly kind: 'protected';
      readonly createSecurityOperation: (input: {
        readonly effect: FlowNodeEffectIdentity;
        readonly node: FlowNode;
        readonly runId: string;
      }) => FlowSecurityOperation;
    };
export interface FlowNodeOperation {
  readonly effect: FlowNodeEffect;
  readonly executeAsync: (input: {
    readonly config: FlowNodeConfig | undefined;
    readonly effect: FlowNodeEffectIdentity;
    readonly input: Readonly<Record<FlowPortId, FlowDataRef>>;
    readonly node: FlowNode;
    readonly signal: AbortSignal;
  }) => Promise<FlowNodeOperationResult>;
  /**
   * Reconstruct the original result from the provider's stable idempotency receipt without
   * performing the provider effect again. Protected durable operations require this boundary.
   */
  readonly reconcileAsync?: (input: {
    readonly config: FlowNodeConfig | undefined;
    readonly effect: FlowNodeEffectIdentity;
    readonly input: Readonly<Record<FlowPortId, FlowDataRef>>;
    readonly node: FlowNode;
  }) => Promise<FlowNodeOperationResult | 'unknown'>;
}
/** Resolve the canonical descriptor declared for one graph node from trusted host composition. */
export interface FlowCapabilityRegistryPort {
  readonly getCapability: (node: FlowNode) => unknown;
}
/** Resolve an executable owner boundary for one validated canonical capability descriptor. */
export interface FlowCapabilityResolverPort {
  readonly getExecutor: (capability: Capability) => FlowNodeOperation | undefined;
}
/** Resolve one graph node without deriving executable behavior from persisted graph configuration. */
export type FlowNodeRegistry = Readonly<Record<string, FlowNodeOperation>>;
export type FlowNodeOperationResolver =
  FlowNodeRegistry | { readonly resolve: (node: FlowNode) => FlowNodeOperation | undefined };
export interface FlowCompiledGraph {
  readonly definition: FlowDefinition;
  readonly edgesBySourceNodeId: Readonly<Record<string, readonly FlowEdge[]>>;
  readonly topologicalNodeIds: readonly string[];
}
export interface FlowRunRequest {
  readonly effectIdentity?: FlowNodeEffectIdentity;
  readonly input?: Readonly<Record<FlowPortId, FlowDataRef>>;
  readonly runId: string;
  readonly schemaRegistry?: DataSchemaRegistry;
  readonly signal?: AbortSignal;
  readonly triggerId: string;
}
export interface FlowExecutionResult {
  readonly run: FlowRunSnapshot;
}
