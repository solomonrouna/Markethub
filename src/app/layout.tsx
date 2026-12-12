import type { Metadata } from "next";
import { DM_Serif_Display, Plus_Jakarta_Sans } from "next/font/google";
import { Suspense } from "react";
import { ConvexAuthNextjsServerProvider } from "@/lib/convexAuth";
import { BrandLockup } from "@/components/BrandLockup";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
});

const dmSerif = DM_Serif_Display({
  variable: "--font-dm-serif",
  weight: "400",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "MarketHub",
  description: "Shop. Sell. Grow.",
};

// Shown while the app checks who you are, instead of a blank white screen
function AppLoading() {
  return (
    <div
      role="status"
      aria-label="Loading MarketHub"
      className="flex min-h-screen items-center justify-center"
    >
      <BrandLockup size={44} />
    </div>
  );
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${jakarta.variable} ${dmSerif.variable} antialiased`}>
        <Suspense fallback={<AppLoading />}>
          <ConvexAuthNextjsServerProvider>{children}</ConvexAuthNextjsServerProvider>
        </Suspense>
      </body>
    </html>
  );
}