import type { AvatarConfig } from '@unblock/contracts/avatar/avatar';
import type { AvatarPart } from '@unblock/contracts/avatar/avatar-parts';
import { Shuffle } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Tabs } from 'radix-ui';

import { Button } from '@/components/ui/button';
import { AvatarFigure } from '@/modules/avatar/components/AvatarFigure/AvatarFigure';
import { pickRandomAvatar } from '@/modules/avatar/utils/pickRandomAvatar';

import { PartPicker } from './PartPicker';

const tabs = [
  { key: 'face', parts: ['skinTone', 'faceShape', 'expression', 'eyebrows', 'facialHair'] },
  { key: 'hair', parts: ['hairStyle', 'hairColor'] },
  { key: 'clothes', parts: ['top', 'topColor'] },
  { key: 'accessories', parts: ['glasses', 'accessory'] },
  { key: 'background', parts: ['background'] },
] as const satisfies { key: string; parts: AvatarPart[] }[];

type AvatarBuilderProps = {
  config: AvatarConfig;
  onChange: (config: AvatarConfig) => void;
};

/** The character on one side and its pieces, by tabs, on the other. Who uses it saves. */
export function AvatarBuilder({ config, onChange }: AvatarBuilderProps) {
  const translate = useTranslations('avatar');

  return (
    <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:gap-6">
      <div className="flex items-center justify-center gap-4 rounded-lg border border-border bg-card p-4 md:flex-col md:p-6">
        <AvatarFigure
          config={config}
          label={translate('preview')}
          className="aspect-square w-full max-w-28 rounded-lg md:max-w-80"
        />
        <Button
          variant="secondary"
          size="small"
          onClick={() => {
            onChange(pickRandomAvatar());
          }}
        >
          <Shuffle aria-hidden className="size-4" />
          {translate('random')}
        </Button>
      </div>

      <Tabs.Root defaultValue={tabs[0].key} className="rounded-lg border border-border bg-card p-4 md:p-6">
        <Tabs.List aria-label={translate('pieces')} className="flex border-b border-border sm:gap-1">
          {tabs.map(({ key }) => (
            <Tabs.Trigger
              key={key}
              value={key}
              className="-mb-px min-h-tap border-b-3 border-transparent px-1 text-micro font-bold text-ink-soft hover:text-ink data-[state=active]:border-brand data-[state=active]:text-brand-text max-sm:flex-1 sm:px-3 sm:text-small"
            >
              {translate(`tabs.${key}`)}
            </Tabs.Trigger>
          ))}
        </Tabs.List>
        {tabs.map(({ key, parts }) => (
          <Tabs.Content key={key} value={key} tabIndex={-1} className="flex flex-col gap-6 pt-5 outline-none">
            {parts.map((part) => (
              <PartPicker key={part} part={part} config={config} onChange={onChange} />
            ))}
          </Tabs.Content>
        ))}
      </Tabs.Root>
    </div>
  );
}
