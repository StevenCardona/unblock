/** The shape of the editor while the character arrives. */
export default function AvatarLoading() {
  return (
    <div aria-hidden className="flex flex-col gap-6 motion-safe:animate-pulse">
      <div className="h-12 w-60 rounded-md bg-sunken" />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:gap-6">
        <div className="h-60 rounded-lg bg-sunken md:h-100" />
        <div className="h-100 rounded-lg bg-sunken" />
      </div>
    </div>
  );
}
