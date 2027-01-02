import type { Metadata } from "next";
import Link from "next/link";
import { defaultOgImage, siteUrl } from "@/lib/siteMetadata";

const pageTitle = "FM27 Wonderkid Bargains & PA Brackets Study (27.1) | FM Workbench";
const pageDescription =
  "Patch 27.1 data study of 91 verified FM27 wonderkids: 6 free U21s, 34 bargain targets up to £8M (15 at or below £3.5M), fee-vs-wage traps, and negative PA brackets.";
const canonicalUrl = `${siteUrl}/fm27-wonderkid-bargains-pa-brackets-guide`;

export const metadata: Metadata = {
  title: "FM27 Wonderkid Bargains & PA Brackets Study (27.1)",
  description: pageDescription,
  alternates: { canonical: "/fm27-wonderkid-bargains-pa-brackets-guide" },
  openGraph: {
    type: "article",
    url: canonicalUrl,
    siteName: "FM Workbench",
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

export default function WonderkidBargainsStudyPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${canonicalUrl}#webpage`,
        url: canonicalUrl,
        name: pageTitle
      },
      {
        "@type": "Article",
        "@id": `${canonicalUrl}#article`,
        isPartOf: { "@id": `${canonicalUrl}#webpage` },
        headline: "FM27 Wonderkid Bargains, Negative PA Brackets & Fee-vs-Wage Study",
        description: pageDescription,
        image: `${siteUrl}${defaultOgImage.url}`,
        author: { "@type": "Organization", name: "FM Workbench", url: siteUrl },
        publisher: { "@type": "Organization", name: "FM Workbench", url: siteUrl },
        datePublished: "2026-12-18T00:00:00+00:00",
        dateModified: "2027-01-02T00:00:00+00:00",
        mainEntityOfPage: { "@id": `${canonicalUrl}#webpage` }
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${canonicalUrl}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
          { "@type": "ListItem", position: 2, name: "Guides & Data Studies", item: `${siteUrl}/guides` },
          { "@type": "ListItem", position: 3, name: "FM27 Wonderkid Bargains & PA Brackets Study", item: canonicalUrl }
        ]
      },
      {
        "@type": "FAQPage",
        "@id": `${canonicalUrl}#faq`,
        mainEntity: [
          {
            "@type": "Question",
            name: "Why do low-wage wonderkids still cost £34M or more in FM27?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Club asking prices reflect Potential Ability ceiling, contract length, and club reputation rather than current youth wages. A teenager on £4.3k per week at a Champions League academy such as Ajax still triggers a £34M–£51M valuation when assigned a 160–190 dynamic PA bracket."
            }
          },
          {
            "@type": "Question",
            name: "How many truly free U21 wonderkids exist at the start of FM27?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Our verified Patch 27.1 cohort tracks six completely uncontracted U21 prospects on July 13, 2026 in the FM27 27.1 database: Mamadou Sow (20, PA 120–150), Ahmed Khaled (19, PA 120–150), Moïse Diarrassouba (17, PA 120–150), Amourricho van Axel Dongen (21, PA 130), Sam Rak-Sakyi (21, PA 130), and Jadel Katongo (21, PA 126)."
            }
          },
          {
            "@type": "Question",
            name: "Do negative Potential Ability brackets change after I start my save?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "No. Football Manager rolls one permanent hidden Potential Ability integer inside the bracket on the moment your career save is generated. Once rolled, that ceiling stays fixed for the rest of the save regardless of training quality or loan spells."
            }
          },
          {
            "@type": "Question",
            name: "What is the cheapest wonderkid transfer fee tier (estimated asking fees) to target in Season 1?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Focus on the 34 tracked bargain-tier prospects priced up to £8M — 15 of which sit at or below £3.5M, including Däulet Orynbasar (~£1.2M), Rui Araki (~£2.9M), Adnan Efe Fettahoğlu (~£360k), Belal Ateya (fixed PA 165 under £3M), Laciné Megnan (~£2.7M), and Matteo Cocchi (~£2.5M)."
            }
          },
          {
            "@type": "Question",
            name: "When should a wonderkid stay in academy training versus leaving on loan?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Between ages 15 and 18, top coaching stars, strong training facilities, and high hidden Professionalism drive growth fastest inside your club. From age 18 onward, regular competitive senior starts outperform reserve U21 fixtures, even on loan in a lower division."
            }
          }
        ]
      }
    ]
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="content-page">
        <div className="content-body">
          <h1 className="tool-heading">FM27 Wonderkid Bargains, Negative PA Brackets &amp; Fee-vs-Wage Study</h1>

          <p>
            <strong>Why do so many “cheap FM27 wonderkid” shortlists break down the moment you submit a bid?</strong> Most rankings sort teenagers by weekly salary instead of actual club asking price. To separate reachable Season-1 signings from unreachable academy assets, the FM Workbench Team audited all <strong>91 verified U21 profiles</strong> inside our Patch 27.1 <Link href="/fm27-wonderkids">FM27 Wonderkids &amp; Bargains database</Link>.
          </p>

          <h2>Cohort Breakdown: All 91 Tracked U21 Prospects by Transfer Tier</h2>
          <p>
            Across the July 13, 2026 Patch 27.1 snapshot, tracked wonderkids cluster into four distinct budget cohorts. Nearly half of the entire cohort sits inside the uncontracted or bargain (up to £8M) tiers — including 15 transfer targets capped at £3.5M or lower — yet most of those names remain invisible if scouts search only top-five European leagues.
          </p>
          <div className="overflow-x-auto my-6">
            <table className="w-full text-left border-collapse min-w-[600px]">
              <thead>
                <tr>
                  <th className="py-3 px-4 font-semibold">Budget Cohort</th>
                  <th className="py-3 px-4 font-semibold">Dataset Count</th>
                  <th className="py-3 px-4 font-semibold">Typical Asking Fee</th>
                  <th className="py-3 px-4 font-semibold">Standout Patch 27.1 Examples</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="py-3 px-4 font-medium">Uncontracted Free U21s</td>
                  <td className="py-3 px-4">6 players</td>
                  <td className="py-3 px-4">£0 transfer fee</td>
                  <td className="py-3 px-4">Mamadou Sow (20 · 120–150), Ahmed Khaled (19 · 120–150), Moïse Diarrassouba (17 · 120–150), Jadel Katongo (21)</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium">Bargain Tier (≤ £8M)</td>
                  <td className="py-3 px-4">34 players</td>
                  <td className="py-3 px-4">£350k – £8M (15 ≤ £3.5M)</td>
                  <td className="py-3 px-4">Däulet Orynbasar (~£1.2M), Rui Araki (~£2.9M), Adnan Efe Fettahoğlu (~£360k), Belal Ateya (&lt;£3M), Matteo Cocchi (~£2.5M), Saba Kharebashvili (£5.5M–£8M), Zé Lucas (£5.5M–£8M)</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium">Mid-Tier High-Value Assets</td>
                  <td className="py-3 px-4">21 players</td>
                  <td className="py-3 px-4">£8M – £55M</td>
                  <td className="py-3 px-4">Ebrima Tunkara (£8M–£15M), Jacobo Ramón (£14M–£22M), Reggie Walsh (£25M–£42M), Luca Williams-Barnett (£28M–£45M), Abdellah Ouazane (£34M–£51M), Rio Ngumoha (£35M–£55M)</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium">Elite High-Valuation</td>
                  <td className="py-3 px-4">30 players</td>
                  <td className="py-3 px-4">£20M – £250M</td>
                  <td className="py-3 px-4">Lamine Yamal (PA 195), Pau Cubarsí (185), Yan Diomandé (185), Désiré Doué (184), Ayyoub Bouaddi (170–200), Max Dowman (170–200)</td>
                </tr>
              </tbody>
            </table>
          </div>

          <h2>The Fee-vs-Wage Trap in Top-Flight Academies</h2>
          <p>
            Weekly salary on a teenager&apos;s contract card reflects only his youth or first-pro wage scale — not the compensation his selling club demands. Ajax prodigy Abdellah Ouazane illustrates the gap cleanly: despite earning roughly <strong>£4.3k per week</strong> on his starting contract, a dynamic 160–190 Potential Ability bracket keeps his club valuation in the <strong>£34M–£51M</strong> range on Day 1.
          </p>
          <p>
            Contrast that trap with genuine low-fee, low-wage signings pulled from lower-reputation leagues or second-string squads. Goalkeeper Rui Araki (Gamba Osaka, PA 150–180) combines roughly <strong>£360 per week</strong> wages with an estimated <strong>~£2.9M</strong> starting fee. Striker Däulet Orynbasar (Qaırat-Jastar, PA 140–170) sits near <strong>~£1.2M</strong>, Fenerbahçe attacking midfielder Adnan Efe Fettahoğlu trades near <strong>~£360k</strong>, Belal Ateya (Al Ahly) locks a fixed <strong>PA 165</strong> under <strong>£3M</strong>, Laciné Megnan (Montpellier) starts around <strong>~£2.7M</strong>, and Matteo Cocchi (Inter U23) opens around <strong>~£2.5M</strong>.
          </p>
          <p>
            For clubs running zero transfer budget in Season 1, skipping bids altogether and approaching the six uncontracted U21 free agents — Mamadou Sow, Ahmed Khaled, Moïse Diarrassouba, Amourricho van Axel Dongen, Sam Rak-Sakyi, and Jadel Katongo — secures squad depth and upside without paying a penny in upfront fees.
          </p>

          <h2>Fixed PA Versus Negative 30-Point PA Brackets</h2>
          <p>
            Every Football Manager database mixes two different Potential Ability definitions. Established teenage stars carry <strong>fixed integers</strong>: Lamine Yamal sits at 195, Pau Cubarsí and Yan Diomandé at 185, and Désiré Doué at 184 across every save you start. Unsettled or younger prospects instead receive <strong>negative PA codes</strong> that expand into 30-point brackets at save creation:
          </p>
          <ul>
            <li><strong>-10 Bracket (170–200 PA):</strong> World-class generational ceiling seen on Ayyoub Bouaddi and Max Dowman — rolls anywhere from strong Champions League starter (170) to global icon (200).</li>
            <li><strong>-95 Bracket (160–190 PA):</strong> Elite European starter range where lower rolls still anchor top-four sides while upper rolls rival Ballon d&apos;Or contenders.</li>
            <li><strong>-9 Bracket (150–180 PA):</strong> Backbone tier for Moneyball clubs, producing reliable first-team regulars on high resale margins.</li>
            <li><strong>-85 Bracket (140–170 PA):</strong> Sweet spot for bargain-tier targets under £8M where even a modest roll comfortably outperforms Championship or mid-table top-flight levels.</li>
          </ul>
          <p>
            Because a negative bracket can shift by 30 points between two saves, never pay elite asking prices purely on pre-save hype. Pair database bands with repeated in-game scout reports from high Judging Player Potential staff listed in our <Link href="/fm27-best-hoyd-scouts-physios">HoYD, Scouts &amp; Physios (55)</Link> directory before making an eight-figure bid.
          </p>

          <h2>Turning Potential Into First-Team Current Ability</h2>
          <p>
            Signing the right fee tier only solves half of development. Between ages <strong>15 and 18</strong>, players grow fastest inside strong training facilities supervised by high-star coaches and high hidden Professionalism. Use the <Link href="/fm27-personality-calculator">Personality Decoder</Link> to inspect visible Personality plus Media Handling Style — flagging guaranteed Slack or Casual attitudes before offering long youth deals while prioritizing Model Citizen, Resolute, Fairly Professional, and Evasive prospects.
          </p>
          <p>
            From age <strong>18 onward</strong>, competitive senior match minutes carry far more developmental weight than U21 reserve fixtures. If a teenager cannot earn regular cup and league appearances at your club, arrange a loan to a division matching his current ability with Regular Starter playing time promises and solid training facilities. Check his strongest dual-phase attributes inside the <Link href="/fm27-role-calculator">Player Role Fit calculator</Link> so individual focus training addresses his biggest positional gap.
          </p>

          <div className="p-6 my-8 rounded-lg">
            <h2 className="mt-0 text-xl font-bold">Filter All 91 Verified Wonderkids by Fee Tier</h2>
            <p className="mb-4">
              Switch between free U21s, bargain-tier targets up to £8M, and elite 180+ PA stars or check hidden Professionalism before bidding.
            </p>
            <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
              <Link href="/fm27-wonderkids" className="inline-block px-6 py-3 font-semibold rounded">
                Open Wonderkids &amp; Bargains (91)
              </Link>
              <Link href="/fm27-personality-calculator" className="inline-block px-6 py-3 font-semibold rounded">
                Open Personality Decoder
              </Link>
            </div>
          </div>

          <h2>Frequently Asked Questions</h2>

          <div className="faq-section mt-8">
            <div className="faq-item mb-6">
              <h3 className="text-lg font-semibold mb-2">Why do low-wage wonderkids still cost £34M or more in FM27?</h3>
              <p>Club asking prices reflect Potential Ability ceiling, contract length, and club reputation rather than current youth wages. A teenager on £4.3k per week at a Champions League academy such as Ajax still triggers a £34M–£51M valuation when assigned a 160–190 dynamic PA bracket.</p>
            </div>

            <div className="faq-item mb-6">
              <h3 className="text-lg font-semibold mb-2">How many truly free U21 wonderkids exist at the start of FM27?</h3>
              <p>Our verified Patch 27.1 cohort tracks six completely uncontracted U21 prospects on July 13, 2026 in the FM27 27.1 database: Mamadou Sow (20, PA 120–150), Ahmed Khaled (19, PA 120–150), Moïse Diarrassouba (17, PA 120–150), Amourricho van Axel Dongen (21, PA 130), Sam Rak-Sakyi (21, PA 130), and Jadel Katongo (21, PA 126).</p>
            </div>

            <div className="faq-item mb-6">
              <h3 className="text-lg font-semibold mb-2">Do negative Potential Ability brackets change after I start my save?</h3>
              <p>No. Football Manager rolls one permanent hidden Potential Ability integer inside the bracket on the moment your career save is generated. Once rolled, that ceiling stays fixed for the rest of the save regardless of training quality or loan spells.</p>
            </div>

            <div className="faq-item mb-6">
              <h3 className="text-lg font-semibold mb-2">What is the cheapest wonderkid transfer fee tier (estimated asking fees) to target in Season 1?</h3>
              <p>Focus on the 34 tracked bargain-tier prospects priced up to £8M — 15 of which sit at or below £3.5M, including Däulet Orynbasar (~£1.2M), Rui Araki (~£2.9M), Adnan Efe Fettahoğlu (~£360k), Belal Ateya (fixed PA 165 under £3M), Laciné Megnan (~£2.7M), and Matteo Cocchi (~£2.5M).</p>
            </div>

            <div className="faq-item mb-6">
              <h3 className="text-lg font-semibold mb-2">When should a wonderkid stay in academy training versus leaving on loan?</h3>
              <p>Between ages 15 and 18, top coaching stars, strong training facilities, and high hidden Professionalism drive growth fastest inside your club. From age 18 onward, regular competitive senior starts outperform reserve U21 fixtures, even on loan in a lower division.</p>
            </div>
          </div>

          <hr className="my-8" />

          <p className="text-sm text-gray-400">
            Related guides: <Link href="/fm27-bosman-expiring-contracts-calendar-guide">Bosman &amp; Free-Agent Calendar Guide</Link>, <Link href="/fm27-player-personalities-mentoring-guide">Personalities &amp; Mentoring Guide</Link>, and <Link href="/guides">All Guides &amp; Data Studies</Link>.
          </p>

          <div className="mt-8 text-xs text-gray-500">
            <h3 className="font-semibold text-gray-400 mb-2">Sources and methodology notes</h3>
            <p className="mb-2">Compiled by the FM Workbench Team from our verified Football Manager 27 (Patch 27.1.0 / 27.1.1) database snapshot as of July 13, 2026. Dynamic PA brackets vary per new career save, and transfer asking prices shift with loaded leagues and club reputation.</p>
            <p>Last updated: January 2, 2027.</p>
            <p>FM Workbench is an unofficial fan-made tool. It is not affiliated with, endorsed by, or sponsored by Sports Interactive or SEGA.</p>
          </div>
        </div>
      </div>
    </>
  );
}
