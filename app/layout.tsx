import type { Metadata } from "next";
import type { ReactNode } from "react";
import Script from "next/script";
import { Analytics } from "@vercel/analytics/next";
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
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48" },
      { url: "/icon.svg", type: "image/svg+xml" }
    ],
    shortcut: "/favicon.ico",
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }]
  },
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

const prePaintPrefsScript = `try{var p=JSON.parse(localStorage.getItem("fmwb_fm27_prefs_v1")||"{}");var t=p.theme==="light"?"light":"dark";document.documentElement.dataset.iwTheme=t;document.documentElement.style.colorScheme=t;}catch(e){}`;

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  const clarityId = process.env.NEXT_PUBLIC_CLARITY_ID?.trim();
  return (
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <head>
        <meta name="color-scheme" content="dark light" />
        <meta name="text-scale" content="scale" />
        <script dangerouslySetInnerHTML={{ __html: prePaintPrefsScript }} />
        <meta name="google-adsense-account" content="ca-pub-2198254554444215" />
      </head>
      <body className="antialiased">
        <LayoutChrome>{children}</LayoutChrome>
        <Analytics />
        {clarityId ? (
          <Script id="ms-clarity" strategy="afterInteractive">
            {`(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script",${JSON.stringify(clarityId)});`}
          </Script>
        ) : null}
      </body>
    </html>
  );
}
