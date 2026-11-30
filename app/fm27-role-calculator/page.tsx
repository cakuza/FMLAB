import type { Metadata } from "next";
import { Fm27PlayerRoleClient } from "@/components/fm27/Fm27PlayerRoleClient";
import { buildFaqJsonLd, Fm27SeoGuide, type SeoFaqItem } from "@/components/fm27/Fm27SeoGuide";
import { siteName, siteUrl } from "@/lib/siteMetadata";

const pageTitle = "FM27 Role Calculator — Dual-Phase In & Out of Possession Fit | FM Workbench";
const pageDescription =
  "Compare player attributes across all 40 In-Possession and 39 Out-of-Possession roles in Football Manager 27 and FM26 on FM's authentic 1–20 scale, with screenshot OCR and cross-position retraining.";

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
    a: "Introduced in FM26 and carried into FM27, tactics split every player's assignment into two phases: an In-Possession (IP) role governing movement and ball progression with the ball (40 unique roles), and an Out-of-Possession (OOP) role governing pressing, screening, or counter-outlet positioning without the ball (39 unique roles)."
  },
  {
    q: "How are the 1–20 role scores calculated on this page?",
    a: "Football Manager does not use role percentages. Instead, each In-Possession role highlights Key attributes and Preferable attributes on FM's 1–20 scale (ranked by exact Key Avg and 3× Key + 1× Preferable weighted average), while specialist Out-of-Possession roles highlight focused 2–8 Key defensive or outlet attributes."
  },
  {
    q: "Can I scan a player screenshot instead of typing 36 numbers?",
    a: "Yes. Click Scan Screenshot / Import (or press Ctrl+V anywhere on the page after snipping a player's 1–20 attribute columns) to read Technical, Mental, and Physical numbers locally in your browser, or import an exported squad table (.html / .csv from FM View Exporter or FM24)."
  },
  {
    q: "How do I check if a wonderkid fits better at another pitch position?",
    a: "Inside the right-hand Dual-Phase Pairing panel, click All 7 Pos ▾ to compare your player's best In-Possession + Out-of-Possession 1–20 averages across all seven outfield slots (DC, FB/WB, DM, MC, AMC, W/MLR, ST)."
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
      kicker="Dual-Phase Tactical Reference (40 IP + 39 OOP)"
      heading="FM27 Dual-Phase Roles & Common Pairings by Pitch Slot"
      table={{
        caption: "FM27 In-Possession & Out-of-Possession Role Counts by Pitch Slot",
        headers: ["Pitch Slot", "Available Roles", "Example In-Possession Role", "Complementary Out-of-Possession Role"],
        rows: [
          ["GK", "3 IP · 3 OOP", "Ball-Playing Goalkeeper", "Sweeper Keeper (Rushing Out + Anticipation + Decisions)"],
          ["DC", "6 IP · 6 OOP", "Ball-Playing CB / Wide CB (Back-3)", "Covering CB (Pace + Anticipation + Marking) or Stopping CB"],
          ["FB / WB", "6 IP · 6 OOP", "Playmaking WB / Advanced WB", "Pressing WB (Work Rate + Aggression) or Holding FB"],
          ["DM", "5 IP · 5 OOP", "Deep-Lying Playmaker / Box-to-Box (2 DMs)", "Screening DM (Positioning + Concentration + Marking) or Pressing DM"],
          ["MC", "6 IP · 4 OOP", "Midfield Playmaker / Channel Midfielder", "Pressing CM or Wide Covering CM"],
          ["AMC", "5 IP · 4 OOP", "Second Striker / Channel Midfielder", "Central Outlet AM (Off The Ball + Decisions) or Tracking AM"],
          ["W / MLR", "6 IP · 7 OOP", "Inside Forward / Wide Forward", "Wide Outlet Winger (Off The Ball + Pace) or Tracking Winger"],
          ["ST", "6 IP · 4 OOP", "Channel Forward / Centre Forward", "Splitting Outlet CF (2 STs) or Tracking CF"]
        ]
      }}
      faqs={FAQS}
      clusterLinks={[
        {
          href: "/fm27-research-lab",
          badge: "Sim Studies",
          title: "FM27 Meta & Training Guide",
          desc: "Check published Fm-Match-Lab positional attribute impact and weekly training setup."
        },
        {
          href: "/fm27-personality-calculator",
          badge: "Wonderkid Vet",
          title: "Personality & Hidden Pro Decoder",
          desc: "Confirm hidden Professionalism & Ambition before retraining a player's position."
        },
        {
          href: "/",
          badge: "Training Stars",
          title: "FM27 Coach Star Calculator",
          desc: "Check 0.5★–5.0★ coaching assignments to develop your player's key attributes."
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
