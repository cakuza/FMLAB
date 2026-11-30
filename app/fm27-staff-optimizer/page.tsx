import type { Metadata } from "next";
import { Fm27OptimizerClient } from "@/components/fm27/Fm27OptimizerClient";
import { buildFaqJsonLd, Fm27SeoGuide, type SeoFaqItem } from "@/components/fm27/Fm27SeoGuide";
import { siteName, siteUrl } from "@/lib/siteMetadata";

const pageTitle = "FM27 Staff Optimizer — Auto-Assign 9 Training Roles | FM Workbench";
const pageDescription =
  "Build or import your Football Manager 27 coaching squad to automatically assign the highest-star lead coach to all 9 training categories and spot free-agent upgrades.";

export const metadata: Metadata = {
  title: { absolute: pageTitle },
  description: pageDescription,
  alternates: { canonical: "/fm27-staff-optimizer" },
  openGraph: {
    type: "website",
    url: "/fm27-staff-optimizer",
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
    q: "How do I load my club's coaching staff into the FM27 Auto-Assign Optimizer?",
    a: "Search and add coaches directly from our 330-coach verified database, paste a tab-separated or CSV staff table, or import an exported .html / .csv file (from FM View Exporter or FM24). Everything runs 100% locally in your browser."
  },
  {
    q: "Why does the optimizer exclude U21 Coaches, Scouts, and Physios by default?",
    a: "In Football Manager, Youth/U21/U19 coaches, Heads of Youth Development, Scouts, Analysts, and Physiotherapists cannot be assigned to First-Team training categories. Filtering them automatically prevents assignments you cannot make inside the game."
  },
  {
    q: "Does assigning two coaches to one category increase its star rating?",
    a: "No. Each training category's star ceiling is set strictly by the single best lead coach assigned to that category. Assign your top 9 specialists 1-to-1 first, then place extra general coaches onto heavy-workload categories to keep Coaching Workload at Light."
  },
  {
    q: "Does the table importer work with both FM27 word bands and 1–20 numbers?",
    a: "Yes. If your table contains FM27's default words (Elite, Outstanding, Very Good, Good), it evaluates word-band ratings; if it contains 1–20 integers, it evaluates exact 300-point coaching stars."
  }
];

const structuredData = [
  {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "FM27 Staff Squad Auto-Optimizer",
    alternateName: [
      "FM27 Auto-Assign Coaches",
      "FM27 Training Coach Optimizer",
      "FM26 Staff Optimizer"
    ],
    applicationCategory: "GameApplication",
    operatingSystem: "Web",
    description: pageDescription,
    url: `${siteUrl}/fm27-staff-optimizer`,
    isAccessibleForFree: true,
    creator: { "@type": "Organization", name: siteName, url: siteUrl }
  },
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "FM Workbench", item: `${siteUrl}/` },
      { "@type": "ListItem", position: 2, name: "FM27 Auto-Assign Squad", item: `${siteUrl}/fm27-staff-optimizer` }
    ]
  },
  buildFaqJsonLd(FAQS)
];

export default function Fm27StaffOptimizerPage() {
  const seoFooter = (
    <Fm27SeoGuide
      faqGroupId="opt"
      kicker="Backroom Lineup Solver"
      heading="All 9 FM27 Senior Training Categories & Contract Rules"
      table={{
        caption: "All 9 FM27 Senior Training Categories & Specialist Focus",
        headers: ["Training Category", "Eligible Contract Types", "Primary Coaching Attributes"],
        rows: [
          ["Defending · Tactical", "Coach / Asst. Manager / Manager", "Defending + Tactical + Authority/Det/Mot"],
          ["Defending · Technical", "Coach / Asst. Manager / Manager", "Defending + Technical + Authority/Det/Mot"],
          ["Possession · Tactical", "Coach / Asst. Manager / Manager", "Possession + Tactical + Authority/Det/Mot"],
          ["Possession · Technical", "Coach / Asst. Manager / Manager", "Possession + Technical + Authority/Det/Mot"],
          ["Attacking · Tactical", "Coach / Asst. Manager / Manager", "Attacking + Tactical + Authority/Det/Mot"],
          ["Attacking · Technical", "Coach / Asst. Manager / Manager", "Attacking + Technical + Authority/Det/Mot"],
          ["Goalkeeping", "GK Coach / Coach / Asst. Manager", "Goalkeeping + Authority/Det/Mot"],
          ["Fitness", "Fitness Coach / Coach / Asst. Manager", "Fitness + Authority/Det/Mot"],
          ["Set Pieces", "Set Piece Coach / Coach / Asst. Manager", "Set Pieces + Tactical Knowledge + Authority/Det/Mot"]
        ]
      }}
      faqs={FAQS}
      clusterLinks={[
        {
          href: "/",
          badge: "Single Coach + OCR",
          title: "FM27 Coach Star Calculator",
          desc: "Scan any coach screenshot with Ctrl+V or test individual +0.5★ attribute breakpoints."
        },
        {
          href: "/fm27-best-coaches",
          badge: "321 Verified Staff",
          title: "FM27 Best Coaches & Free Agents",
          desc: "Filter 95 zero-compensation free agents and 5-star specialists by wage and role."
        },
        {
          href: "/fm27-staff-calculator",
          badge: "Recruitment & Medical",
          title: "Scout, Physio & HoYD Checker",
          desc: "Check your Chief Scout, Head of Youth Development, Physios, and Performance Analysts."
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
      <Fm27OptimizerClient seoFooter={seoFooter} />
    </>
  );
}
