'use client';

import { adminRoleSchema } from '@unblock/contracts/admin/admin-role';
import { Plus } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { AdminsTable } from '@/modules/admins/components/AdminsTable';
import { ConfirmChangeDialog } from '@/modules/admins/components/ConfirmChangeDialog';
import { InviteAdminDialog } from '@/modules/admins/components/InviteAdminDialog';
import type { PendingChange } from '@/modules/admins/models/PendingChange';
import { Alert } from '@/shared/components/Alert';
import { PageHeader } from '@/shared/components/PageHeader';

/** Accounts of the team and what each one may do (KB 11 §1). */
export function AdminsScreen() {
  const translate = useTranslations();
  const [isInviting, setIsInviting] = useState(false);
  const [invitedEmail, setInvitedEmail] = useState<string>();
  const [pendingChange, setPendingChange] = useState<PendingChange>();

  return (
    <>
      <PageHeader
        title={translate('admins.title')}
        description={translate('admins.description')}
        action={
          <Button
            onClick={() => {
              setIsInviting(true);
            }}
          >
            <Plus aria-hidden className="size-5" />
            {translate('admins.invite.open')}
          </Button>
        }
      />
      <div role="status" className="mb-4 empty:hidden">
        {invitedEmail !== undefined && (
          <Alert tone="info">{translate('admins.invite.sent', { email: invitedEmail })}</Alert>
        )}
      </div>
      <AdminsTable onChange={setPendingChange} />
      <section aria-labelledby="role-help" className="mt-5 rounded-lg bg-sunken p-5 text-small">
        <h2 id="role-help" className="text-h3">
          {translate('admins.roleHelp.title')}
        </h2>
        <ul className="mt-2 flex flex-col gap-1">
          {adminRoleSchema.options.map((role) => (
            <li key={role}>
              <strong>{translate(`common.roles.${role}`)}:</strong> {translate(`admins.roleHelp.${role}`)}
            </li>
          ))}
        </ul>
      </section>
      {isInviting && (
        <InviteAdminDialog
          onInvited={(email) => {
            setInvitedEmail(email);
            setIsInviting(false);
          }}
          onClose={() => {
            setIsInviting(false);
          }}
        />
      )}
      {pendingChange && (
        <ConfirmChangeDialog
          pendingChange={pendingChange}
          onClose={() => {
            setPendingChange(undefined);
          }}
        />
      )}
    </>
  );
}
