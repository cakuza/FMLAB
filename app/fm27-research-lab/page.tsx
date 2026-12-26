import type { Metadata } from "next";
import Link from "next/link";
import { Fm27ResearchLabClient } from "@/components/fm27/Fm27ResearchLabClient";
import { buildFaqJsonLd, Fm27SeoGuide, type SeoFaqItem } from "@/components/fm27/Fm27SeoGuide";
import { defaultOgImage, siteName, siteUrl } from "@/lib/siteMetadata";

const pageTitle = "FM27 Meta Attributes, Weekly Training & 4-Gauge Guide | FM Workbench";
const pageDescription =
  "Published Football Manager match-engine attribute findings (82,700+ simulated league matches), FM27 Training Intensity setup, and 4-Gauge Tactical guide.";

export const metadata: Metadata = {
  title: { absolute: pageTitle },
  description: pageDescription,
  alternates: { canonical: "/fm27-research-lab" },
  openGraph: {
    type: "website",
    url: "/fm27-research-lab",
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
    q: "Which player attributes gain the most league points in controlled Football Manager simulations?",
    a: "Across Fm-Match-Lab's open match-engine simulations (32,700 full-squad matches and 50,000 single-position matches), Acceleration, Pace, Jumping Reach, and Stamina generate the largest league-point gains per +1 attribute point, followed by Anticipation, Concentration, Balance, and Dribbling. On Goalkeepers, Agility (+0.58 pts / +1) and Reflexes (+0.50 pts / +1) lead."
  },
  {
    q: "Why does Pace outperform Finishing on Strikers in single-player tests?",
    a: "Across 50,000 simulated matches, +1 Pace on a Striker adds +0.21 league points per 38-match season and +1 Acceleration adds +0.20 points because speed creates extra 1-on-1 shots and cutbacks, whereas upgrading Finishing alone on a slow striker produces minimal solo difference."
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
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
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
      heading="Applying Match-Engine Evidence to Training and Tactics"
      sections={[
        {
          heading: "Physical Ceilings Outperform Isolated Technical Upgrades",
          paragraphs: [
            "Controlled open match-engine simulations spanning more than 82,700 simulated league fixtures consistently show that athletic superiority drives the sharpest league-point swings per single attribute point. Acceleration, Pace, Jumping Reach, and Stamina create repeatable advantages across pressing transitions, recovery sprints, aerial duels, and late-game fatigue windows that a single technical spike rarely replicates on its own.",
            "That does not mean technical skill is worthless. Passing, Vision, Decisions, and Composure still shape control against deep blocks once a squad already clears baseline speed and stamina thresholds. The recruitment edge comes from refusing to overpay for an elite Finishing stat trapped inside a striker who lacks the Acceleration and Pace required to reach cutbacks and through balls first."
          ]
        },
        {
          heading: "Replacing Old Rest Hearts With Five Intensity Bands",
          paragraphs: [
            "Modern Football Manager removes the legacy manual heart-icon rest schedule in favor of five clear condition tiers inside Training → Training Intensity: Very Poor, Poor, Fair, Good, and Excellent. Configuring Very Poor and Poor to No Pitch or Gym Work cuts soft-tissue layoffs sharply during winter fixture congestion without forcing manual rotation micromanagement after every midweek tie.",
            "Keep players in Good condition on Normal Intensity and reserve Double Intensity exclusively for players sitting in Excellent condition. Pushing borderline Fair players onto Double Intensity raises injury risk while yielding minimal extra attribute growth over a 38-match campaign."
          ]
        },
        {
          heading: "Diagnosing Slumps Through the Four Tactical Gauges",
          paragraphs: [
            "When a proven tactic suddenly misfires in FM27, the four Tactical Effectiveness gauges show whether the issue lies with coaching preparation or matchday instructions. Low Tactical Understanding across specific In-Possession or Out-of-Possession sub-areas points straight to missing match-prep training blocks rather than a broken formation.",
            "Similarly, checking Player Buy-In reveals locker-room friction tied to managerial support or dressing-room relationships, while Next Match Info depends on delegating opposition scouting and Performance Analyst coverage cleanly before kickoff. Diagnosing those four gauges first prevents knee-jerk tactical overhauls after two unlucky defeats."
          ]
        }
      ]}
      table={{
        caption: "Published Attribute Impact Summary (Full XI & Single-Position Match Sims)",
        headers: ["Tier", "Attributes", "Published Finding (per +1 Attribute Point)", "Recruitment Rule"],
        rows: [
          ["S-Tier", "Acceleration, Pace, Jumping Reach (GK: Agility, Reflexes)", "CB Jumping +0.32 · ST Pace +0.21 · GK Agility +0.58", "Prioritize first on Strikers, Wingers, Full-Backs & High-Line CBs"],
          ["A-Tier", "Stamina, Anticipation, Concentration, Balance, Dribbling, Strength", "Full-XI Strength +1.37 · Stamina +1.29 · Anticipation +0.91", "Core 90-minute engine & ball-winning foundation"],
          ["Team-Wide", "Work Rate (+0.65 XI), Finishing (+0.55 XI)", "Helps across all 11 starters; minimal gain on 1 player alone", "12–13 Work Rate suffices; never overpay for 19 Finishing on a slow ST"],
          ["Role-Dependent", "Passing, Vision, Decisions, Off The Ball, Marking", "Role-specific impact; high Current Ability (CA) cost", "Target on Playmakers & False 9s once athletic minimums are met"]
        ]
      }}
      faqs={FAQS}
      summaryNote={
        <>
          Synthesizes published controlled Football Manager match-simulation findings (82,700+ league matches) with FM27 Training Intensity bands and the 4-Gauge Tactic Troubleshooter — test player profiles in{" "}
          <Link href="/fm27-ca-calculator">CA &amp; Meta Score Calculator</Link>, explore{" "}
          <Link href="/fm27-in-out-of-possession-roles-guide">Dual-Phase Roles</Link>, and browse{" "}
          <Link href="/fm27-free-agent-coaches-guide">Free Agent Staff</Link>.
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
      <Fm27ResearchLabClient seoFooter={seoFooter} />
    </>
  );
}
