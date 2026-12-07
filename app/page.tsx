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
    a: "Yes. FM27 and FM26 display eight qualitative word bands on staff profiles (from Unsuited to Elite), and you can also switch to 1–20 numeric mode or scan a coach profile screenshot directly in your browser."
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
    <>
      <Fm27SeoGuide
        faqGroupId="home-calc"
        heading="FM27 Coach Star Ratings & Common Questions"
        table={{
          caption: "9 FM27 & FM26 Training Assignments & Relevant Inputs",
          headers: ["Training Assignment", "Primary Coaching Skill", "Style / Knowledge Input", "Supporting Mental Inputs"],
          rows: [
            ["Defending · Tactical", "Defending", "Tactical", "Authority, Determination, Motivating"],
            ["Defending · Technical", "Defending", "Technical", "Authority, Determination, Motivating"],
            ["Possession · Tactical", "Possession", "Tactical", "Authority, Determination, Motivating"],
            ["Possession · Technical", "Possession", "Technical", "Authority, Determination, Motivating"],
            ["Attacking · Tactical", "Attacking", "Tactical", "Authority, Determination, Motivating"],
            ["Attacking · Technical", "Attacking", "Technical", "Authority, Determination, Motivating"],
            ["Goalkeeping", "Goalkeeping", "Specialist focus", "Authority, Determination, Motivating"],
            ["Fitness", "Fitness", "Specialist focus", "Authority, Determination, Motivating"],
            ["Set Pieces", "Set Pieces", "Tactical Knowledge", "Authority, Determination, Motivating"]
          ]
        }}
        faqs={HOME_FAQS}
      />
      <footer className="iw-micro-foot">
      <p className="iw-micro-summary">
        FM Workbench estimates Football Manager 27 &amp; FM26 coaching ratings from 0.5 to 5 stars across all nine training assignments — explore our{" "}
        <Link href="/methodology">Methodology</Link>,{" "}
        <Link href="/fm26-staff-attributes-explained">Staff Attributes Guide</Link>, and{" "}
        <Link href="/fm26-coach-star-ratings-guide">Star Ratings Guide</Link> under Reference.
      </p>
      <div className="iw-micro-links">
        <nav aria-label="Footer navigation">
          <Link href="/fm27-staff-optimizer">Auto-Assign Staff</Link>
          <Link href="/fm27-staff-calculator">Scout, Physio &amp; HoYD</Link>
          <Link href="/fm27-personality-calculator">Personality Decoder</Link>
          <Link href="/fm27-role-calculator">Player Role Fit</Link>
          <Link href="/fm27-research-lab">Meta &amp; Training Guide</Link>
          <Link href="/fm27-best-coaches">Best Coaches (321)</Link>
          <Link href="/fm27-football-legends">Football Legends (32)</Link>
          <Link href="/methodology">Methodology</Link>
          <Link href="/privacy">Privacy</Link>
        </nav>
        <span>
          Unofficial fan-made tool · Not affiliated with Sports Interactive, SEGA, or Football Manager.
        </span>
      </div>
    </footer>
    </>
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
