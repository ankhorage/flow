/** Provide the standalone server's bounded request gate. */
export const createStandaloneAccess = () => {
  const attempts = new Map<string, number>();
  return {
    acquireAsync: ({ actor }: { readonly actor: { readonly id: string } }) => {
      const minute = Math.floor(Date.now() / 60_000);
      const key = `${actor.id}:${minute}`;
      const count = (attempts.get(key) ?? 0) + 1;
      attempts.set(key, count);
      return Promise.resolve(count <= 60);
    },
    authorizeAsync: () => Promise.resolve(true),
  };
};
