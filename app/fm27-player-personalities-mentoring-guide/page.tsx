import type { Metadata } from "next";
import Link from "next/link";
import { Fm27MentoringSimulator } from "@/components/fm27/Fm27MentoringSimulator";
import { defaultOgImage, siteUrl } from "@/lib/siteMetadata";

const pageTitle = "FM27 Mentoring Group Simulator & Personalities Guide | FM Workbench";
const pageDescription =
  "Simulate 3-player FM27 Mentoring Groups for hidden Professionalism, Controversy & Player Trait (PPM) risks, plus Media Handling rules for wonderkid growth.";
const canonicalUrl = `${siteUrl}/fm27-player-personalities-mentoring-guide`;

export const metadata: Metadata = {
  title: { absolute: pageTitle },
  description: pageDescription,
  alternates: { canonical: "/fm27-player-personalities-mentoring-guide" },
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

export default function PersonalitiesMentoringGuidePage() {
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
        headline: "FM27 Player Personalities, Media Handling & Mentoring Guide",
        description: pageDescription,
        image: `${siteUrl}${defaultOgImage.url}`,
        author: { "@type": "Organization", name: "FM Workbench", url: siteUrl },
        publisher: { "@type": "Organization", name: "FM Workbench", url: siteUrl },
        datePublished: "2026-12-09T00:00:00+00:00",
        dateModified: "2026-12-26T00:00:00+00:00",
        mainEntityOfPage: { "@id": `${canonicalUrl}#webpage` }
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${canonicalUrl}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
          { "@type": "ListItem", position: 2, name: "FM27 Personalities & Mentoring Guide", item: canonicalUrl }
        ]
      },
      {
        "@type": "FAQPage",
        "@id": `${canonicalUrl}#faq`,
        mainEntity: [
          {
            "@type": "Question",
            name: "Which hidden attribute drives player development fastest in FM27?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Hidden Professionalism is the single strongest mental driver of training effort and long-term Current Ability growth, supported by Ambition and visible Determination."
            }
          },
          {
            "@type": "Question",
            name: "Why do I need to check Media Handling Style alongside Personality?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Ambiguous personalities such as Spirited, Fairly Determined, Balanced, or Fickle can hide either average or elite Professionalism. Pairing the personality with Media Handling Style (such as Evasive, Reserved, or Level-headed) mathematically narrows hidden Professionalism, Temperament, and Controversy."
            }
          },
          {
            "@type": "Question",
            name: "Why shouldn't an Outspoken veteran mentor my wonderkids?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Any player displaying Outspoken, Confrontational, or Volatile has high hidden Controversy (15–20) or low Temperament. Placing an influential veteran with high Controversy in a mentoring group can pass negative dressing-room habits onto younger players even if the veteran's Professionalism is high."
            }
          },
          {
            "@type": "Question",
            name: "Why do Fickle and Mercenary only appear on regens and newgens?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "For licensing reasons with real-world footballers, Football Manager restricts certain low-loyalty or negative personality labels—such as Fickle, Mercenary, Slack, and Casual—exclusively to generated players (newgens)."
            }
          },
          {
            "@type": "Question",
            name: "Why does age 23 matter for Model Professional and mentoring?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Certain personality thresholds depend on whether a player is 23 or older, and effective mentors need both senior age/experience and high squad-hierarchy standing (Team Leader or Highly Influential) within the first-team squad."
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
          <h1 className="tool-heading">FM27 Mentoring Group Simulator, Personalities &amp; Media Handling Guide</h1>

          <p>
            <strong>How do you tell if a mentoring group will turn a wonderkid into an elite professional—or quietly contaminate him with high Controversy and xG-killing Player Traits?</strong> Use the interactive <strong>3-Player Mentoring &amp; PPM Risk Simulator</strong> below to check your Senior Mentor and academy prospects before grouping them in FM27, then consult our hidden-attribute reference below.
          </p>

          <Fm27MentoringSimulator />

          <h2>The Hidden Mental Attributes Behind Every Personality Label</h2>
          <p>
            In Football Manager 27 and FM26, every player carries hidden mental attributes on a 1–20 scale alongside visible stats like <em>Determination</em> and <em>Leadership</em>. The game evaluates these attributes in a strict priority order to print one Personality label on the player&apos;s profile and one or two Media Handling tags on the <em>Personal Information</em> screen:
          </p>
          <ul>
            <li><strong>Professionalism:</strong> The primary engine of training rating, individual focus progress, and avoiding physical decline in older players.</li>
            <li><strong>Ambition:</strong> Drives desire to improve and play at higher levels, though extreme Ambition combined with low Loyalty makes players push for transfers when bigger clubs bid.</li>
            <li><strong>Pressure:</strong> Controls composure during title run-ins, penalty shootouts, and media scrutiny, while helping young players cope with high expectations.</li>
            <li><strong>Temperament:</strong> Governs emotional control on the pitch (avoiding reckless red cards) and reaction to team talks or fines.</li>
            <li><strong>Loyalty &amp; Sportsmanship:</strong> Shape contract patience, transfer requests, and fair-play conduct.</li>
            <li><strong>Controversy:</strong> Never drives a positive Personality label directly, which is why you <em>must</em> check Media Handling Style to spot hidden 15–20 Controversy before naming a captain or mentor.</li>
          </ul>

          <h2>Why Personality + Media Handling Together Beat Guessing</h2>
          <p>
            Looking at Personality alone often misleads managers. A 16-year-old newgen labeled <em>Fickle</em> scares away casual managers because his Loyalty is low (4–6), yet his Ambition is guaranteed to be 16–20—and if his Media Handling Style includes <strong>Evasive</strong> or <strong>Reserved</strong> (for example, <em>Evasive</em> or <em>Reserved, Media-friendly</em>), his hidden Professionalism is mathematically proven to be at least <strong>15+</strong>! Conversely, a <em>Balanced</em> player with <strong>Outspoken</strong> media handling carries 15–20 Controversy and mediocre Professionalism caps.
          </p>
          <p>
            You can test any single player—or paste an entire Youth Intake table—inside our <Link href="/fm27-personality-calculator">FM27 Personality &amp; Media Handling Decoder</Link> to compute exact 1–20 mathematical bounds instantly.
          </p>

          <div className="overflow-x-auto my-6">
            <table className="w-full text-left border-collapse min-w-[600px]">
              <thead>
                <tr>
                  <th className="py-3 px-4 font-semibold">Personality + Media Combo</th>
                  <th className="py-3 px-4 font-semibold">Proven Professionalism</th>
                  <th className="py-3 px-4 font-semibold">Development &amp; Mentoring Verdict</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="py-3 px-4 font-medium">Model Citizen + Level-headed (23+)</td>
                  <td className="py-3 px-4">15–20 (with Controversy 6–14)</td>
                  <td className="py-3 px-4">Gold-standard first-team mentor; high across every positive hidden stat.</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium">Model Professional (23+)</td>
                  <td className="py-3 px-4">20 Exact</td>
                  <td className="py-3 px-4">Maximum Professionalism; confirm Media Handling is not Outspoken before mentoring.</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium">Perfectionist + Reserved</td>
                  <td className="py-3 px-4">15–20 (Temperament 7–9)</td>
                  <td className="py-3 px-4">Elite training growth; lower Temperament is harmless for development, moderate for mentoring.</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium">Spirited + Evasive &amp; Unflappable</td>
                  <td className="py-3 px-4">15–17 (Pressure 15–20)</td>
                  <td className="py-3 px-4">Classic disguised wonderkid gem—high Pro and high Pressure behind a modest label.</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium">Fickle (Regen) + Evasive</td>
                  <td className="py-3 px-4">15–20 (Ambition 16–20, Loyalty 4–6)</td>
                  <td className="py-3 px-4">Develops rapidly; lock into a long contract without a low release clause.</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium">Any Personality + Outspoken / Volatile</td>
                  <td className="py-3 px-4">Varies (Controversy 15–20 or Temp 3–6)</td>
                  <td className="py-3 px-4">Keep out of mentoring leadership roles to avoid passing Controversy to youth players.</td>
                </tr>
              </tbody>
            </table>
          </div>

          <h2>How to Run First-Team Mentoring Groups Safely</h2>
          <p>
            Mentoring transfers hidden mental attributes (and Player Traits) from influential senior players to younger teammates sharing the same squad and training schedule. Follow four rules so mentoring helps rather than harms your prospects:
          </p>
          <ol>
            <li><strong>Promote the prospect to First-Team Training:</strong> Youth players in the U19 or U21 squad cannot join senior mentoring groups. Move top 16-to-18-year-old prospects into the senior squad (making them available for U21 matches for match sharpness) once you want them mentored.</li>
            <li><strong>Check Squad Hierarchy first:</strong> Influence flows downward through the dressing-room pyramid. A <em>Team Leader</em> or <em>Highly Influential</em> player shapes the group; a newly signed 33-year-old backup with <em>Other Player</em> status exerts minimal mentoring pull in his first months.</li>
            <li><strong>Verify the mentor&apos;s Media Handling Style:</strong> Even a <em>Model Citizen</em>, <em>Resolute</em>, or <em>Professional</em> veteran can secretly carry 15–20 Controversy if his Media Handling Style reads <strong>Outspoken</strong>. Always check both fields in the <Link href="/fm27-personality-calculator">Personality Decoder</Link> before placing him in charge of three wonderkids.</li>
            <li><strong>Stop mentoring once hidden Professionalism reaches 15+:</strong> Mentoring pulls a youngster toward the mentor&apos;s levels—it does not stack endlessly. Once a prospect shifts from <em>Balanced</em> to <em>Resolute</em>, <em>Spirited (Evasive)</em>, or <em>Professional</em>, his training foundation is already secure.</li>
          </ol>

          <h2>Youth Intake Day Triage</h2>
          <p>
            Every spring when your Head of Youth Development delivers 16 academy trialists, avoid signing every 3-star prospect blindly. Export or copy the intake view—including <em>Personality</em>, <em>Media Handling Style</em>, and <em>Determination</em>—and run it through the Batch Youth Intake Decoder inside our <Link href="/fm27-personality-calculator">FM27 Personality Calculator</Link>. Often a 3.5★ PA midfielder with 15+ hidden Professionalism outgrows a 4.5★ PA forward stuck with <em>Casual</em> or <em>Slack</em> habits.
          </p>

          <div className="p-6 my-8 rounded-lg">
            <h2 className="mt-0 text-xl font-bold">Decode Any Player&apos;s Hidden Mental Attributes</h2>
            <p className="mb-4">
              Select any FM27 Personality and Media Handling combination—or upload your Youth Intake CSV/HTML—for exact 1–20 ranges.
            </p>
            <Link href="/fm27-personality-calculator" className="inline-block px-6 py-3 font-semibold rounded">
              Open the FM27 Personality Decoder
            </Link>
          </div>

          <h2>Frequently Asked Questions</h2>

          <div className="faq-section mt-8">
            <div className="faq-item mb-6">
              <h3 className="text-lg font-semibold mb-2">Which hidden attribute drives player development fastest in FM27?</h3>
              <p>Hidden Professionalism is the single strongest mental driver of training effort and long-term Current Ability growth, supported by Ambition and visible Determination.</p>
            </div>

            <div className="faq-item mb-6">
              <h3 className="text-lg font-semibold mb-2">Why do I need to check Media Handling Style alongside Personality?</h3>
              <p>Ambiguous personalities such as Spirited, Fairly Determined, Balanced, or Fickle can hide either average or elite Professionalism. Pairing the personality with Media Handling Style (such as Evasive, Reserved, or Level-headed) mathematically narrows hidden Professionalism, Temperament, and Controversy.</p>
            </div>

            <div className="faq-item mb-6">
              <h3 className="text-lg font-semibold mb-2">Why shouldn&apos;t an Outspoken veteran mentor my wonderkids?</h3>
              <p>Any player displaying Outspoken, Confrontational, or Volatile has high hidden Controversy (15–20) or low Temperament. Placing an influential veteran with high Controversy in a mentoring group can pass negative dressing-room habits onto younger players even if the veteran&apos;s Professionalism is high.</p>
            </div>

            <div className="faq-item mb-6">
              <h3 className="text-lg font-semibold mb-2">Why do Fickle and Mercenary only appear on regens and newgens?</h3>
              <p>For licensing reasons with real-world footballers, Football Manager restricts certain low-loyalty or negative personality labels—such as Fickle, Mercenary, Slack, and Casual—exclusively to generated players (newgens).</p>
            </div>

            <div className="faq-item mb-6">
              <h3 className="text-lg font-semibold mb-2">Why does age 23 matter for Model Professional and mentoring?</h3>
              <p>Certain personality thresholds depend on whether a player is 23 or older, and effective mentors need both senior age/experience and high squad-hierarchy standing (Team Leader or Highly Influential) within the first-team squad.</p>
            </div>
          </div>

          <hr className="my-8" />

          <p className="text-sm text-gray-400">
            Related guides: <Link href="/fm27-hoyd-youth-intake-scouting-guide" className="text-[var(--accent-primary)] hover:underline">FM27 HoYD, Youth Intake &amp; Scouting Guide</Link>, <Link href="/fm27-in-out-of-possession-roles-guide" className="text-[var(--accent-primary)] hover:underline">In-Possession &amp; Out-of-Possession Roles Guide</Link>, and <Link href="/" className="text-[var(--accent-primary)] hover:underline">FM27 Coach Calculator</Link>.
          </p>

          <div className="mt-8 text-xs text-gray-500">
            <h3 className="font-semibold text-gray-400 mb-2">Sources and methodology notes</h3>
            <p className="mb-2">Personality and Media Handling thresholds follow Football Manager&apos;s 1–20 integer evaluation priority rules across FM26 and FM27. Mentoring speed in game also depends on squad hierarchy, social groups, and playing time.</p>
            <p>Last updated: December 26, 2026 (Patch 27.2 verified).</p>
            <p>FM Workbench is an unofficial fan-made tool. It is not affiliated with, endorsed by, or sponsored by Sports Interactive or SEGA.</p>
          </div>
        </div>
      </div>
    </>
  );
}
