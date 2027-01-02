import type { Metadata } from "next";
import Link from "next/link";
import { Fm27RecruitmentClient } from "@/components/fm27/Fm27RecruitmentClient";
import { buildFaqJsonLd, Fm27SeoGuide, type SeoFaqItem } from "@/components/fm27/Fm27SeoGuide";
import { defaultOgImage, siteName, siteUrl } from "@/lib/siteMetadata";

const pageTitle = "FM27 Best Free Agents & Expiring Contracts (2027 List)";
const pageDescription =
  "Sign 82 Football Manager 27 free agents and 2027 Bosman stars (Data: 27.1) — Karim Benzema, Christian Eriksen, Javi Serrano, Harry Kane, and Neymar.";

export const metadata: Metadata = {
  title: { absolute: pageTitle },
  description: pageDescription,
  alternates: { canonical: "/fm27-best-free-agents" },
  openGraph: {
    type: "website",
    url: "/fm27-best-free-agents",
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

const FREE_AGENTS_FAQS: SeoFaqItem[] = [
  {
    q: "Who are the best free agents at the start of Football Manager 27?",
    a: "Karim Benzema (CA 145) holds the highest Current Ability among unattached players when a fresh FM27 save opens on July 13, 2026, followed by Christian Eriksen (CA 144), Francesco Acerbi (CA 143), Solly March (CA 142), Oleksandr Zinchenko (CA 141), James Milner (CA 141), Luuk de Jong (CA 139), Adam Webster (CA 138), and Raphaël Guerreiro (CA 136)."
  },
  {
    q: "Why does Karim Benzema have a Ret tag in FM27, and does Patch 27.2 change it?",
    a: "Karim Benzema (CA 145) starts a fresh Football Manager 27 save on July 13, 2026 carrying an end-of-Season-1 retirement flag (Ret). On Patch 27.1, free agents did not cancel retirement plans upon signing, locking him strictly to one campaign; FM27 Patch 27.2 fixed that bug so joining a new club can cancel his planned retirement, though at age 38 on £75k–£110k/wk demands he is still best budgeted on a one-year or 1+1 mentor contract."
  },
  {
    q: "Who are the best young free agents and free goalkeepers in FM27?",
    a: "Spanish holding midfielder Javi Serrano (23, CA 114 / PA 146) leads the uncontracted under-23 pool verified in FM27 Data: 27.1 alongside Moïse Diarrassouba (17, PA 120–150), Mamadou Sow (20, PA 120–150), Ahmed Khaled (19, PA 120–150), Jeppe Corfitzen (21, PA 110–140), Daniel Rigge (20, PA 110–140), Marcel Beifus (23, CA 115 / PA 130), and Amourricho van Axel Dongen (21, CA 113 / PA 130). Top free-agent goalkeepers include Simon Mignolet (38, CA 129), Juan Carlos (38, CA 128), Sergio Rico (32, CA 125 / PA 150), Vicente Guaita (39, CA 122), and U23 keepers Tobi Oluwayemi (23) and Matéo Husselin (20)."
  },
  {
    q: "Which FM27 expiring contracts can be approached on Day 1 vs January 2027?",
    a: "Players whose contracts expire on December 31, 2026 — including Heung-Min Son (LAFC), Neymar (Santos), Evander, Arthur, and Thiago Silva — are already inside their final six months on July 13, 2026 and can be offered pre-contracts immediately. Contracts ending June 30, 2027 — led by Harry Kane (CA 188), Thibaut Courtois (CA 181), Bruno Fernandes (CA 178), Virgil van Dijk (CA 177), and Alisson (CA 172) — open for foreign Bosman talks on January 1, 2027, while England-to-England domestic approaches open one month before expiry (May 31, 2027) and U23/U24 expiring prospects may carry statutory training or tribunal compensation."
  },
  {
    q: "Which free agents start FM27 injured on opening day?",
    a: "Christian Eriksen and Matías Vecino carry the Inj status flag when a new FM27 save begins on July 13, 2026, so check medical durations before promising immediate Regular Starter playing time."
  }
];

const structuredData = [
  {
    "@context": "https://schema.org",
    "@type": "Dataset",
    name: "Football Manager 27 Best Free Agents & 2027 Expiring Contracts Database",
    description: pageDescription,
    url: `${siteUrl}/fm27-best-free-agents`,
    isAccessibleForFree: true,
    license: `${siteUrl}/terms`,
    creator: { "@type": "Organization", name: siteName, url: siteUrl }
  },
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "FM Workbench", item: `${siteUrl}/` },
      { "@type": "ListItem", position: 2, name: "FM27 Free Agents & Bosman 2027", item: `${siteUrl}/fm27-best-free-agents` }
    ]
  },
  buildFaqJsonLd(FREE_AGENTS_FAQS)
];

export default function Fm27BestFreeAgentsPage() {
  const seoFooter = (
    <Fm27SeoGuide
      faqGroupId="free-agents-players"
      byline="FM Workbench Team · Data: 27.1 (27.1.0 Launch DB)"
      heading="FM27 Free Agents, Young Free Prospects & 2027 Bosman Windows"
      sections={[
        {
          heading: "Distinguishing One-Season Finishers From Multi-Year Free Value",
          paragraphs: [
            "Opening day on July 13, 2026 presents an unusually strong crop of unattached veterans, headlined by Karim Benzema (CA 145) alongside Christian Eriksen (144), Francesco Acerbi (143), Solly March (142), Oleksandr Zinchenko (141), James Milner (141), and Raphaël Guerreiro (136). Treating every veteran equally wastes wage budget: Benzema opens July 13 with an end-of-Season-1 Ret flag (strictly a one-season lock in Patch 27.1, whereas Patch 27.2 allows free agents to cancel retirement plans after signing for a new club), while Eriksen and Matías Vecino open the save carrying active injury flags.",
            "Before locking high signing-on bonuses or Star Player promises onto aging free agents, confirm medical recovery length and expected physical decline. Prime-age options such as goalkeeper Sergio Rico (32) and development-ready U23 releases like Javi Serrano (23, PA 146) or Moïse Diarrassouba (17, PA 120–150) often return far stronger resale and multi-season value. Use the 8-league CA/wage benchmark selector and side-by-side compare modal above to check whether a free agent's wage ask sits below your league median."
          ]
        },
        {
          heading: "Navigating December 2026 and June 2027 Pre-Contract Rules",
          paragraphs: [
            "Contract expiry calendars create two distinct Bosman windows in the first year of an FM27 save. Players expiring on December 31, 2026 — including Heung-Min Son, Neymar, Arthur, Thiago Silva, and Evander — sit inside their final six months on Day 1, though MLS-based options require careful contract-option checks before planning January arrivals.",
            "European stars expiring on June 30, 2027 — led by Harry Kane, Thibaut Courtois, Bruno Fernandes, Virgil van Dijk, and Alisson — open for foreign club pre-contract talks on January 1, 2027. English domestic clubs must wait until one month before expiry (May 31, 2027) to approach rivals within England, and expiring U23 or U24 talents can still trigger statutory training or tribunal compensation even without a transfer fee."
          ]
        },
        {
          heading: "Managing Hidden Wage Demands, Loyalty, and Squad Hierarchy",
          paragraphs: [
            "A zero transfer fee rarely means zero financial impact. High-reputation free agents routinely compensate for unattached status by requesting elevated signing-on fees, agent payments, and guaranteed Playing Time promises that quickly destabilize dressing-room morale if they drop behind younger starters.",
            "Negotiate shorter one-plus-one optional extension contracts for players over 32, preserve strict wage-structure tiers, and pair incoming veteran mentors with academy prospects inside compatible Personality mentoring groups so your club extracts long-term value even after the veteran declines."
          ]
        }
      ]}
      table={{
        caption: "FM27 Contract Expiry & Free Transfer Approach Windows (27.1.0 Database)",
        headers: ["Signing Window", "When You Can Offer Contract", "Standout FM27 27.1.0 Targets"],
        rows: [
          ["Day-1 Free Agents", "July 13, 2026 (Zero-fee instant join)", "Karim Benzema (CA 145 · Ret S1 in 27.1; cancellable in 27.2), Christian Eriksen (144), Acerbi (143), Solly March (142), Zinchenko (141), James Milner (141), Raphaël Guerreiro (136), Simon Mignolet (GK)"],
          ["U23 Free Prospects", "July 13, 2026 (Zero-fee instant join)", "Javi Serrano (23 · PA 146), Moïse Diarrassouba (17 · 120–150), Mamadou Sow (20 · 120–150), Ahmed Khaled (19 · 120–150), Marcel Beifus (23), Jeppe Corfitzen (21), Matéo Husselin (GK)"],
          ["Dec 31, 2026 Expiries", "July 13, 2026 (Final 6 months · watch MLS options)", "Neymar (138 · Santos), Arthur (137 · Santos), Thiago Silva (136), Israel Reyes (136), Heung-Min Son (143 · LAFC MLS), Evander (138 · MLS)"],
          ["Jun 30, 2027 Expiries (Bosman)", "Jan 1, 2027 (Foreign) · May 31, 2027 (Eng Domestic)", "Harry Kane (CA 188), Thibaut Courtois (181), Bruno Fernandes (178), Virgil van Dijk (177), Alisson (172), Dimarco (163), Pulisic (158), Mateus Mané (18 · U19 Tribunal Comp)"]
        ]
      }}
      faqs={FREE_AGENTS_FAQS}
      summaryNote={
        <>
          Compiled from the Football Manager 27 starting database (Data: 27.1, July 13, 2026) with notes on the Patch 27.2 free-agent retirement-cancellation fix — compare tactical role pairs in{" "}
          <Link href="/fm27-role-calculator">Player Role Fit</Link>, scout U21 bargains in{" "}
          <Link href="/fm27-wonderkids">FM27 Wonderkids</Link>, or hire free-agent backroom coaches in{" "}
          <Link href="/fm27-best-coaches">Best Coaches</Link>.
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
      <Fm27RecruitmentClient
        mode="freeagents"
        h1Title="FM27 Free Agents & Bosman 2027"
        seoFooter={seoFooter}
      />
    </>
  );
}
