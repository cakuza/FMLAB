import type { Metadata } from "next";
import Link from "next/link";
import { Fm27CalculatorClient } from "@/components/fm27/Fm27CalculatorClient";
import { buildFaqJsonLd, Fm27SeoGuide, type SeoFaqItem } from "@/components/fm27/Fm27SeoGuide";
import { defaultOgImage, siteName, siteUrl } from "@/lib/siteMetadata";

const pageTitle = "FM27 Coach Calculator — 9-Role Training Star Ratings | FM Workbench";
const pageDescription =
  "Free FM coach calculator built for Football Manager 27 and FM26. Enter word-based or 1–20 staff attributes and compare 0.5 to 5 star ratings across all 9 roles.";

export const metadata: Metadata = {
  title: { absolute: pageTitle },
  description: pageDescription,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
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

const HOME_FAQS: SeoFaqItem[] = [
  {
    q: "How are coach star ratings calculated in FM27 and FM26?",
    a: "Football Manager 27 and FM26 evaluate each coach per training assignment from 0.5 to 5.0 stars in half-star steps, combining the assignment's primary coaching skill, tactical or technical focus (or Tactical Knowledge on Set Pieces), and the three mental attributes: Authority, Determination, and Motivating."
  },
  {
    q: "Can I use both word-based attributes and 1–20 numbers in this calculator?",
    a: "Yes. FM27 Patch 27.2 added a built-in Preferences toggle allowing staff attributes to be displayed as either eight qualitative word bands (Unsuited to Elite) or 1–20 numbers. Both scales—plus browser screenshot scanning and side-by-side Compare Coach mode—work directly in this calculator."
  },
  {
    q: "How do I compare two coach candidates side by side in FM27 Patch 27.2?",
    a: "Football Manager 27 still has no in-game Compare Staff screen even when 1–20 staff numbers are enabled in Patch 27.2. Click Compare Coach in the toolbar above to load, edit, or scan Coach A and Coach B side by side and see exact star differences across all nine training categories."
  },
  {
    q: "Which coaching assignment uses Tactical Knowledge?",
    a: "In the FM Workbench model, Tactical Knowledge contributes to the Set Pieces assignment alongside Set Pieces coaching and mental attributes. Outfield tactical assignments such as Attacking Tactical, Defending Tactical, and Possession Tactical use the Tactical coaching attribute instead."
  },
  {
    q: "Why can an in-game star rating differ slightly from the word-mode estimate?",
    a: "Visible word labels represent multi-point attribute bands rather than a single visible integer, and heavy training workload across multiple simultaneous categories can reduce displayed coaching quality on the training screen."
  }
];

const structuredData = [
  {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: siteName,
    url: siteUrl,
    logo: `${siteUrl}/apple-touch-icon.png`,
    email: "contact@fmworkbench.com"
  },
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: siteName,
    url: siteUrl,
    description: "Unofficial FM27 and FM26 coaching calculators and staff databases."
  },
  {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "FM27 Coach Calculator",
    alternateName: [
      "FM Coach Calculator",
      "Football Manager Coach Calculator",
      "FM27 Coach Assignment Calculator",
      "FM27 Coach Rating Calculator",
      "FM26 Coach Calculator",
      "FM26 Coach Assignment Calculator"
    ],
    applicationCategory: "GameApplication",
    operatingSystem: "Web",
    description: pageDescription,
    url: siteUrl,
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    creator: { "@type": "Organization", name: siteName, url: siteUrl }
  },
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "FM Workbench", item: `${siteUrl}/` }
    ]
  },
  buildFaqJsonLd(HOME_FAQS)
];

export default function HomePage() {
  const seoFooter = (
    <Fm27SeoGuide
      faqGroupId="home-calc"
      heading="FM27 Coach Star Ratings & Common Questions"
      sections={[
        {
          heading: "Comparing Word-Band and 1–20 Profiles in Patch 27.2",
          paragraphs: [
            "FM27 Patch 27.2 lets you toggle staff attributes between eight word bands (Unsuited to Elite) and 1–20 numbers in Preferences. Even in numeric mode, the game still lacks a Compare Staff screen.",
            "Each assignment combines its own coaching craft and mental leadership. Switch on Compare Coach to pit Coach A against Coach B across all nine roles and spot the best two-slot split before offering wages."
          ]
        },
        {
          heading: "Reading a Defensive Specialist Across Nine Slots",
          paragraphs: [
            "Take a retired centre-back with Outstanding Defending, Very Good Tactical, Competent Attacking, Average Technical, and strong Authority, Determination, and Motivating. They look average inside a broad staff list, yet hit high stars in Defending Tactical.",
            "Checking all nine slots prevents wasted contracts when the board caps coach numbers. Pair that specialist with an Attacking Technical coach and one Set Pieces lead to lift ceiling quality without inflating payroll."
          ]
        },
        {
          heading: "Managing Training Workload and Word-Edge Rounding",
          paragraphs: [
            "Two coaches sharing the same word label can sit half a star apart in-game because each word spans several underlying points. Profiles near the bottom and top of Very Good look identical until assigned.",
            "Always confirm Light workload on the Training screen after hiring. Even a five-star coach drops session quality when stretched across three or four slots during congested fixture weeks."
          ]
        }
      ]}
      table={{
        caption: "9 FM27 & FM26 Training Assignments & Relevant Inputs",
        headers: ["Training Assignment", "Primary Coaching Skill", "Style / Knowledge Input", "Supporting Mental Inputs"],
        rows: [
          ["Defending · Tactical", "Defending", "Tactical", "Authority · Determination · Motivating"],
          ["Defending · Technical", "Defending", "Technical", "Authority · Determination · Motivating"],
          ["Possession · Tactical", "Possession", "Tactical", "Authority · Determination · Motivating"],
          ["Possession · Technical", "Possession", "Technical", "Authority · Determination · Motivating"],
          ["Attacking · Tactical", "Attacking", "Tactical", "Authority · Determination · Motivating"],
          ["Attacking · Technical", "Attacking", "Technical", "Authority · Determination · Motivating"],
          ["Goalkeeping", "Goalkeeping", "Specialist focus", "Authority · Determination · Motivating"],
          ["Fitness", "Fitness", "Specialist focus", "Authority · Determination · Motivating"],
          ["Set Pieces", "Set Pieces", "Tactical Knowledge", "Authority · Determination · Motivating"]
        ]
      }}
      faqs={HOME_FAQS}
      summaryNote={
        <>
          FM Workbench estimates Football Manager 27 &amp; FM26 coaching ratings from 0.5 to 5 stars across all nine training assignments — explore our{" "}
          <Link href="/methodology">Methodology</Link>,{" "}
          <Link href="/fm26-staff-attributes-explained">Staff Attributes Guide</Link>, and{" "}
          <Link href="/fm26-coach-star-ratings-guide">Star Ratings Guide</Link> under Reference.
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
      <Fm27CalculatorClient seoFooter={seoFooter} />
    </>
  );
}
