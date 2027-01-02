import { createAuthClient } from 'better-auth/client';
import { emailOTPClient, twoFactorClient } from 'better-auth/client/plugins';

/** Better Auth in the browser. It calls `/api/admin/auth/*` on the panel's own domain. Only `modules/auth/apis` uses it. */
export const authClient = createAuthClient({
  basePath: '/api/admin/auth',
  plugins: [emailOTPClient(), twoFactorClient()],
});
