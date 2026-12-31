type SkillRadarExampleProps = {
  label: string;
  caption: string;
};

/** Fixed drawing for the welcome page. The learner's own radar belongs to the profile. */
export function SkillRadarExample({ label, caption }: SkillRadarExampleProps) {
  return (
    <figure className="rounded-lg border border-border p-8 shadow-card">
      <svg viewBox="0 0 340 300" role="img" aria-label={label} className="mx-auto w-full max-w-sm">
        <g transform="translate(170 150)">
          <g className="fill-none stroke-border" strokeWidth={1.5}>
            <polygon points="0,-110 110,0 0,110 -110,0" />
            <polygon points="0,-73 73,0 0,73 -73,0" />
            <polygon points="0,-37 37,0 0,37 -37,0" />
          </g>
          <polygon points="0,-59 52,0 0,73 -44,0" className="fill-brand-glow stroke-brand" strokeWidth={3} />
          <g className="fill-ink font-display text-small font-bold">
            <text x={0} y={-122} textAnchor="middle">
              L · B1.2
            </text>
            <text x={114} y={5}>
              S · A2.3
            </text>
            <text x={0} y={132} textAnchor="middle">
              R · B2.1
            </text>
            <text x={-114} y={5} textAnchor="end">
              W · A2.1
            </text>
          </g>
        </g>
      </svg>
      <figcaption className="mt-4 text-center text-small text-ink-soft">{caption}</figcaption>
    </figure>
  );
}
