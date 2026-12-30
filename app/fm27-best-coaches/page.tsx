import type { Metadata } from "next";
import Link from "next/link";
import { Fm27CoachesClient } from "@/components/fm27/Fm27CoachesClient";
import { buildFaqJsonLd, Fm27SeoGuide, type SeoFaqItem } from "@/components/fm27/Fm27SeoGuide";
import { defaultOgImage, siteName, siteUrl } from "@/lib/siteMetadata";

const pageTitle = "FM27 Best Coaches: 5-Star Staff & Free Agents (Data: 27.1)";
const pageDescription =
  "Compare 321 verified 4.0★–5.0★ Football Manager 27 coaches across Attacking, Defending, Possession, Fitness, GK & Set Pieces, including 89 €0 free agents.";

export const metadata: Metadata = {
  title: { absolute: pageTitle },
  description: pageDescription,
  alternates: { canonical: "/fm27-best-coaches" },
  openGraph: {
    type: "website",
    url: "/fm27-best-coaches",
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

const BEST_COACHES_FAQS: SeoFaqItem[] = [
  {
    q: "Who are the best free agent coaches in Football Manager 27?",
    a: "Top unattached coaches at the start of FM27 include Ulf Häfelinger, Holger Broich, Mário Monteiro, and Scott Piri (5.0★ Fitness), Pepe (5.0★ Defending Tactical), Víctor Valdés, Adriano Bonaiuti, and Alan Fettis (4.5★ Goalkeeping), and Rodolfo Borrell, Daniele Baldini, and Nélson Morgado (4.5★ multi-role outfield specialists)."
  },
  {
    q: "Who are the best Set Piece, Fitness, and Goalkeeping coaches in FM27?",
    a: "For Set Pieces, Nicolas Jover (Arsenal) and Aaron Danks (Bayern München) reach 4.5★, while Daniele Baldini, Aaron Briggs, Rodrigo Caio, and Grant Leadbitter hit 4.0★ as free agents. For Fitness, Ulf Häfelinger, Holger Broich, Mário Monteiro, Scott Piri, Lorenzo Buenaventura, and Pedro Gómez reach the 5.0★ ceiling. For Goalkeeping, Claudio Filippi and José Ramón De La Fuente reach 5.0★, while Víctor Valdés and Adriano Bonaiuti offer 4.5★ without compensation."
  },
  {
    q: "Who are the best Attacking, Defending, and Possession coaches in FM27?",
    a: "Pepe and Giuseppe Baresi (Inter) reach 5.0★ in Defending Tactical, with Daniele Baldini (4.5★ free agent) leading Defending Technical. Gilberto Andrade and Nélson Morgado hit 4.5★ in Possession Tactical, Rodolfo Borrell (free agent) and Nate Weiss (Stuttgart) reach 4.5★ across both Possession Technical and Attacking Technical, Jorge Rosário delivers 4.5★ in Possession Technical, and Augusto Gama (Rio Ave) hits 4.5★ in Attacking Technical."
  },
  {
    q: "How many coaches do I need for 4.5★ to 5.0★ training across all 9 categories?",
    a: "Assigning one dedicated lead specialist to each of the 9 FM27 training categories (6 outfield Tactical/Technical slots, Goalkeeping, Fitness, and Set Pieces) prevents workload dilution and maximizes training star quality."
  },
  {
    q: "Why don't some listed coaches appear in my FM27 staff search?",
    a: "Staff availability depends on your save's loaded nations and database size (Small, Medium, or Large). Loading major European and South American leagues or using a Large custom database unlocks the full 321-coach pool."
  },
  {
    q: "How do I quickly sign or auto-assign coaches from this list in FM27?",
    a: "Filter by your weakest training zone or toggle Free Agents Only, click the copy button beside any coach's name, and paste directly into the FM27 search bar (Ctrl+F / Cmd+F). Once hired, import your staff view into the Auto-Assign Staff optimizer to lock all 9 categories."
  }
];

const structuredData = [
  {
    "@context": "https://schema.org",
    "@type": "Dataset",
    name: "Football Manager 27 Best Coaches Database (321 Specialists)",
    description: pageDescription,
    url: `${siteUrl}/fm27-best-coaches`,
    isAccessibleForFree: true,
    license: `${siteUrl}/terms`,
    creator: { "@type": "Organization", name: siteName, url: siteUrl }
  },
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "FM Workbench", item: `${siteUrl}/` },
      { "@type": "ListItem", position: 2, name: "FM27 Best Coaches", item: `${siteUrl}/fm27-best-coaches` }
    ]
  },
  buildFaqJsonLd(BEST_COACHES_FAQS)
];

export default function Fm27BestCoachesPage() {
  const seoFooter = (
    <Fm27SeoGuide
      faqGroupId="best-coaches"
      byline="FM Workbench Team · Data: 27.1 (FM27 Starting Database)"
      heading="FM27 Best Coaches by All 9 Training Categories & Common Questions"
      sections={[
        {
          heading: "Structuring a Zero-Compensation Backroom Rebuild on Day One",
          paragraphs: [
            "Before paying six- or seven-figure compensation to poach coaches from rival clubs, check the 89 unattached specialists inside this database. A fresh save opens with immediate five-star and four-and-a-half-star quality available for zero transfer fee: Ulf Häfelinger, Holger Broich, Mário Monteiro, and Scott Piri cover Fitness at the ceiling, Pepe anchors Defending Tactical, Víctor Valdés and Adriano Bonaiuti lock down Goalkeeping, and Rodolfo Borrell stretches across both Possession and Attacking Technical.",
            "Saving compensation early preserves transfer budget for players while upgrading training session quality from week one of pre-season. Always filter by your club's weakest category first and sort by wage band so smaller clubs avoid wasting time negotiating with Elite earners who will reject lower-tier reputation."
          ]
        },
        {
          heading: "Prioritizing Scarce Set Piece and Attacking Technical Specialists",
          paragraphs: [
            "Most saves quickly flood with defensive and fitness coaches, whereas elite Set Piece and Attacking Technical staff stay genuinely scarce across Football Manager 27. Club-contracted leaders such as Nicolas Jover and Aaron Danks sit at 4.5★ for Set Pieces, while free agents Daniele Baldini, Aaron Briggs, Rodrigo Caio, and Grant Leadbitter provide dependable 4.0★ value without buyout clauses.",
            "Because Set Pieces relies heavily on Tactical Knowledge alongside Set Pieces coaching, verify whether your shortlisted candidate can lead Attacking or Defending slots as secondary cover too. A versatile 4.0★ Set Piece coach who double-covers Attacking Tactical often outperforms a pure specialist at Championship or mid-table European clubs."
          ]
        },
        {
          heading: "How Database Size and Licence Badges Affect Staff Search",
          paragraphs: [
            "Every profile in this 321-coach directory is verified against the FM27 Patch 27.1 database, yet individual names only appear in your save search when their nation or league tier is loaded. Using a Large custom database with major European and South American nations active ensures the widest pool of free agents and multi-role assistants.",
            "For younger managers under 45 who still carry National A or Continental B licences, remember that displayed stars are only a Day-1 snapshot. Funding coaching badges over two seasons routinely lifts promising four-star hires into permanent four-and-a-half-star club pillars."
          ]
        }
      ]}
      table={{
        caption: "FM27 Top Free-Agent & Club Specialists Across All 9 Training Categories",
        headers: ["FM27 Training Category", "Top Free-Agent Targets (€0 Compensation)", "Top Club-Contracted Specialists"],
        rows: [
          ["Defending · Tactical", "Pepe (5.0★), Daniele Baldini (4.5★), Nélson Morgado (4.5★), Adrien Silva (4.5★)", "Giuseppe Baresi (5.0★ · Inter), Curtis Fleming (4.5★ · Charlton), Ricardo Silva (4.5★ · Famalicão)"],
          ["Defending · Technical", "Daniele Baldini (4.5★), Pepe (4.0★), Rodolfo Borrell (4.0★), Nélson Morgado (4.0★)", "Giuseppe Baresi (4.5★ · Inter), Aaron Danks (4.0★ · Bayern München), Curtis Fleming (4.0★)"],
          ["Possession · Tactical", "Pepe (4.5★), Nélson Morgado (4.5★), Gilberto Andrade (4.5★), Ulf Häfelinger (4.0★)", "Giuseppe Baresi (4.5★ · Inter), André Castro (4.5★ · Porto), Ricardo Chaves (4.5★ · Sporting CP)"],
          ["Possession · Technical", "Rodolfo Borrell (4.5★), Jorge Rosário (4.5★), Michal Hipp (4.5★), Ulf Häfelinger (4.0★)", "Nate Weiss (4.5★ · Stuttgart), Giuseppe Baresi (4.0★ · Inter), Aaron Danks (4.0★ · Bayern München)"],
          ["Attacking · Tactical", "Rodolfo Borrell (4.0★), Aaron Briggs (4.0★), Giuseppe Irrera (4.0★), Maurizio Trombetta (4.0★)", "Giuseppe Baresi (4.0★ · Inter), Aaron Danks (4.0★ · Bayern München), Nate Weiss (4.0★ · Stuttgart)"],
          ["Attacking · Technical", "Rodolfo Borrell (4.5★), Aaron Briggs (4.0★), Maurizio Trombetta (4.0★), Xaver Zembrod (4.0★)", "Nate Weiss (4.5★ · Stuttgart), Augusto Gama (4.5★ · Rio Ave), Giuseppe Baresi (4.0★ · Inter)"],
          ["Goalkeeping", "Víctor Valdés (4.5★), Adriano Bonaiuti (4.5★), Alan Fettis (4.5★), Carlo L'Ami (4.5★)", "Claudio Filippi (5.0★ · Fiorentina), José Ramón De La Fuente (5.0★ · Barcelona), Iñaki Caña (4.5★ · Arsenal)"],
          ["Fitness", "Ulf Häfelinger (5.0★), Holger Broich (5.0★), Mário Monteiro (5.0★), Scott Piri (5.0★)", "Lorenzo Buenaventura (5.0★ · Man City), Pedro Gómez (5.0★ · PSG), Javier Mallo (5.0★ · Villarreal)"],
          ["Set Pieces", "Daniele Baldini (4.0★), Aaron Briggs (4.0★), Rodrigo Caio (4.0★), Grant Leadbitter (4.0★)", "Nicolas Jover (4.5★ · Arsenal), Aaron Danks (4.5★ · Bayern München), Lino Godinho (4.0★ · Porto)"]
        ]
      }}
      faqs={BEST_COACHES_FAQS}
      summaryNote={
        <>
          Curated Football Manager 27 database of 321 verified 4.0★–5.0★ specialist coaches and 89 free agents — evaluate custom regens in the{" "}
          <Link href="/">FM27 Coach Calculator</Link>, balance slots in{" "}
          <Link href="/fm27-staff-optimizer">Auto-Assign Staff</Link>, or read our{" "}
          <Link href="/fm27-free-agent-coaches-guide">Free Agent Coaches Guide</Link>.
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
      <Fm27CoachesClient
        initialMode="coaches"
        h1Title="FM27 Best Coaches"
        seoFooter={seoFooter}
      />
    </>
  );
}
