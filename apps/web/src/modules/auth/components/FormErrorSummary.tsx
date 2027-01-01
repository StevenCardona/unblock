import { useTranslations } from 'next-intl';
import type { FieldErrors } from 'react-hook-form';

import { useValidationMessage } from '@/modules/auth/hooks/useValidationMessage';

type FormErrorSummaryProps = {
  errors: FieldErrors;
  /** In the order of the form */
  fieldNames: readonly string[];
};

/** What to fix, with a link to each field. Hidden while there is a single mistake: its field already says it. */
export function FormErrorSummary({ errors, fieldNames }: FormErrorSummaryProps) {
  const translate = useTranslations('auth.validation');
  const getMessage = useValidationMessage();
  const invalidFields = fieldNames.filter((name) => errors[name] !== undefined);

  if (invalidFields.length < 2) {
    return null;
  }

  return (
    <div role="alert" className="rounded-md border-2 border-danger bg-danger-tint p-4 text-danger-text">
      <p className="font-bold">{translate('summary', { count: invalidFields.length })}</p>
      <ul className="mt-2 list-disc pl-6 text-small">
        {invalidFields.map((name) => (
          <li key={name}>
            <a href={`#${name}`} className="font-semibold underline">
              {getMessage(errors[name]?.message as string | undefined)}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
