'use client';

import { X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Dialog as DialogPrimitive } from 'radix-ui';
import { type ReactNode, useState } from 'react';

type DialogProps = {
  title: string;
  description?: string;
  onClose: () => void;
  children: ReactNode;
};

/** A window over the page. Draw it only while it is open. */
export function Dialog({ title, description, onClose, children }: DialogProps) {
  const translate = useTranslations('common');
  const [opener] = useState(() => document.activeElement);

  return (
    <DialogPrimitive.Root
      open
      onOpenChange={(isOpen) => {
        if (!isOpen) {
          onClose();
        }
      }}
    >
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-40 bg-overlay" />
        <DialogPrimitive.Content
          {...(description === undefined && { 'aria-describedby': undefined })}
          onCloseAutoFocus={(event) => {
            // Without a trigger of its own, Radix would leave the keyboard at the top of the page.
            event.preventDefault();
            if (opener instanceof HTMLElement) {
              opener.focus();
            }
          }}
          className="fixed top-1/2 left-1/2 z-50 flex max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg -translate-1/2 flex-col gap-4 overflow-y-auto rounded-lg bg-card p-6 shadow-modal"
        >
          <div className="flex items-start justify-between gap-4">
            <DialogPrimitive.Title className="text-h2">{title}</DialogPrimitive.Title>
            <DialogPrimitive.Close
              aria-label={translate('close')}
              className="inline-flex size-tap shrink-0 items-center justify-center rounded-md text-ink-soft hover:bg-sunken"
            >
              <X aria-hidden className="size-5" />
            </DialogPrimitive.Close>
          </div>
          {description !== undefined && (
            <DialogPrimitive.Description className="text-ink-soft">{description}</DialogPrimitive.Description>
          )}
          {children}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
