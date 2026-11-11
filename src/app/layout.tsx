import type { Metadata } from "next";
import { Geist } from "next/font/google";
import Script from "next/script";
import { Toaster } from "sonner";

import { defaultBusiness } from "@/features/cms/defaults";
import { siteUrl } from "@/lib/utils";

import "./globals.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist", display: "swap" });
const business = defaultBusiness();
const analyticsId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID ?? "";
const safeAnalyticsId = /^G-[A-Z0-9]+$/.test(analyticsId) ? analyticsId : "";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: business.seoTitle,
    template: "%s · Mundo Apple",
  },
  description: business.seoDescription,
  applicationName: "Mundo Apple",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "es_AR",
    siteName: "Mundo Apple",
    title: business.seoTitle,
    description: business.seoDescription,
    images: [{ url: "/brand/mundo-apple-logo.png", alt: "Mundo Apple" }],
  },
  robots: { index: true, follow: true },
  icons: { icon: "/brand/mundo-apple-logo.png" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={geist.variable} data-scroll-behavior="smooth">
      <body className="min-h-screen bg-white font-sans text-ink antialiased">
        {children}
        <Toaster position="top-center" />
        {safeAnalyticsId ? (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${safeAnalyticsId}`} strategy="afterInteractive" />
            <Script id="ga" strategy="afterInteractive">
              {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${safeAnalyticsId}');`}
            </Script>
          </>
        ) : null}
      </body>
    </html>
  );
}
