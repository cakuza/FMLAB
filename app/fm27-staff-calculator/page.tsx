import type { Metadata } from "next";
import Link from "next/link";
import { Fm27BackroomClient } from "@/components/fm27/Fm27BackroomClient";
import { siteName, siteUrl } from "@/lib/siteMetadata";

const pageTitle = "FM27 Scout, Physio & HoYD Calculator — Backroom Staff Ratings | FM Workbench";
const pageDescription =
  "Evaluate Football Manager 27 and FM26 Scouts, Heads of Youth Development (HoYD), Physios, Sports Scientists, Data Analysts, and Loan Managers using word bands or 1–20 numbers.";

export const metadata: Metadata = {
  title: { absolute: pageTitle },
  description: pageDescription,
  alternates: { canonical: "/fm27-staff-calculator" },
  openGraph: {
    type: "website",
    url: "/fm27-staff-calculator",
    siteName,
    title: pageTitle,
    description: pageDescription
  },
  twitter: {
    card: "summary",
    title: pageTitle,
    description: pageDescription
  }
};

const structuredData = [
  {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "FM27 Scout, Physio & Head of Youth Development Calculator",
    applicationCategory: "GameApplication",
    operatingSystem: "Web",
    description: pageDescription,
    url: `${siteUrl}/fm27-staff-calculator`,
    isAccessibleForFree: true,
    creator: { "@type": "Organization", name: siteName, url: siteUrl }
  },
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "FM Workbench", item: `${siteUrl}/` },
      { "@type": "ListItem", position: 2, name: "Scout, Physio & HoYD Calculator", item: `${siteUrl}/fm27-staff-calculator` }
    ]
  }
];

export default function Fm27BackroomStaffPage() {
  const seoFooter = (
    <footer className="iw-micro-foot">
      <p className="iw-micro-summary">
        Word-band and 1–20 effectiveness calculator for FM27 &amp; FM26 Scouts, HoYDs, Physios, Sports Scientists, and Analysts — evaluate pitch coaches in our{" "}
        <Link href="/">9-Role Coach Calculator</Link> or decode HoYD personalities in the{" "}
        <Link href="/fm27-personality-calculator">Personality Decoder</Link>.
      </p>
      <div className="iw-micro-links">
        <nav aria-label="Footer navigation">
          <Link href="/">Coach Calculator</Link>
          <Link href="/fm27-staff-optimizer">Auto-Assign Squad</Link>
          <Link href="/fm27-best-coaches">Best Coaches (321)</Link>
          <Link href="/fm27-personality-calculator">Personality Decoder</Link>
          <Link href="/methodology">Methodology</Link>
          <Link href="/privacy">Privacy</Link>
        </nav>
        <span>Unofficial fan-made tool · Not affiliated with Sports Interactive or SEGA.</span>
      </div>
    </footer>
  );

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <Fm27BackroomClient seoFooter={seoFooter} />
    </>
  );
}
