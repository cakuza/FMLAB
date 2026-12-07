import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Inter } from "next/font/google";
import { defaultDescription, defaultOgImage, siteName, siteUrl } from "@/lib/siteMetadata";
import { LayoutChrome } from "@/components/LayoutChrome";
import "./globals.css";
import "./fm27-intelligent.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  weight: ["400", "500", "600", "700"],
  display: "swap"
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: siteName,
    template: "%s | FM Workbench"
  },
  description: defaultDescription,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName,
    title: siteName,
    description: defaultDescription,
    images: [defaultOgImage]
  },
  twitter: {
    card: "summary_large_image",
    title: siteName,
    description: defaultDescription,
    images: [defaultOgImage.url]
  }
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" className={inter.variable}>
      <head>
        <meta name="color-scheme" content="dark light" />
        <meta name="text-scale" content="scale" />
        {/* eslint-disable-next-line @next/next/no-sync-scripts */}
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-2198254554444215"
          crossOrigin="anonymous"
        />
      </head>
      <body className="antialiased">
        <LayoutChrome>{children}</LayoutChrome>
      </body>
    </html>
  );
}
