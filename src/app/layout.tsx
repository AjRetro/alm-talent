// src/app/layout.tsx
import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Inter } from "next/font/google";
import "./globals.css";

// 1. Import the Background and Chat Components
import { AnimatedBackground } from "@/components/atoms/AnimatedBackground";
import FloatingChat from "@/components/organisms/FloatingChat";

// 2. Import the Providers wrapper
import { Providers } from "./Providers";

// 3. THE FIX: Import VisibilityWrapper with curly braces!
import { VisibilityWrapper } from "@/components/layouts/VisibilityWrapper";
import BookingAlertPoller from "@/components/organisms/BookingAlertPoller";

import { Toaster } from "sonner";

const fontHeading = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-heading",
  display: "swap",
});

const fontBody = Inter({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FAFAFA" },
    { media: "(prefers-color-scheme: dark)", color: "#18181B" },
  ],
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

const siteUrl = process.env.NEXT_PUBLIC_APP_URL || "https://alm-talent.com";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "ALM Agency | Luxury Talent & Event Management",
    template: "%s | ALM Agency",
  },
  description:
    "Premier luxury talent management, executive event staffing, and exclusive runway concierge. Book elite international talent seamlessly.",
  applicationName: "ALM Agency Portal",
  keywords: [
    "talent agency",
    "luxury event management",
    "runway models",
    "keynote speakers",
    "ALM Agency",
    "vip event staffing",
    "booking agency",
    "high fashion talent",
  ],
  authors: [{ name: "ALM Agency Global" }],
  creator: "ALM Agency",
  publisher: "ALM Agency",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  openGraph: {
    title: "ALM Agency | Luxury Talent & Event Management",
    description:
      "Premier luxury talent management, executive event staffing, and exclusive runway concierge.",
    url: siteUrl,
    siteName: "ALM Agency",
    images: [
      {
        url: "/ALM_logo.png",
        width: 1200,
        height: 630,
        alt: "ALM Agency Luxury Talent & Events",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "ALM Agency | Luxury Talent & Event Management",
    description:
      "Premier luxury talent management, executive event staffing, and exclusive runway concierge.",
    images: ["/ALM_logo.png"],
    creator: "@almagency",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon.png", type: "image/png", sizes: "512x512" },
      { url: "/favicon-32x32.png", type: "image/png", sizes: "32x32" },
      { url: "/favicon-16x16.png", type: "image/png", sizes: "16x16" },
    ],
    shortcut: "/favicon.ico",
    apple: [
      { url: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${fontHeading.variable} ${fontBody.variable} antialiased font-sans`}
    >
      <body className="min-h-screen flex flex-col bg-background text-foreground relative overflow-x-clip">
        
        {/* Wrap everything inside Providers */}
        <Providers>
          
          {/* The Global 3D Background - locked behind all content (-z-50) */}
          <div className="fixed inset-0 -z-50 pointer-events-none">
            <AnimatedBackground />
          </div>

          {/* Main content pushed to the front (z-10) */}
          <main className="relative z-10 flex-1 flex flex-col">
            {children}
          </main>
          
          {/* Global Floating Chat Bubble - Safely hidden on Admin routes */}
          <VisibilityWrapper>
            <FloatingChat />
          </VisibilityWrapper>
          
          {/* Real-time booking alert popup for clients & talents */}
          <BookingAlertPoller />
        </Providers>

        <Toaster position="top-center" richColors theme="system" />
      </body>
    </html>
  );
}
