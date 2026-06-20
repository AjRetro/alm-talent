// src/components/atoms/LandingAurora.tsx
"use client";

import type React from "react";
import { cn } from "@/lib/utils";

interface AuroraBackgroundProps extends React.HTMLAttributes<HTMLDivElement> {
  showRadialGradient?: boolean;
  animationSpeed?: number;
}

export const LandingAurora = ({
  className,
  showRadialGradient = true,
  animationSpeed = 40, // Slowed down to 40s for a premium, non-distracting agency feel
  ...props
}: AuroraBackgroundProps) => {
  return (
    <div
      className={cn(
        // THE FIX 1: Changed from h-[100vh] container to a fixed background layer
        "fixed inset-0 z-[-1] overflow-hidden bg-[#fafafa]",
        className
      )}
      {...props}
    >
      {/* We inject the Tailwind Keyframes here so you don't have to edit your config! */}
      <style dangerouslySetInnerHTML={{
        __html: `
          @keyframes aurora {
            from { background-position: 50% 50%, 50% 50%; }
            to { background-position: 350% 50%, 350% 50%; }
          }
        `
      }} />

      <div
        className="absolute inset-0 overflow-hidden"
        style={
          {
            // THE FIX 2: ALM Agency Palette (Chrome, Silver, Slate)
            "--color-1": "#cbd5e1", // Chrome
            "--color-2": "#94a3b8", // Darker Chrome
            "--color-3": "#64748b", // Slate
            "--color-4": "#94a3b8", // Chrome
            "--color-5": "#e2e8f0", // Silver
            "--black": "#000",
            "--white": "#fff",
            "--transparent": "transparent",
            "--animation-speed": `${animationSpeed}s`,
          } as React.CSSProperties
        }
      >
        <div
          className={cn(
            // THE FIX 3: Removed 'invert' and 'mix-blend-difference'. 
            // Bumped opacity to 70% so it is unmistakably visible on your screen!
            `pointer-events-none absolute -inset-[10px] opacity-70 blur-[20px] will-change-transform`,
            
            // Aceternity Gradients
            `[background-image:var(--white-gradient),var(--aurora)]`,
            `[background-size:300%,_200%]`,
            `[background-position:50%_50%,50%_50%]`,
            `[--aurora:repeating-linear-gradient(100deg,var(--color-1)_10%,var(--color-2)_15%,var(--color-3)_20%,var(--color-4)_25%,var(--color-5)_30%)]`,
            `[--white-gradient:repeating-linear-gradient(100deg,var(--white)_0%,var(--white)_7%,var(--transparent)_10%,var(--transparent)_12%,var(--white)_16%)]`,
            
            // After Element (The motion layer)
            `after:absolute after:inset-0`,
            `after:[background-image:var(--white-gradient),var(--aurora)]`,
            `after:[background-size:200%,_100%] after:[background-attachment:fixed] after:content-[""]`,
            `after:[animation:aurora_var(--animation-speed)_linear_infinite]`,
            
            // THE FIX 4: Moved the mask to the top-center so it covers the whole Parallax Hero nicely!
            showRadialGradient &&
              `[mask-image:radial-gradient(ellipse_at_50%_0%,black_60%,var(--transparent)_100%)]`
          )}
        />
      </div>
    </div>
  );
};