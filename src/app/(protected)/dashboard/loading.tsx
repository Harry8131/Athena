export default function DashboardLoading() {
  return (
    <div className="flex min-h-screen bg-background">
      <div className="flex min-h-screen w-full">
        <main className="flex-1 p-6">
          <div className="mx-auto max-w-5xl space-y-6">

            {/* Hero skeleton */}
            <div className="h-10 w-48 rounded-xl animate-pulse bg-muted" />

            {/* Rank card */}
            <div className="h-40 rounded-2xl border border-border bg-muted animate-pulse" />

            {/* Next battle skeleton */}
            <div className="h-24 rounded-2xl border border-border bg-muted animate-pulse" />

            {/* Two-column grid */}
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div className="h-48 rounded-2xl border border-border bg-muted animate-pulse" />
              <div className="h-48 rounded-2xl border border-border bg-muted animate-pulse" />
            </div>

            {/* Explore territories */}
            <div className="h-44 rounded-2xl border border-border bg-muted animate-pulse" />

          </div>
        </main>
      </div>
    </div>
  );
}
