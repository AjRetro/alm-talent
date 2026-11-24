// src/app/admin/loading.tsx
export default function AdminLoading() {
  return (
    <div className="flex flex-col gap-6 relative pb-10 font-sans animate-pulse">
      {/* Module Header Skeleton */}
      <div className="relative overflow-hidden rounded-3xl bg-white/80 dark:bg-[#18181B]/60 border border-black/10 dark:border-white/10 p-6 sm:p-8 backdrop-blur-xl shadow-sm">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            {/* Header Icon Placeholder */}
            <div className="w-12 h-12 rounded-2xl bg-black/5 dark:bg-white/10" />
            <div className="space-y-2">
              <div className="h-3 w-28 rounded-md bg-black/5 dark:bg-white/10" />
              <div className="h-6 w-48 rounded-lg bg-black/10 dark:bg-white/15" />
            </div>
          </div>
          {/* Action Button Skeletons */}
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <div className="h-11 w-28 rounded-xl bg-black/5 dark:bg-white/10" />
            <div className="h-11 w-36 rounded-xl bg-black/10 dark:bg-white/15" />
          </div>
        </div>
      </div>

      {/* KPI Stats Cards Skeleton Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div 
            key={i} 
            className="p-5 rounded-2xl bg-white/80 dark:bg-[#18181B]/60 border border-black/10 dark:border-white/10 backdrop-blur-xl shadow-sm flex flex-col justify-between h-28"
          >
            <div className="flex items-center justify-between">
              <div className="h-2.5 w-20 rounded bg-black/5 dark:bg-white/10" />
              <div className="w-7 h-7 rounded-lg bg-black/5 dark:bg-white/10" />
            </div>
            <div className="h-7 w-28 rounded-lg bg-black/10 dark:bg-white/15" />
          </div>
        ))}
      </div>

      {/* Data Table / List Skeleton */}
      <div className="rounded-3xl bg-white/80 dark:bg-[#18181B]/60 border border-black/10 dark:border-white/10 backdrop-blur-xl shadow-sm overflow-hidden">
        {/* Table Filter Bar Placeholder */}
        <div className="p-4 sm:p-6 border-b border-black/5 dark:border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="h-10 w-full sm:w-72 rounded-xl bg-black/5 dark:bg-white/10" />
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <div className="h-10 w-24 rounded-xl bg-black/5 dark:bg-white/10" />
            <div className="h-10 w-24 rounded-xl bg-black/5 dark:bg-white/10" />
          </div>
        </div>

        {/* Rows */}
        <div className="divide-y divide-black/5 dark:divide-white/5">
          {[1, 2, 3, 4, 5].map((row) => (
            <div key={row} className="p-4 sm:p-5 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-10 h-10 rounded-full bg-black/10 dark:bg-white/10 shrink-0" />
                <div className="space-y-1.5">
                  <div className="h-3.5 w-32 sm:w-48 rounded bg-black/10 dark:bg-white/15" />
                  <div className="h-2.5 w-24 sm:w-32 rounded bg-black/5 dark:bg-white/10" />
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="h-6 w-20 rounded-full bg-black/5 dark:bg-white/10 hidden sm:block" />
                <div className="h-8 w-20 rounded-lg bg-black/5 dark:bg-white/10" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

