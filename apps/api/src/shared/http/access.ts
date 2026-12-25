import { assertNever } from '@/shared/assert-never';
import { unauthenticated } from '@/shared/errors/app-error';

export type AdminRole = 'super_admin' | 'content_editor' | 'support' | 'analyst';

type PublicAccess = { level: 'public' };
type SessionAccess = { level: 'session' };
type AdminAccess = { level: 'admin'; roles: readonly AdminRole[] };

export type RouteAccess = PublicAccess | SessionAccess | AdminAccess;

export type Actor = { userId: string; role: string };

/** What a handler receives as `actor`: nothing on a public route, always someone on the others. */
export type ActorOf<Access extends RouteAccess> = Access extends PublicAccess ? undefined : Actor;

/** Access levels a route declares (api-access.md §2). */
export const access = {
  public: (): PublicAccess => ({ level: 'public' }),
  session: (): SessionAccess => ({ level: 'session' }),
  admin: (roles: readonly AdminRole[]): AdminAccess => ({ level: 'admin', roles }),
};

/** Returns who is calling, or throws. No session can exist until S10 adds Better Auth, so protected routes stay closed. */
export function resolveActor(routeAccess: RouteAccess): Actor | undefined {
  switch (routeAccess.level) {
    case 'public':
      return undefined;
    case 'session':
    case 'admin':
      throw unauthenticated();
    default:
      return assertNever(routeAccess);
  }
}
