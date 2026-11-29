import type { Metadata } from "next";
import Link from "next/link";
import { Fm27PersonalityClient } from "@/components/fm27/Fm27PersonalityClient";
import { siteName, siteUrl } from "@/lib/siteMetadata";

const pageTitle = "FM27 Personality & Media Handling Calculator — Hidden Attributes | FM Workbench";
const pageDescription =
  "Decode exact hidden Professionalism, Ambition, Pressure, Temperament, Loyalty, and Controversy ranges (1–20) from any FM27 or FM26 player personality and media handling style.";

export const metadata: Metadata = {
  title: { absolute: pageTitle },
  description: pageDescription,
  alternates: { canonical: "/fm27-personality-calculator" },
  openGraph: {
    type: "website",
    url: "/fm27-personality-calculator",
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
    name: "FM27 Personality & Hidden Attributes Decoder",
    applicationCategory: "GameApplication",
    operatingSystem: "Web",
    description: pageDescription,
    url: `${siteUrl}/fm27-personality-calculator`,
    isAccessibleForFree: true,
    creator: { "@type": "Organization", name: siteName, url: siteUrl }
  },
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "FM Workbench", item: `${siteUrl}/` },
      { "@type": "ListItem", position: 2, name: "FM27 Personality Decoder", item: `${siteUrl}/fm27-personality-calculator` }
    ]
  }
];

export default function Fm27PersonalityPage() {
  const seoFooter = (
    <footer className="iw-micro-foot">
      <p className="iw-micro-summary">
        Exact 40-personality priority cascade &amp; 9-flag media handling solver for Football Manager 27 &amp; FM26 — pair wonderkid scouting with our{" "}
        <Link href="/fm27-role-calculator">Dual-Phase Role Fit Calculator</Link> and{" "}
        <Link href="/fm27-research-lab">Engine Research Lab</Link>.
      </p>
      <div className="iw-micro-links">
        <nav aria-label="Footer navigation">
          <Link href="/">Coach Calculator</Link>
          <Link href="/fm27-staff-optimizer">Auto-Assign Squad</Link>
          <Link href="/fm27-best-coaches">Best Coaches (321)</Link>
          <Link href="/fm27-research-lab">Research Lab</Link>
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
      <Fm27PersonalityClient seoFooter={seoFooter} />
    </>
  );
}
