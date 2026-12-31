export type AdminRole = 'super_admin' | 'content_editor' | 'support' | 'analyst';

type PublicAccess = { level: 'public' };
type SessionAccess = { level: 'session' };
type AdminAccess = { level: 'admin'; roles: readonly AdminRole[] };

export type RouteAccess = PublicAccess | SessionAccess | AdminAccess;

export type Actor = { userId: string; role: string; sessionId: string };

/** What a handler receives as `actor`: nothing on a public route, always someone on the others. */
export type ActorOf<Access extends RouteAccess> = Access extends PublicAccess ? undefined : Actor;

/** Access levels a route declares (api-access.md §2). */
export const access = {
  public: (): PublicAccess => ({ level: 'public' }),
  session: (): SessionAccess => ({ level: 'session' }),
  admin: (roles: readonly AdminRole[]): AdminAccess => ({ level: 'admin', roles }),
};
