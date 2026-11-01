// src/app/loading.tsx
import { Loader2 } from "lucide-react";

export default function GlobalLoading() {
  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-frost dark:bg-midnight font-sans transition-colors duration-300">
      <div className="relative flex items-center justify-center">
        {/* Outer glowing ring */}
        <div className="absolute w-28 h-28 bg-midnight/5 dark:bg-amber-500/10 rounded-full blur-2xl animate-pulse" />
        
        {/* Inner spinning icon box */}
        <div className="relative bg-white dark:bg-white/[0.05] shadow-2xl rounded-2xl p-4 border border-chrome/50 dark:border-white/10 backdrop-blur-xl">
          <Loader2 className="w-8 h-8 text-midnight dark:text-amber-400 animate-spin stroke-[2]" />
        </div>
      </div>
      
      <p className="mt-6 text-[10px] font-black text-nickel dark:text-white/60 tracking-[0.25em] uppercase">
        Establishing Secure Connection...
      </p>
    </div>
  );
}
