import type { Metadata } from "next";
import Link from "next/link";
import { Fm27ResearchLabClient } from "@/components/fm27/Fm27ResearchLabClient";
import { siteName, siteUrl } from "@/lib/siteMetadata";

const pageTitle = "FM27 Match Engine & Training Research Lab — 446k+ Match Data | FM Workbench";
const pageDescription =
  "Empirical Football Manager 27 data synthesized from 446,000+ simulated matches: attribute point elasticity by position, low-injury training & rest laws, and an interactive Tactical Effectiveness 4-bar diagnostic.";

export const metadata: Metadata = {
  title: { absolute: pageTitle },
  description: pageDescription,
  alternates: { canonical: "/fm27-research-lab" },
  openGraph: {
    type: "article",
    url: "/fm27-research-lab",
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
    "@type": "Article",
    headline: "FM27 Match Engine Attribute Elasticity, Training Laws & Tactical Effectiveness Diagnostic",
    description: pageDescription,
    author: { "@type": "Organization", name: siteName, url: siteUrl },
    publisher: { "@type": "Organization", name: siteName, url: siteUrl },
    datePublished: "2026-11-30T00:00:00+00:00",
    dateModified: "2026-11-30T00:00:00+00:00",
    mainEntityOfPage: `${siteUrl}/fm27-research-lab`
  },
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "FM Workbench", item: `${siteUrl}/` },
      { "@type": "ListItem", position: 2, name: "FM27 Engine Research Lab", item: `${siteUrl}/fm27-research-lab` }
    ]
  }
];

export default function Fm27ResearchLabPage() {
  const seoFooter = (
    <footer className="iw-micro-foot">
      <p className="iw-micro-summary">
        Empirical FM27 match-engine &amp; training lab — apply these findings directly in our{" "}
        <Link href="/fm27-role-calculator">Dual-Phase Role Fit Calculator</Link>,{" "}
        <Link href="/fm27-personality-calculator">Personality Decoder</Link>, and{" "}
        <Link href="/fm27-staff-optimizer">Auto-Assign Squad Optimizer</Link>.
      </p>
      <div className="iw-micro-links">
        <nav aria-label="Footer navigation">
          <Link href="/">Coach Calculator</Link>
          <Link href="/fm27-role-calculator">Dual-Phase Role Fit</Link>
          <Link href="/fm27-personality-calculator">Personality Decoder</Link>
          <Link href="/fm27-best-coaches">Best Coaches (321)</Link>
          <Link href="/methodology">Methodology</Link>
          <Link href="/privacy">Privacy</Link>
        </nav>
        <span>Unofficial fan-made research synthesis · Not affiliated with Sports Interactive or SEGA.</span>
      </div>
    </footer>
  );

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <Fm27ResearchLabClient seoFooter={seoFooter} />
    </>
  );
}
