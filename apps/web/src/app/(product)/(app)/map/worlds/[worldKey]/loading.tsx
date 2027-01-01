/** The shape of a world while it arrives. */
export default function WorldLoading() {
  return (
    <div aria-hidden className="flex flex-col gap-5 motion-safe:animate-pulse">
      <div className="mt-12 h-30 rounded-xl bg-sunken" />
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_400px]">
        <div className="h-120 rounded-xl bg-sunken" />
        <div className="h-48 rounded-lg bg-sunken max-lg:hidden" />
      </div>
    </div>
  );
}
