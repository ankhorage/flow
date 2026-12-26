# @ankhorage/flow

## 0.12.3

### Patch Changes

- 5fbeaee: Update dependencies: `@ankhorage/contracts`.

## 0.12.2

### Patch Changes

- 5c0706b: Update dependencies: `@ankhorage/ankh`, `@ankhorage/devtools`.

## 0.12.1

### Patch Changes

- fb7c80a: Synchronize headless run status for retry deliveries. Retry exhaustion and successful retries now
  reach the public run projection, and `runWorkerTickAsync` reports the run id for retried work.

## 0.12.0

### Minor Changes

- f92e809: Allow a triggered headless run to declare a durable earliest-start instant that survives runtime restarts.

## 0.11.0

### Minor Changes

- bcf7cea: Execute registered canonical capabilities through injected descriptor registry and executor resolver ports, and synchronize the managed development tooling required to release them.

## 0.10.1

### Patch Changes

- d6f944f: Execute the root Flow CLI directly in the production OCI image and accept the built image before publication.

## 0.10.0

### Minor Changes

- a874494: Publish a reproducible Flow OCI runtime image with immutable digest verification.

## 0.9.0

### Minor Changes

- 4a85ebe: Expose a capability-gated, scoped approval availability API for exact Flow run revisions.

## 0.8.0

### Minor Changes

- b3c1791: Publish provider-neutral API and worker workload composition with explicit immutable images, persistence, runtime-module, API-token, and public API bind-address bootstrap configuration, collision-safe secret references, health checks, artifact storage, and scheduler dependencies.

## 0.7.0

### Minor Changes

- 32dddec: Add the versioned headless workflow runtime, authenticated HTTP/OpenAPI adapter, standalone worker server, event stream, and Ankh provider discovery.

## 0.6.2

### Patch Changes

- 9deb25f: Add canonical repository metadata for package discovery and documentation.

## 0.6.1

### Patch Changes

- f32b474: Normalize untrusted MCP transport and provider failures to stable redaction-safe errors while
  proving approved STDIO and remote tool invocation in isolated consumers.

## 0.6.0

### Minor Changes

- df1785f: Add provider-neutral typed AI execution with secure BYOK, streaming telemetry, budgets, retries, cancellation, and bounded agent tools.

## 0.5.0

### Minor Changes

- 63d8dd6: Add provider-neutral durable execution with fenced workers, retries, checkpoints, cron matching,
  outbox idempotency, cancellation, and published-security approval waits.

## 0.4.1

### Patch Changes

- 8e96c13: Load the optional MCP SDK only when MCP discovery or approved execution opens a provider connection.

## 0.4.0

### Minor Changes

- f7431ac: Add a provider-neutral Flow security port with scoped authorization, full-identity approval gates,
  host-persisted atomic claim and consumption, audit events, rate limits, SSRF-safe targets, and
  server-only secret resolution. Remote MCP execution now requires this explicit security boundary
  and a host-owned transport that controls every resolved peer connection.

## 0.3.0

### Minor Changes

- 9bd21b1: Add an optional, fail-closed MCP tool discovery entrypoint with explicit provider and tool scopes.

## 0.2.0

### Minor Changes

- 24a9d4d: Bootstrap the standalone Flow package with public provider subpaths and packed-consumer validation.
- 1ba3dca: Add deterministic headless graph compilation, safe built-in operations, and single-process execution.

### Patch Changes

- 5b3e567: Declare the published workflow contracts dependency used by Flow's public consumer boundary.
