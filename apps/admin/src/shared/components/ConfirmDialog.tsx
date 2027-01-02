'use client';

import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';

import { Alert } from './Alert';
import { Dialog } from './Dialog';

type ConfirmDialogProps = {
  title: string;
  description: string;
  submitLabel: string;
  isPending: boolean;
  /** Why the action did not work */
  errorMessage: string | undefined;
  onConfirm: () => void;
  onClose: () => void;
};

/** Asks before an action that affects someone else (admin.md). */
export function ConfirmDialog({
  title,
  description,
  submitLabel,
  isPending,
  errorMessage,
  onConfirm,
  onClose,
}: ConfirmDialogProps) {
  const translate = useTranslations('common');

  return (
    <Dialog title={title} description={description} onClose={onClose}>
      {errorMessage !== undefined && <Alert tone="danger">{errorMessage}</Alert>}
      <div className="flex flex-wrap justify-end gap-2">
        <Button variant="secondary" onClick={onClose}>
          {translate('cancel')}
        </Button>
        <Button disabled={isPending} onClick={onConfirm}>
          {submitLabel}
        </Button>
      </div>
    </Dialog>
  );
}
