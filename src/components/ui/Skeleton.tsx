export function ProductCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-[#E6DCD0] bg-white">
      <div className="skeleton-shimmer aspect-[3/4] w-full" />
      <div className="space-y-2.5 p-4">
        <div className="skeleton-shimmer h-3 w-1/3 rounded-full" />
        <div className="skeleton-shimmer h-4 w-4/5 rounded-full" />
        <div className="skeleton-shimmer h-4 w-2/5 rounded-full" />
      </div>
    </div>
  );
}

export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
      {Array.from({ length: count }).map((_, idx) => (
        <ProductCardSkeleton key={idx} />
      ))}
    </div>
  );
}
