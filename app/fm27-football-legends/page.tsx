import type { Metadata } from "next";
import Link from "next/link";
import { Fm27CoachesClient } from "@/components/fm27/Fm27CoachesClient";
import { siteName, siteUrl } from "@/lib/siteMetadata";

const pageTitle = "FM27 Football Legends — Signable Ex-Player Coaches | FM Workbench";
const pageDescription =
  "Hire 32 verified former football stars as first-team coaches in Football Manager 27, including 17 free agents such as Pepe, Ruud van Nistelrooij, Pablo Aimar, and Ashley Cole.";

export const metadata: Metadata = {
  title: { absolute: pageTitle },
  description: pageDescription,
  alternates: { canonical: "/fm27-football-legends" },
  openGraph: {
    type: "website",
    url: "/fm27-football-legends",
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
    name: "Football Manager 27 Signable Football Legends Staff Database",
    description: pageDescription,
    url: `${siteUrl}/fm27-football-legends`,
    isAccessibleForFree: true,
    license: "https://creativecommons.org/licenses/by-nc/4.0/",
    creator: { "@type": "Organization", name: siteName, url: siteUrl }
  },
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "FM Workbench", item: `${siteUrl}/` },
      { "@type": "ListItem", position: 2, name: "FM27 Football Legends", item: `${siteUrl}/fm27-football-legends` }
    ]
  }
];

export default function Fm27FootballLegendsPage() {
  const seoFooter = (
    <footer className="iw-micro-foot">
      <p className="iw-micro-summary">
        Football Manager 27 directory of 32 verified, signable former players (including 17 free-agent coaches) — open verified profiles in the{" "}
        <Link href="/">FM27 Coach Calculator</Link> or browse{" "}
        <Link href="/fm27-best-coaches">321 Best Coaches</Link>.
      </p>
      <div className="iw-micro-links">
        <nav aria-label="Footer navigation">
          <Link href="/">Coach Calculator</Link>
          <Link href="/fm27-staff-optimizer">Auto-Assign Staff</Link>
          <Link href="/fm27-staff-calculator">Scout, Physio &amp; HoYD</Link>
          <Link href="/fm27-personality-calculator">Personality Decoder</Link>
          <Link href="/fm27-role-calculator">Player Role Fit</Link>
          <Link href="/fm27-research-lab">Meta &amp; Training Guide</Link>
          <Link href="/fm27-best-coaches">Best Coaches (321)</Link>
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
        initialMode="legends"
        h1Title="FM27 Football Legends"
        seoFooter={seoFooter}
      />
    </>
  );
}
