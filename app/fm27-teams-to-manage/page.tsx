import type { Metadata } from "next";
import Link from "next/link";
import { Fm27ClubPlannerClient } from "@/components/fm27/Fm27ClubPlannerClient";
import { buildFaqJsonLd, Fm27SeoGuide, type SeoFaqItem } from "@/components/fm27/Fm27SeoGuide";
import { defaultOgImage, siteName, siteUrl } from "@/lib/siteMetadata";

const pageTitle = "FM27 Teams to Manage, Save Ideas & Transfer Budgets (2026–27)";
const pageDescription =
  "Explore 34 FM27 save ideas and 2026–27 club transfer budgets — Leicester, Sheff Wed, Bursaspor, Como (£25.8M), Paris FC & Arsenal (£152.7M) with targets.";

export const metadata: Metadata = {
  title: { absolute: pageTitle },
  description: pageDescription,
  alternates: { canonical: "/fm27-teams-to-manage" },
  openGraph: {
    type: "website",
    url: "/fm27-teams-to-manage",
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
    q: "Which club has the biggest starting transfer budget in Football Manager 27?",
    a: "Arsenal leads FM27 (27.1) globally with a £152.7M starting transfer budget alongside Max Dowman (170–200 PA) and Myles Lewis-Skelly (172 PA), followed by Brighton & Hove Albion (£67.7M), Como 1907 (topping Serie A at £25.8M), and Championship leader West Ham United (£25.0M)."
  },
  {
    q: "Who are the best Fallen Giant saves to manage in FM27 (2026–27)?",
    a: "Top 2026–27 fallen-giant storylines include Leicester City and Sheffield Wednesday in EFL League One, Bursaspor back in TFF 1. Lig (with Kerem Matışlı), FC Nantes and AS Saint-Étienne in Ligue 2, UC Sampdoria in Serie B, Hertha BSC in 2. Bundesliga, Real Zaragoza in Primera Federación, and 7-time early Italian champions Pro Vercelli in Serie C."
  },
  {
    q: "Can I manage Bucaspor 1928 or lower-league youth-factory saves out of the box in FM27?",
    a: "Athletic Club (£20.3M, Basque-only policy), AFC Ajax (£8.5M), FC Nordsjælland, RC Lens, Cruzeiro, and Bursaspor are playable out of the box. Bucaspor 1928 competes in TFF 3. Lig (Tier 4) in 2026–27 and requires a community Türkiye lower-league database pack in FM27."
  },
  {
    q: "How should I approach a £0 budget save like Sheffield Wednesday, Leeds United, or Adana Demirspor?",
    a: "On Day 1, keep transfer spend at £0: invite uncontracted under-23 academy releases on trial, target affordable Day-1 free agents (Mamadou Sow, Ahmed Khaled, Moïse Diarrassouba, Jadel Katongo, Sam Rak-Sakyi, or Oleksandr Zinchenko / Simon Mignolet at Premier League level), fill coaching gaps with zero-compensation free-agent staff, and borrow Big-6 U21s on zero-wage loans."
  },
  {
    q: "Does the Day-1 Club Planner match real signings to my club's actual transfer budget?",
    a: "Yes. Every club and budget tier filters our 91-wonderkid, 82-free-agent, 89-free-agent-coach, and 55-backroom databases strictly by your club's starting budget ceiling and tier reputation — and honors Athletic Club's Basque-only recruitment policy."
  }
];

const structuredData = [
  {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "FM27 Teams to Manage & Day-1 Club Save Planner",
    applicationCategory: "GameApplication",
    operatingSystem: "Web",
    description: pageDescription,
    url: `${siteUrl}/fm27-teams-to-manage`,
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    creator: { "@type": "Organization", name: siteName, url: siteUrl }
  },
  {
    "@context": "https://schema.org",
    "@type": "Dataset",
    name: "FM27 2026–27 Save Ideas, Fallen Giants & Transfer Budgets Database",
    description: pageDescription,
    url: `${siteUrl}/fm27-teams-to-manage`,
    isAccessibleForFree: true,
    license: `${siteUrl}/terms`,
    creator: { "@type": "Organization", name: siteName, url: siteUrl }
  },
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "FM Workbench", item: `${siteUrl}/` },
      { "@type": "ListItem", position: 2, name: "Teams & Save Ideas (34)", item: `${siteUrl}/fm27-teams-to-manage` }
    ]
  },
  buildFaqJsonLd(FAQS)
];

export default function Fm27TeamsToManagePage() {
  const seoFooter = (
    <Fm27SeoGuide
      faqGroupId="teams-to-manage"
      byline="FM Workbench Team · Data: 27.1 (2026–27 Starting Budgets)"
      heading="FM27 Save Archetypes, Starting Transfer Budgets & Rebuilds"
      sections={[
        {
          heading: "Choosing Between War-Chest Giants, Fallen Giants, and Zero-Budget Climbs",
          paragraphs: [
            "A rewarding Football Manager 27 save hinges on choosing constraints that match the story you want to play across five to ten seasons. Arsenal leads the global Patch 27.1 starting budget table at £152.7M backed by elite academy prospects, while Como 1907 heads Serie A spending at £25.8M and West Ham United tops the Championship at £25.0M. By contrast, fallen-giant rebuilds like Leicester City and Sheffield Wednesday in League One, Bursaspor in TFF 1. Lig, Sampdoria in Serie B, and Real Zaragoza in Primera Federación demand disciplined wage cuts and smart free-transfer sequencing.",
            "Pure restriction saves add another layer entirely. Athletic Club (£20.3M) enforces its authentic Basque-only recruitment policy, while zero-budget challenges test your ability to secure Premier League survival at Leeds United or construct promotion-caliber squads at Sheffield Wednesday and Adana Demirspor solely through trials, academy graduates, zero-wage loans, and free-agent staff."
          ]
        },
        {
          heading: "Matching Every Day-1 Recruitment Plan to Realistic Budget Ceilings",
          paragraphs: [
            "Opening a save with £0 to £1M in transfer funds makes marquee wonderkid shortlists practically useless. On Day 1 at a tight budget club, redirect staff effort toward three levers: unattached academy releases aged 18–22 brought in on trial, zero-compensation coaching and medical staff who lift training output immediately, and expiring-contract pre-agreements planned six months ahead.",
            "Mid-tier European rebuilds operating between £3.5M and £26M — such as Ajax, Galatasaray, Fenerbahçe, Palermo, or Paris FC — hit the sweet spot for Moneyball trading. Pair one or two sub-£3.5M high-PA wonderkids with experienced December 2026 expiring contracts so you compete domestically immediately while building sell-on profit."
          ]
        },
        {
          heading: "Checking League Playability and Currency Context Before Launching",
          paragraphs: [
            "All 34 club storylines reflect 2026–27 database realities, including clear callouts whenever a historic club sits below default playable tiers. Bucaspor 1928, for instance, competes in Türkiye's TFF 3. Lig (Tier 4), so starting that youth-factory climb requires installing a community lower-league database pack before save creation.",
            "Use the workspace currency toggle to read every starting transfer budget, wage tier, and wonderkid asking price natively in GBP, EUR, or USD — keeping comparisons clean when jumping between Premier League, Serie A, La Liga, Bundesliga, and Süper Lig rebuilds."
          ]
        }
      ]}
      table={{
        caption: "Headline FM27 (27.1) Save Ideas Across All 5 Club Tiers",
        headers: ["Club Tier / Budget", "Representative 2026–27 Clubs", "Core Day-1 Recruitment Move"],
        rows: [
          ["Elite Giants (£20M–£153M)", "Arsenal (£152.7M), Brighton (£67.7M), Barcelona (£21.5M), Athletic Club (£20.3M)", "4.5★–5.0★ Free Staff + Jun '27 Bosman Targets"],
          ["Moneyball & Europe (£3.5M–£26M)", "Como (£25.8M), Man Utd (£14.4M), Galatasaray (£8.5M), Ajax (£8.5M), Fenerbahçe (£7.5M)", "Sub-£8M High-PA Wonderkids + Dec '26 Expiries"],
          ["Tight Top-Flight (£0–£11M)", "Sunderland (£10.8M), Paris FC (£4.3M), Deportivo (£3.0M), Schalke (£2.5M), Aston Villa (£0.86M), Leeds (£0)", "Day-1 Free Agents + Outstanding Physios + U21 Loans"],
          ["2nd-Tier Climb (£0.8M–£25M)", "West Ham (£25.0M), Birmingham (£4.5M), Sampdoria (£3.6M), Palermo (£3.5M), Nantes (£1M), Bursaspor (£0.8M)", "£0–£3M Bargain Wonderkids + Set Piece Specialist"],
          ["Lower-League & Youth (£0–£0.5M)", "Leicester (£0.5M), Zaragoza (£0.4M), Pro Vercelli (£0.1M), Sheff Wed (£0), Adana Demirspor (£0), Bucaspor 1928 (£0)", "Free U23 Academy Releases + £0 Free-Agent Staff"]
        ]
      }}
      faqs={FAQS}
      summaryNote={
        <>
          Connects 34 authentic 2026–27 Football Manager 27 club saves with live targets from{" "}
          <Link href="/fm27-wonderkids">FM27 Wonderkids (91)</Link>,{" "}
          <Link href="/fm27-best-free-agents">Free Agents &amp; Bosman (82)</Link>,{" "}
          <Link href="/fm27-staff-optimizer">Auto-Assign Staff</Link>, and{" "}
          <Link href="/fm27-role-calculator">Player Role Fit</Link>.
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
      <Fm27ClubPlannerClient seoFooter={seoFooter} />
    </>
  );
}
