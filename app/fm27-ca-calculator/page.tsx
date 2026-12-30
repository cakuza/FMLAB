import type { Metadata } from "next";
import Link from "next/link";
import { Fm27CaCalculatorClient } from "@/components/fm27/Fm27CaCalculatorClient";
import { buildFaqJsonLd, Fm27SeoGuide, type SeoFaqItem } from "@/components/fm27/Fm27SeoGuide";
import { defaultOgImage, siteName, siteUrl } from "@/lib/siteMetadata";

const pageTitle = "FM27 CA & Meta Score Calculator — Current Ability | FM Workbench";
const pageDescription =
  "Estimate FM27 Current Ability (1–200) vs true 1–100 Match-Engine Meta Score by position. Spot Weak-Foot CA traps, speed cliffs, and top training focuses.";

export const metadata: Metadata = {
  title: { absolute: pageTitle },
  description: pageDescription,
  alternates: { canonical: "/fm27-ca-calculator" },
  openGraph: {
    type: "website",
    url: "/fm27-ca-calculator",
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
    q: "Does Current Ability (CA) directly affect match results in Football Manager 27?",
    a: "Controlled match-engine simulations where every visible attribute is held fixed while Current Ability is shifted from 40 to 200 show zero direct match-day boost from the CA integer itself. CA acts as an internal attribute budget ceiling, while actual pitch performance comes from how those points are distributed across speed, jumping, stamina, anticipation, and shot-stopping."
  },
  {
    q: "Why does a lower-CA player sometimes outperform a higher-CA signing in FM27?",
    a: "Football Manager charges heavy Current Ability points for Either-Footedness (Weak Foot 15–20), multiple natural positions, and high technical or playmaking numbers such as Vision, Passing, and Flair. A single-footed prospect who concentrates points into Pace, Acceleration, Jumping Reach, Stamina, and Anticipation often costs 15 to 25 fewer CA points while generating higher goal difference per 38 matches."
  },
  {
    q: "What are the non-linear attribute thresholds in FM27?",
    a: "Open match-engine regressions spanning Purity's 200,000-match positional study and Fm-Match-Lab's 103,700+-match dataset (Studies 01, 12 & 13b) show three major breakpoints: Pace and Acceleration carry steeper penalties below 13 and 11 respectively; Jumping Reach surges most sharply between 16 and 20 on Centre-Backs and Strikers; and Work Rate drops sharply at 6 or below while flattening above 9."
  },
  {
    q: "How do I use this FM27 CA Calculator on Console (PS5/Xbox) or with Attribute Masking enabled?",
    a: "Stay in the default Quick 11 Key Stats mode so you only adjust the 11 primary match-engine drivers for your chosen pitch slot, and toggle Scouted Range (±1 or ±2) when evaluating partially scouted bands such as 13–16. On PC or Mac, press Ctrl+V anywhere on the page with a snipped player profile to populate all 36 stats automatically."
  },
  {
    q: "Are the Current Ability and Meta Score numbers official Sports Interactive values?",
    a: "No. FM Workbench is an unofficial fan-made utility. Estimated CA (1–200) is an approximation of positional attribute and Weak-Foot budget consumption, and Meta Score (1–100) synthesizes open community match-engine regressions (Purity 200,000-match and Fm-Match-Lab 103,700+-match datasets) for comparison purposes without reading game memory."
  }
];

const structuredData = [
  {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "FM27 Current Ability (CA) & Match-Engine Meta Score Calculator",
    alternateName: [
      "FM27 CA Calculator",
      "FM27 Meta Score Calculator",
      "Football Manager 27 Current Ability Estimator"
    ],
    applicationCategory: "GameApplication",
    operatingSystem: "Web",
    description: pageDescription,
    url: `${siteUrl}/fm27-ca-calculator`,
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    creator: { "@type": "Organization", name: siteName, url: siteUrl }
  },
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "FM Workbench", item: siteUrl },
      {
        "@type": "ListItem",
        position: 2,
        name: "FM27 CA & Meta Calculator",
        item: `${siteUrl}/fm27-ca-calculator`
      }
    ]
  },
  buildFaqJsonLd(FAQS)
];

export default function Fm27CaCalculatorPage() {
  const seoFooter = (
    <Fm27SeoGuide
      faqGroupId="ca-meta-calc"
      heading="Understanding Estimated Current Ability vs Match-Engine Meta Efficiency"
      sections={[
        {
          heading: "Why High Current Ability Can Hide a Slow Transfer Trap",
          paragraphs: [
            "Every player in Football Manager 27 operates under a hidden 1 to 200 Current Ability budget, capped by Potential Ability. Because coaches and scouts translate that hidden CA budget into star ratings relative to your squad, a four-star attacking midfielder with 18 Passing, 19 Vision, 19 Flair, two natural positions, and an 18-rated Weak Foot demands top-earner wages and a massive transfer fee.",
            "Yet controlled match-engine replays show that the raw CA number itself adds zero direct boost once play kicks off. If that expensive playmaker sits at 10 Pace, 10 Acceleration, and 9 Jumping Reach, he loses transition races and 50/50 duels against a 125-CA single-footed runner whose points sit in 17 Pace, 17 Acceleration, 16 Stamina, and 16 Anticipation."
          ]
        },
        {
          heading: "Worked Comparison: 165-CA Technical Luxury vs 136-CA Meta Beast",
          paragraphs: [
            "Load the Slow High-CA Trap AM and Cheap Meta Beast ST presets above using Compare Player to inspect the spread directly. An Either-Footed playmaker carrying 18–19 across technical creation stats easily consumes roughly 160 to 170 Estimated CA—burning around 20 CA points on Weak Foot and extra positional familiarity alone—while scoring under 55 on the 1–100 Match-Engine Meta scale due to sub-13 Pace and sub-11 Acceleration breakpoints.",
            "By contrast, a one-footed striker or wide forward with 18 Pace, 18 Acceleration, 17 Jumping Reach, 16 Balance, and modest 10 Passing consumes roughly 134 to 140 Estimated CA while clearing 80+ Meta Score. For clubs managing tight wage bills or developing U19 newgens with 30 points of remaining PA headroom, avoiding Weak-Foot and multi-position bloat preserves room for athletic growth.",
            "Use the built-in Division Benchmark (Data: 27.1) panel directly beneath the score hero to place any player against verified 20-man first-team squads across 162 clubs in 8 leagues—Premier League, La Liga, Serie A, Bundesliga, Ligue 1, EFL Championship, Trendyol Süper Lig, and EFL League One. Comparing a player's Match-Engine Meta Score percentile against their Current Ability and weekly wage percentile (with optional £k/wk or €k/wk contract-demand checking) immediately highlights moneyball bargains versus overpaid squad earners."
          ]
        },
        {
          heading: "Key Attribute Breakpoints and Individual Training Focus Priority",
          paragraphs: [
            "Open simulation datasets (combining Purity's 200,000-match positional regression with Fm-Match-Lab's 103,700+-match harness across Studies 01, 12 & 13b) confirm that attribute gains in FM27 do not pay evenly from 1 to 20. Lifting Pace from 10 to 13 or Acceleration from 8 to 11 removes steep sluggishness penalties, whereas Jumping Reach rewards stacking to the top: moving a Centre-Back or Target Forward from 16 to 20 Jumping Reach roughly doubles per-point aerial goal impact.",
            "Use the calculator's Best Individual Training Focus ranking to assign Individual Training → Additional Focus slots accurately. Prioritize Quickness on outfield prospects until speed reaches 17, switch aerial Centre-Backs and strikers onto Strength (which trains Jumping Reach alongside Strength), use Endurance until Work Rate clears 9 and Stamina clears 13, and alternate Goalkeepers between Agility and Balance and GK Reactions to push Agility and Reflexes."
          ]
        }
      ]}
      table={{
        caption: "FM27 Positional Meta Drivers vs High-CA Budget Drains",
        headers: ["Position Group", "Primary Match-Engine Drivers", "Key Non-Linear Threshold", "Common CA Budget Drains"],
        rows: [
          [
            "ST / Wide Forwards",
            "Pace, Acceleration, Jumping Reach, Anticipation, Finishing",
            "Pace >= 13 & Jumping Reach 16–20 surge",
            "Either Foot (15–20), 18+ Vision/Flair on slow finishers"
          ],
          [
            "AM / CM / DM",
            "Acceleration, Pace, Stamina, Strength, Anticipation, Dribbling",
            "Work Rate >= 9 floor & Stamina >= 13",
            "3+ Natural Positions, high Long Shots with Shoots From Distance"
          ],
          [
            "FB / Wing-Backs",
            "Pace, Acceleration, Stamina, Anticipation, Dribbling, Strength",
            "Acceleration >= 12 & Stamina >= 14 for 90m width",
            "High Finishing or Vision on pure wide runners"
          ],
          [
            "Centre-Backs (CB)",
            "Jumping Reach, Acceleration, Pace, Anticipation, Concentration",
            "Jumping Reach >= 16 convex set-piece & cross dominance",
            "Either Foot, 17+ Passing/Flair when Jumping Reach sits <= 12"
          ],
          [
            "Goalkeepers (GK)",
            "Agility, Reflexes, Aerial Reach, Concentration",
            "Agility >= 15 & Reflexes >= 15 twin shot-stopping kings",
            "18+ Kicking, Passing, or Eccentricity on sub-12 Agility keepers"
          ]
        ]
      }}
      faqs={FAQS}
      summaryNote={
        <>
          Unofficial fan-made CA and Meta estimator built for comparison across PC, Mac, and Console saves — pair with{" "}
          <Link href="/fm27-role-calculator">79 Dual-Phase Role Fit</Link>,{" "}
          <Link href="/fm27-research-lab">103,700+-Match Research &amp; Training Planner</Link>, and{" "}
          <Link href="/fm27-personality-calculator">Personality Decoder</Link>.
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
      <Fm27CaCalculatorClient seoFooter={seoFooter} />
    </>
  );
}
