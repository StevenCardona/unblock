/** The key that a person types in the app, in groups of 4 so it is easy to copy by hand. */
export function readAuthenticatorKey(totpUri: string): string {
  const key = new URL(totpUri).searchParams.get('secret') ?? '';

  return key.replaceAll(/(.{4})(?=.)/g, '$1 ');
}
