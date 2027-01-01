/** The shape of a question while the learner's answers arrive. */
export default function OnboardingLoading() {
  return (
    <div aria-hidden className="flex min-h-dvh flex-col motion-safe:animate-pulse">
      <div className="border-b border-border bg-card px-4 py-6 md:px-6">
        <div className="h-3 rounded-pill bg-sunken" />
      </div>
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-4 py-6 sm:py-10">
        <div className="h-10 w-3/4 rounded-md bg-sunken" />
        <div className="h-14 rounded-md bg-sunken" />
      </div>
    </div>
  );
}
