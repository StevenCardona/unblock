/** The shape of the map while it arrives. */
export default function MapLoading() {
  return (
    <div aria-hidden className="flex flex-col gap-6 motion-safe:animate-pulse">
      <div className="h-14 w-60 rounded-md bg-sunken" />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="h-120 rounded-xl bg-sunken" />
        <div className="h-48 rounded-lg bg-sunken max-lg:hidden" />
      </div>
    </div>
  );
}
