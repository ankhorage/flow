import type { SecretRef } from '@ankhorage/contracts/secrets';

import type { FlowSecurityActor } from './security.js';

/** Public configuration and results for the optional MCP integration. */
export interface McpToolPermission {
  readonly grantedScopes: readonly string[];
  readonly name: string;
}

export type McpProviderDefinition =
  | {
      readonly allowedHosts: readonly string[];
      readonly allowedTools: readonly McpToolPermission[];
      readonly endpoint: string;
      readonly grantedScopes: readonly string[];
      readonly id: string;
      readonly transport: 'remote';
      readonly timeoutMs?: number;
    }
  | {
      readonly allowedTools: readonly McpToolPermission[];
      readonly grantedScopes: readonly string[];
      readonly id: string;
      readonly transport: 'stdio';
      readonly timeoutMs?: number;
    };

/** Host-owned command configuration. It is deliberately separate from workflow provider data. */
export interface McpTrustedStdioProvider {
  readonly command: string;
  readonly args?: readonly string[];
}

export interface McpToolMetadata {
  readonly inputSchema: Readonly<Record<string, unknown>>;
  readonly name: string;
  readonly providerId: string;
  readonly readOnly: boolean;
  readonly schemaFingerprint: string;
  readonly scopes: readonly string[];
  readonly description?: string;
  readonly title?: string;
}

export interface McpToolInvocation {
  readonly arguments: Readonly<Record<string, unknown>>;
  readonly providerId: string;
  readonly schemaFingerprint: string;
  readonly scopes: readonly string[];
  readonly security: {
    readonly actor: FlowSecurityActor;
    readonly idempotencyKey: string;
    readonly operationId: string;
    readonly secretRefs?: readonly SecretRef[];
  };
  readonly toolName: string;
  readonly signal?: AbortSignal;
}

export interface McpToolResult {
  readonly content: readonly unknown[];
  readonly isError: boolean;
  readonly structuredContent?: Readonly<Record<string, unknown>>;
}

export interface McpToolRegistry {
  discoverAsync(signal?: AbortSignal): Promise<readonly McpToolMetadata[]>;
  invokeAsync(invocation: McpToolInvocation): Promise<McpToolResult>;
}
