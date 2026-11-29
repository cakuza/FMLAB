import type { Metadata } from "next";
import Link from "next/link";
import { Fm27PlayerRoleClient } from "@/components/fm27/Fm27PlayerRoleClient";
import { siteName, siteUrl } from "@/lib/siteMetadata";

const pageTitle = "FM27 Role Calculator — Dual-Phase In & Out of Possession Fit | FM Workbench";
const pageDescription =
  "Calculate player suitability across all 40 In-Possession and 39 Out-of-Possession roles in Football Manager 27 and FM26, with optional Match Engine elasticity weighting.";

export const metadata: Metadata = {
  title: { absolute: pageTitle },
  description: pageDescription,
  alternates: { canonical: "/fm27-role-calculator" },
  openGraph: {
    type: "website",
    url: "/fm27-role-calculator",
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
    name: "FM27 Dual-Phase Player Role Calculator (79 Roles)",
    applicationCategory: "GameApplication",
    operatingSystem: "Web",
    description: pageDescription,
    url: `${siteUrl}/fm27-role-calculator`,
    isAccessibleForFree: true,
    creator: { "@type": "Organization", name: siteName, url: siteUrl }
  },
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "FM Workbench", item: `${siteUrl}/` },
      { "@type": "ListItem", position: 2, name: "FM27 Dual-Phase Role Calculator", item: `${siteUrl}/fm27-role-calculator` }
    ]
  }
];

export default function Fm27RoleCalculatorPage() {
  const seoFooter = (
    <footer className="iw-micro-foot">
      <p className="iw-micro-summary">
        Complete 40 In-Possession &amp; 39 Out-of-Possession role suitability calculator for FM27 &amp; FM26 — pair role scouting with our{" "}
        <Link href="/fm27-personality-calculator">Personality Decoder</Link> and{" "}
        <Link href="/fm27-research-lab">Match Engine Research Lab</Link>.
      </p>
      <div className="iw-micro-links">
        <nav aria-label="Footer navigation">
          <Link href="/">Coach Calculator</Link>
          <Link href="/fm27-personality-calculator">Personality Decoder</Link>
          <Link href="/fm27-research-lab">Research Lab</Link>
          <Link href="/fm27-best-coaches">Best Coaches (321)</Link>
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
      <Fm27PlayerRoleClient seoFooter={seoFooter} />
    </>
  );
}
