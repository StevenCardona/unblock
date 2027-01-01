import { isDeepStrictEqual } from 'node:util';

import { adminRoleSchema } from '@unblock/contracts/admin/admin-role';
import { fromNodeHeaders, toNodeHandler } from 'better-auth/node';
import type { Request, Response } from 'express';

import { UserProfilesRepository } from '@/modules/profile/repositories/user-profiles.repository';
import { forbidden } from '@/shared/errors/app-error';
import type { Actor, AdminActor } from '@/shared/http/access';

import { createAdminAuth, type AdminAuth } from './admin-auth.ts';
import { createAuth, type Auth } from './auth.ts';
import { clientIpHeader, type AuthConfig, type AuthDependencies } from './auth-options.ts';
import { readAuthSettings, type AuthSettings } from './auth-settings.ts';

type AuthInstances = { learners: Auth; admins: AdminAuth };

/** The door to Better Auth for the rest of the API. */
export class AuthService {
  private current: { instances: AuthInstances; settings: AuthSettings } | undefined;

  constructor(
    private readonly dependencies: AuthDependencies,
    private readonly config: AuthConfig,
  ) {}

  /** Answers a request to `/api/auth/*`. */
  async handle(request: Request, response: Response): Promise<void> {
    const { learners } = await this.getInstances();

    await answer(learners, request, response);
  }

  /** Answers a request to `/api/admin/auth/*`. */
  async handleAdmin(request: Request, response: Response): Promise<void> {
    const { admins } = await this.getInstances();

    await answer(admins, request, response);
  }

  /** Who the session cookie belongs to. Throws when the account is blocked or being deleted. */
  async readActor(request: Request, response: Response): Promise<Actor | undefined> {
    const { learners } = await this.getInstances();
    const { headers, response: found } = await learners.api.getSession({
      headers: fromNodeHeaders(request.headers),
      returnHeaders: true,
    });
    renewCookies(headers, response);

    if (!found) {
      return undefined;
    }

    const accountStatus = await new UserProfilesRepository(this.dependencies.database).findAccountStatus(found.user.id);

    if (accountStatus !== 'active') {
      throw forbidden('account.blocked');
    }

    return { userId: found.user.id, role: found.user.role ?? 'user', sessionId: found.session.id };
  }

  /** Who the cookie of the panel belongs to. Throws until the session passes the authenticator app. */
  async readAdminActor(request: Request, response: Response): Promise<AdminActor | undefined> {
    const { admins } = await this.getInstances();
    const { headers, response: found } = await admins.api.getSession({
      headers: fromNodeHeaders(request.headers),
      returnHeaders: true,
    });
    renewCookies(headers, response);

    if (!found) {
      return undefined;
    }

    const role = adminRoleSchema.safeParse(found.user.role);

    if (!role.success) {
      throw forbidden('auth.forbidden');
    }
    if (found.user.banned) {
      throw forbidden('account.blocked');
    }
    if (!found.session.twoFactorVerified) {
      throw forbidden('auth.two_factor_required');
    }

    return { userId: found.user.id, role: role.data, sessionId: found.session.id };
  }

  /** Better Auth fixes its numbers when it is created, so it is created again when one of them changes. */
  private async getInstances(): Promise<AuthInstances> {
    const settings = await readAuthSettings(this.dependencies.settings);

    if (!this.current || !isDeepStrictEqual(this.current.settings, settings)) {
      const instances = {
        learners: createAuth(this.dependencies, this.config, settings),
        admins: createAdminAuth(this.dependencies, this.config, settings),
      };
      this.current = { instances, settings };
    }

    return this.current.instances;
  }
}

async function answer(auth: Auth | AdminAuth, request: Request, response: Response): Promise<void> {
  // Overwrites whatever the client sent: this is the address after TRUST_PROXY_HOPS
  request.headers[clientIpHeader] = request.ip;
  await toNodeHandler(auth)(request, response);
}

/** A session in use is renewed, and the browser needs the new expiry of its cookie. */
function renewCookies(headers: Headers, response: Response): void {
  for (const cookie of headers.getSetCookie()) {
    response.append('set-cookie', cookie);
  }
}
