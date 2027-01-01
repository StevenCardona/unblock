import type { WorldResponse } from '@unblock/contracts/curriculum/world';
import { Lock, Play, Swords } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { cn } from '@/lib/cn';

type StagePathProps = {
  stages: WorldResponse['stages'];
};

// The path bends to one side and to the other every four stages
const bends = ['', 'translate-x-10 md:translate-x-18', '', '-translate-x-10 md:-translate-x-18'];

/** The stages of a world and its final challenge, in order. */
export function StagePath({ stages }: StagePathProps) {
  const translate = useTranslations('map');

  return (
    <ol className="flex flex-col items-center gap-6">
      {stages.map(({ id, title, isFinalChallenge, lockReason }, index) => {
        const OpenIcon = isFinalChallenge ? Swords : Play;
        const isLocked = lockReason !== null;

        return (
          <li
            key={id}
            className={cn('flex w-48 flex-col items-center gap-3 text-center', !isFinalChallenge && bends[index % 4])}
          >
            <span
              className={cn(
                'grid place-items-center',
                isFinalChallenge ? 'h-22 w-24 rounded-xl' : 'h-18 w-20 rounded-pill',
                isLocked ? 'bg-sunken text-ink-faint' : 'bg-brand text-white',
              )}
            >
              {isLocked ? <Lock aria-hidden className="size-7" /> : <OpenIcon aria-hidden className="size-7" />}
            </span>
            <span className="text-small font-semibold">
              {isFinalChallenge
                ? translate('world.finalChallenge', { title })
                : translate('world.stage', { number: index + 1, title })}
              {isLocked && <span className="sr-only">. {translate('locked')}</span>}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
