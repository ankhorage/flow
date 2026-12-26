---
'@ankhorage/flow': patch
---

Synchronize headless run status for retry deliveries. Retry exhaustion and successful retries now
reach the public run projection, and `runWorkerTickAsync` reports the run id for retried work.
