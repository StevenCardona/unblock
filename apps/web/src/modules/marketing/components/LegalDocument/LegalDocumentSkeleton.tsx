/** Takes the place of the text while it arrives. */
export function LegalDocumentSkeleton() {
  return (
    <div aria-hidden className="flex flex-col gap-3">
      <span className="mb-3 h-6 w-48 rounded-pill bg-sunken" />
      <span className="h-4 w-full rounded-pill bg-sunken" />
      <span className="h-4 w-full rounded-pill bg-sunken" />
      <span className="h-4 w-2/3 rounded-pill bg-sunken" />
    </div>
  );
}
