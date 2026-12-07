import type { Metadata } from "next";
import Link from "next/link";
import { Fm27CoachesClient } from "@/components/fm27/Fm27CoachesClient";
import { buildFaqJsonLd, Fm27SeoGuide, type SeoFaqItem } from "@/components/fm27/Fm27SeoGuide";
import { defaultOgImage, siteName, siteUrl } from "@/lib/siteMetadata";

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
    description: pageDescription,
    images: [defaultOgImage]
  },
  twitter: {
    card: "summary_large_image",
    title: pageTitle,
    description: pageDescription,
    images: [defaultOgImage.url]
  }
};

const BEST_COACHES_FAQS: SeoFaqItem[] = [
  {
    q: "Who are the best free agent coaches in Football Manager 27?",
    a: "Top unattached coaches at the start of FM27 include Ulf Häfelinger, Holger Broich, Mário Monteiro, and Scott Piri (5.0★ Fitness), Pepe (5.0★ Defending Tactical), Víctor Valdés and Adriano Bonaiuti (4.5★ Goalkeeping), and Rodolfo Borrell and Daniele Baldini (4.5★ multi-role outfield specialists)."
  },
  {
    q: "How many coaches do I need for 4.5★ to 5.0★ training across all 9 categories?",
    a: "Assigning one dedicated lead specialist to each of the 9 FM27 training categories (6 outfield Tactical/Technical slots, Goalkeeping, Fitness, and Set Pieces) prevents workload dilution and maximizes training star quality."
  },
  {
    q: "Why don't some listed coaches appear in my FM27 staff search?",
    a: "Staff availability depends on your save's loaded nations and database size (Small, Medium, or Large). Loading major European and South American leagues or using a Large custom database unlocks the full 321-coach pool."
  },
  {
    q: "How do I quickly sign a coach from this table in FM27?",
    a: "Filter by your weakest training zone or toggle Free Agents Only, click the copy button beside any coach's name, and paste directly into the FM27 top search bar (Ctrl+F / Cmd+F) to offer a contract."
  }
];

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
  },
  buildFaqJsonLd(BEST_COACHES_FAQS)
];

export default function Fm27BestCoachesPage() {
  const seoFooter = (
    <>
      <Fm27SeoGuide
        faqGroupId="best-coaches"
        heading="FM27 5-Star Coaching Categories & Common Questions"
        table={{
          caption: "FM27 Top Free-Agent & Club Specialists by Training Zone",
          headers: ["Training Zone", "Notable Free-Agent Targets (€0 Compensation)", "Top Club-Contracted Specialists"],
          rows: [
            ["Defending", "Pepe (5.0★), Daniele Baldini (4.5★), Nélson Morgado (4.5★)", "Giuseppe Baresi (5.0★ · Inter), Mario Cecchi (4.0★)"],
            ["Possession", "Rodolfo Borrell (4.5★), Gilberto Andrade (4.5★), Jorge Rosário (4.5★)", "Nate Weiss (4.5★ · Stuttgart), Aaron Danks (4.0★)"],
            ["Attacking", "Rodolfo Borrell (4.5★), Federico Higuaín (4.0★), Graeme Jones (4.0★)", "Augusto Gama (4.5★ · Rio Ave), Steve Holland (4.0★)"],
            ["Fitness", "Ulf Häfelinger (5.0★), Holger Broich (5.0★), Scott Piri (5.0★)", "Lorenzo Buenaventura (5.0★), Pedro Gómez (5.0★)"],
            ["Goalkeeping", "Víctor Valdés (4.5★), Adriano Bonaiuti (4.5★), Marco Savorani (4.5★)", "Claudio Filippi (5.0★), José Ramón De La Fuente (5.0★)"],
            ["Set Pieces", "Daniele Baldini (4.0★), Aaron Briggs (4.0★), Rodrigo Caio (4.0★)", "Nicolas Jover (4.5★ · Arsenal), Aaron Danks (4.5★)"]
          ]
        }}
        faqs={BEST_COACHES_FAQS}
      />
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
    </>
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
