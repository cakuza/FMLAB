import type { Metadata } from "next";
import Link from "next/link";
import { Fm27TacticsClient } from "@/components/fm27/Fm27TacticsClient";
import { buildFaqJsonLd, Fm27SeoGuide, type SeoFaqItem } from "@/components/fm27/Fm27SeoGuide";
import { defaultOgImage, siteName, siteUrl } from "@/lib/siteMetadata";

const pageTitle = "FM27 Best Tactics, Formations & Dual-Phase Roles (27.2)";
const pageDescription =
  "FM27 tactics board (Patch 27.2): 8 dual-phase IP & OOP formations (4-2-3-1, 3-4-2-1, 4-3-3, 4-2-4, 4-4-2), team instructions & FM24 to FM27 role converter.";

export const metadata: Metadata = {
  title: { absolute: pageTitle },
  description: pageDescription,
  alternates: { canonical: "/fm27-best-tactics" },
  openGraph: {
    type: "website",
    url: "/fm27-best-tactics",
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

const FAQS: SeoFaqItem[] = [
  {
    q: "How do FM27 Best Tactics work differently from older Football Manager editions?",
    a: "In Football Manager 27 (Patch 27.2) and FM26 on PC, Console, and Touch, every tactic splits into two shapes—one In Possession (with 40 IP roles) and one Out of Possession (with 39 OOP roles)—plus phase-split Team Instruction tiles. Old Defend, Support, and Attack duties are removed."
  },
  {
    q: "Why are roles like Box-to-Box Midfielder or Wide Centre-Back missing from my tactics dropdown?",
    a: "FM27 enforces strict shape locks per position: Box-to-Box Midfielder, Box-to-Box Playmaker, Pressing DM, and Wide Covering DM require a 2-DM base; Wide CB and Overlapping CB require a Back-3; Splitting Outlet AMC requires 2 AMCs; and Splitting Outlet CF requires 2 strikers."
  },
  {
    q: "What is the best underdog counter-attack tactic in FM27?",
    a: "Use a Compact 4-4-2 Direct Counter-Attack (Mid/Low Block OOP, More Direct + Pass Into Space IP, Target Forward + Channel Forward) or a 4-5-1 Away Giant-Killer (Dropping DM + Wide Outlet Winger) to punish high defensive lines without burning squad stamina."
  },
  {
    q: "What are Mezzala, Segundo Volante, and Inverted Full-Back called in FM27?",
    a: "Mezzala translates to Channel Midfielder (paired with Pressing CM OOP), Segundo Volante maps to Box-to-Box Midfielder + Pressing DM inside a 2-DM setup, and Inverted Full-Back is now Inside Full-Back IP while reverting to Full-Back wide out of possession."
  },
  {
    q: "Do these FM27 tactics also apply to FM27 Mobile?",
    a: "Yes—take the In-Possession base formation, Mentality, and Passing/Pressing instructions from each blueprint for FM27 Mobile's classic single-phase tactics screen, while PC/Console/Touch managers apply both the IP and OOP shapes."
  },
  {
    q: "What changed in the FM27 Patch 27.2 match engine for tactics and roles?",
    a: "Patch 27.2 keeps Defensive Midfielders deeper during attacking phases, reduces uninstructed long shots, improves wide-player far-post runs and runs in behind, fixes Full-Backs dropping behind the line on counters, tones down aggressive default Wing-Back pressing out of possession, and unlocks extra Inside Wing-Back player instructions."
  }
];

const structuredData = [
  {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "FM27 Best Tactics & Dual-Phase Formation Explorer",
    applicationCategory: "GameApplication",
    operatingSystem: "Web",
    description: pageDescription,
    url: `${siteUrl}/fm27-best-tactics`,
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    creator: { "@type": "Organization", name: siteName, url: siteUrl }
  },
  {
    "@context": "https://schema.org",
    "@type": "Dataset",
    name: "FM27 Dual-Phase Formation Pairs, Instruction Tiles & Legacy Role Translations",
    description: pageDescription,
    url: `${siteUrl}/fm27-best-tactics`,
    isAccessibleForFree: true,
    license: `${siteUrl}/terms`,
    creator: { "@type": "Organization", name: siteName, url: siteUrl }
  },
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "FM Workbench", item: `${siteUrl}/` },
      { "@type": "ListItem", position: 2, name: "Best Tactics & Shapes (8)", item: `${siteUrl}/fm27-best-tactics` }
    ]
  },
  buildFaqJsonLd(FAQS)
];

export default function Fm27BestTacticsPage() {
  const seoFooter = (
    <Fm27SeoGuide
      faqGroupId="best-tactics"
      heading="FM27 Dual-Phase Tactical Archetypes & Shape Pairs"
      sections={[
        {
          heading: "Rest Defence & Patch 27.2 Match-Engine Positioning",
          paragraphs: [
            "Every FM27 tactic pairs an In-Possession shape for attacking lanes with an Out-of-Possession shape for pressing layers. In Patch 27.2, Defensive Midfielders stay noticeably deeper during attacks and Full-Backs hold the proper line against counters, stabilizing 3-2 rest defence inside 4-2-3-1 and 4-3-3 systems.",
            "Wide players now attack the far post and run in behind more reliably, while uninstructed long shots drop and Inside Wing-Backs gain extra player instructions. Out of possession, Wing-Backs press less aggressively unless explicitly instructed—cutting exposed flanks behind aggressive pressing systems."
          ]
        },
        {
          heading: "Translating FM24 Roles Into FM27 Equivalents",
          paragraphs: [
            "Managers upgrading from FM24 often hunt for legacy labels that split across phases. Mezzala maps to Channel Midfielder IP paired with Pressing CM OOP, Segundo Volante maps to Box-to-Box Midfielder + Pressing DM inside a 2-DM pivot, and Inverted Full-Back is now Inside Full-Back IP.",
            "FM27 strictly locks key roles behind formation counts: Wide and Overlapping Centre-Backs require a back three, Box-to-Box Midfielder requires two defensive midfielders, and Splitting Outlet Centre-Forward unlocks only inside two-striker frontlines."
          ]
        },
        {
          heading: "Adapting High-Press Shapes for Underdogs & Mobile",
          paragraphs: [
            "An aggressive 4-2-4 Gegenpress dominates when your squad leads on Acceleration, Stamina, and Work Rate, yet drains semi-pro squads over congested weeks. Switch to a compact 4-4-2 Mid Block or 4-5-1 Away Low Block to spring counters without burning squad condition.",
            "On FM27 Mobile, copy the In-Possession base formation, Mentality, and core Passing/Pressing tiles into the single-phase screen while PC, Console, and Touch managers apply both paired IP and OOP shapes."
          ]
        }
      ]}
      table={{
        caption: "FM27 Tactical Blueprints: In-Possession vs Out-of-Possession Shapes",
        headers: ["Tactic Blueprint", "IP -> OOP Shape Pair", "Core Match-Engine Focus"],
        rows: [
          ["4-2-3-1 Asymmetric Gegenpress (3-2-5 Build-Up)", "4-2-3-1 DM Wide -> 4-4-1-1 2 DM", "Inside Full-Back + Advanced Wing-Back rest defence & high counter-press"],
          ["4-2-4 Front-Four Pin & Speed Press", "4-2-4 DM Wide -> 4-2-2-2 DM Wide", "Pins back 4 while Inside Wing-Back stabilizes 2-DM central pivot"],
          ["4-3-3 Control Possession (3-2-5 Build-Up)", "4-3-3 DM Wide -> 4-1-4-1 DM", "Lone DLP + half-space #8s breaking stubborn low blocks"],
          ["3-4-2-1 Back-Three Box-Midfield Overload", "3-4-2-1 DM AM -> 5-2-2-1 DM WB", "2 DMs + 2 AMCs box overload with Wide CB recovery"],
          ["4-4-2 Narrow Diamond Half-Back Overload", "4-4-2 Diamond Narrow -> 4-1-3-2 DM", "Dropping Half-Back splits CBs so both Wing-Backs provide width"],
          ["4-4-2 Compact Direct Underdog Counter", "4-4-2 -> 4-4-2 Mid Block", "Target Forward knockdowns + Channel Forward counter sprints"],
          ["5-1-2-2 (3-5-2) Wing-Play & Target Pair", "5-1-2-2 DM WB -> 5-3-2 Mid Block", "Overlapping CB + Wing-Backs delivering early crosses to twin strikers"],
          ["4-3-3 / 4-5-1 Away Low-Block Counter", "4-3-3 DM Wide -> 4-5-1 Low Block", "Dropping DM shields the box while Wide Outlet Winger springs counters"]
        ]
      }}
      faqs={FAQS}
      summaryNote={
        <>
          Built on FM27&apos;s verified 40 In-Possession and 39 Out-of-Possession role model — verify individual 1–20 player suitability in{" "}
          <Link href="/fm27-role-calculator">Player Role Fit</Link>, read athletic thresholds in{" "}
          <Link href="/fm27-research-lab">Meta &amp; Training Guide</Link>, or match clubs in{" "}
          <Link href="/fm27-teams-to-manage">Teams &amp; Save Ideas (34)</Link>.
        </>
      }
    />
  );

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <Fm27TacticsClient seoFooter={seoFooter} />
    </>
  );
}
