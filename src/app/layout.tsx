import type { Metadata, Viewport } from "next";
import { Inter, Sora } from "next/font/google";

import { MobileTabBar } from "@/components/layout/mobile-tab-bar";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { AuthProvider } from "@/features/auth/components/auth-provider";
import { SITE_CONFIG } from "@/lib/constants";

import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const sora = Sora({
  variable: "--font-sora",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: {
    default: `${SITE_CONFIG.name} — ${SITE_CONFIG.tagline}`,
    template: `%s · ${SITE_CONFIG.name}`,
  },
  description: SITE_CONFIG.description,
};

export const viewport: Viewport = {
  // Lets the layout reach under the iPhone notch and home indicator (see the safe-area padding).
  viewportFit: "cover",
  themeColor: SITE_CONFIG.themeColor,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${sora.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col pb-tabbar font-sans md:pb-0">
        <AuthProvider>
          <SiteHeader />
          <div className="relative flex flex-1 flex-col">{children}</div>
          <SiteFooter />
          <MobileTabBar />
        </AuthProvider>
      </body>
    </html>
  );
}
