import type { Metadata } from "next";
import Link from "next/link";
import { Fm27ResearchLabClient } from "@/components/fm27/Fm27ResearchLabClient";
import { buildFaqJsonLd, Fm27SeoGuide, type SeoFaqItem } from "@/components/fm27/Fm27SeoGuide";
import { defaultOgImage, siteName, siteUrl } from "@/lib/siteMetadata";

const pageTitle = "FM27 Meta Attributes, Weekly Training & 4-Gauge Guide | FM Workbench";
const pageDescription =
  "Published Football Manager match-engine attribute findings (Studies 01, 12 & 13b: 103,700+ matches), FM27 Training Intensity, and 4-Gauge Tactical guide.";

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
    a: "Across Fm-Match-Lab's open match-engine simulations — Study 12 (21,000-match 1–20 dose-response), Study 13b (50,000 single-position matches), and Study 01 (32,700 whole-squad matches) — Acceleration, Pace, Jumping Reach, and Stamina generate the largest xPts gains per +1 attribute point, while Strength (+1.37 from Study 12's actual Points / goal-conversion table vs +0.34 xPts) converts box chances into goals. On Goalkeepers, Agility (+0.58 pts / +1) and Reflexes (+0.50 pts / +1) lead."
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
    a: "New in FM27, the Tactics screen tracks four gauges: Tactical Understanding (8 sub-areas led by In-Possession Shape and Pressing Trap at 85+ and four core areas at 40+) and Player Ability directly affect on-pitch match output, whereas Study 25 (80,000 matches) found no measurable direct in-match xPts effect from Player Buy-In (useful for tracking morale, managerial support, and promises) or Next Match Info (useful for zero-fatigue pre-match opposition scouting and analyst reports)."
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
            "Controlled open match-engine simulations spanning more than 103,700 simulated league fixtures across Fm-Match-Lab Studies 01, 12, and 13b consistently show that athletic superiority drives the sharpest league-point swings per single attribute point. Acceleration, Pace, Jumping Reach, and Stamina create repeatable advantages across pressing transitions, recovery sprints, aerial duels, and late-game fatigue windows that a single technical spike rarely replicates on its own.",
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
            "When a proven tactic suddenly misfires in FM27, the four Tactical Effectiveness gauges separate genuine on-pitch familiarity losses from off-pitch management signals. Inside Tactical Understanding, controlled 80,000-match and 5,760-match trials (Studies 25 and 29) show you should hold In-Possession Shape and Pressing Trap at 85+ on the UI while keeping Line of Engagement, Build-Up, Chance Creation, and Passing Style at 40+.",
            "By contrast, Study 25 measured no direct in-match xPts gain from varying the Player Buy-In or Next Match Info gauges themselves. Instead, treat Player Buy-In as an off-pitch barometer for dressing-room morale, managerial support, and contract-promise health, and use Next Match Info for zero-fatigue opposition scouting and Performance Analyst reports before kickoff."
          ]
        }
      ]}
      table={{
        caption: "Published Attribute Impact Summary (Full XI & Single-Position Match Sims)",
        headers: ["Tier", "Attributes", "Published Finding (per +1 Attribute Point)", "Recruitment Rule"],
        rows: [
          ["S-Tier", "Acceleration, Pace, Jumping Reach (GK: Agility, Reflexes)", "CB Jumping +0.32 · ST Pace +0.21 · GK Agility +0.58", "Prioritize first on Strikers, Wingers, Full-Backs & High-Line CBs"],
          ["A-Tier", "Stamina, Anticipation, Concentration, Balance, Dribbling, Strength", "Full-Squad Strength +1.37 (Study 12 actual Points table; +0.34 xPts) · Stamina +1.29 · Anticipation +0.91", "Core 90-minute engine & box-duel conversion foundation"],
          ["Team-Wide", "Work Rate (+0.65 XI), Finishing (+0.55 XI)", "Helps across all 11 starters; minimal gain on 1 player alone", "12–13 Work Rate suffices; never overpay for 19 Finishing on a slow ST"],
          ["Role-Dependent", "Passing, Vision, Decisions, Off The Ball, Marking", "Role-specific impact; high Current Ability (CA) cost", "Target on Playmakers & False 9s once athletic minimums are met"]
        ]
      }}
      faqs={FAQS}
      summaryNote={
        <>
          Synthesizes published controlled Football Manager match-simulation findings (Studies 01, 12 &amp; 13b: 103,700+ league matches) with FM27 Training Intensity bands and the 4-Gauge Tactic Troubleshooter — test player profiles in{" "}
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
