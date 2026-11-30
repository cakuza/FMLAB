import type { Metadata } from "next";
import Link from "next/link";
import { Fm27CoachesClient } from "@/components/fm27/Fm27CoachesClient";
import { siteName, siteUrl } from "@/lib/siteMetadata";

const pageTitle = "FM27 Best Coaches — 5-Star Staff & Free Agents DB | FM Workbench";
const pageDescription =
  "Scout 321 verified 4.0★–5.0★ Football Manager 27 coaches across all 9 training roles, including 95 free agents, weekly wages, and 1-click search copy.";

export const metadata: Metadata = {
  title: { absolute: pageTitle },
  description: pageDescription,
  alternates: { canonical: "/fm27-best-coaches" },
  openGraph: {
    type: "website",
    url: "/fm27-best-coaches",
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
    "@type": "Dataset",
    name: "Football Manager 27 Best Coaches Database (321 Specialists)",
    description: pageDescription,
    url: `${siteUrl}/fm27-best-coaches`,
    isAccessibleForFree: true,
    license: "https://creativecommons.org/licenses/by-nc/4.0/",
    creator: { "@type": "Organization", name: siteName, url: siteUrl }
  },
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "FM Workbench", item: `${siteUrl}/` },
      { "@type": "ListItem", position: 2, name: "FM27 Best Coaches", item: `${siteUrl}/fm27-best-coaches` }
    ]
  }
];

export default function Fm27BestCoachesPage() {
  const seoFooter = (
    <footer className="iw-micro-foot">
      <p className="iw-micro-summary">
        Curated Football Manager 27 database of 321 verified 4.0★–5.0★ specialist coaches and 95 free agents — evaluate custom regens in the{" "}
        <Link href="/">FM27 Coach Calculator</Link> or read our{" "}
        <Link href="/fm26-coach-star-ratings-guide">Star Ratings Guide</Link>.
      </p>
      <div className="iw-micro-links">
        <nav aria-label="Footer navigation">
          <Link href="/">Coach Calculator</Link>
          <Link href="/fm27-staff-optimizer">Auto-Assign Staff</Link>
          <Link href="/fm27-staff-calculator">Scout, Physio &amp; HoYD</Link>
          <Link href="/fm27-personality-calculator">Personality Decoder</Link>
          <Link href="/fm27-role-calculator">Player Role Fit</Link>
          <Link href="/fm27-research-lab">Meta &amp; Training Guide</Link>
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
      <Fm27CoachesClient
        initialMode="coaches"
        h1Title="FM27 Best Coaches"
        seoFooter={seoFooter}
      />
    </>
  );
}
