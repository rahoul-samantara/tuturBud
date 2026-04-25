export default function HomeLoading() {
  return (
    <div className="min-h-screen bg-background">
      {/* Nav skeleton */}
      <div className="border-b border-outline-variant bg-surface px-8 py-4 flex items-center justify-between">
        <div className="h-6 w-28 bg-surface-container-high rounded animate-pulse" />
        <div className="h-4 w-40 bg-surface-container-high rounded animate-pulse" />
        <div className="h-8 w-20 bg-surface-container-high rounded-xl animate-pulse" />
      </div>

      {/* Two-column skeleton */}
      <main className="max-w-6xl mx-auto px-8 py-8 grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-6">
        {/* LEFT — profile card skeleton */}
        <div className="bg-white/80 rounded-2xl border border-outline-variant p-6 space-y-4">
          {/* Avatar */}
          <div className="w-16 h-16 rounded-full bg-surface-container-high animate-pulse mx-auto" />
          {/* Name */}
          <div className="h-5 w-32 bg-surface-container-high rounded animate-pulse mx-auto" />
          {/* Badges */}
          <div className="flex gap-2 justify-center">
            <div className="h-6 w-20 rounded-full bg-surface-container-high animate-pulse" />
            <div className="h-6 w-20 rounded-full bg-surface-container-high animate-pulse" />
          </div>
          {/* Stats */}
          <div className="space-y-2 pt-2">
            <div className="h-4 w-full bg-surface-container-high rounded animate-pulse" />
            <div className="h-4 w-3/4 bg-surface-container-high rounded animate-pulse" />
            <div className="h-4 w-2/4 bg-surface-container-high rounded animate-pulse" />
          </div>
          {/* Button */}
          <div className="h-10 w-full bg-surface-container-high rounded-xl animate-pulse mt-4" />
        </div>

        {/* RIGHT — plan card skeleton */}
        <div className="bg-white/80 rounded-2xl border border-outline-variant p-6 space-y-4">
          <div className="flex justify-between items-center">
            <div className="h-6 w-40 bg-surface-container-high rounded animate-pulse" />
            <div className="h-8 w-24 bg-surface-container-high rounded-xl animate-pulse" />
          </div>
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-4 w-full bg-surface-container-high rounded animate-pulse" />
          ))}
          <div className="h-4 w-3/4 bg-surface-container-high rounded animate-pulse" />
          <div className="space-y-2 pt-2">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-4 w-full bg-surface-container-high rounded animate-pulse" />
            ))}
          </div>
        </div>
      </main>
    </div>
  )
}
