import type { Metadata } from "next";
import { Fm27BackroomClient } from "@/components/fm27/Fm27BackroomClient";
import { buildFaqJsonLd, Fm27SeoGuide, type SeoFaqItem } from "@/components/fm27/Fm27SeoGuide";
import { siteName, siteUrl } from "@/lib/siteMetadata";

const pageTitle = "FM27 Scout, Physio, Analyst & HoYD Calculator | FM Workbench";
const pageDescription =
  "Evaluate Football Manager 27 Scouts, Heads of Youth Development (HoYD), Physios, Sports Scientists, Analysts, and Loan Managers using FM27 word bands or 1–20 attributes.";

export const metadata: Metadata = {
  title: { absolute: pageTitle },
  description: pageDescription,
  alternates: { canonical: "/fm27-staff-calculator" },
  openGraph: {
    type: "website",
    url: "/fm27-staff-calculator",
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
    q: "What makes an elite Head of Youth Development (HoYD) in FM27?",
    a: "Three pillars govern a great HoYD: high Working With Youngsters, Judging Player Potential, and Judging Player Ability; an elite Personality (Model Citizen, Model Professional, Resolute, or Professional) that passes hidden Professionalism to newgens; and a Preferred Formation matching your first-team tactic so academy intakes spawn positions you actually use."
  },
  {
    q: "When does Adaptability matter for Scouts in Football Manager 27?",
    a: "Adaptability is crucial when sending a scout abroad to unfamiliar continents (such as scouting South America or Eastern Europe) because it speeds up regional knowledge and assignment settling. For a Domestic Scout or Chief Scout evaluating your home league, switch Assignment to Domestic / Chief so low Adaptability does not unfairly lower their hiring verdict."
  },
  {
    q: "What is the difference between a Physio and a Sports Scientist in FM27?",
    a: "In Football Manager, Physiotherapy is the sole core attribute governing how fast a Physio rehabilitates already-injured players, while Sports Science is the primary attribute governing how effectively a Sports Scientist prevents fatigue and muscular injuries during training. Mental stats (People Management, Determination, Motivating) act only as minor tie-breakers when hiring a Head Physio."
  },
  {
    q: "Why did Performance Analysts become much more important in FM26 and FM27?",
    a: "In the modernized FM27 Tactics screen, the Next Match Information bar is driven directly by your Performance Analyst's Analyzing Data, Tactical Knowledge, and Judging Player Ability — giving your squad pre-match opposition preparation with zero physical training fatigue."
  }
];

const structuredData = [
  {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "FM27 Backroom Specialist Calculator (Scout, HoYD, Physio, Analyst)",
    alternateName: [
      "FM27 Scout Calculator",
      "FM27 HoYD Calculator",
      "FM27 Physio & Sports Scientist Calculator"
    ],
    applicationCategory: "GameApplication",
    operatingSystem: "Web",
    description: pageDescription,
    url: `${siteUrl}/fm27-staff-calculator`,
    isAccessibleForFree: true,
    creator: { "@type": "Organization", name: siteName, url: siteUrl }
  },
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "FM Workbench", item: `${siteUrl}/` },
      { "@type": "ListItem", position: 2, name: "Scout, Physio & HoYD Calculator", item: `${siteUrl}/fm27-staff-calculator` }
    ]
  },
  buildFaqJsonLd(FAQS)
];

export default function Fm27StaffCalculatorPage() {
  const seoFooter = (
    <Fm27SeoGuide
      faqGroupId="backroom"
      kicker="Recruitment, Academy & Medical Suite"
      heading="How to Rate Scouts, Heads of Youth Development, Physios & Analysts in FM27"
      lead="Since FM26 and FM27 replaced raw 1–20 staff numbers with eight descriptive word bands (Unsuited through Elite), judging non-coaching staff at a glance is harder than ever. This specialist evaluator scores all six backroom departments side-by-side and supports instant Ctrl+V screenshot OCR."
      whyItMattersTitle="Avoid the Two Classic Backroom Hiring Mistakes"
      whyItMattersParagraphs={[
        "First, never hire a Head of Youth Development purely on Elite Working With Youngsters and Judging Potential without checking Personality and Preferred Formation. A Mercenary or Casual HoYD can contaminate your best annual academy prospect's hidden Professionalism, while a 4-4-2 HoYD will never generate natural Attacking Midfielders for a 4-2-3-1 club.",
        "Second, separate Foreign Wonderkid Scouts from Domestic Scouts. A veteran domestic scout with Outstanding Judging Ability and Potential is a World-Class asset inside his home nation even if his Adaptability is Unsuited."
      ]}
      steps={[
        {
          step: "01",
          title: "Scan Screenshot or Pick Words",
          detail: "Press Ctrl+V with a snipped staff profile or step through FM27's 8 word bands (or 1–20 custom skin numbers)."
        },
        {
          step: "02",
          title: "Select Specialist Context",
          detail: "Toggle Foreign vs. Domestic for Scouts, or set Personality & Formation match for Heads of Youth Development."
        },
        {
          step: "03",
          title: "Compare All 6 Roles Instantly",
          detail: "See whether a staff member belongs as a Scout, HoYD, Loan Manager, Physio, Sports Scientist, or Analyst."
        }
      ]}
      table={{
        caption: "FM27 Non-Coaching Backroom Roles & Highlighted In-Game Attributes",
        headers: ["Backroom Role", "In-Game Key Attributes", "Bonus / Tie-Breaker Factor"],
        rows: [
          ["Scout (Foreign Region)", "Judging Potential + Judging Ability + Adaptability", "Determination + Tactical Knowledge"],
          ["Scout (Domestic / Chief)", "Judging Ability + Judging Potential", "Tactical Knowledge (Adaptability not required)"],
          ["Head of Youth Dev (HoYD)", "Working With Youngsters + JPP + JPA", "Model Citizen/Pro Personality + Formation"],
          ["Physio / Head Physio", "Physiotherapy (Sole Key Stat)", "People Management / Determination / Motivating"],
          ["Sports Scientist", "Sports Science (Sole Key Stat)", "Fitness + Determination"],
          ["Performance Analyst", "Analyzing Data + Tactical Knowledge + JPA", "Drives Next Match Info tactical bar"],
          ["Loan Manager", "Judging Potential + Ability + WWY + Negotiating", "People Management + Analyzing Data"]
        ]
      }}
      faqs={FAQS}
      clusterLinks={[
        {
          href: "/fm27-personality-calculator",
          badge: "Hidden Stats",
          title: "FM27 Personality & Intake Decoder",
          desc: "Check any HoYD or youth intake prospect's exact hidden Professionalism and Ambition."
        },
        {
          href: "/",
          badge: "9 Pitch Roles",
          title: "FM27 Coach Star Calculator",
          desc: "Evaluate first-team tactical, technical, GK, fitness, and set-piece coaches."
        },
        {
          href: "/fm27-research-lab",
          badge: "4-Bar Tactics",
          title: "FM27 Engine Research Lab",
          desc: "See how Analysts boost Next Match Info and how Sports Scientists protect Stamina."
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
      <Fm27BackroomClient seoFooter={seoFooter} />
    </>
  );
}
