import type { Metadata } from "next";
import Link from "next/link";
import { defaultOgImage, siteUrl } from "@/lib/siteMetadata";

const pageTitle = "FM27 In-Possession & Out-of-Possession Roles Guide | FM Workbench";
const pageDescription =
  "Master Football Manager 27 dual-phase tactics across all 40 In-Possession and 39 Out-of-Possession player roles, rest-defence pairings, and 1–20 Key attributes.";
const canonicalUrl = `${siteUrl}/fm27-in-out-of-possession-roles-guide`;

export const metadata: Metadata = {
  title: "FM27 In-Possession & Out-of-Possession Roles Guide",
  description: pageDescription,
  alternates: { canonical: "/fm27-in-out-of-possession-roles-guide" },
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

export default function DualPhaseRolesGuidePage() {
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
        headline: "FM27 In-Possession & Out-of-Possession Roles Guide",
        description: pageDescription,
        image: `${siteUrl}${defaultOgImage.url}`,
        author: { "@type": "Organization", name: "FM Workbench", url: siteUrl },
        publisher: { "@type": "Organization", name: "FM Workbench", url: siteUrl },
        datePublished: "2026-12-09T00:00:00+00:00",
        dateModified: "2026-12-09T00:00:00+00:00",
        mainEntityOfPage: { "@id": `${canonicalUrl}#webpage` }
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${canonicalUrl}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
          { "@type": "ListItem", position: 2, name: "FM27 Dual-Phase Roles Guide", item: canonicalUrl }
        ]
      },
      {
        "@type": "FAQPage",
        "@id": `${canonicalUrl}#faq`,
        mainEntity: [
          {
            "@type": "Question",
            name: "How many In-Possession and Out-of-Possession roles exist in FM27?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Football Manager 27 and FM26 feature 40 unique In-Possession roles governing movement and ball progression when your team has possession, paired with 39 unique Out-of-Possession roles governing pressing, screening, tracking, and counter-outlet behavior without the ball."
            }
          },
          {
            "@type": "Question",
            name: "Does Football Manager use role suitability percentages?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "No. Football Manager evaluates role suitability through highlighted Key and Preferable attributes on its 1–20 scale alongside positional familiarity, rather than assigning percentage scores."
            }
          },
          {
            "@type": "Question",
            name: "What is the difference between a Wide Outlet and a Tracking Winger out of possession?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "A Tracking Winger drops back into your defensive block using Marking, Work Rate, and Stamina to protect your full-back, whereas a Wide Outlet Winger stays higher up the touchline using Off The Ball, Pace, and Anticipation to spring immediate counter-attacks."
            }
          },
          {
            "@type": "Question",
            name: "How do I stop counter-attacks when using attacking Wing-Backs in possession?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Balance your In-Possession rest-defence so at least three players plus a deeper midfielder remain behind the ball—for example, pairing an overlapping Wing-Back on one side with an Inside Full-Back or Holding Wing-Back on the opposite flank and a Dropping DM or Half-Back centrally."
            }
          },
          {
            "@type": "Question",
            name: "When should I retrain a wonderkid to a new pitch position in FM27?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Retrain a prospect under age 22 when his 1–20 Key attributes fit a different pitch slot far better than his natural position—such as moving a high-Tackling, low-Finishing winger to Wing-Back, or a high-Vision, low-Pace winger into Attacking Midfield."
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
          <h1 className="tool-heading">FM27 In-Possession &amp; Out-of-Possession Roles Guide</h1>

          <p>
            <strong>How do dual-phase player roles work in Football Manager 27?</strong> Introduced in FM26 and refined in FM27, tactics replace the old single-role plus Defend/Support/Attack duty dropdown with two independent phase assignments for every starter: an <strong>In-Possession (IP)</strong> role (40 unique roles) and an <strong>Out-of-Possession (OOP)</strong> role (39 unique roles).
          </p>

          <h2>Why Dual-Phase Tactics Change Squad Building</h2>
          <p>
            In classic Football Manager editions, selecting an attacking winger or overlapping full-back locked both his build-up positioning and his defensive recovery behavior together. Under the dual-phase match engine, your formation has two distinct shapes that morph dynamically on turnovers:
          </p>
          <ul>
            <li><strong>In Possession (With the Ball):</strong> Determines where each player stands during build-up, who drops between the centre-backs, who occupies the half-spaces, and who attacks the penalty box.</li>
            <li><strong>Out of Possession (Without the Ball):</strong> Determines who steps out to press high, who screens passing lanes into the number-10 zone, who tracks opposition full-backs all the way to your byline, and who cheats high as a counter-attacking <em>Outlet</em>.</li>
          </ul>
          <p>
            Because a single player must execute both halves of his assignment across 90 minutes, signing a playmaker who fits your In-Possession vision (17 <em>Passing</em>, 17 <em>Vision</em>) but lacks the <em>Work Rate</em>, <em>Positioning</em>, or <em>Stamina</em> demanded by a high-pressing Out-of-Possession role will fracture your defensive block. You can test both phases side-by-side on FM&apos;s authentic 1–20 scale in our <Link href="/fm27-role-calculator">FM27 Dual-Phase Player Role Calculator</Link>.
          </p>

          <h2>How FM27 Evaluates Role Fit: Key vs. Preferable Attributes (1–20)</h2>
          <p>
            Football Manager never uses made-up role percentages. When you click any role on the tactics board or player profile, the game highlights two tiers of attributes on its 1–20 scale:
          </p>
          <ul>
            <li><strong>Key Attributes:</strong> Core technical, mental, and physical requirements without which the role breaks down (for example, <em>Acceleration</em>, <em>Pace</em>, <em>Dribbling</em>, <em>Finishing</em>, and <em>Off The Ball</em> for an attacking forward).</li>
            <li><strong>Preferable Attributes:</strong> Supporting skills that elevate decision-making and execution against elite opposition (such as <em>Composure</em>, <em>First Touch</em>, <em>Balance</em>, or <em>Vision</em>).</li>
          </ul>
          <p>
            Specialist Out-of-Possession roles isolate the exact defensive or transition demands of that phase—meaning a winger with 8 <em>Marking</em> and 9 <em>Work Rate</em> will score poorly as a <em>Tracking Winger</em> out of possession, yet thrive at 17+/20 if assigned as a <em>Wide Outlet Winger</em> where his <em>Off The Ball</em>, <em>Pace</em>, and <em>Anticipation</em> become assets on turnovers.
          </p>

          <h2>Proven Dual-Phase Pairings Across Every Pitch Line</h2>
          <div className="overflow-x-auto my-6">
            <table className="w-full text-left border-collapse min-w-[600px]">
              <thead>
                <tr>
                  <th className="py-3 px-4 font-semibold">Pitch Line</th>
                  <th className="py-3 px-4 font-semibold">Balanced Dual-Phase Pairing</th>
                  <th className="py-3 px-4 font-semibold">Tactical Purpose</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="py-3 px-4 font-medium">Goalkeeper (GK)</td>
                  <td className="py-3 px-4">Ball-Playing GK (IP) + Sweeper Keeper (OOP)</td>
                  <td className="py-3 px-4">Supports short build-up while sweeping through-balls behind a high defensive line.</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium">Centre-Back Pair (DC)</td>
                  <td className="py-3 px-4">Ball-Playing CB / Wide CB (IP) + Stopping CB &amp; Covering CB (OOP)</td>
                  <td className="py-3 px-4">One aggressive aerial stopper challenges early while a fast reader covers space in behind.</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium">Full-Backs / Wing-Backs</td>
                  <td className="py-3 px-4">Inside Full-Back (IP) + Pressing Full-Back or Holding Full-Back (OOP)</td>
                  <td className="py-3 px-4">Forms a 3-2 rest-defence in possession so the opposite flank&apos;s Wing-Back can bomb forward safely.</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium">Defensive Midfield (DM)</td>
                  <td className="py-3 px-4">Deep-Lying Playmaker (IP) + Screening DM (OOP)</td>
                  <td className="py-3 px-4">Dictates tempo on the ball while closing central passing lanes into opposition attacking midfielders.</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium">Central Midfield (MC)</td>
                  <td className="py-3 px-4">Channel Midfielder (IP) + Pressing Central Midfielder (OOP)</td>
                  <td className="py-3 px-4">Makes third-man runs into half-spaces and leads counter-pressing traps immediately after ball loss.</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium">Wingers (W / MLR)</td>
                  <td className="py-3 px-4">Inside Forward or Wide Forward (IP) + Wide Outlet Winger (OOP)</td>
                  <td className="py-3 px-4">Maximizes explosive pace and finishing while keeping one deadly counter-attacking outlet high.</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium">Striker (ST)</td>
                  <td className="py-3 px-4">Channel Forward (IP) + Tracking Centre Forward or Splitting Outlet Centre Forward (OOP)</td>
                  <td className="py-3 px-4">Stretches centre-backs vertically and offers a direct transition lane or defensive press.</td>
                </tr>
              </tbody>
            </table>
          </div>

          <h2>Three Common Dual-Phase Tactical Traps (and How to Fix Them)</h2>
          <ol>
            <li><strong>Assigning too many Out-of-Possession Outlets:</strong> Leaving two wingers and a striker all on <em>Outlet</em> roles reduces your defensive block to seven outfielders, allowing patient opponents to overload your midfield. Limit pure <em>Outlet</em> roles to one—or at most two—explosive attackers, and ask the opposite flank to play <em>Tracking Winger</em> or standard <em>Winger</em> out of possession.</li>
            <li><strong>Empty Rest-Defence in 4-3-3 and 4-2-3-1:</strong> If both full-backs push high as <em>Wing-Backs</em> and both central midfielders surge into the box simultaneously, every turnover concedes a 3-v-2 counter-attack. Keep a stable 3-2 or 2-3 base behind the ball using an <em>Inside Full-Back</em>, <em>Inside Wing-Back</em>, or <em>Half-Back / Dropping Defensive Midfielder</em>.</li>
            <li><strong>Forcing Passive Technical Players into Pressing OOP Roles:</strong> Pressing OOP roles (<em>Pressing Full-Back</em>, <em>Pressing Wing-Back</em>, <em>Pressing Defensive Midfielder</em>, <em>Pressing Central Midfielder</em>) evaluate <em>Aggression</em>, <em>Work Rate</em>, and <em>Anticipation</em>. Veteran playmakers with low work rate perform far better in <em>Screening</em> OOP roles while energetic teammates handle pressing duties.</li>
          </ol>

          <h2>Spotting Wonderkid Positional Retraining Opportunities</h2>
          <p>
            Academy regens frequently spawn with natural positions that waste their best attributes: a tall, brave 17-year-old defensive midfielder with 17 <em>Jumping Reach</em> and 16 <em>Marking</em> who belongs at <em>Ball-Playing Centre-Back</em>, or a two-footed winger with elite <em>Vision</em> and 12 <em>Pace</em> who becomes world-class when retrained to central <em>Attacking Midfielder</em>. Scan any player screenshot in the <Link href="/fm27-role-calculator">79-Role Player Fit Calculator</Link> and click <strong>All 7 Pos</strong> to compare his best dual-phase 1–20 average across every outfield slot.
          </p>

          <div className="p-6 my-8 rounded-lg">
            <h2 className="mt-0 text-xl font-bold">Test Any Player Across All 79 FM27 Roles</h2>
            <p className="mb-4">
              Adjust 1–20 attributes or scan a 3-column player profile screenshot locally in your browser to find his strongest In-Possession and Out-of-Possession pairing.
            </p>
            <Link href="/fm27-role-calculator" className="inline-block px-6 py-3 font-semibold rounded">
              Open the FM27 Player Role Calculator
            </Link>
          </div>

          <h2>Frequently Asked Questions</h2>

          <div className="faq-section mt-8">
            <div className="faq-item mb-6">
              <h3 className="text-lg font-semibold mb-2">How many In-Possession and Out-of-Possession roles exist in FM27?</h3>
              <p>Football Manager 27 and FM26 feature 40 unique In-Possession roles governing movement and ball progression when your team has possession, paired with 39 unique Out-of-Possession roles governing pressing, screening, tracking, and counter-outlet behavior without the ball.</p>
            </div>

            <div className="faq-item mb-6">
              <h3 className="text-lg font-semibold mb-2">Does Football Manager use role suitability percentages?</h3>
              <p>No. Football Manager evaluates role suitability through highlighted Key and Preferable attributes on its 1–20 scale alongside positional familiarity, rather than assigning percentage scores.</p>
            </div>

            <div className="faq-item mb-6">
              <h3 className="text-lg font-semibold mb-2">What is the difference between a Wide Outlet and a Tracking Winger out of possession?</h3>
              <p>A Tracking Winger drops back into your defensive block using Marking, Work Rate, and Stamina to protect your full-back, whereas a Wide Outlet Winger stays higher up the touchline using Off The Ball, Pace, and Anticipation to spring immediate counter-attacks.</p>
            </div>

            <div className="faq-item mb-6">
              <h3 className="text-lg font-semibold mb-2">How do I stop counter-attacks when using attacking Wing-Backs in possession?</h3>
              <p>Balance your In-Possession rest-defence so at least three players plus a deeper midfielder remain behind the ball—for example, pairing an overlapping Wing-Back on one side with an Inside Full-Back or Holding Wing-Back on the opposite flank and a Dropping DM or Half-Back centrally.</p>
            </div>

            <div className="faq-item mb-6">
              <h3 className="text-lg font-semibold mb-2">When should I retrain a wonderkid to a new pitch position in FM27?</h3>
              <p>Retrain a prospect under age 22 when his 1–20 Key attributes fit a different pitch slot far better than his natural position—such as moving a high-Tackling, low-Finishing winger to Wing-Back, or a high-Vision, low-Pace winger into Attacking Midfield.</p>
            </div>
          </div>

          <hr className="my-8" />

          <p className="text-sm text-gray-400">
            Related guides &amp; tools: <Link href="/fm27-research-lab" className="text-[var(--accent-primary)] hover:underline">FM27 Meta Attributes &amp; 4-Gauge Tactical Guide</Link>, <Link href="/fm27-player-personalities-mentoring-guide" className="text-[var(--accent-primary)] hover:underline">Player Personalities &amp; Mentoring Guide</Link>, and <Link href="/" className="text-[var(--accent-primary)] hover:underline">FM27 Coach Calculator</Link>.
          </p>

          <div className="mt-8 text-xs text-gray-500">
            <h3 className="font-semibold text-gray-400 mb-2">Sources and methodology notes</h3>
            <p className="mb-2">Role names and highlighted Key/Preferable attribute sets follow the dual-phase tactical framework shared across Football Manager 26 and Football Manager 27.</p>
            <p>Last updated: December 9, 2026.</p>
            <p>FM Workbench is an unofficial fan-made tool. It is not affiliated with, endorsed by, or sponsored by Sports Interactive or SEGA.</p>
          </div>
        </div>
      </div>
    </>
  );
}
