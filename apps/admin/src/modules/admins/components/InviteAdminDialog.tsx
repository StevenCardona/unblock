'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { createAdminSchema, type CreateAdminRequest } from '@unblock/contracts/admin/admin-account';
import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';

import { Button } from '@/components/ui/button';
import { useCreateAdmin } from '@/modules/admins/hooks/useCreateAdmin';
import { useRoleOptions } from '@/modules/admins/hooks/useRoleOptions';
import { TextField } from '@/modules/auth/components/TextField';
import { Alert } from '@/shared/components/Alert';
import { Dialog } from '@/shared/components/Dialog';
import { SelectField } from '@/shared/components/SelectField';
import { useApiErrorMessage } from '@/shared/hooks/useApiErrorMessage';

type InviteAdminDialogProps = {
  onInvited: (email: string) => void;
  onClose: () => void;
};

export function InviteAdminDialog({ onInvited, onClose }: InviteAdminDialogProps) {
  const translate = useTranslations();
  const getErrorMessage = useApiErrorMessage();
  const roleOptions = useRoleOptions();
  const createAdmin = useCreateAdmin();
  const { register, handleSubmit, formState } = useForm<CreateAdminRequest>({
    resolver: zodResolver(createAdminSchema),
    // The role that can do the least, so nobody gets more by accident
    defaultValues: { name: '', email: '', role: 'analyst' },
  });

  return (
    <Dialog
      title={translate('admins.invite.title')}
      description={translate('admins.invite.description')}
      onClose={onClose}
    >
      {createAdmin.isError && <Alert tone="danger">{getErrorMessage(createAdmin.error)}</Alert>}
      <form
        method="post"
        noValidate
        onSubmit={(event) =>
          void handleSubmit((admin) => {
            createAdmin.mutate(admin, {
              onSuccess: () => {
                onInvited(admin.email);
              },
            });
          })(event)
        }
        className="flex flex-col gap-4"
      >
        <TextField
          {...register('name')}
          label={translate('admins.invite.name')}
          autoComplete="off"
          error={formState.errors.name && translate('admins.invite.nameInvalid')}
        />
        <TextField
          {...register('email')}
          type="email"
          label={translate('auth.fields.email')}
          autoComplete="off"
          error={formState.errors.email && translate('auth.validation.emailInvalid')}
        />
        <SelectField
          {...register('role')}
          id="new-admin-role"
          label={translate('admins.columns.role')}
          options={roleOptions}
        />
        <Button type="submit" disabled={createAdmin.isPending}>
          {translate('admins.invite.submit')}
        </Button>
      </form>
    </Dialog>
  );
}
