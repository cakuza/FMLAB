import type { Metadata } from "next";
import Link from "next/link";
import { defaultOgImage, siteUrl } from "@/lib/siteMetadata";

const pageTitle = "FM27 Bosman & Free Agents Calendar (2026–27 Guide) | FM Workbench";
const pageDescription =
  "Patch 27.1 study of 82 FM27 free agents and expiring contracts across four signing windows: Day-1 veterans, U23 gems, Dec 2026 expiries, and June 2027 Bosmans.";
const canonicalUrl = `${siteUrl}/fm27-bosman-expiring-contracts-calendar-guide`;

export const metadata: Metadata = {
  title: "FM27 Bosman & Free Agents Calendar (2026–27 Guide)",
  description: pageDescription,
  alternates: { canonical: "/fm27-bosman-expiring-contracts-calendar-guide" },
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

export default function BosmanCalendarStudyPage() {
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
        headline: "FM27 Bosman & Free-Agent Calendar Guide: Day-1, Dec 2026 & June 2027",
        description: pageDescription,
        image: `${siteUrl}${defaultOgImage.url}`,
        author: { "@type": "Organization", name: "FM Workbench", url: siteUrl },
        publisher: { "@type": "Organization", name: "FM Workbench", url: siteUrl },
        datePublished: "2026-12-18T00:00:00+00:00",
        dateModified: "2026-12-18T00:00:00+00:00",
        mainEntityOfPage: { "@id": `${canonicalUrl}#webpage` }
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${canonicalUrl}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
          { "@type": "ListItem", position: 2, name: "Guides & Data Studies", item: `${siteUrl}/guides` },
          { "@type": "ListItem", position: 3, name: "FM27 Bosman & Free-Agent Calendar Guide", item: canonicalUrl }
        ]
      },
      {
        "@type": "FAQPage",
        "@id": `${canonicalUrl}#faq`,
        mainEntity: [
          {
            "@type": "Question",
            name: "Why can I not offer a pre-contract to Premier League Bosman stars on January 1, 2027?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "While foreign clubs can approach England-based players six months before contract expiry on January 1, 2027, England-to-England domestic clubs must wait until one month before expiry (May 31, 2027)."
            }
          },
          {
            "@type": "Question",
            name: "Is Karim Benzema locked to one season by his Ret tag in FM27?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "It depends on your game patch. Karim Benzema (CA 145) starts July 13, 2026 carrying an end-of-Season-1 retirement flag (Ret): on Patch 27.1 free agents did not cancel retirement plans upon signing (locking him strictly to one campaign), whereas FM27 Patch 27.2 fixed that bug so joining a new club can cancel his planned retirement — though at age 38 on £75k–£110k/wk demands he is still best budgeted on a one-year or 1+1 mentor contract."
            }
          },
          {
            "@type": "Question",
            name: "Which Day-1 free agent offers the strongest resale and prime-age value?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Oleksandr Zinchenko (age 29, CA 141) stands out by combining modest £23k–£30k/wk wage demands with immediate ~£20M market value once contracted, while Raphaël Guerreiro (32, CA 136) and goalkeeper Sergio Rico (32, CA 125) also deliver multi-year prime output."
            }
          },
          {
            "@type": "Question",
            name: "Why do some expiring U23 players still trigger a fee on a free transfer?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Under-23 and under-24 players whose contracts expire — such as Mateus Mané inside the June 2027 window — can trigger mandatory statutory training or tribunal compensation even when no club transfer fee is negotiated."
            }
          },
          {
            "@type": "Question",
            name: "What should I check before approaching December 2026 MLS expiries?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Verify whether the club holds a unilateral contract-extension option before committing wage budget to players such as Heung-Min Son or Evander. South American expiries like Neymar, Arthur, and Thiago Silva generally follow standard six-month pre-contract rules."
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
          <h1 className="tool-heading">FM27 Bosman &amp; Free-Agent Calendar Guide: Day-1, Dec 2026 &amp; June 2027</h1>

          <p>
            <strong>Free transfers in Football Manager 27 never happen inside one single window.</strong> Starting from July 13, 2026 on Patch 27.1, smart recruitment splits across four staggered calendar windows — each with its own wage demands, injury traps, retirement locks, and domestic approach restrictions. This study summarizes all <strong>82 verified profiles</strong> tracked inside our <Link href="/fm27-best-free-agents">FM27 Free Agents &amp; Bosman database</Link>.
          </p>

          <h2>The Four Verified Free-Transfer Windows (Patch 27.1 Snapshot)</h2>
          <p>
            Grouping all 82 tracked contracts by exact legal eligibility window shows why clubs that plan six months ahead consistently outbuild rivals chasing only opening-day unattached headlines:
          </p>
          <div className="overflow-x-auto my-6">
            <table className="w-full text-left border-collapse min-w-[600px]">
              <thead>
                <tr>
                  <th className="py-3 px-4 font-semibold">Signing Window</th>
                  <th className="py-3 px-4 font-semibold">Dataset Count</th>
                  <th className="py-3 px-4 font-semibold">First Legal Approach</th>
                  <th className="py-3 px-4 font-semibold">Headline Patch 27.1 Targets</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="py-3 px-4 font-medium">Day-1 Senior Free Agents</td>
                  <td className="py-3 px-4">30 players</td>
                  <td className="py-3 px-4">July 13, 2026 (Instant join)</td>
                  <td className="py-3 px-4">Karim Benzema (CA 145 · Ret S1 in 27.1; cancellable in 27.2), Christian Eriksen (144 · Inj), Francesco Acerbi (143), Solly March (142), Oleksandr Zinchenko (141)</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium">Unattached U23 Prospects</td>
                  <td className="py-3 px-4">12 players</td>
                  <td className="py-3 px-4">July 13, 2026 (Instant join)</td>
                  <td className="py-3 px-4">Javi Serrano (23 · PA 146), Moïse Diarrassouba (17 · 120–150), Mamadou Sow (20 · 120–150), Ahmed Khaled (19 · 120–150), Marcel Beifus (23)</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium">Dec 31, 2026 Expiries</td>
                  <td className="py-3 px-4">10 players</td>
                  <td className="py-3 px-4">July 13, 2026 (Final 6 months)</td>
                  <td className="py-3 px-4">Heung-Min Son (CA 143 · MLS), Neymar (138), Evander (138 · MLS), Arthur (137), Thiago Silva (136), Israel Reyes (136)</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium">Jun 30, 2027 Bosmans</td>
                  <td className="py-3 px-4">30 players</td>
                  <td className="py-3 px-4">Jan 1, 2027 (Foreign) · May 31 (Eng Dom.)</td>
                  <td className="py-3 px-4">Harry Kane (CA 188), Thibaut Courtois (181), Bruno Fernandes (178), Virgil van Dijk (177), Alisson (172)</td>
                </tr>
              </tbody>
            </table>
          </div>

          <h2>Day-1 Veteran Traps Versus Immediate Resale Winners</h2>
          <p>
            High Current Ability alone can mislead on July 13. Three recurring opening-day pitfalls drain wage budgets quickly if managers rush offers without checking profile flags:
          </p>
          <ul>
            <li><strong>Retirement Flag (Ret — Patch 27.1 vs 27.2):</strong> Karim Benzema holds the highest unattached Current Ability (CA 145) in the FM27 27.1 database and opens July 13 with an end-of-Season-1 Ret flag. In Patch 27.1 that locked him strictly to one campaign, whereas Patch 27.2 fixed unattached veterans so signing for a new club can cancel planned retirement — still keep signing-on bonuses structured around a one-year or 1+1 mentor deal at age 38.</li>
            <li><strong>Opening-Day Injuries (Inj):</strong> Christian Eriksen (CA 144) and Matías Vecino (CA 132) open the save injured. Always verify exact medical recovery timelines before handing out Regular Starter promises.</li>
            <li><strong>Hidden Attitude &amp; Wage Skew:</strong> At age 26, Jadon Sancho (CA 135) offers huge upside, yet low Determination (6) alongside £55k–£74k/wk demands requires careful mentoring and realistic squad-role limits.</li>
          </ul>
          <p>
            By contrast, prime-age or low-wage Day-1 deals deliver strong sporting and financial returns. <strong>Oleksandr Zinchenko</strong> (29, CA 141) signs near £23k–£30k/wk while carrying roughly ~£20M resale value immediately after registration. <strong>Raphaël Guerreiro</strong> (32, CA 136) locks down Inside Wing-Back, <strong>Sergio Rico</strong> (32, CA 125) delivers four to five prime goalkeeping years, <strong>Simon Mignolet</strong> (CA 129) covers shot-stopping on £7k–£9.5k/wk, and 40-year-old <strong>James Milner</strong> (CA 141) brings a Model Professional mentoring profile on modest terms.
          </p>

          <h2>Building Zero-Fee Depth From the 12 U23 Free Agents</h2>
          <p>
            For EFL League One climbs, Serie B rebuilds, and tight top-flight wage structures, the 12 uncontracted under-23 prospects verified in the FM27 27.1 database act as a free academy supplement. Spanish pivot <strong>Javi Serrano</strong> (23, CA 114 / PA 146) leads the group with EU eligibility ready for immediate rotation, <strong>Mamadou Sow</strong> (20, CA 90 / PA 120–150), <strong>Ahmed Khaled</strong> (19, CA 84 / PA 120–150), and <strong>Moïse Diarrassouba</strong> (17, CA 80 / PA 120–150) headline the high-upside dynamic brackets, German centre-back <strong>Marcel Beifus</strong> (23, CA 115 / PA 130) steps into second-tier back fours, and English releases <strong>Daniel Rigge</strong> (20), <strong>Jadel Katongo</strong> (21), and <strong>Sam Rak-Sakyi</strong> (21) solve homegrown registration rules at zero fee.
          </p>
          <p>
            When trialing young free agents in July, keep contract clauses flexible rather than handing out mandatory release clauses or oversized yearly wage rises. Offering a three-year contract with a club-held optional one-year extension protects future transfer leverage if a free-agent prospect jumps into the senior XI and attracts European bids twelve months later.
          </p>
          <p>
            Remember that free-agent signings still carry agent fees, loyalty bonuses, and signing-on payments that leave your transfer balance immediately. Always inspect the final cash outflow screen before confirming multiple veterans in the same week, especially if you still need reserve budget for mid-season loan wages or emergency goalkeeper cover.
          </p>

          <h2>Dec 2026 Calendar Expiries vs. June 2027 Bosman Deadlines</h2>
          <p>
            Because Brazil and MLS operate on calendar-year schedules, ten tracked contracts expiring on <strong>December 31, 2026</strong> sit inside their final six months immediately on Day 1. Santos duo <strong>Neymar</strong> and <strong>Arthur</strong>, Fluminense veteran <strong>Thiago Silva</strong>, and Club América defender <strong>Israel Reyes</strong> can be targeted early in summer 2026 — while MLS stars <strong>Heung-Min Son</strong> and <strong>Evander</strong> warrant checking active club-extension options before clearing wages for January arrivals.
          </p>
          <p>
            Six months later, the 30 contracts expiring on <strong>June 30, 2027</strong> create the biggest bidding race in Europe. Foreign clubs gain legal pre-contract access on <strong>January 1, 2027</strong> to approach elite targets like <strong>Harry Kane</strong> (CA 188) and <strong>Thibaut Courtois</strong> (CA 181). Clubs inside England, however, face the domestic one-month rule: approaching <strong>Bruno Fernandes</strong> (CA 178), <strong>Virgil van Dijk</strong> (CA 177), or <strong>Alisson</strong> (CA 172) from another English side unlocks only on <strong>May 31, 2027</strong>. Finally, note that expiring U23/U24 prospects such as <strong>Mateus Mané</strong> may still carry statutory training or tribunal compensation despite having no active club transfer fee.
          </p>

          <div className="p-6 my-8 rounded-lg">
            <h2 className="mt-0 text-xl font-bold">Sort All 82 Free Agents &amp; Bosman Targets</h2>
            <p className="mb-4">
              Filter by signing window, position, wage estimate, and status flags — then pair signings with free-agent staff from our coaches directory.
            </p>
            <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
              <Link href="/fm27-best-free-agents" className="inline-block px-6 py-3 font-semibold rounded">
                Open Free Agents &amp; Bosman (82)
              </Link>
              <Link href="/fm27-best-coaches" className="inline-block px-6 py-3 font-semibold rounded">
                Browse Free-Agent Coaches (89)
              </Link>
            </div>
          </div>

          <h2>Frequently Asked Questions</h2>

          <div className="faq-section mt-8">
            <div className="faq-item mb-6">
              <h3 className="text-lg font-semibold mb-2">Why can I not offer a pre-contract to Premier League Bosman stars on January 1, 2027?</h3>
              <p>While foreign clubs can approach England-based players six months before contract expiry on January 1, 2027, England-to-England domestic clubs must wait until one month before expiry (May 31, 2027).</p>
            </div>

            <div className="faq-item mb-6">
              <h3 className="text-lg font-semibold mb-2">Is Karim Benzema locked to one season by his Ret tag in FM27?</h3>
              <p>It depends on your game patch. Karim Benzema (CA 145) starts July 13, 2026 carrying an end-of-Season-1 retirement flag (Ret): on Patch 27.1 free agents did not cancel retirement plans upon signing (locking him strictly to one campaign), whereas FM27 Patch 27.2 fixed that bug so joining a new club can cancel his planned retirement — though at age 38 on £75k–£110k/wk demands he is still best budgeted on a one-year or 1+1 mentor contract.</p>
            </div>

            <div className="faq-item mb-6">
              <h3 className="text-lg font-semibold mb-2">Which Day-1 free agent offers the strongest resale and prime-age value?</h3>
              <p>Oleksandr Zinchenko (age 29, CA 141) stands out by combining modest £23k–£30k/wk wage demands with immediate ~£20M market value once contracted, while Raphaël Guerreiro (32, CA 136) and goalkeeper Sergio Rico (32, CA 125) also deliver multi-year prime output.</p>
            </div>

            <div className="faq-item mb-6">
              <h3 className="text-lg font-semibold mb-2">Why do some expiring U23 players still trigger a fee on a free transfer?</h3>
              <p>Under-23 and under-24 players whose contracts expire — such as Mateus Mané inside the June 2027 window — can trigger mandatory statutory training or tribunal compensation even when no club transfer fee is negotiated.</p>
            </div>

            <div className="faq-item mb-6">
              <h3 className="text-lg font-semibold mb-2">What should I check before approaching December 2026 MLS expiries?</h3>
              <p>Verify whether the club holds a unilateral contract-extension option before committing wage budget to players such as Heung-Min Son or Evander. South American expiries like Neymar, Arthur, and Thiago Silva generally follow standard six-month pre-contract rules.</p>
            </div>
          </div>

          <hr className="my-8" />

          <p className="text-sm text-gray-400">
            Related guides: <Link href="/fm27-day-one-club-rebuild-budgets-guide">Day-1 Club Rebuild Budgets Guide</Link>, <Link href="/fm27-free-agent-coaches-guide">Free Agent Coaches Guide</Link>, and <Link href="/guides">All Guides &amp; Data Studies</Link>.
          </p>

          <div className="mt-8 text-xs text-gray-500">
            <h3 className="font-semibold text-gray-400 mb-2">Sources and methodology notes</h3>
            <p className="mb-2">Compiled by the FM Workbench Team from our verified Football Manager 27 (Patch 27.1.0) database snapshot starting July 13, 2026. Wage demands, contract-option triggers, and tribunal fees vary with club reputation, league rules, and patch updates.</p>
            <p>Last updated: December 18, 2026.</p>
            <p>FM Workbench is an unofficial fan-made tool. It is not affiliated with, endorsed by, or sponsored by Sports Interactive or SEGA.</p>
          </div>
        </div>
      </div>
    </>
  );
}
