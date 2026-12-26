import type { Metadata } from "next";
import Link from "next/link";
import { Fm27OptimizerClient } from "@/components/fm27/Fm27OptimizerClient";
import { buildFaqJsonLd, Fm27SeoGuide, type SeoFaqItem } from "@/components/fm27/Fm27SeoGuide";
import { defaultOgImage, siteName, siteUrl } from "@/lib/siteMetadata";

const pageTitle = "FM27 Staff Optimizer — Auto-Assign 9 Training Roles | FM Workbench";
const pageDescription =
  "Import or add your Football Manager 27 coaches to auto-assign the highest-star lead across all 9 training slots and find free-agent upgrades.";

export const metadata: Metadata = {
  title: { absolute: pageTitle },
  description: pageDescription,
  alternates: { canonical: "/fm27-staff-optimizer" },
  openGraph: {
    type: "website",
    url: "/fm27-staff-optimizer",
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
    q: "How do I load my club's coaching staff into FM27 Auto-Assign Staff?",
    a: "Search and add coaches from our 330-specialist index (321 coaches + 32 signable legends, with 23 appearing in both lists), import your Saved Shortlist in one click, add any custom club or lower-league coach directly (including via screenshot scan or from the Coach Calculator), or paste/import an exported .html / .csv staff table. Your squad saves automatically in your browser's local storage so navigating between pages never wipes your lineup."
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
    a: "Yes. If your table contains FM27's default words (Elite, Outstanding, Very Good, Good), it evaluates FM27 word ratings; if it contains 1–20 integers, it evaluates 1–20 coaching star estimates."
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
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    creator: { "@type": "Organization", name: siteName, url: siteUrl }
  },
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "FM Workbench", item: `${siteUrl}/` },
      { "@type": "ListItem", position: 2, name: "FM27 Auto-Assign Staff", item: `${siteUrl}/fm27-staff-optimizer` }
    ]
  },
  buildFaqJsonLd(FAQS)
];

export default function Fm27StaffOptimizerPage() {
  const seoFooter = (
    <Fm27SeoGuide
      faqGroupId="opt"
      heading="Building an Optimal Nine-Slot Senior Coaching Team"
      sections={[
        {
          heading: "One-to-One Lead Assignment Beats Redundant Generalists",
          paragraphs: [
            "Football Manager calculates each training category's star ceiling strictly from the single strongest coach assigned to it. Putting two average coaches on Attacking Tactical reduces their workload, but it never raises the session ceiling above the better coach's individual rating. In practice, your first priority at any club size is placing one dedicated specialist onto each of the nine senior categories.",
            "Once all nine lead seats are filled, any remaining coaching slots granted by the board become workload-relief seats. Assign your assistant manager or extra general coaches to the heaviest tactical or physical categories so every star rating runs at Light workload during double-match weeks without forcing your top specialist to dilute focus."
          ]
        },
        {
          heading: "Balancing Six Outfield Slots Against Specialist Contracts",
          paragraphs: [
            "Suppose a mid-table club has room for nine senior coaches alongside an assistant manager, and your existing backroom already includes a dedicated Goalkeeping coach and a Fitness coach. Because specialist Goalkeeping, Fitness, and Set Piece contracts restrict which categories those staff can lead, locking their assignments first reveals where real gaps remain inside the six outfield Attacking, Defending, and Possession slots.",
            "Running the optimizer after pasting your current staff table highlights immediate swaps. A coach stuck on Possession Technical may actually be half a star stronger on Defending Tactical, freeing you to spend your single open vacancy on a free-agent Attacking Technical specialist rather than replacing two staff members at once."
          ]
        },
        {
          heading: "Separating First-Team Eligibility From Youth and Scouting Staff",
          paragraphs: [
            "A common mistake when exporting a raw FM27 staff screen is accidentally including U21 managers, U19 coaches, Heads of Youth Development, Scouts, Analysts, or Physiotherapists in your senior planning sheet. Those roles cannot lead first-team training sessions inside the game, so mixing them into a manual spreadsheet creates invalid recommendations you cannot execute on the Training screen.",
            "By filtering non-eligible roles out automatically and keeping your imported squad saved locally in browser storage, you can test free-agent upgrades alongside existing staff as you negotiate new contracts across pre-season and mid-season windows."
          ]
        }
      ]}
      table={{
        caption: "All 9 FM27 Senior Training Categories & Eligible Contracts",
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
      summaryNote={
        <>
          Automatically assigns your senior Football Manager 27 coaches 1-to-1 across all nine training slots while respecting GK, Fitness, and Set Piece contract locks — read our{" "}
          <Link href="/fm27-free-agent-coaches-guide">FM27 Free Agent Coaches Guide</Link> or browse{" "}
          <Link href="/fm27-best-coaches">321 Best Coaches</Link>.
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
      <Fm27OptimizerClient seoFooter={seoFooter} />
    </>
  );
}
