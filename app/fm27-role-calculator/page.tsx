import type { Metadata } from "next";
import { Fm27PlayerRoleClient } from "@/components/fm27/Fm27PlayerRoleClient";
import { buildFaqJsonLd, Fm27SeoGuide, type SeoFaqItem } from "@/components/fm27/Fm27SeoGuide";
import { siteName, siteUrl } from "@/lib/siteMetadata";

const pageTitle = "FM27 Role Calculator — Dual-Phase In & Out of Possession Fit | FM Workbench";
const pageDescription =
  "Calculate player suitability across all 40 In-Possession and 39 Out-of-Possession roles in Football Manager 27 and FM26, with FM27 word-band support, screenshot OCR, and cross-position retraining.";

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

const FAQS: SeoFaqItem[] = [
  {
    q: "How do In-Possession and Out-of-Possession roles work in FM27?",
    a: "Introduced in FM26 and refined in FM27, tactics split every player's assignment into two phases: an In-Possession (IP) role governing movement and ball progression when your team has the ball (40 roles), and an Out-of-Possession (OOP) role governing pressing, screening, or counter-outlet positioning without the ball (39 roles)."
  },
  {
    q: "What is the difference between Official Fit and + Engine Meta mode?",
    a: "Official Fit calculates the exact weighted suitability using Sports Interactive's highlighted Key (3× weight) and Preferred (1× weight) attributes for each role. Switching to + Engine Meta blends 72% Official Role Fit with 28% empirical match-engine athleticism (Pace, Acceleration, Jumping Reach, Stamina, and GK Agility/Reflexes) so slow technical players aren't overrated in high-tempo systems."
  },
  {
    q: "Can I use FM27 word bands or paste a player screenshot instead of typing 36 numbers?",
    a: "Yes. Switch the top toggle to Words (FM27) if you play without a numeric skin, or click Scan Screenshot / .html (or press Ctrl+V anywhere on the page) to read a player's Technical, Mental, and Physical columns automatically in your browser."
  },
  {
    q: "How do I check if a wonderkid should be retrained to a new position?",
    a: "Inside the right-hand Dual-Phase Pairing panel, click All 7 Pos ▾ to open the Cross-Position Retrain Finder. It scores your player across every outfield slot (DC, FB/WB, DM, MC, AMC, W/MLR, ST) simultaneously and alerts you whenever another position yields a higher dual-phase synergy."
  }
];

const structuredData = [
  {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "FM27 Dual-Phase Player Role Calculator (79 Roles)",
    alternateName: [
      "FM27 Player Role Suitability Calculator",
      "FM27 In Possession Out of Possession Role Guide",
      "FM26 Dual-Phase Role Calculator"
    ],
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
  },
  buildFaqJsonLd(FAQS)
];

export default function Fm27RoleCalculatorPage() {
  const seoFooter = (
    <Fm27SeoGuide
      faqGroupId="roles"
      kicker="Dual-Phase Tactical Architecture (40 IP + 39 OOP)"
      heading="Find Every Player's Best In-Possession & Out-of-Possession Role Pairing in FM27"
      lead="Legacy Football Manager role calculators still score discontinued FM24 roles with Attack/Support/Defend duties. FM Workbench evaluates all 79 modern FM26/FM27 Dual-Phase roles across all 8 pitch slots — including formation-locked roles such as Overlapping CB (Back-3), Box-to-Box Playmaker (2 DMs), and Splitting Outlet Striker (2 STs)."
      whyItMattersTitle="Why Dual-Phase Pairing & Wonderkid Retraining Win Titles"
      whyItMattersParagraphs={[
        "A winger with 18 Pace, 17 Off The Ball, and 9 Work Rate thrives as a Wide Forward in possession (82%+) yet tanks pressing cohesion if assigned as a Tracking Winger out of possession. Pairing Wide Forward (IP) with Wide Outlet Winger (OOP) turns his low defensive work rate into a lethal transition weapon.",
        "Equally powerful is positional retraining: central midfielders with 15+ Tackling, Passing, Vision, and Acceleration frequently score 6–9% higher retrained as an Inside or Playmaking Wing-Back — a hidden edge our 7-Position Retrain Finder surfaces automatically."
      ]}
      steps={[
        {
          step: "01",
          title: "Scan Screenshot, Drop .html, or Pick Words",
          detail: "Press Ctrl+V with a player screenshot, import an FM Ctrl+P (.html) export, or toggle Words (FM27) vs. 1–20 Numbers."
        },
        {
          step: "02",
          title: "Compare Official vs. + Engine Meta",
          detail: "Inspect Key (green) and Preferred (slate) highlights for both In-Possession and Out-of-Possession phases."
        },
        {
          step: "03",
          title: "Check All 7 Outfield Positions",
          detail: "Expand All 7 Pos ▾ to spot versatile wonderkids who jump a full tier when retrained to WB, DM, or AMC."
        }
      ]}
      table={{
        caption: "FM27 Dual-Phase Role Count & High-Impact Pairings by Pitch Slot",
        headers: ["Pitch Slot", "Roles", "Meta In-Possession Role", "Complementary Out-of-Possession Role"],
        rows: [
          ["GK", "3 IP · 3 OOP", "Ball-Playing Goalkeeper", "Sweeper Keeper (High Line)"],
          ["DC", "6 IP · 6 OOP", "Ball-Playing CB / Wide CB (Back-3)", "Covering CB (Pace 15+) or Stopping CB"],
          ["FB / WB", "6 IP · 6 OOP", "Playmaking WB / Advanced WB", "Pressing Wing-Back or Holding FB"],
          ["DM", "5 IP · 5 OOP", "Deep-Lying Playmaker / Box-to-Box (2 DMs)", "Screening DM or Pressing DM"],
          ["MC", "5 IP · 4 OOP", "Midfield Playmaker / Attacking Mid", "Pressing Central Midfielder"],
          ["AMC", "5 IP · 4 OOP", "Second Striker / Channel Midfielder", "Central Outlet AM or Tracking AM"],
          ["W / MLR", "6 IP · 7 OOP", "Inside Forward / Wide Forward", "Wide Outlet Winger or Tracking Winger"],
          ["ST", "6 IP · 4 OOP", "Channel Forward / Centre Forward", "Splitting Outlet CF (2 STs) or Tracking CF"]
        ]
      }}
      faqs={FAQS}
      clusterLinks={[
        {
          href: "/fm27-research-lab",
          badge: "446k Match Data",
          title: "FM27 Match Engine Research Lab",
          desc: "See the exact league-point value of Pace, Acceleration, Jumping Reach, and Dribbling by position."
        },
        {
          href: "/fm27-personality-calculator",
          badge: "Wonderkid Vet",
          title: "Personality & Hidden Pro Decoder",
          desc: "Confirm hidden Professionalism & Ambition before spending 6 months retraining a player's position."
        },
        {
          href: "/",
          badge: "Training Stars",
          title: "FM27 Coach Star Calculator",
          desc: "Build 4.5★–5.0★ Attacking, Possession, and Fitness coaching so role retraining finishes fast."
        }
      ]}
    />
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
