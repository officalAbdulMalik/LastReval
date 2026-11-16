/** Loading placeholder shaped like a media page: a large frame and a few text lines. */
export function PageSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading"
      className="mx-auto flex w-full max-w-360 flex-1 flex-col gap-6 px-4 pt-24 pb-24 sm:px-8 md:pt-36 lg:px-14"
    >
      <div className="aspect-video w-full animate-pulse rounded-3xl bg-surface lg:w-2/3" />
      <div className="h-10 w-2/3 animate-pulse rounded-xl bg-surface lg:w-1/3" />
      <div className="h-4 w-full animate-pulse rounded-lg bg-surface lg:w-1/2" />
      <div className="h-4 w-5/6 animate-pulse rounded-lg bg-surface lg:w-2/5" />
    </div>
  );
}
