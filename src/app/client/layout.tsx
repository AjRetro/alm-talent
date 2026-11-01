// src/app/client/layout.tsx
"use client";

import { useEffect } from "react";
import { useTheme } from "next-themes";

export default function ClientLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { setTheme } = useTheme();

  useEffect(() => {
    // Client side exclusively operates in signature luxury light theme
    setTheme("light");
  }, [setTheme]);

  return <>{children}</>;
}

