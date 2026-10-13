// src/components/layouts/VisibilityWrapper.tsx
"use client";

import { usePathname } from "next/navigation";

// Using a named export here to prevent the "got: object" error!
export const VisibilityWrapper = ({ children }: { children: React.ReactNode }) => {
  const pathname = usePathname();
  
  // If the URL starts with /admin or /talent, hide the children
  const isHiddenRoute = pathname.startsWith("/admin") || pathname.startsWith("/talent");

  if (isHiddenRoute) return null;
  
  return <>{children}</>;
};