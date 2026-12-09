import type { Metadata } from "next";
import Link from "next/link";
import { defaultOgImage, siteUrl } from "@/lib/siteMetadata";

const pageTitle = "FM27 Head of Youth Development, Scouting & Medical Staff Guide | FM Workbench";
const pageDescription =
  "How to hire elite Heads of Youth Development (HoYD), Scouts, Physios, Sports Scientists, Analysts, and Loan Managers in FM27 using exact Key attributes.";
const canonicalUrl = `${siteUrl}/fm27-hoyd-youth-intake-scouting-guide`;

export const metadata: Metadata = {
  title: "FM27 Head of Youth Development, Scouting & Medical Staff Guide",
  description: pageDescription,
  alternates: { canonical: "/fm27-hoyd-youth-intake-scouting-guide" },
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

export default function HoydScoutingMedicalGuidePage() {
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
        headline: "FM27 Head of Youth Development, Scouting & Medical Staff Guide",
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
          { "@type": "ListItem", position: 2, name: "FM27 HoYD, Scouting & Medical Guide", item: canonicalUrl }
        ]
      },
      {
        "@type": "FAQPage",
        "@id": `${canonicalUrl}#faq`,
        mainEntity: [
          {
            "@type": "Question",
            name: "Do Scouts, Physios, or Heads of Youth Development have star ratings in FM27?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "No. Unlike the nine training categories, Football Manager does not calculate star ratings or percentage scores for Scouts, Physios, Sports Scientists, Analysts, Heads of Youth Development, or Loan Managers. They should be evaluated solely by their in-game highlighted Key attributes (and Personality/Formation for HoYDs)."
            }
          },
          {
            "@type": "Question",
            name: "What matters most when hiring a Head of Youth Development in FM27?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "A Head of Youth Development's own Personality (Model Citizen, Model Professional, Resolute, or Professional) and Preferred Formation directly influence the personalities and positions of generated academy players, alongside Key attributes Judging Player Ability, Judging Player Potential, and Working With Youngsters."
            }
          },
          {
            "@type": "Question",
            name: "Do all Scouts need high Adaptability in FM27?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "No. Adaptability is crucial for Chief Scouts and roaming scouts sent to foreign regions where they lack knowledge, whereas a scout assigned strictly to your domestic league primarily relies on Judging Player Ability and Judging Player Potential."
            }
          },
          {
            "@type": "Question",
            name: "What is the difference between a Physio and a Sports Scientist in FM27?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Physiotherapists treat and rehabilitate players after an injury occurs (relying on the Physiotherapy attribute), whereas Sports Scientists manage training fatigue, conditioning recovery, and soft-tissue injury prevention (relying on the Sports Science attribute)."
            }
          },
          {
            "@type": "Question",
            name: "How do Performance Analysts differ from Recruitment Analysts?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Performance Analysts focus on pre-match opposition reports and post-match tactical visualizations (Analysing Data + Tactical Knowledge), whereas Recruitment Analysts filter transfer-market statistics and scouting data hubs (Analysing Data + Judging Player Ability, with Judging Player Potential as a secondary tie-breaker)."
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
          <h1 className="tool-heading">FM27 Head of Youth Development, Scouting &amp; Medical Staff Guide</h1>

          <p>
            <strong>How do you evaluate non-coaching backroom staff in Football Manager 27?</strong> Unlike first-team coaches—who produce 0.5★ to 5.0★ ratings on the training screen—Scouts, Heads of Youth Development (HoYD), Physiotherapists, Sports Scientists, Analysts, and Loan Managers have <strong>no star ratings or hidden percentage formulas</strong> in Football Manager. Hiring them well means checking the exact in-game highlighted <em>Key</em> attributes and role-specific rules for each department.
          </p>

          <h2>Why Fake Percentage Calculators Mislead Managers</h2>
          <p>
            Some community spreadsheets invent arbitrary weights—such as assigning 6% to Determination or blending unrelated coaching stats into a Physio or Scout score. Inside Football Manager 27, when you highlight any non-coaching job role on a staff profile, the game explicitly lights up only the attributes that drive that role&apos;s engine behavior. Giving extra weight to non-highlighted attributes wastes wage budget and can cause you to pass over a genuinely world-class specialist.
          </p>
          <p>
            Our <Link href="/fm27-staff-calculator">FM27 Scout, Physio &amp; HoYD Hiring Checker</Link> evaluates candidates strictly against those verified in-game Key attributes—using secondary stats like Determination or People Management purely as tie-breakers when two candidates match on every Key requirement.
          </p>

          <h2>Complete Key Attribute Reference Across All 6 Non-Coaching Roles</h2>
          <div className="overflow-x-auto my-6">
            <table className="w-full text-left border-collapse min-w-[600px]">
              <thead>
                <tr>
                  <th className="py-3 px-4 font-semibold">Backroom Role</th>
                  <th className="py-3 px-4 font-semibold">Highlighted Key Attributes</th>
                  <th className="py-3 px-4 font-semibold">Critical Hiring Rule</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="py-3 px-4 font-medium">Head of Youth Development (HoYD)</td>
                  <td className="py-3 px-4">Judging Player Ability, Judging Player Potential, Working With Youngsters</td>
                  <td className="py-3 px-4">Must have an elite Personality (Model Citizen / Model Pro / Professional / Resolute) and matching Preferred Formation.</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium">Scout / Chief Scout</td>
                  <td className="py-3 px-4">Judging Player Ability, Judging Player Potential (+ Adaptability abroad)</td>
                  <td className="py-3 px-4">Require Outstanding/Elite Adaptability for foreign scouting assignments; domestic scouts only need JPA &amp; JPP.</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium">Physiotherapist / Head Physio</td>
                  <td className="py-3 px-4">Physiotherapy</td>
                  <td className="py-3 px-4">Prioritize Outstanding or Elite Physiotherapy above all else to speed injury diagnosis and rehab timelines.</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium">Sports Scientist</td>
                  <td className="py-3 px-4">Sports Science</td>
                  <td className="py-3 px-4">Reduces jadedness and recurring muscle injuries during congested two-match weeks; Fitness coaching is separate.</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium">Performance vs. Recruitment Analyst</td>
                  <td className="py-3 px-4">Analysing Data + Tactical Knowledge (Perf.) or Judging Player Ability (Recruit.)</td>
                  <td className="py-3 px-4">Match the secondary Key stat to whether the analyst works in Match Preparation or Scouting Recruitment.</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium">Loan Manager</td>
                  <td className="py-3 px-4">Judging Player Ability, Judging Player Potential, People Management, Analysing Data</td>
                  <td className="py-3 px-4">Identifies destination clubs with regular playing-time pathways and tracks loanee development clauses.</td>
                </tr>
              </tbody>
            </table>
          </div>

          <h2>The Head of Youth Development (HoYD) Trap Explained</h2>
          <p>
            No backroom hire causes more frustration than signing a Head of Youth Development solely because he has <em>Elite</em> Judging Player Potential, only to receive three consecutive youth intakes full of <em>Casual</em>, <em>Unambitious</em>, or wide-midfielder trialists who don&apos;t fit your narrow 4-3-3.
          </p>
          <p>
            In Football Manager 27, whoever is assigned responsibility for <em>Bringing Youth Players Into the Club</em> under <strong>Staff → Responsibilities → Advice and Reports</strong> imprints three things onto your annual academy intake:
          </p>
          <ol>
            <li><strong>Personality Transfer:</strong> A <em>Model Citizen</em>, <em>Model Professional</em>, <em>Professional</em>, or <em>Resolute</em> HoYD significantly raises the odds of spawning high-Professionalism wonderkids (see our <Link href="/fm27-player-personalities-mentoring-guide">Personalities &amp; Mentoring Guide</Link>). Always take a <em>Model Citizen</em> HoYD with <em>Very Good</em> stats over a <em>Balanced</em> or <em>Casual</em> HoYD with <em>Elite</em> stats.</li>
            <li><strong>Preferred Formation Bias:</strong> If you play a wingless 4-3-1-2 or 3-4-2-1, hiring a HoYD whose Preferred Formation is a classic flat 4-4-2 will skew academy positional rolls toward traditional touchline midfielders rather than central attacking midfielders.</li>
            <li><strong>Coaching Style Influence:</strong> Technical or Tactical coaching tendencies mildly nudge initial attribute distribution on intake day.</li>
          </ol>

          <h2>Building a World-Class Scouting Network Without Wasting Budget</h2>
          <p>
            Split your scouting team into two distinct profiles rather than paying top wages for universal 20-across-the-board scouts:
          </p>
          <ul>
            <li><strong>Roaming International Wonderkid Scouts:</strong> Need <em>Very Good</em> to <em>Elite</em> ratings in <strong>Judging Player Potential</strong> and <strong>Adaptability</strong> so they settle rapidly in South America, Eastern Europe, Scandinavia, or West Africa and build regional knowledge fast.</li>
            <li><strong>Domestic League &amp; Next-Opposition Scouts:</strong> Already hold 100% nation knowledge in your home country, meaning low <em>Adaptability</em> does not penalize them. Save wages here by filtering strictly for <em>Outstanding</em> or <em>Elite</em> <strong>Judging Player Ability</strong> and <strong>Judging Player Potential</strong>.</li>
          </ul>

          <h2>Medical Department: Pairing Physios, Sports Scientists &amp; Rest Thresholds</h2>
          <p>
            Even an all-<em>Elite</em> medical room cannot prevent hamstring tears if starters play 90 minutes twice a week on <em>Double Intensity</em> training. Pair high-rated <strong>Physiotherapists</strong> and <strong>Sports Scientists</strong> with smart conditioning rules under <strong>Training → Training Intensity</strong> (setting low-condition thresholds to <em>No Pitch or Gym Work</em>—covered step-by-step in our <Link href="/fm27-research-lab">FM27 Meta &amp; Weekly Training Guide</Link>) to cut soft-tissue injuries across a 55-match campaign.
          </p>

          <div className="p-6 my-8 rounded-lg">
            <h2 className="mt-0 text-xl font-bold">Check Any Scout, HoYD, Physio or Analyst Candidate</h2>
            <p className="mb-4">
              Enter FM27 word bands or scan a staff profile screenshot to get an instant hiring verdict across all six non-coaching backroom roles.
            </p>
            <Link href="/fm27-staff-calculator" className="inline-block px-6 py-3 font-semibold rounded">
              Open the FM27 Backroom Hiring Checker
            </Link>
          </div>

          <h2>Frequently Asked Questions</h2>

          <div className="faq-section mt-8">
            <div className="faq-item mb-6">
              <h3 className="text-lg font-semibold mb-2">Do Scouts, Physios, or Heads of Youth Development have star ratings in FM27?</h3>
              <p>No. Unlike the nine training categories, Football Manager does not calculate star ratings or percentage scores for Scouts, Physios, Sports Scientists, Analysts, Heads of Youth Development, or Loan Managers. They should be evaluated solely by their in-game highlighted Key attributes (and Personality/Formation for HoYDs).</p>
            </div>

            <div className="faq-item mb-6">
              <h3 className="text-lg font-semibold mb-2">What matters most when hiring a Head of Youth Development in FM27?</h3>
              <p>A Head of Youth Development&apos;s own Personality (Model Citizen, Model Professional, Resolute, or Professional) and Preferred Formation directly influence the personalities and positions of generated academy players, alongside Key attributes Judging Player Ability, Judging Player Potential, and Working With Youngsters.</p>
            </div>

            <div className="faq-item mb-6">
              <h3 className="text-lg font-semibold mb-2">Do all Scouts need high Adaptability in FM27?</h3>
              <p>No. Adaptability is crucial for Chief Scouts and roaming scouts sent to foreign regions where they lack knowledge, whereas a scout assigned strictly to your domestic league primarily relies on Judging Player Ability and Judging Player Potential.</p>
            </div>

            <div className="faq-item mb-6">
              <h3 className="text-lg font-semibold mb-2">What is the difference between a Physio and a Sports Scientist in FM27?</h3>
              <p>Physiotherapists treat and rehabilitate players after an injury occurs (relying on the Physiotherapy attribute), whereas Sports Scientists manage training fatigue, conditioning recovery, and soft-tissue injury prevention (relying on the Sports Science attribute).</p>
            </div>

            <div className="faq-item mb-6">
              <h3 className="text-lg font-semibold mb-2">How do Performance Analysts differ from Recruitment Analysts?</h3>
              <p>Performance Analysts focus on pre-match opposition reports and post-match tactical visualizations (Analysing Data + Tactical Knowledge), whereas Recruitment Analysts filter transfer-market statistics and scouting data hubs (Analysing Data + Judging Player Ability, with Judging Player Potential as a secondary tie-breaker).</p>
            </div>
          </div>

          <hr className="my-8" />

          <p className="text-sm text-gray-400">
            Related guides: <Link href="/fm27-free-agent-coaches-guide" className="text-[var(--accent-primary)] hover:underline">FM27 Free Agent Coaches Guide</Link>, <Link href="/fm26-staff-attributes-explained" className="text-[var(--accent-primary)] hover:underline">FM27 &amp; FM26 Staff Attributes Explained</Link>, and <Link href="/fm27-player-personalities-mentoring-guide" className="text-[var(--accent-primary)] hover:underline">Player Personalities &amp; Mentoring Guide</Link>.
          </p>

          <div className="mt-8 text-xs text-gray-500">
            <h3 className="font-semibold text-gray-400 mb-2">Sources and methodology notes</h3>
            <p className="mb-2">Key attributes reflect Football Manager 27 and FM26 in-game role highlights. Youth intake quality is also influenced by club Youth Recruitment, Junior Coaching, Youth Facilities, and nation youth rating.</p>
            <p>Last updated: December 9, 2026.</p>
            <p>FM Workbench is an unofficial fan-made tool. It is not affiliated with, endorsed by, or sponsored by Sports Interactive or SEGA.</p>
          </div>
        </div>
      </div>
    </>
  );
}
