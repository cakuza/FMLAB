import type { Metadata } from "next";
import Link from "next/link";
import { Fm27PersonalityClient } from "@/components/fm27/Fm27PersonalityClient";
import { buildFaqJsonLd, Fm27SeoGuide, type SeoFaqItem } from "@/components/fm27/Fm27SeoGuide";
import { defaultOgImage, siteName, siteUrl } from "@/lib/siteMetadata";

const pageTitle = "FM27 Personality & Media Handling Calculator | FM Workbench";
const pageDescription =
  "Decode hidden Professionalism, Ambition, Pressure, Temperament, Loyalty, and Controversy (1–20) from any FM27 or FM26 personality and media style.";

export const metadata: Metadata = {
  title: { absolute: pageTitle },
  description: pageDescription,
  alternates: { canonical: "/fm27-personality-calculator" },
  openGraph: {
    type: "website",
    url: "/fm27-personality-calculator",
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
    q: "Which hidden attribute matters most for wonderkid development in FM27?",
    a: "Professionalism is the single strongest hidden mental driver of training progression and late-career physical longevity in Football Manager 27 and FM26, followed by Ambition and visible Determination. A newgen with 15+ Professionalism develops reliably even before breaking into the first team."
  },
  {
    q: "Why does combining Personality with Media Handling Style narrow hidden stats so sharply?",
    a: "Each FM27 Personality requires specific hidden attribute minimums and maximums across 40 rules, while Media Handling tags (such as Evasive, Unflappable, Reserved, or Volatile) independently check Professionalism, Pressure, Temperament, Loyalty, Sportsmanship, and Controversy. Combining both rules out impossible 1–20 values."
  },
  {
    q: "Can a Fickle or Mercenary regen still develop into a world-class player?",
    a: "Yes — if their Media Handling Style includes Evasive or Reserved. Fickle and Mercenary only prove high Ambition (16–20) paired with low Loyalty (1–6); adding Evasive proves hidden Professionalism is at least 15, meaning the player trains strongly despite transfer-request risk."
  },
  {
    q: "Where do I find Personality and Media Handling Style in FM27?",
    a: "Open any Player Profile → Personal Information in FM27 to read their exact Personality and Media Handling Style. To check multiple Youth Intake players at once, open Youth Intake Batch at the top to paste rows or import an exported .html / .csv table."
  }
];

const structuredData = [
  {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "FM27 Personality & Hidden Attributes Decoder",
    alternateName: [
      "FM27 Personality Calculator",
      "FM27 Media Handling Style Guide",
      "FM26 Personality Calculator",
      "Football Manager Hidden Attributes Calculator"
    ],
    applicationCategory: "GameApplication",
    operatingSystem: "Web",
    description: pageDescription,
    url: `${siteUrl}/fm27-personality-calculator`,
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    creator: { "@type": "Organization", name: siteName, url: siteUrl }
  },
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "FM Workbench", item: `${siteUrl}/` },
      { "@type": "ListItem", position: 2, name: "FM27 Personality Decoder", item: `${siteUrl}/fm27-personality-calculator` }
    ]
  },
  buildFaqJsonLd(FAQS)
];

export default function Fm27PersonalityPage() {
  const seoFooter = (
    <Fm27SeoGuide
      faqGroupId="pers"
      heading="Solving Hidden Mental Attributes From Visible Clues"
      sections={[
        {
          heading: "Why Professionalism Governs Long-Term Player Growth",
          paragraphs: [
            "Current and Potential Ability ceilings set how good a wonderkid could become, but hidden Professionalism largely decides whether that player actually reaches the ceiling. Two 17-year-olds with identical visible Determination and identical star potential can finish their mid-twenties 25 Current Ability points apart simply because one trains relentlessly at high Professionalism while the other stagnates.",
            "Visible personality labels alone leave wide uncertainty. Broad tags such as Balanced or Fairly Determined mask huge swings in Ambition, Pressure, Temperament, and Loyalty, which is why serious squad builders read Personality alongside Media Handling Style before approving a seven-figure transfer or awarding a five-year contract."
          ]
        },
        {
          heading: "Intersecting Fickle or Spirited Labels With Media Tags",
          paragraphs: [
            "Consider a South American regen labeled Fickle with Evasive media handling. Many managers skip the scouting report on sight, assuming Fickle means lazy attitude. In reality, Fickle proves high Ambition paired with low Loyalty — while Evasive guarantees hidden Professionalism sits at 15 or higher alongside controlled Controversy. That prospect trains like a model pro; you simply protect against release-clause poaching with a longer contract.",
            "The same logic separates Spirited prospects into two very different tiers. A Spirited youngster with Outspoken media handling can carry volatile Controversy and erratic Pressure, whereas Spirited paired with Evasive confirms strong Professionalism and big-match composure worth fast-tracking into senior cup fixtures."
          ]
        },
        {
          heading: "Running Youth Intake Batches Before Offering Contracts",
          paragraphs: [
            "On Youth Intake Day, reviewing fifteen or twenty academy trialists one by one is slow when you only have budget to retain the strongest prospects. Pasting your intake view or importing an exported table lets you flag guaranteed Slack, Casual, or Unambitious profiles immediately while isolating Resolute, Model Citizen, Fairly Professional, and high-Professionalism Evasive players.",
            "Once promoted, group your strongest prospects inside mentoring units led by senior first-team regulars holding Model Professional, Model Citizen, or Resolute personalities. Mentoring operates smoothly only when the mentor holds higher squad hierarchy and plays regularly alongside the youngsters."
          ]
        }
      ]}
      table={{
        caption: "Common FM27 Wonderkid & Mentor Personalities (1–20 Bounds)",
        headers: ["Personality", "Hidden Professionalism", "Key Secondary Bound", "Mentoring / Scouting Note"],
        rows: [
          ["Model Citizen", "15 – 20", "14+ Det/Pre, 12+ Amb, 15+ Loy/Spo/Tem", "Elite wonderkid & mentor (verify non-Outspoken media)"],
          ["Model Professional (23+)", "20 (Exact)", "10 – 20 Temperament", "Maximum 20 Professionalism mentor"],
          ["Professional", "18 – 20 (U23) / 18 – 19 (23+)", "10 – 20 Temperament", "Guaranteed 18+ Professionalism"],
          ["Perfectionist", "14 – 20", "14+ Amb & Det, 1 – 9 Tem", "Strong training ethic; low Temperament (≤9)"],
          ["Resolute", "15 – 20", "15 – 17 Determination", "Guaranteed 15+ Professionalism"],
          ["Fairly Professional", "15 – 20", "1 – 14 Determination", "Underrated 15+ Professionalism bargain"],
          ["Spirited + Evasive", "15 – 17", "15+ Pressure, 10 – 14 Tem, ≤14 Con", "Proven 15–17 Professionalism & big-match Pressure"],
          ["Fickle + Evasive (Regen)", "15 – 20", "16+ Ambition, 4 – 6 Loyalty", "High Professionalism, but lock into a long contract"],
          ["Slack / Casual (Regen)", "1 – 4", "1 – 9 Determination", "Severe training stagnation — avoid signing"]
        ]
      }}
      faqs={FAQS}
      summaryNote={
        <>
          Intersects all 40 Football Manager Personalities with Media Handling Styles to solve exact 1–20 hidden mental attribute bounds — pair with our{" "}
          <Link href="/fm27-player-personalities-mentoring-guide">3-Player Mentoring Group Simulator</Link> and{" "}
          <Link href="/fm27-ca-calculator">CA &amp; Meta Score Calculator</Link>.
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
      <Fm27PersonalityClient seoFooter={seoFooter} />
    </>
  );
}
