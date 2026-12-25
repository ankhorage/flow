import type { FlowSecurityTarget } from '../../../types/security.js';
import { FlowSecurityError } from '../FlowSecurityError.js';

import { isUnsafeIpv4 } from './isUnsafeIpv4.js';
import { isUnsafeIpv6 } from './isUnsafeIpv6.js';

/*** Validates target syntax before the host transport verifies every resolved network peer. */
export const validateFlowSecurityTarget = (
  target: FlowSecurityTarget | undefined,
): string | undefined => {
  if (!target) return undefined;
  let url: URL;
  try {
    url = new URL(target.url);
  } catch {
    throw new FlowSecurityError('invalid_target', 'External targets must be absolute HTTPS URLs.');
  }
  const host = url.hostname.replace(/^\[|\]$/g, '').toLowerCase();
  if (
    url.protocol !== 'https:' ||
    url.username ||
    url.password ||
    url.hash ||
    !uniqueStrings(target.allowedHosts) ||
    !target.allowedHosts.includes(host) ||
    isUnsafeLiteralHost(host)
  )
    throw new FlowSecurityError(
      'invalid_target',
      'External targets must use an explicitly allowlisted public HTTPS host.',
    );
  return host;
};

/*** Rejects normalized loopback, local, private, and special-use IP literals before transport access. */
const isUnsafeLiteralHost = (host: string): boolean =>
  host === 'localhost' || host.endsWith('.localhost') || isUnsafeIpv4(host) || isUnsafeIpv6(host);

/*** Checks unique non-empty authority strings. */
const uniqueStrings = (values: readonly string[]): boolean =>
  values.length > 0 &&
  values.every((value) => value.length > 0) &&
  new Set(values).size === values.length;
