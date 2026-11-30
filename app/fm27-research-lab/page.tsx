import type { Metadata } from "next";
import { Fm27ResearchLabClient } from "@/components/fm27/Fm27ResearchLabClient";
import { buildFaqJsonLd, Fm27SeoGuide, type SeoFaqItem } from "@/components/fm27/Fm27SeoGuide";
import { siteName, siteUrl } from "@/lib/siteMetadata";

const pageTitle = "FM27 Meta Attributes, Weekly Training & 4-Gauge Guide | FM Workbench";
const pageDescription =
  "Verbatim match-engine attribute findings from Fm-Match-Lab's 220,000+ controlled Football Manager simulations (Studies 01–14), FM27 Training Intensity setup, and the 4-Gauge Tactical Effectiveness guide.";

export const metadata: Metadata = {
  title: { absolute: pageTitle },
  description: pageDescription,
  alternates: { canonical: "/fm27-research-lab" },
  openGraph: {
    type: "website",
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

const FAQS: SeoFaqItem[] = [
  {
    q: "Which player attributes gain the most league points in controlled Football Manager simulations?",
    a: "In Fm-Match-Lab's open dataset (Study 01 across 32,700 whole-squad matches and Study 13b across 50,000 single-position matches), Acceleration, Pace, Jumping Reach, and Stamina generate the largest league-point gains per +1 attribute point, followed by Anticipation, Concentration, Balance, and Dribbling. On Goalkeepers, Agility (+0.58 pts / +1) and Reflexes (+0.50 pts / +1) dominate."
  },
  {
    q: "Why does Pace outperform Finishing on Strikers in single-slot tests?",
    a: "In Study 13b (50,000 matches), +1 Pace on a Striker adds +0.21 league points per 38-match season and +1 Acceleration adds +0.20 points because speed creates extra 1-on-1 shots and cutbacks, whereas isolated +1 Finishing on a single striker falls within ±0.03 simulation noise."
  },
  {
    q: "How should I set up Training → Training Intensity in FM26 and FM27?",
    a: "FM26 and FM27 replace the legacy Rest hearts screen with five condition bands under Training → Training Intensity: Very Poor, Poor, Fair, Good, and Excellent. Set Very Poor and Poor to No Pitch or Gym Work, Good to Normal Intensity, and reserve Double Intensity strictly for Excellent condition."
  },
  {
    q: "What are the 4 Tactical Effectiveness gauges introduced in FM27?",
    a: "New in FM27, the Tactics screen tracks four gauges: Tactical Understanding (spanning 8 In-Possession and Out-of-Possession sub-areas with dedicated training sessions), Player Ability, Player Buy-In (Managerial Support, Relationships, and Tendencies), and Next Match Info (fed by delegated Opposition Scouting and Performance Analyst reports)."
  }
];

const structuredData = [
  {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "FM27 Meta Attributes, Training & 4-Gauge Tactical Guide",
    alternateName: [
      "FM27 Meta Attributes Guide",
      "FM27 Training Intensity Guide",
      "FM27 Tactical Effectiveness Guide"
    ],
    applicationCategory: "GameApplication",
    operatingSystem: "Web",
    description: pageDescription,
    url: `${siteUrl}/fm27-research-lab`,
    isAccessibleForFree: true,
    creator: { "@type": "Organization", name: siteName, url: siteUrl }
  },
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "FM Workbench", item: `${siteUrl}/` },
      { "@type": "ListItem", position: 2, name: "FM27 Meta & Training Guide", item: `${siteUrl}/fm27-research-lab` }
    ]
  },
  buildFaqJsonLd(FAQS)
];

export default function Fm27ResearchLabPage() {
  const seoFooter = (
    <Fm27SeoGuide
      faqGroupId="research"
      kicker="Open Simulation Attribution · Fm-Match-Lab Studies 01–14"
      heading="Published Match Engine Attribute Tiers & Recruitment Priorities"
      table={{
        caption: "Published Attribute Impact Summary (Fm-Match-Lab Study 01 Whole-XI & Study 13b Positional)",
        headers: ["Tier", "Attributes", "Published Finding (per +1 Attribute Point)", "Recruitment Rule"],
        rows: [
          ["S-Tier", "Acceleration, Pace, Jumping Reach (GK: Agility, Reflexes)", "CB Jumping +0.32 · ST Pace +0.21 · GK Agility +0.58", "Prioritize first on Strikers, Wingers, Full-Backs & High-Line CBs"],
          ["A-Tier", "Stamina, Anticipation, Concentration, Balance, Dribbling, Strength", "Whole-XI Strength +1.37 · Stamina +1.29 · Anticipation +0.91", "Core 90-minute engine & ball-winning foundation"],
          ["Whole-XI Confirmed", "Work Rate (+0.65 XI), Finishing (+0.55 XI)", "Measurable across all 11 starters; within ±0.03 solo-slot noise", "12–13 Work Rate suffices; never overpay for 19 Finishing on a slow ST"],
          ["Role-Specific", "Passing, Vision, Decisions, Off The Ball, Marking", "Within ±0.03 noise in isolated +1 tests; high CA weight", "Add on Playmakers & False 9s after physical floor is met"]
        ]
      }}
      faqs={FAQS}
      clusterLinks={[
        {
          href: "/fm27-role-calculator",
          badge: "79 FM27 Roles",
          title: "Dual-Phase 1–20 Role Fit Calculator",
          desc: "Compare any player's 1–20 Key & Preferable averages across all 40 IP and 39 OOP roles."
        },
        {
          href: "/fm27-personality-calculator",
          badge: "Hidden Stats",
          title: "FM27 Personality & Hidden Pro Decoder",
          desc: "Verify 15+ hidden Professionalism so wonderkids convert training into growth."
        },
        {
          href: "/fm27-staff-optimizer",
          badge: "4.5★+ Coaching",
          title: "Auto-Assign Club Coaching Squad",
          desc: "Assign your club's coaches across all 9 FM27 training categories."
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
      <Fm27ResearchLabClient seoFooter={seoFooter} />
    </>
  );
}
