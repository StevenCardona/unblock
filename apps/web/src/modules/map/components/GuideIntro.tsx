import type { WorldResponse } from '@unblock/contracts/curriculum/world';
import Image from 'next/image';

type GuideIntroProps = {
  guide: WorldResponse['guide'];
};

/** The guide of a world introduces itself (KB 06 §3). */
export function GuideIntro({ guide }: GuideIntroProps) {
  return (
    <figure className="flex items-end gap-3 rounded-lg border border-border bg-card p-5 shadow-card">
      <Image
        src={`/guides/${guide.illustrationKey}.svg`}
        alt=""
        width={72}
        height={72}
        className="shrink-0 rounded-pill bg-brand-tint"
      />
      <blockquote className="rounded-lg rounded-bl-sm border-2 border-border px-4 py-3">
        <figcaption className="text-micro font-bold tracking-wider text-brand-text uppercase">
          {guide.name} · {guide.jobRole}
        </figcaption>
        {guide.introLine}
      </blockquote>
    </figure>
  );
}
