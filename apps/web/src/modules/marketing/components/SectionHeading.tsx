type SectionHeadingProps = {
  eyebrow: string;
  title: string;
};

export function SectionHeading({ eyebrow, title }: SectionHeadingProps) {
  return (
    <div>
      <p className="text-micro font-bold tracking-widest text-brand-text uppercase">{eyebrow}</p>
      <h2 className="mt-2 text-h1">{title}</h2>
    </div>
  );
}
