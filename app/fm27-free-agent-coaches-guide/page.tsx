import type { Metadata } from "next";
import Link from "next/link";
import { defaultOgImage, siteUrl } from "@/lib/siteMetadata";

const pageTitle = "FM27 Free Agent Coaches & Backroom Staff Guide | FM Workbench";
const pageDescription =
  "How to build a 4.5 to 5-star coaching team in Football Manager 27 using unattached free agents, contract role locks, and zero-compensation staff hires.";
const canonicalUrl = `${siteUrl}/fm27-free-agent-coaches-guide`;

export const metadata: Metadata = {
  title: "FM27 Free Agent Coaches & Backroom Staff Guide",
  description: pageDescription,
  alternates: { canonical: "/fm27-free-agent-coaches-guide" },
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

export default function FreeAgentCoachesGuidePage() {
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
        headline: "FM27 Free Agent Coaches & Backroom Staff Guide",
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
          { "@type": "ListItem", position: 2, name: "FM27 Free Agent Coaches Guide", item: canonicalUrl }
        ]
      },
      {
        "@type": "FAQPage",
        "@id": `${canonicalUrl}#faq`,
        mainEntity: [
          {
            "@type": "Question",
            name: "Why prioritize free agent coaches on day one of an FM27 save?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Poaching employed coaches from top-flight clubs deducts staff compensation directly from your transfer or wage budget. Unattached free agent coaches require zero compensation and often accept lower weekly wages."
            }
          },
          {
            "@type": "Question",
            name: "Why can't my Fitness Coach or GK Coach cover Attacking or Defending slots?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "In Football Manager 27, contracted specialist roles enforce strict training locks: a GK Coach can only train Goalkeeping, a Fitness Coach can only train Fitness, and a Set Piece Coach can only train Set Pieces. Only general Coaches and Assistant Managers can cover all outfield categories."
            }
          },
          {
            "@type": "Question",
            name: "How do I increase the number of senior coach slots allowed by my board?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Open Club Vision or Make Board Request under Staff and request more First-Team Coaches. Boards are most likely to approve extra slots after promotion, European qualification, or when club finances are secure."
            }
          },
          {
            "@type": "Question",
            name: "Why don't all 95 free agent coaches show up in my FM27 save?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Staff availability depends on your loaded leagues and initial database size. Loading major European and South American nations or starting with a Large custom database makes the full pool searchable."
            }
          },
          {
            "@type": "Question",
            name: "Do retired players improve as coaches if I send them on licence courses?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Yes. Younger former players who have not yet completed a Continental Pro Licence gain coaching attribute growth each time your board funds their next coaching badge."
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
          <h1 className="tool-heading">FM27 Free Agent Coaches &amp; Backroom Staff Guide</h1>

          <p>
            <strong>How do you build a 4.5★ to 5.0★ coaching team without spending transfer budget in FM27?</strong> On day one of any Football Manager 27 save, signing unattached free-agent specialists eliminates club compensation fees entirely while lifting training quality across all nine categories before pre-season begins.
          </p>

          <h2>Why Free-Agent Staff Overhauls Win Seasons Early</h2>
          <p>
            Every Football Manager save starts with an inherited coaching room full of mismatched contracts: general coaches with weak mental foundations, redundant fitness staff, or empty Set Pieces coverage. When you try to poach employed coaches from rival Premier League, LaLiga, Bundesliga, or Serie A clubs, compensation clauses quickly drain hundreds of thousands—or even millions—from your summer transfer budget.
          </p>
          <p>
            Unattached coaches carry <strong>zero compensation cost</strong>. In our verified <Link href="/fm27-best-coaches">FM27 Best Coaches database</Link>, 95 of the 321 elite 4.0★–5.0★ specialists begin the game without a club, alongside 17 unattached former stars in the <Link href="/fm27-football-legends">FM27 Football Legends directory</Link>. Even clubs outside the top five leagues can often attract 4.5★ free agents when reputation and wage room allow.
          </p>

          <h2>Understanding Contract Role Locks Before You Offer Terms</h2>
          <p>
            One of the costliest mistakes on day one is offering the wrong contracted job title during negotiations. Football Manager 27 enforces strict category locks based on a staff member&apos;s signed contract:
          </p>
          <ul>
            <li><strong>Coach (General First-Team Coach):</strong> Eligible to lead or assist in any of the nine training categories, making this the most flexible contract for outfield specialists.</li>
            <li><strong>Assistant Manager:</strong> Can cover any of the nine training categories alongside tactical and press duties, though heavy matchday duties make them best used either as a lead specialist or a workload reliever.</li>
            <li><strong>GK Coach:</strong> Locked strictly to the <em>Goalkeeping</em> training category. Even if a goalkeeper coach has strong tactical attributes, FM27 will not let you assign them to outfield slots.</li>
            <li><strong>Fitness Coach:</strong> Locked strictly to the <em>Fitness</em> training category.</li>
            <li><strong>Set Piece Coach:</strong> Locked strictly to the <em>Set Pieces</em> training category, where Set Pieces coaching combines with Tactical Knowledge and mental attributes.</li>
            <li><strong>U21 / U19 / Reserve Coaches &amp; Medical/Scouting Staff:</strong> Youth coaches train only their respective youth squad, while Physios, Sports Scientists, Scouts, Analysts, and Loan Managers never appear on the senior coaching assignment grid.</li>
          </ul>
          <p>
            When you import an exported staff table or add custom candidates into our <Link href="/fm27-staff-optimizer">FM27 Auto-Assign Staff Optimizer</Link>, these exact contract locks and youth/medical exclusions are enforced automatically so you never misallocate a slot.
          </p>

          <h2>Notable Day-One Free-Agent Specialists by Training Area</h2>
          <p>
            Rather than signing six similar all-rounders, target one dedicated lead coach per category so your highest star rating sets each slot&apos;s ceiling while keeping workload light:
          </p>
          <div className="overflow-x-auto my-6">
            <table className="w-full text-left border-collapse min-w-[600px]">
              <thead>
                <tr>
                  <th className="py-3 px-4 font-semibold">Training Zone</th>
                  <th className="py-3 px-4 font-semibold">Verified Free-Agent Specialists</th>
                  <th className="py-3 px-4 font-semibold">Contract Role to Offer</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="py-3 px-4 font-medium">Defending (Tactical &amp; Technical)</td>
                  <td className="py-3 px-4">Pepe (5.0★ Tactical), Daniele Baldini (4.5★ both), Nélson Morgado (4.5★), Adrien Silva (4.5★), Kolo Touré (4.0★)</td>
                  <td className="py-3 px-4">Coach</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium">Possession (Tactical &amp; Technical)</td>
                  <td className="py-3 px-4">Rodolfo Borrell (4.5★ Technical), Gilberto Andrade (4.5★), Jorge Rosário (4.5★), Michal Hipp (4.5★), Franck Ribéry (4.0★)</td>
                  <td className="py-3 px-4">Coach / Assistant Manager</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium">Attacking (Tactical &amp; Technical)</td>
                  <td className="py-3 px-4">Rodolfo Borrell (4.5★ Technical), Aaron Briggs (4.0★), Federico Higuaín (4.0★), Graeme Jones (4.0★), Bobby Zamora (4.0★)</td>
                  <td className="py-3 px-4">Coach</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium">Fitness</td>
                  <td className="py-3 px-4">Ulf Häfelinger (5.0★), Holger Broich (5.0★), Mário Monteiro (5.0★), Scott Piri (5.0★), Pako Ayestarán (4.5★)</td>
                  <td className="py-3 px-4">Fitness Coach</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium">Goalkeeping</td>
                  <td className="py-3 px-4">Víctor Valdés (4.5★), Adriano Bonaiuti (4.5★), Marco Savorani (4.5★), Alan Fettis (4.5★), Carlo L&apos;Ami (4.5★)</td>
                  <td className="py-3 px-4">GK Coach</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium">Set Pieces</td>
                  <td className="py-3 px-4">Daniele Baldini (4.0★), Aaron Briggs (4.0★), Rodrigo Caio (4.0★), Grant Leadbitter (4.0★), Charlie Turnbull (4.0★)</td>
                  <td className="py-3 px-4">Set Piece Coach / Coach</td>
                </tr>
              </tbody>
            </table>
          </div>

          <h2>Step-by-Step Pre-Season Backroom Audit Workflow</h2>
          <ol>
            <li><strong>Audit your inherited staff before terminating contracts:</strong> Mutual termination costs money if a coach has multiple years left. First test your existing coaches in the <Link href="/">FM27 Coach Calculator</Link> or import your staff view into <Link href="/fm27-staff-optimizer">Auto-Assign Staff</Link> to see who already reaches 4.0★ or higher.</li>
            <li><strong>Check your board&apos;s allowed coach slots:</strong> Navigate to the Staff overview screen to see how many general Coaches, GK Coaches, Fitness Coaches, and Set Piece Coaches your board permits. Using dedicated Fitness and GK Coach slots frees your general Coach allowance for the six outfield Tactical and Technical categories.</li>
            <li><strong>Fill the 5.0★ free-agent specialist slots first:</strong> Fitness and Defending have multiple 5.0★ free agents available on day one. Locking down a 5.0★ Fitness Coach immediately benefits every player&apos;s physical conditioning across the squad.</li>
            <li><strong>Use multi-role free agents when slots are tight:</strong> At lower-division clubs where the board permits only four or five general coaches, versatile profiles like Daniele Baldini, Rodolfo Borrell, or Aaron Briggs can hold 4.0★–4.5★ quality while you petition the board for additional slots.</li>
            <li><strong>Fund coaching badges for younger ex-players:</strong> Newly retired icons such as Pepe, Adrien Silva, Franck Ribéry, Rodrigo Caio, and Víctor Valdés can still improve their coaching word bands when the club pays for their Continental licence courses.</li>
          </ol>

          <h2>Adapting Strategy by Club Tier</h2>
          <h3>Top-Flight &amp; European Contenders</h3>
          <p>
            Aim for nine distinct lead specialists—one per category—plus one or two floaters (often your Assistant Manager and a second Fitness Coach) so every training category stays on <em>Light</em> workload. At this tier, combine elite free agents like Ulf Häfelinger, Pepe, Rodolfo Borrell, and Víctor Valdés with targeted buyouts only where no 4.5★+ free agent fits.
          </p>
          <h3>Second Division &amp; Newly Promoted Clubs</h3>
          <p>
            World-renowned coaches may decline talks until your club reputation rises, so filter staff searches by the specific primary coaching attribute (<em>Very Good</em> or <em>Outstanding</em>) paired with solid <em>Authority</em>, <em>Determination</em>, and <em>Motivating</em>. Check every custom regen or domestic candidate in the <Link href="/">FM coach calculator</Link> before offering wages.
          </p>

          <div className="p-6 my-8 rounded-lg">
            <h2 className="mt-0 text-xl font-bold">Find Free-Agent Upgrades for Your Club</h2>
            <p className="mb-4">
              Browse all 95 verified unattached coaches or let the optimizer match your current staff across all nine roles.
            </p>
            <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
              <Link href="/fm27-best-coaches" className="inline-block px-6 py-3 font-semibold rounded">
                Browse 321 Best Coaches
              </Link>
              <Link href="/fm27-staff-optimizer" className="inline-block px-6 py-3 font-semibold rounded">
                Open Auto-Assign Staff Optimizer
              </Link>
            </div>
          </div>

          <h2>Frequently Asked Questions</h2>

          <div className="faq-section mt-8">
            <div className="faq-item mb-6">
              <h3 className="text-lg font-semibold mb-2">Why prioritize free agent coaches on day one of an FM27 save?</h3>
              <p>Poaching employed coaches from top-flight clubs deducts staff compensation directly from your transfer or wage budget. Unattached free agent coaches require zero compensation and often accept lower weekly wages.</p>
            </div>

            <div className="faq-item mb-6">
              <h3 className="text-lg font-semibold mb-2">Why can&apos;t my Fitness Coach or GK Coach cover Attacking or Defending slots?</h3>
              <p>In Football Manager 27, contracted specialist roles enforce strict training locks: a GK Coach can only train Goalkeeping, a Fitness Coach can only train Fitness, and a Set Piece Coach can only train Set Pieces. Only general Coaches and Assistant Managers can cover all outfield categories.</p>
            </div>

            <div className="faq-item mb-6">
              <h3 className="text-lg font-semibold mb-2">How do I increase the number of senior coach slots allowed by my board?</h3>
              <p>Open Club Vision or Make Board Request under Staff and request more First-Team Coaches. Boards are most likely to approve extra slots after promotion, European qualification, or when club finances are secure.</p>
            </div>

            <div className="faq-item mb-6">
              <h3 className="text-lg font-semibold mb-2">Why don&apos;t all 95 free agent coaches show up in my FM27 save?</h3>
              <p>Staff availability depends on your loaded leagues and initial database size. Loading major European and South American nations or starting with a Large custom database makes the full pool searchable.</p>
            </div>

            <div className="faq-item mb-6">
              <h3 className="text-lg font-semibold mb-2">Do retired players improve as coaches if I send them on licence courses?</h3>
              <p>Yes. Younger former players who have not yet completed a Continental Pro Licence gain coaching attribute growth each time your board funds their next coaching badge.</p>
            </div>
          </div>

          <hr className="my-8" />

          <p className="text-sm text-gray-400">
            Related guides: <Link href="/fm26-coach-star-ratings-guide" className="text-[var(--accent-primary)] hover:underline">FM27 &amp; FM26 Coach Star Ratings Guide</Link>, <Link href="/fm26-staff-attributes-explained" className="text-[var(--accent-primary)] hover:underline">Staff Attributes Explained</Link>, and <Link href="/fm27-hoyd-youth-intake-scouting-guide" className="text-[var(--accent-primary)] hover:underline">HoYD, Scouting &amp; Medical Staff Guide</Link>.
          </p>

          <div className="mt-8 text-xs text-gray-500">
            <h3 className="font-semibold text-gray-400 mb-2">Sources and methodology notes</h3>
            <p className="mb-2">Coach names, contract statuses, and training star capabilities reference our verified FM27 launch database. Star ratings in game may vary with coaching workload, badge progression, and patch updates.</p>
            <p>Last updated: December 9, 2026.</p>
            <p>FM Workbench is an unofficial fan-made tool. It is not affiliated with, endorsed by, or sponsored by Sports Interactive or SEGA.</p>
          </div>
        </div>
      </div>
    </>
  );
}
