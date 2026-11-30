import type { Metadata } from "next";
import Link from "next/link";
import { Fm27CalculatorClient } from "@/components/fm27/Fm27CalculatorClient";
import { siteName, siteUrl } from "@/lib/siteMetadata";

const pageTitle = "FM27 Coach Calculator — 9-Role Training Star Ratings | FM Workbench";
const pageDescription =
  "Free FM coach calculator built for Football Manager 27 and FM26. Enter word-based or 1–20 staff attributes and compare 0.5 to 5 star ratings across all 9 roles.";

export const metadata: Metadata = {
  title: { absolute: pageTitle },
  description: pageDescription,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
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
    "@type": "WebSite",
    name: siteName,
    url: siteUrl,
    description: "Unofficial FM27 and FM26 coaching calculators and staff databases."
  },
  {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "FM27 Coach Calculator",
    alternateName: [
      "FM Coach Calculator",
      "Football Manager Coach Calculator",
      "FM27 Coach Assignment Calculator",
      "FM27 Coach Rating Calculator",
      "FM26 Coach Calculator",
      "FM26 Coach Assignment Calculator"
    ],
    applicationCategory: "GameApplication",
    operatingSystem: "Web",
    description: pageDescription,
    url: siteUrl,
    isAccessibleForFree: true,
    creator: { "@type": "Organization", name: siteName, url: siteUrl }
  },
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "FM Workbench", item: `${siteUrl}/` }
    ]
  }
];

export default function HomePage() {
  const seoFooter = (
    <footer className="iw-micro-foot">
      <p className="iw-micro-summary">
        FM Workbench estimates Football Manager 27 &amp; FM26 coaching ratings from 0.5 to 5 stars across all nine training assignments — explore our{" "}
        <Link href="/methodology">Methodology</Link>,{" "}
        <Link href="/fm26-staff-attributes-explained">Staff Attributes Guide</Link>, and{" "}
        <Link href="/fm26-coach-star-ratings-guide">Star Ratings Guide</Link> under Reference.
      </p>
      <div className="iw-micro-links">
        <nav aria-label="Footer navigation">
          <Link href="/fm27-staff-optimizer">Auto-Assign Staff</Link>
          <Link href="/fm27-staff-calculator">Scout, Physio &amp; HoYD</Link>
          <Link href="/fm27-personality-calculator">Personality Decoder</Link>
          <Link href="/fm27-role-calculator">Player Role Fit</Link>
          <Link href="/fm27-research-lab">Meta &amp; Training Guide</Link>
          <Link href="/fm27-best-coaches">Best Coaches (321)</Link>
          <Link href="/fm27-football-legends">Football Legends (32)</Link>
          <Link href="/methodology">Methodology</Link>
          <Link href="/privacy">Privacy</Link>
        </nav>
        <span>
          Unofficial fan-made tool · Not affiliated with Sports Interactive, SEGA, or Football Manager.
        </span>
      </div>
    </footer>
  );

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <Fm27CalculatorClient seoFooter={seoFooter} />
    </>
  );
}
