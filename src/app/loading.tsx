// src/app/loading.tsx
import { Loader2 } from "lucide-react"

export default function GlobalLoading() {
  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-frost font-sans">
      <div className="relative flex items-center justify-center">
        {/* Outer glowing ring */}
        <div className="absolute w-24 h-24 bg-midnight/5 rounded-full blur-xl animate-pulse" />
        
        {/* Inner spinning icon */}
        <div className="relative bg-white shadow-xl rounded-2xl p-4 border border-chrome/50">
          <Loader2 className="w-8 h-8 text-midnight animate-spin stroke-[2]" />
        </div>
      </div>
      
      <p className="mt-6 text-[10px] font-black text-nickel tracking-[0.2em] uppercase">
        Establishing Secure Connection...
      </p>
    </div>
  )
}