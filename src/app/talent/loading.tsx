// src/app/talent/loading.tsx
export default function TalentLoading() {
  return (
    <div className="flex flex-col gap-6 relative pb-10 font-sans animate-pulse">
      {/* Studio Header Banner Skeleton */}
      <div className="relative overflow-hidden rounded-3xl bg-white dark:bg-[#18181B] border border-[#E4E4E7] dark:border-[#27272A] p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            {/* Talent Avatar Skeleton */}
            <div className="w-16 h-16 rounded-full bg-[#F4F4F5] dark:bg-[#27272A] shrink-0" />
            <div className="space-y-2">
              <div className="h-3 w-24 rounded-md bg-[#F4F4F5] dark:bg-[#27272A]" />
              <div className="h-6 w-52 rounded-lg bg-[#E4E4E7] dark:bg-[#3F3F46]" />
              <div className="h-3.5 w-36 rounded bg-[#F4F4F5] dark:bg-[#27272A]" />
            </div>
          </div>
          {/* Action Button Skeletons */}
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <div className="h-11 w-32 rounded-xl bg-[#F4F4F5] dark:bg-[#27272A]" />
            <div className="h-11 w-40 rounded-xl bg-[#E4E4E7] dark:bg-[#3F3F46]" />
          </div>
        </div>
      </div>

      {/* Studio Stats Grid Skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div 
            key={i} 
            className="p-5 rounded-2xl bg-white dark:bg-[#18181B] border border-[#E4E4E7] dark:border-[#27272A] shadow-sm flex flex-col justify-between h-28"
          >
            <div className="flex items-center justify-between">
              <div className="h-2.5 w-24 rounded bg-[#F4F4F5] dark:bg-[#27272A]" />
              <div className="w-7 h-7 rounded-lg bg-[#F4F4F5] dark:bg-[#27272A]" />
            </div>
            <div className="h-7 w-20 rounded-lg bg-[#E4E4E7] dark:bg-[#3F3F46]" />
          </div>
        ))}
      </div>

      {/* Main Studio Work Area / Content Cards Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (2/3 width) */}
        <div className="lg:col-span-2 space-y-4">
          <div className="rounded-3xl bg-white dark:bg-[#18181B] border border-[#E4E4E7] dark:border-[#27272A] p-6 shadow-sm space-y-4">
            <div className="h-4 w-40 rounded bg-[#E4E4E7] dark:bg-[#3F3F46]" />
            <div className="space-y-3">
              {[1, 2, 3].map((item) => (
                <div key={item} className="p-4 rounded-2xl bg-[#FAFAFA] dark:bg-[#27272A]/50 border border-[#E4E4E7] dark:border-[#27272A] flex items-center justify-between">
                  <div className="space-y-2">
                    <div className="h-3.5 w-36 rounded bg-[#E4E4E7] dark:bg-[#3F3F46]" />
                    <div className="h-2.5 w-48 rounded bg-[#F4F4F5] dark:bg-[#27272A]" />
                  </div>
                  <div className="h-8 w-24 rounded-xl bg-[#E4E4E7] dark:bg-[#3F3F46]" />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column (1/3 width) */}
        <div className="space-y-4">
          <div className="rounded-3xl bg-white dark:bg-[#18181B] border border-[#E4E4E7] dark:border-[#27272A] p-6 shadow-sm space-y-4">
            <div className="h-4 w-32 rounded bg-[#E4E4E7] dark:bg-[#3F3F46]" />
            <div className="aspect-square rounded-2xl bg-[#FAFAFA] dark:bg-[#27272A]/50 border border-[#E4E4E7] dark:border-[#27272A] flex items-center justify-center" />
            <div className="h-10 w-full rounded-xl bg-[#E4E4E7] dark:bg-[#3F3F46]" />
          </div>
        </div>
      </div>
    </div>
  );
}

