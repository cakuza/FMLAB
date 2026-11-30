import type { Metadata } from "next";
import { Fm27OptimizerClient } from "@/components/fm27/Fm27OptimizerClient";
import { buildFaqJsonLd, Fm27SeoGuide, type SeoFaqItem } from "@/components/fm27/Fm27SeoGuide";
import { siteName, siteUrl } from "@/lib/siteMetadata";

const pageTitle = "FM27 Staff Optimizer — Auto-Assign 9 Training Roles (.html) | FM Workbench";
const pageDescription =
  "Drop your Football Manager 27 Ctrl+P (.html) staff export to automatically assign the highest-star lead coach to all 9 training categories and spot free-agent upgrades.";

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
    q: "How do I export my coaching staff from Football Manager 27 for auto-assignment?",
    a: "Open Staff → Overview in FM27, ensure Coaching and Mental attribute columns are visible in your view, press Ctrl+P (or Cmd+P on macOS), select Web Page (.html), and drop that saved file directly into the optimizer. Everything runs locally in your browser with zero server uploads."
  },
  {
    q: "Why does the optimizer exclude U21 Coaches, Scouts, and Physios by default?",
    a: "In Football Manager, Youth/U21/U19 coaches, Heads of Youth Development, Scouts, Analysts, and Medical staff cannot be assigned to First-Team training categories. Filtering them automatically prevents illegal assignments that you cannot replicate inside the game."
  },
  {
    q: "Does assigning two coaches to one category increase its star rating?",
    a: "No. Each training category's star ceiling is set strictly by the single best lead coach assigned to that category. Assign your top 9 specialists 1-to-1 first, then place remaining general coaches onto heavy-workload categories to keep Coaching Workload at Light."
  },
  {
    q: "Does the importer work with both FM27 word bands and 1–20 custom numeric skins?",
    a: "Yes. If your exported HTML table contains FM27's default words (Elite, Outstanding, Very Good, Good), it evaluates word-band ratings; if your skin exports 1–20 integers, it automatically switches to exact numeric calculation."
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
      heading="Solve Your Club's Best 9-Role Coaching Setup in One Click"
      lead="When two coaches compete for the same training slot — for example, both your Assistant Manager and First Team Coach peak at 4.5★ in Attacking Tactical while Defending Technical drops to 3.0★ — greedy manual picking leaves avoidable star gaps. Our exact dynamic-programming solver evaluates every legal 9-slot permutation simultaneously."
      whyItMattersTitle="Built Around Real FM27 Contract & Workload Rules"
      whyItMattersParagraphs={[
        "Generic spreadsheet calculators ignore Football Manager's contracted role locks: a Goalkeeping Coach can only coach Goalkeeping, a Fitness Coach is restricted to Fitness, and a Set Piece Coach only covers Set Pieces, whereas general Coaches, First Team Coaches, and Assistant Managers can cover any of the nine categories.",
        "Whenever any category in your club lineup falls below 4.0★, the optimizer cross-checks our verified 321-coach database (excluding coaches already at your club) and surfaces 1-click Free-Agent specialists you can copy straight into your in-game staff search bar."
      ]}
      steps={[
        {
          step: "01",
          title: "Export Staff → Overview (.html)",
          detail: "Press Ctrl+P (Cmd+P on Mac) in FM27 Staff Overview — or add coaches directly from our 390-coach search box."
        },
        {
          step: "02",
          title: "Verify Senior & Role Locks",
          detail: "U21 staff are excluded automatically and GK, Fitness, and Set Piece coaches stay locked to legal slots."
        },
        {
          step: "03",
          title: "Plug Weak Slots with Free Agents",
          detail: "Click any green Free-Agent pill next to sub-4.0★ slots to copy the coach's name for instant in-game signing."
        }
      ]}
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
          ["Set Pieces", "Set Piece Coach / Coach / Asst. Manager", "Set Pieces + Tactical Knowledge + Mental"]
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
