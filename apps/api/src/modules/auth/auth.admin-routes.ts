import {
  adminAccountsSchema,
  adminMeSchema,
  adminParamsSchema,
  createAdminSchema,
  updateAdminSchema,
} from '@unblock/contracts/admin/admin-account';
import { adminRoleSchema } from '@unblock/contracts/admin/admin-role';
import { Router } from 'express';

import type { AppDependencies } from '@/dependencies';
import { access } from '@/shared/http/access';
import { defineRoute } from '@/shared/http/define-route';

import { CreateAdminUseCase } from './use-cases/create-admin/create-admin.use-case.ts';
import { GetAdminMeUseCase } from './use-cases/get-admin-me/get-admin-me.use-case.ts';
import { ListAdminsUseCase } from './use-cases/list-admins/list-admins.use-case.ts';
import { UpdateAdminUseCase } from './use-cases/update-admin/update-admin.use-case.ts';

/** Sign-in of the panel and accounts of the team. */
export function createAuthAdminRouter(dependencies: AppDependencies): Router {
  const { auth, rateLimitPolicies } = dependencies;
  const router = Router();
  const getAdminMe = new GetAdminMeUseCase(dependencies);
  const listAdmins = new ListAdminsUseCase(dependencies);
  const createAdmin = new CreateAdminUseCase(dependencies);
  const updateAdmin = new UpdateAdminUseCase(dependencies);

  // The endpoints of Better Auth that exist for the panel; any other one answers 404 (auth.md §1)
  const authEndpoints = [
    { path: '/sign-in/email', rateLimit: rateLimitPolicies.auth },
    { path: '/email-otp/request-password-reset', rateLimit: rateLimitPolicies.auth },
    { path: '/email-otp/reset-password', rateLimit: rateLimitPolicies.auth },
    { path: '/two-factor/enable', rateLimit: rateLimitPolicies.writes },
    { path: '/two-factor/verify-totp', rateLimit: rateLimitPolicies.writes },
    { path: '/two-factor/verify-backup-code', rateLimit: rateLimitPolicies.writes },
    { path: '/sign-out', rateLimit: rateLimitPolicies.writes },
  ];

  for (const { path, rateLimit } of authEndpoints) {
    router.post(`/api/admin/auth${path}`, rateLimit, (request, response) => auth.handleAdmin(request, response));
  }

  defineRoute(router, {
    method: 'get',
    path: '/api/admin/me',
    summary: 'Tell which team member is using the panel',
    tags: ['admin'],
    access: access.admin(adminRoleSchema.options),
    rateLimit: rateLimitPolicies.admin,
    responses: { 200: adminMeSchema },
    async handler({ actor }) {
      return { status: 200, body: await getAdminMe.execute(actor) };
    },
  });

  defineRoute(router, {
    method: 'get',
    path: '/api/admin/admins',
    summary: 'List the accounts of the team',
    tags: ['admin'],
    access: access.admin(['super_admin']),
    rateLimit: rateLimitPolicies.admin,
    responses: { 200: adminAccountsSchema },
    async handler() {
      return { status: 200, body: await listAdmins.execute() };
    },
  });

  defineRoute(router, {
    method: 'post',
    path: '/api/admin/admins',
    summary: 'Give someone an account in the panel and email them the link to create their password',
    tags: ['admin'],
    access: access.admin(['super_admin']),
    rateLimit: rateLimitPolicies.admin,
    request: { body: createAdminSchema },
    responses: { 204: null },
    async handler({ actor, body, requestId }) {
      await createAdmin.execute({ ...body, actorId: actor.userId, requestId });

      return { status: 204 };
    },
  });

  defineRoute(router, {
    method: 'patch',
    path: '/api/admin/admins/:adminId',
    summary: 'Change the role or the access of a team member; the last super admin keeps both',
    tags: ['admin'],
    access: access.admin(['super_admin']),
    rateLimit: rateLimitPolicies.admin,
    request: { params: adminParamsSchema, body: updateAdminSchema },
    responses: { 204: null },
    async handler({ actor, params, body, requestId }) {
      await updateAdmin.execute({ actorId: actor.userId, requestId, adminId: params.adminId, change: body });

      return { status: 204 };
    },
  });

  return router;
}
