// src/app/layout.tsx
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

// 1. Import the Background and Chat Components
import { AnimatedBackground } from "@/components/atoms/AnimatedBackground";
import FloatingChat from "@/components/organisms/FloatingChat";

// 2. Import the Providers wrapper you created in the app folder
import { Providers } from "./Providers";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "ALM Agency | Client Portal",
  description: "Securely book premium talent and manage events.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-frost text-midnight relative overflow-x-hidden">
        
        {/* 3. Wrap everything inside Providers */}
        <Providers>
          
          {/* The Global 3D Background - locked behind all content (-z-50) */}
          <div className="fixed inset-0 -z-50 pointer-events-none">
            <AnimatedBackground />
          </div>

          {/* Main content pushed to the front (z-10) */}
          <main className="relative z-10 flex-1 flex flex-col">
            {children}
          </main>
          
          {/* Global Floating Chat Bubble */}
          <FloatingChat />
          
        </Providers>

      </body>
    </html>
  );
}