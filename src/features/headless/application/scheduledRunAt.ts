import type { FlowRunSnapshot } from '@ankhorage/contracts/flow';

/*** Read the durable earliest-start instant persisted with a scheduled run, if any. */
export const scheduledRunAt = (run: FlowRunSnapshot): string | undefined => {
  const { data } = run.trigger;
  if (data?.kind !== 'inline' || typeof data.value !== 'object' || data.value === null)
    return undefined;
  const { runAt } = data.value as { readonly runAt?: unknown };
  return typeof runAt === 'string' && isCanonicalInstant(runAt) ? runAt : undefined;
};

/*** Accept only canonical UTC ISO instants so lexical and chronological ordering agree. */
export const isCanonicalInstant = (value: string): boolean => {
  const time = Date.parse(value);
  return Number.isFinite(time) && new Date(time).toISOString() === value;
};
