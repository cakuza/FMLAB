import type { Metadata } from "next";
import { Fm27BackroomClient } from "@/components/fm27/Fm27BackroomClient";
import { buildFaqJsonLd, Fm27SeoGuide, type SeoFaqItem } from "@/components/fm27/Fm27SeoGuide";
import { siteName, siteUrl } from "@/lib/siteMetadata";

const pageTitle = "FM27 Scout, Physio, Analyst & HoYD Hiring Checker | FM Workbench";
const pageDescription =
  "Check Football Manager 27 Scouts, Heads of Youth Development (HoYD), Physios, Sports Scientists, Performance/Recruitment Analysts, and Loan Managers using exact in-game highlighted Key attributes.";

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
    q: "Do Scouts, Physios, Analysts, or Heads of Youth Development have star ratings or percentage formulas in FM27?",
    a: "No. Unlike First-Team Coaches, non-coaching backroom staff do not use star formulas in Football Manager 27. Instead, FM27 highlights specific Key attributes on each job profile — plus Personality and Preferred Formation for your Head of Youth Development."
  },
  {
    q: "What makes an ideal Head of Youth Development (HoYD) in FM27?",
    a: "Three factors govern an elite HoYD: strong Working With Youngsters, Judging Player Potential, and Judging Player Ability; a high-Professionalism Personality (Model Citizen, Model Professional, Resolute, Professional, or Fairly Professional) passed toward academy intakes; and a Preferred Formation matching your first-team shape."
  },
  {
    q: "When does Adaptability matter for Scouts in Football Manager 27?",
    a: "FM27 highlights Adaptability for Chief Scouts and for Scouts sent to foreign regions where they lack local knowledge. If a Scout will only cover your domestic league, switch the assignment toggle to Scouting Domestic League Only so low Adaptability does not penalize them."
  },
  {
    q: "What is the difference between a Performance Analyst and a Recruitment Analyst in FM27?",
    a: "FM27 highlights Analysing Data and Tactical Knowledge on Performance Analysts (who help power your pre-match Next Match Information bar), whereas Recruitment Analysts highlight Analysing Data and Judging Player Ability."
  }
];

const structuredData = [
  {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "FM27 Backroom Staff Hiring Checker (Scout, HoYD, Physio, Analyst)",
    alternateName: [
      "FM27 Scout Checker",
      "FM27 HoYD Checker",
      "FM27 Physio & Sports Scientist Checker"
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
      { "@type": "ListItem", position: 2, name: "Scout, Physio & HoYD Checker", item: `${siteUrl}/fm27-staff-calculator` }
    ]
  },
  buildFaqJsonLd(FAQS)
];

export default function Fm27StaffCalculatorPage() {
  const seoFooter = (
    <Fm27SeoGuide
      faqGroupId="backroom"
      kicker="Recruitment, Academy & Medical Reference"
      heading="FM27 Non-Coaching Staff Highlighted Key Attributes"
      table={{
        caption: "Exact In-Game Highlighted Key Attributes by FM27 Backroom Job",
        headers: ["Backroom Job", "FM27 Highlighted Key Attributes", "Secondary Tie-Breaker / Extra Rule"],
        rows: [
          ["Scout / Chief Scout (Foreign)", "Judging Ability + Judging Potential + Adaptability", "Tactical Knowledge + Determination"],
          ["Scout (Domestic League Only)", "Judging Ability + Judging Potential", "Adaptability not needed domestically"],
          ["Head of Youth Dev (HoYD)", "Working With Youngsters + Judging Potential + Ability", "High-Pro Personality + Preferred Formation"],
          ["Physio / Head Physio", "Physiotherapy (Sole Key Attribute)", "People Management / Determination / Motivating"],
          ["Sports Scientist", "Sports Science (Sole Key Attribute)", "Determination (Medical staff have no Fitness stat)"],
          ["Performance Analyst", "Analysing Data + Tactical Knowledge", "Helps feed Next Match Info opposition reports"],
          ["Recruitment Analyst", "Analysing Data + Judging Player Ability", "Judging Player Potential + Determination"],
          ["Loan Manager", "Judging Ability + Potential + People Mgmt + Analysing Data", "Working With Youngsters + Determination"]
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
          title: "FM27 Meta & Training Guide",
          desc: "See how opposition scouting & analysis reports fill Next Match Info."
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
