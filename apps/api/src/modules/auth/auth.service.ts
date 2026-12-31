import { isDeepStrictEqual } from 'node:util';

import { fromNodeHeaders, toNodeHandler } from 'better-auth/node';
import type { Request, Response } from 'express';

import { UserProfilesRepository } from '@/modules/profile/repositories/user-profiles.repository';
import { forbidden } from '@/shared/errors/app-error';
import type { Actor } from '@/shared/http/access';

import { clientIpHeader, createAuth, type Auth, type AuthConfig, type AuthDependencies } from './auth.ts';
import { readAuthSettings, type AuthSettings } from './auth-settings.ts';

/** The door to Better Auth for the rest of the API. */
export class AuthService {
  private current: { auth: Auth; settings: AuthSettings } | undefined;

  constructor(
    private readonly dependencies: AuthDependencies,
    private readonly config: AuthConfig,
  ) {}

  /** Answers a request to `/api/auth/*`. */
  async handle(request: Request, response: Response): Promise<void> {
    const auth = await this.getAuth();

    // Overwrites whatever the client sent: this is the address after TRUST_PROXY_HOPS
    request.headers[clientIpHeader] = request.ip;
    await toNodeHandler(auth)(request, response);
  }

  /** Who the session cookie belongs to. Throws when the account is blocked or being deleted. */
  async readActor(request: Request, response: Response): Promise<Actor | undefined> {
    const auth = await this.getAuth();
    const { headers, response: found } = await auth.api.getSession({
      headers: fromNodeHeaders(request.headers),
      returnHeaders: true,
    });

    // A session in use is renewed, and the browser needs the new expiry of its cookie
    for (const cookie of headers.getSetCookie()) {
      response.append('set-cookie', cookie);
    }

    if (!found) {
      return undefined;
    }

    const accountStatus = await new UserProfilesRepository(this.dependencies.database).findAccountStatus(found.user.id);

    if (accountStatus !== 'active') {
      throw forbidden('account.blocked');
    }

    return { userId: found.user.id, role: found.user.role ?? 'user', sessionId: found.session.id };
  }

  /** Better Auth fixes its numbers when it is created, so it is created again when one of them changes. */
  private async getAuth(): Promise<Auth> {
    const settings = await readAuthSettings(this.dependencies.settings);

    if (!this.current || !isDeepStrictEqual(this.current.settings, settings)) {
      this.current = { auth: createAuth(this.dependencies, this.config, settings), settings };
    }

    return this.current.auth;
  }
}
