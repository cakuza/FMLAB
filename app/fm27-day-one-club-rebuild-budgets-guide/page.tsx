import type { Metadata } from "next";
import Link from "next/link";
import { defaultOgImage, siteUrl } from "@/lib/siteMetadata";

const pageTitle = "FM27 Club Rebuild & Starting Budgets Guide (2026–27) | FM Workbench";
const pageDescription =
  "Patch 27.1 study of 34 FM27 club starting budgets across five tiers — from £0 rebuilds to Arsenal's £152.7M war chest — with Day-1 sequencing and tactical fit.";
const canonicalUrl = `${siteUrl}/fm27-day-one-club-rebuild-budgets-guide`;

export const metadata: Metadata = {
  title: "FM27 Club Rebuild & Starting Budgets Guide (2026–27)",
  description: pageDescription,
  alternates: { canonical: "/fm27-day-one-club-rebuild-budgets-guide" },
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

export default function DayOneClubRebuildStudyPage() {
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
        headline: "FM27 Day-1 Club Rebuild Guide: 2026–27 Budgets, PSR & Tier Playbooks",
        description: pageDescription,
        image: `${siteUrl}${defaultOgImage.url}`,
        author: { "@type": "Organization", name: "FM Workbench", url: siteUrl },
        publisher: { "@type": "Organization", name: "FM Workbench", url: siteUrl },
        datePublished: "2026-12-18T00:00:00+00:00",
        dateModified: "2026-12-30T00:00:00+00:00",
        mainEntityOfPage: { "@id": `${canonicalUrl}#webpage` }
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${canonicalUrl}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
          { "@type": "ListItem", position: 2, name: "Guides & Data Studies", item: `${siteUrl}/guides` },
          { "@type": "ListItem", position: 3, name: "FM27 Day-1 Club Rebuild Guide", item: canonicalUrl }
        ]
      },
      {
        "@type": "FAQPage",
        "@id": `${canonicalUrl}#faq`,
        mainEntity: [
          {
            "@type": "Question",
            name: "Which club starts FM27 with the biggest transfer budget?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Arsenal leads our Patch 27.1 starting-budget dataset (20 verified exact club budgets and 14 lower-tier or secondary estimates) at £152.7M, followed among English clubs by Brighton (£67.7M) and in Serie A by Como 1907 (£25.8M). West Ham United tops the EFL Championship cohort at £25.0M."
            }
          },
          {
            "@type": "Question",
            name: "What should I do first on July 13 before advancing one single day?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Follow a four-step sequence: list bloated fringe contracts via TransferRoom to free wage headroom, lock zero-compensation 4.5★–5.0★ coaches using Auto-Assign Staff, appoint a Model Citizen or Resolute Head of Youth Development, and align trials, loans, and Bosman searches to your exact tier budget."
            }
          },
          {
            "@type": "Question",
            name: "Why do Athletic Club and Bucaspor 1928 play differently from standard rebuilds?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Athletic Club (£20.3M) enforces an authentic Basque-only recruitment restriction inside the game engine, while Bucaspor 1928 sits in Türkiye's TFF 3. Lig (Tier 4) and requires installing a community lower-league database pack before save creation."
            }
          },
          {
            "@type": "Question",
            name: "How do I win promotion with a £0 starting budget save?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Keep upfront transfer spend at zero: bring uncontracted U23 academy releases in on trial, fill backroom coaching and medical seats with free-agent specialists, and borrow Premier League or top-flight U21s on zero-wage development loans."
            }
          },
          {
            "@type": "Question",
            name: "Should every lower-league rebuild use a high-press 4-2-3-1 Gegenpress?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "No. Aggressive high pressing drains squad condition rapidly when Stamina, Work Rate, and squad depth are limited. Compact 4-4-2 Mid Block or 4-5-1 Away Low Block counter systems protect winter match fitness and punish high lines on the break."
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
          <h1 className="tool-heading">FM27 Day-1 Club Rebuild Guide: 2026–27 Budgets, PSR &amp; Tier Playbooks</h1>

          <p>
            <strong>The first 48 in-game hours decide whether a Football Manager 27 rebuild stabilizes financially or falls behind on wages and training.</strong> Yet most Day-1 guides treat a £152.7M title contender the same way as a £0 lower-league rescue. Using all <strong>34 2026–27 clubs (20 verified and 14 estimated Data: 27.1 starting budgets)</strong> from the <Link href="/fm27-teams-to-manage">Teams &amp; Save Ideas planner</Link>, this playbook breaks down realistic starting budgets, opening-day sequencing, and stamina-matched tactical shapes across five distinct tiers.
          </p>

          <h2>Five Starting-Budget Playbooks (34 2026–27 Clubs: 20 Verified, 14 Estimated)</h2>
          <p>
            Every club in the Patch 27.1 dataset maps to one of five financial tiers reflecting both transfer room and expected wage ceiling:
          </p>
          <div className="overflow-x-auto my-6">
            <table className="w-full text-left border-collapse min-w-[600px]">
              <thead>
                <tr>
                  <th className="py-3 px-4 font-semibold">Budget Playbook</th>
                  <th className="py-3 px-4 font-semibold">Clubs</th>
                  <th className="py-3 px-4 font-semibold">Starting Budget Band</th>
                  <th className="py-3 px-4 font-semibold">Representative 2026–27 Saves</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="py-3 px-4 font-medium">Elite Giants &amp; War Chests</td>
                  <td className="py-3 px-4">4 clubs</td>
                  <td className="py-3 px-4">£20M – £153M</td>
                  <td className="py-3 px-4">Arsenal (£152.7M), Brighton (£67.7M), Barcelona (£21.5M), Athletic Club (£20.3M · Basque-only)</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium">Continental Moneyball</td>
                  <td className="py-3 px-4">8 clubs</td>
                  <td className="py-3 px-4">£3.5M – £26M</td>
                  <td className="py-3 px-4">Como 1907 (£25.8M), Man Utd (£14.4M), Ajax (£8.5M), Galatasaray (£8.5M), Fenerbahçe (£7.5M)</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium">Tight Top-Flight &amp; PSR Squeeze</td>
                  <td className="py-3 px-4">7 clubs</td>
                  <td className="py-3 px-4">£0 – £11M</td>
                  <td className="py-3 px-4">Sunderland (£10.8M), Paris FC (£4.3M), Aston Villa (£860k PSR squeeze), Leeds United (£0)</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium">Second-Tier Climbs</td>
                  <td className="py-3 px-4">9 clubs</td>
                  <td className="py-3 px-4">£800k – £25M</td>
                  <td className="py-3 px-4">West Ham (£25.0M), Sampdoria (£3.6M), Palermo (£3.5M), Bursaspor (£800k · TFF 1. Lig)</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium">Lower-League &amp; Youth Rebuilds</td>
                  <td className="py-3 px-4">6 clubs</td>
                  <td className="py-3 px-4">£0 – £500k</td>
                  <td className="py-3 px-4">Leicester (£500k), Zaragoza (£400k), Pro Vercelli (£100k), Sheffield Wednesday (£0), Adana Demirspor (£0), Bucaspor 1928 (Tier 4 DB)</td>
                </tr>
              </tbody>
            </table>
          </div>

          <h2>The Four-Step Day-1 Sequencing Checklist (Before July 14)</h2>
          <p>
            Regardless of league tier, pressing Continue before completing these four administrative checks lets rival AI clubs snap up the strongest unattached staff and players first:
          </p>
          <ol>
            <li><strong>Clear deadwood wages via TransferRoom first:</strong> Offer non-first-team fringe earners early so freed wage room converts directly into flexible scouting and contract headroom — especially vital for PSR-constrained clubs such as Aston Villa (£860k) or fallen giants cutting top-flight salaries in second tiers.</li>
            <li><strong>Replace weak coaches with zero-comp specialists:</strong> Import your inherited backroom into <Link href="/fm27-staff-optimizer">Auto-Assign Staff</Link> and lock 4.5★–5.0★ free-agent coaches in Fitness, Goalkeeping, and Defending before paying transfer fees for players. Upgrading training quality on July 13 benefits every player across the entire squad immediately.</li>
            <li><strong>Lock your Head of Youth Development &amp; medical anchors:</strong> Sign a high-Professionalism HoYD (such as Model Citizen free agent Per Mertesacker when reputation permits) and zero-compensation medical staff like Lieven Maesschalck or Maik Liesbrock to protect winter fixture availability.</li>
            <li><strong>Aim recruitment at the right financial window:</strong> War-chest clubs mix December 2026 expiries with January 2027 Bosman pre-contracts; Moneyball clubs buy bargain-tier high-PA wonderkids up to £8M; and £0 clubs rely on trials, uncontracted U23 releases, and zero-wage U21 loans.</li>
          </ol>

          <h2>Matching Dual-Phase Tactical Shapes to Tier Stamina Realities</h2>
          <p>
            A club&apos;s transfer budget dictates not only who you sign, but how aggressively your Out-of-Possession shape can press across 46 league matches. Inside our <Link href="/fm27-best-tactics">FM27 Best Tactics &amp; Shapes</Link> board, high-press blueprints such as the <strong>4-2-3-1 Asymmetric Gegenpress</strong> and <strong>4-2-4 Front-Four Pin</strong> demand strong Acceleration, Stamina, Work Rate, and two-deep rotation at every pressing slot — matching Elite Giant and top Moneyball squads.
          </p>
          <p>
            Lower-league and PSR-squeeze saves rarely possess two fresh high-intensity forwards per role. Dropping into a <strong>Compact 4-4-2 Direct Counter</strong> (Mid Block Out of Possession with a Target Forward and Channel Forward pair) or a <strong>4-5-1 Away Giant-Killer</strong> (Dropping DM shielding the box plus a Wide Outlet Winger) turns limited athletic profiles into repeatable transition threats without burning squad condition before February.
          </p>

          <h2>Special Rules: Club Restrictions &amp; Non-Default Tiers</h2>
          <p>
            Always check database playability before mapping a ten-season climb. <strong>Athletic Club</strong> (£20.3M) remains playable out of the box with its authentic Basque-only signing rule, shifting all recruitment focus toward HoYD quality, academy coaching, and regional retention. By contrast, historic Turkish youth factory <strong>Bucaspor 1928</strong> starts in TFF 3. Lig (Tier 4) during 2026–27, meaning managers need a community lower-league database pack activated before clicking Start Career.
          </p>
          <p>
            Pay close attention to league-specific registration rules when converting a starting budget into actual signings. Premier League clubs must juggle English homegrown quotas and ESC slots when chasing non-EU wonderkids; Serie A teams manage strict non-EU arrival limits each season; and TFF 1. Lig or Süper Lig clubs balance foreign-player ceilings alongside minimum domestic youth participation. Planning around those limits on July 13 prevents buying a promising teenager who cannot be registered for league play.
          </p>
          <p>
            Finally, treat your Year-1 budget strictly as the opening chapter rather than a one-shot spending spree. Keeping a small reserve for January loan fees, contract renewals on breakout academy starters, and emergency medical cover keeps board confidence steady when mid-season injury clusters test squad depth. Compare candidate targets side by side inside the <Link href="/fm27-wonderkids">Wonderkids &amp; Bargains</Link> and <Link href="/fm27-best-free-agents">Free Agents &amp; Bosman</Link> directories before committing your final transfer instalment.
          </p>

          <div className="p-6 my-8 rounded-lg">
            <h2 className="mt-0 text-xl font-bold">Plan Your Specific Club Save in One Click</h2>
            <p className="mb-4">
              Select any of the 34 clubs or enter a custom transfer budget to generate matched wonderkids, free agents, staff hires, and tactical pairs.
            </p>
            <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
              <Link href="/fm27-teams-to-manage" className="inline-block px-6 py-3 font-semibold rounded">
                Open Teams &amp; Save Ideas (34)
              </Link>
              <Link href="/fm27-best-tactics" className="inline-block px-6 py-3 font-semibold rounded">
                Open Best Tactics &amp; Shapes (8)
              </Link>
            </div>
          </div>

          <h2>Frequently Asked Questions</h2>

          <div className="faq-section mt-8">
            <div className="faq-item mb-6">
              <h3 className="text-lg font-semibold mb-2">Which club starts FM27 with the biggest transfer budget?</h3>
              <p>Arsenal leads our Patch 27.1 starting-budget dataset (20 verified exact club budgets and 14 lower-tier or secondary estimates) at £152.7M, followed among English clubs by Brighton (£67.7M) and in Serie A by Como 1907 (£25.8M). West Ham United tops the EFL Championship cohort at £25.0M.</p>
            </div>

            <div className="faq-item mb-6">
              <h3 className="text-lg font-semibold mb-2">What should I do first on July 13 before advancing one single day?</h3>
              <p>Follow a four-step sequence: list bloated fringe contracts via TransferRoom to free wage headroom, lock zero-compensation 4.5★–5.0★ coaches using Auto-Assign Staff, appoint a Model Citizen or Resolute Head of Youth Development, and align trials, loans, and Bosman searches to your exact tier budget.</p>
            </div>

            <div className="faq-item mb-6">
              <h3 className="text-lg font-semibold mb-2">Why do Athletic Club and Bucaspor 1928 play differently from standard rebuilds?</h3>
              <p>Athletic Club (£20.3M) enforces an authentic Basque-only recruitment restriction inside the game engine, while Bucaspor 1928 sits in Türkiye&apos;s TFF 3. Lig (Tier 4) and requires installing a community lower-league database pack before save creation.</p>
            </div>

            <div className="faq-item mb-6">
              <h3 className="text-lg font-semibold mb-2">How do I win promotion with a £0 starting budget save?</h3>
              <p>Keep upfront transfer spend at zero: bring uncontracted U23 academy releases in on trial, fill backroom coaching and medical seats with free-agent specialists, and borrow Premier League or top-flight U21s on zero-wage development loans.</p>
            </div>

            <div className="faq-item mb-6">
              <h3 className="text-lg font-semibold mb-2">Should every lower-league rebuild use a high-press 4-2-3-1 Gegenpress?</h3>
              <p>No. Aggressive high pressing drains squad condition rapidly when Stamina, Work Rate, and squad depth are limited. Compact 4-4-2 Mid Block or 4-5-1 Away Low Block counter systems protect winter match fitness and punish high lines on the break.</p>
            </div>
          </div>

          <hr className="my-8" />

          <p className="text-sm text-gray-400">
            Related guides: <Link href="/fm27-wonderkid-bargains-pa-brackets-guide">Wonderkid Bargains &amp; PA Brackets Study</Link>, <Link href="/fm27-bosman-expiring-contracts-calendar-guide">Bosman &amp; Free-Agent Calendar Guide</Link>, and <Link href="/guides">All Guides &amp; Data Studies</Link>.
          </p>

          <div className="mt-8 text-xs text-gray-500">
            <h3 className="font-semibold text-gray-400 mb-2">Sources and methodology notes</h3>
            <p className="mb-2">Compiled by the FM Workbench Team from our 34-club 2026–27 Football Manager 27 (Data: 27.1) save planner (20 verified exact starting transfer budgets and 14 estimated lower-division or secondary budgets, labeled individually on each club card). Starting transfer budgets vary slightly when toggling first-window transfer activity, currencies, or community database packs.</p>
            <p>Last updated: December 30, 2026.</p>
            <p>FM Workbench is an unofficial fan-made tool. It is not affiliated with, endorsed by, or sponsored by Sports Interactive or SEGA.</p>
          </div>
        </div>
      </div>
    </>
  );
}
