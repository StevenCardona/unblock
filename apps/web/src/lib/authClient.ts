import { createAuthClient } from 'better-auth/client';
import { emailOTPClient, twoFactorClient } from 'better-auth/client/plugins';

/** Better Auth in the browser. It calls `/api/auth/*` on the web's own domain. Only `modules/auth/apis` uses it. */
export const authClient = createAuthClient({ plugins: [emailOTPClient(), twoFactorClient()] });
