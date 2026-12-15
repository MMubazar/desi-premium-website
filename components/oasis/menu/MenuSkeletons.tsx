import Skeleton from "./Skeleton";

/** Original `PM`: pizza card skeleton. */
export function PizzaCardSkeleton() {
  return (
    <article className="bg-surface-container rounded-xl border border-espresso/20 overflow-hidden flex flex-col h-full">
      <Skeleton className="h-48 w-full rounded-none" />
      <div className="p-5 flex flex-col gap-4 flex-1 justify-between">
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <Skeleton className="h-4 w-20 rounded-full" />
            <Skeleton className="h-4 w-16 rounded-full" />
          </div>
          <Skeleton className="h-6 w-3/4 rounded" />
          <Skeleton className="h-4 w-full rounded" />
          <Skeleton className="h-4 w-5/6 rounded" />
        </div>
        <div className="pt-3 border-t border-espresso/15 flex items-center justify-between gap-3">
          <Skeleton className="h-6 w-16 rounded" />
          <Skeleton className="h-10 w-28 rounded-full bg-ember/25" />
        </div>
      </div>
    </article>
  );
}

/** Original `EM`: pizza detail skeleton. */
export function PizzaDetailSkeleton() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 lg:grid-cols-12 gap-10">
      <div className="lg:col-span-6 space-y-4">
        <Skeleton className="w-full h-80 lg:h-[460px] rounded-xl" />
      </div>
      <div className="lg:col-span-6 space-y-6">
        <div className="space-y-3">
          <div className="flex gap-2">
            <Skeleton className="w-24 h-6 rounded-full" />
            <Skeleton className="w-28 h-6 rounded-full" />
          </div>
          <Skeleton className="w-4/5 h-10 rounded-lg" />
          <Skeleton className="w-32 h-8 rounded-lg" />
        </div>
        <Skeleton className="w-full h-24 rounded-xl" />
        <div className="grid grid-cols-2 gap-4">
          <Skeleton className="h-20 rounded-xl" />
          <Skeleton className="h-20 rounded-xl" />
        </div>
        <div className="pt-6 border-t border-espresso/15 flex gap-4">
          <Skeleton className="w-32 h-12 rounded-full" />
          <Skeleton className="flex-1 h-12 rounded-full" />
        </div>
      </div>
    </div>
  );
}

/** Original `MM`: order list skeleton. */
export function OrderListSkeleton() {
  return (
    <div className="space-y-4">
      {[1, 2, 3].map((t) => (
        <div
          key={t}
          className="p-6 rounded-xl bg-surface-container border border-espresso/20 flex flex-col md:flex-row justify-between gap-4"
        >
          <div className="space-y-2.5 flex-1">
            <div className="flex items-center gap-3">
              <Skeleton className="w-36 h-6 rounded-md" />
              <Skeleton className="w-24 h-6 rounded-full" />
            </div>
            <Skeleton className="w-48 h-4 rounded" />
            <Skeleton className="w-3/4 h-4 rounded" />
          </div>
          <div className="flex items-center justify-between md:justify-end gap-6">
            <Skeleton className="w-24 h-8 rounded-md" />
            <Skeleton className="w-32 h-10 rounded-full" />
          </div>
        </div>
      ))}
    </div>
  );
}
