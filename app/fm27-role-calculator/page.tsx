import type { Metadata } from "next";
import Link from "next/link";
import { Fm27PlayerRoleClient } from "@/components/fm27/Fm27PlayerRoleClient";
import { buildFaqJsonLd, Fm27SeoGuide, type SeoFaqItem } from "@/components/fm27/Fm27SeoGuide";
import { defaultOgImage, siteName, siteUrl } from "@/lib/siteMetadata";

const pageTitle = "FM27 Player Role Calculator — In & Out of Possession | FM Workbench";
const pageDescription =
  "Compare player stats across all 40 In-Possession and 39 Out-of-Possession roles in FM27 & FM26 on FM's 1–20 scale with screenshot scan.";

export const metadata: Metadata = {
  title: { absolute: pageTitle },
  description: pageDescription,
  alternates: { canonical: "/fm27-role-calculator" },
  openGraph: {
    type: "website",
    url: "/fm27-role-calculator",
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
    q: "How do In-Possession and Out-of-Possession roles work in FM27?",
    a: "Introduced in FM26 and carried into FM27, tactics split every player's assignment into two phases: an In-Possession (IP) role governing movement and ball progression with the ball (40 unique roles), and an Out-of-Possession (OOP) role governing pressing, screening, or counter-outlet positioning without the ball (39 unique roles)."
  },
  {
    q: "How are the 1–20 role scores calculated on this page?",
    a: "Football Manager does not use role percentages. Instead, each In-Possession role highlights Key attributes and Preferable attributes on FM's 1–20 scale (giving primary weight to Key attributes alongside Preferable attributes), while specialist Out-of-Possession roles average their highlighted Key defensive or outlet attributes."
  },
  {
    q: "Can I scan a player screenshot instead of typing 36 numbers?",
    a: "Yes. Click Scan Screenshot / Import (or press Ctrl+V anywhere on the page after snipping a player's 1–20 attribute columns) to read Technical, Mental, and Physical numbers locally in your browser, or import an exported .html / .csv squad table."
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
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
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
      heading="Matching Squad Profiles to Dual-Phase Tactical Roles"
      sections={[
        {
          heading: "How Dual-Phase Roles Replace Classic Duty Labels",
          paragraphs: [
            "Football Manager 27 keeps the dual-phase tactical architecture introduced in FM26, replacing legacy Defend, Support, and Attack duties with separate In-Possession (40 roles) and Out-of-Possession (39 roles) assignments. A single player can now operate as an Inside Full-Back stepping into a back three on the ball while reverting to a wide Pressing or Holding Full-Back immediately upon turnover.",
            "Evaluating players solely by their familiar green role star circle misses half the picture. A midfielder who looks ideal as a Midfield Playmaker in possession can become a liability without the ball if Anticipation, Positioning, Work Rate, and Acceleration lag behind what your Out-of-Possession pressing role demands."
          ]
        },
        {
          heading: "Spotting Hidden Retraining Wins Across Seven Positions",
          paragraphs: [
            "Take a pacey academy right-back with strong Dribbling, Off The Ball, Acceleration, and Finishing, yet weak Marking and Jumping Reach. On a traditional back-four template, that player drags down defensive aerial stability. Checking all seven outfield slots reveals a higher combined dual-phase fit as an Advanced Wing-Back or Inside Forward paired with a Tracking Winger assignment out of possession.",
            "Comparing Key and Preferable averages on FM's authentic 1–20 scale avoids misleading composite percentages. You see the exact technical, mental, and physical shortfalls preventing a prospect from jumping from a backup rotation option to a reliable European starter before committing a full season of individual focus training."
          ]
        },
        {
          heading: "Respecting Shape Locks Inside Your Tactics Creator",
          paragraphs: [
            "Several specialist FM27 roles appear only inside matching base formations. Box-to-Box Midfielder, Box-to-Box Playmaker, Pressing DM, and Wide Covering DM require a double-pivot two-DM foundation; Wide Centre-Back and Overlapping Centre-Back require a back three; and Splitting Outlet Centre-Forward appears strictly inside two-striker shapes.",
            "Checking role fit alongside your intended formation pair ensures you never recruit an expensive marquee signing for a role your tactical block cannot actually unlock on matchday."
          ]
        }
      ]}
      table={{
        caption: "FM27 In-Possession & Out-of-Possession Roles by Pitch Slot",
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
      summaryNote={
        <>
          Scores player attributes across all 40 In-Possession and 39 Out-of-Possession roles on Football Manager&apos;s authentic 1–20 Key &amp; Preferable scale — pair with our{" "}
          <Link href="/fm27-ca-calculator">CA &amp; Meta Score Calculator</Link> and{" "}
          <Link href="/fm27-in-out-of-possession-roles-guide">FM27 Dual-Phase Roles Guide</Link> for rest-defence and retraining pairings.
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
      <Fm27PlayerRoleClient seoFooter={seoFooter} />
    </>
  );
}
