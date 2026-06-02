import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

// 1. Import the Animated Background Atom
import { AnimatedBackground } from "@/components/atoms/AnimatedBackground";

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
      {/* 2. Added global styling for ALM (bg-frost, text-midnight) */}
      <body className="min-h-full flex flex-col bg-frost text-midnight relative overflow-x-hidden">
        
        {/* 3. The Global 3D Background - locked behind all content (-z-50) */}
        <div className="fixed inset-0 -z-50 pointer-events-none">
          <AnimatedBackground />
        </div>

        {/* 4. Main content pushed to the front (z-10) */}
        <main className="relative z-10 flex-1 flex flex-col">
          {children}
        </main>
        
      </body>
    </html>
  );
}