/*** Identifies IPv6 loopback, unspecified, unique-local, link-local, and mapped literal forms. */
export const isUnsafeIpv6 = (host: string): boolean => {
  const normalized = host.toLowerCase();
  return (
    normalized === '::' ||
    normalized === '::1' ||
    normalized.startsWith('fc') ||
    normalized.startsWith('fd') ||
    normalized.startsWith('fe8') ||
    normalized.startsWith('fe9') ||
    normalized.startsWith('fea') ||
    normalized.startsWith('feb') ||
    normalized.startsWith('::ffff:')
  );
};
