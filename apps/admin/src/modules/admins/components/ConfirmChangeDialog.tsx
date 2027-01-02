'use client';

import { useTranslations } from 'next-intl';

import { useUpdateAdmin } from '@/modules/admins/hooks/useUpdateAdmin';
import type { PendingChange } from '@/modules/admins/models/PendingChange';
import { ConfirmDialog } from '@/shared/components/ConfirmDialog';
import { useApiErrorMessage } from '@/shared/hooks/useApiErrorMessage';

type ConfirmChangeDialogProps = {
  pendingChange: PendingChange;
  onClose: () => void;
};

function chooseTexts(pendingChange: PendingChange) {
  if ('role' in pendingChange) {
    return 'confirmRole';
  }

  return pendingChange.isActive ? 'confirmActivate' : 'confirmDeactivate';
}

export function ConfirmChangeDialog({ pendingChange, onClose }: ConfirmChangeDialogProps) {
  const translate = useTranslations();
  const getErrorMessage = useApiErrorMessage();
  const updateAdmin = useUpdateAdmin();
  const { admin, ...change } = pendingChange;
  const texts = chooseTexts(pendingChange);
  const newRole = 'role' in pendingChange ? pendingChange.role : admin.role;

  return (
    <ConfirmDialog
      title={translate(`admins.${texts}.title`, { name: admin.name })}
      description={translate(`admins.${texts}.description`, {
        before: translate(`common.roles.${admin.role}`),
        after: translate(`common.roles.${newRole}`),
      })}
      submitLabel={translate(`admins.${texts}.submit`)}
      isPending={updateAdmin.isPending}
      errorMessage={updateAdmin.isError ? getErrorMessage(updateAdmin.error) : undefined}
      onConfirm={() => {
        updateAdmin.mutate({ adminId: admin.id, change }, { onSuccess: onClose });
      }}
      onClose={onClose}
    />
  );
}
