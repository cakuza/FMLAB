import type { Metadata } from "next";
import Link from "next/link";
import { Fm27TacticsClient } from "@/components/fm27/Fm27TacticsClient";
import { buildFaqJsonLd, Fm27SeoGuide, type SeoFaqItem } from "@/components/fm27/Fm27SeoGuide";
import { defaultOgImage, siteName, siteUrl } from "@/lib/siteMetadata";

const pageTitle = "FM27 Best Tactics, Formations & Dual-Phase Roles (27.1)";
const pageDescription =
  "Interactive Football Manager 27 tactics board: 8 dual-phase In-Possession & Out-of-Possession formation pairs (4-2-3-1, 4-2-4, 4-3-3, 3-4-2-1, 4-4-2, 5-1-2-2), exact team instruction tiles & FM24->FM27 role converter.";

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
    a: "In Football Manager 27 (27.1) and FM26 on PC, Console, and Touch, every tactic splits into two shapes—one In Possession (with 40 IP roles) and one Out of Possession (with 39 OOP roles)—plus phase-split Team Instruction tiles. Old Defend, Support, and Attack duties are removed."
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
    creator: { "@type": "Organization", name: siteName, url: siteUrl }
  },
  {
    "@context": "https://schema.org",
    "@type": "Dataset",
    name: "FM27 Dual-Phase Formation Pairs, Instruction Tiles & Legacy Role Translations",
    description: pageDescription,
    url: `${siteUrl}/fm27-best-tactics`,
    isAccessibleForFree: true,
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
          heading: "Designing Rest Defence Through Paired Formation Shapes",
          paragraphs: [
            "In Football Manager 27 (27.1), a formation is no longer a single static diagram tweaked with Defend, Support, and Attack duties. Every tactic runs two synchronized phases: an In-Possession shape defining passing lanes, width, and box occupation with the ball, and an Out-of-Possession shape governing pressing triggers, screening layers, and counter-attacking outlets the moment possession flips.",
            "Strong systems protect against direct counters before attacking moves finish. Pairing a 4-2-3-1 DM Wide attack with an Inside Full-Back tucking beside two centre-backs establishes a secure 3-2 rest-defence base behind a five-man frontline, then snaps cleanly into a compact 4-4-1-1 double-DM block whenever the opponent clears long."
          ]
        },
        {
          heading: "Translating Familiar FM24 Roles Into Verified FM27 Equivalents",
          paragraphs: [
            "Managers upgrading from FM24 often stall inside the tactics screen searching for legacy labels that changed names or split across phases. Mezzala maps to Channel Midfielder in possession paired with Pressing CM out of possession; Segundo Volante translates to a Box-to-Box Midfielder paired with Pressing DM inside a two-DM base; and Inverted Full-Back is now Inside Full-Back on the ball before defending wide out of possession.",
            "Remember that FM27 strictly locks several roles behind formation counts. You will not see Wide Centre-Back or Overlapping Centre-Back unless playing a back three, Box-to-Box Midfielder requires two defensive midfielders, and Splitting Outlet Centre-Forward unlocks strictly inside two-striker frontlines."
          ]
        },
        {
          heading: "Adapting High-Press Systems for Underdogs and Mobile Saves",
          paragraphs: [
            "An aggressive 4-2-4 Gegenpress thrives when your squad dominates Acceleration, Stamina, and Work Rate across the front line, yet it drains newly promoted or semi-professional squads quickly over winter fixtures. Dropping into a compact 4-4-2 Mid Block or 4-5-1 Away Low Block pairs direct passing into space with outlet forwards who punish high defensive lines without burning squad condition.",
            "If you play FM27 Mobile, borrow the In-Possession base shape, Mentality, and core Passing/Pressing instruction tiles from each blueprint directly inside Mobile's classic single-phase screen while reserving dual-phase Out-of-Possession pairs for PC, Console, and Touch."
          ]
        }
      ]}
      table={{
        caption: "FM27 Tactical Blueprints: In-Possession vs Out-of-Possession Shapes",
        headers: ["Tactic Blueprint", "IP -> OOP Shape Pair", "Core Match-Engine Focus"],
        rows: [
          ["4-2-3-1 Asymmetric Gegenpress (3-2-5 Build-Up)", "4-2-3-1 DM Wide -> 4-4-1-1 2 DM", "Inside Full-Back + AWB rest defence & high counter-press"],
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
