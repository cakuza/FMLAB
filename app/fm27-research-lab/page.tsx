import type { Metadata } from "next";
import { Fm27ResearchLabClient } from "@/components/fm27/Fm27ResearchLabClient";
import { buildFaqJsonLd, Fm27SeoGuide, type SeoFaqItem } from "@/components/fm27/Fm27SeoGuide";
import { siteName, siteUrl } from "@/lib/siteMetadata";

const pageTitle = "FM27 Match Engine Meta Attributes, Training & 4-Bar Guide | FM Workbench";
const pageDescription =
  "Cross-engine synthesis of 446,000+ controlled Football Manager simulations (FM24/26 → FM27): positional attribute impact, CA growth laws, and the 4-bar Tactical Effectiveness checker.";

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
    q: "Which player attributes win the most points in the FM27 match engine?",
    a: "Across 446,000+ controlled single-attribute match simulations, physical attributes — Acceleration, Pace, Strength, Jumping Reach, and Stamina — consistently generate the largest league-point gains, followed by Anticipation, Concentration, and Dribbling. On Goalkeepers, Agility and Reflexes dominate."
  },
  {
    q: "Why does Pace outperform Finishing on Strikers in controlled FM tests?",
    a: "A faster striker separates from defenders to generate two to three times as many high-xG shots and cutbacks per 90 minutes, whereas Finishing marginally improves shot placement on chances already created. In Current Ability (CA) budget terms, Speed + Jumping Reach yields far higher goals per 90 than 19 Finishing with 11 Pace."
  },
  {
    q: "What is the best weekly training schedule for wonderkid growth and low injuries?",
    a: "Empirical progression tracking shows that minimalist schedules built around 2 high-impact sessions per week (Quickness, Match Practice, or Attacking Movement) surrounded by Rest and Recovery grow key physical attributes faster while cutting muscle injuries by roughly 40% compared to packed 3-session-per-day calendars."
  },
  {
    q: "What is the 51% Tactical Understanding cliff in FM27?",
    a: "In FM27's four-bar Tactical Effectiveness system (50% Tactical Understanding, 25% Player Buy-In, 15% Next Match Information, 10% Player Ability), Tactical Understanding carries half the total weight and exhibits a steep performance drop-off below 51%. Above ~70%, extra tactical sessions yield diminishing returns."
  }
];

const structuredData = [
  {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "FM27 Match Engine Research Lab & 4-Bar Tactical Diagnostic",
    alternateName: [
      "FM27 Meta Attributes Guide",
      "FM27 Training Schedule Research",
      "FM27 Tactical Effectiveness Calculator"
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
      { "@type": "ListItem", position: 2, name: "FM27 Engine Research Lab", item: `${siteUrl}/fm27-research-lab` }
    ]
  },
  buildFaqJsonLd(FAQS)
];

export default function Fm27ResearchLabPage() {
  const seoFooter = (
    <Fm27SeoGuide
      faqGroupId="research"
      kicker="Cross-Engine Empirical Synthesis · Open Attribution"
      heading="What 446,000+ Controlled Match Simulations Reveal About FM Attributes, Training & Tactics"
      lead="Most Football Manager advice repeats decade-old forum myths. Our Research Lab synthesizes large-scale controlled simulation studies from English (Fm-Match-Lab, FM-Arena), Chinese (PlayGM), and Korean (FMKorea) testing communities — tracking core physics carryovers from FM24/FM26 into FM27 — into plain, position-by-position recruitment and training rules."
      whyItMattersTitle="Recruitment Efficiency: Points Won per Current Ability (CA) Point"
      whyItMattersParagraphs={[
        "Every player in Football Manager has a hidden Current Ability (CA) cap from 1 to 200. Technical and playmaking attributes such as Passing, Vision, Decisions, and Marking consume substantial CA weight per point while producing modest isolated match-engine point swings when stripped of physical athleticism.",
        "By filtering for S-Tier and A-Tier physical foundations first (Acceleration, Pace, Jumping Reach, Stamina, Strength) plus Anticipation, Concentration, and Dribbling — and pairing them with high hidden Professionalism — moneyball saves consistently outperform clubs spending triple their wage bill."
      ]}
      steps={[
        {
          step: "01",
          title: "Filter Attribute Impact by Slot",
          detail: "Compare Striker, Winger/AM, Wing-Back, Centre-Back, DM, and Goalkeeper point drivers — and toggle CA Traps."
        },
        {
          step: "02",
          title: "Apply the 4 CA Growth Laws",
          detail: "Use 2-session Quickness/Match Practice schedules, automatic Rest heart rules, and age-18 loan thresholds."
        },
        {
          step: "03",
          title: "Audit Your 4 Tactical Bars",
          detail: "Match your live Tactics screen sliders to clear the 51% Tactical Understanding cliff before matchday."
        }
      ]}
      table={{
        caption: "FM27 Match Engine Attribute Tiers (Whole-Squad 38-Match Benchmark)",
        headers: ["Tier", "Attributes", "Curve Behavior", "Recruitment Rule"],
        rows: [
          ["S-Tier", "Acceleration, Pace (GK: Agility, Reflexes)", "Linear, zero dead zones", "Never compromise on wide players, STs & high-line CBs"],
          ["A-Tier", "Strength, Jumping Reach, Stamina, Anticipation, Concentration", "Jumping Reach snowballs 16 → 20", "Target 15+ Jumping Reach on ST/CB; 14+ Stamina for pressing"],
          ["B-Tier", "Dribbling, Work Rate, Balance, Finishing, Agility", "Work Rate plateaus past ~12", "12–13 Work Rate is sufficient; Dribbling is #1 technical stat"],
          ["CA Traps", "Passing, Vision, Decisions, Off The Ball, Marking, Flair", "High CA cost, modest solo ROI", "Treat as tie-breakers after athleticism & hidden Pro are met"]
        ]
      }}
      faqs={FAQS}
      clusterLinks={[
        {
          href: "/fm27-role-calculator",
          badge: "+ Engine Meta Mode",
          title: "Dual-Phase 79-Role Fit Calculator",
          desc: "Test any player with Official SI weights or toggle + Engine Meta speed/aerial blending."
        },
        {
          href: "/fm27-personality-calculator",
          badge: "CA Growth Driver",
          title: "FM27 Personality & Hidden Pro Decoder",
          desc: "Verify 15+ hidden Professionalism so wonderkids actually convert training into CA."
        },
        {
          href: "/fm27-staff-optimizer",
          badge: "4.5★+ Coaching",
          title: "Auto-Assign Club Coaching Squad",
          desc: "Maximize training category stars across Fitness, Attacking, Defending, and Possession."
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
