import type { Metadata } from "next";
import { Fm27PersonalityClient } from "@/components/fm27/Fm27PersonalityClient";
import { buildFaqJsonLd, Fm27SeoGuide, type SeoFaqItem } from "@/components/fm27/Fm27SeoGuide";
import { siteName, siteUrl } from "@/lib/siteMetadata";

const pageTitle = "FM27 Personality & Media Handling Calculator — Hidden Attributes | FM Workbench";
const pageDescription =
  "Decode exact hidden Professionalism, Ambition, Pressure, Temperament, Loyalty, and Controversy ranges (1–20) from any FM27 or FM26 player personality and media handling style.";

export const metadata: Metadata = {
  title: { absolute: pageTitle },
  description: pageDescription,
  alternates: { canonical: "/fm27-personality-calculator" },
  openGraph: {
    type: "website",
    url: "/fm27-personality-calculator",
    siteName,
    title: pageTitle,
    description: pageDescription
  },
  twitter: {
    card: "summary",
    title: pageTitle,
    description: pageDescription
  }
};

const FAQS: SeoFaqItem[] = [
  {
    q: "Which hidden attribute matters most for wonderkid development in FM27?",
    a: "Professionalism is the single strongest hidden mental driver of training progression and late-career physical longevity in Football Manager 27 and FM26, followed by Ambition and visible Determination. A newgen with 15+ Professionalism develops reliably even before breaking into the first team."
  },
  {
    q: "Why does combining Personality with Media Handling Style narrow hidden stats so sharply?",
    a: "Personality labels follow a strict first-match-wins priority cascade across 40 rules, whereas Media Handling tags (such as Evasive, Unflappable, Reserved, or Volatile) evaluate independent boolean thresholds on Professionalism, Pressure, Temperament, Loyalty, Sportsmanship, and Controversy. Intersecting both systems eliminates impossible 1–20 combinations."
  },
  {
    q: "Can a Fickle or Mercenary regen still develop into a world-class player?",
    a: "Yes — if their Media Handling Style includes Evasive or Reserved. Fickle and Mercenary only prove high Ambition (16–20) paired with low Loyalty (1–6); adding Evasive proves hidden Professionalism is at least 15, meaning the player trains at elite speed despite transfer-request risk."
  },
  {
    q: "How do I decode an entire Youth Intake class at once?",
    a: "Click Youth Intake Batch (.html) at the top, add Personality, Media Handling Style, and Determination columns to your Youth Candidates view in FM27, press Ctrl+P (Cmd+P on Mac) to save as Web Page (.html), and drop the file into the decoder."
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
      kicker="Wonderkid Scouting & Mentoring Reference"
      heading="How FM27 Personality & Media Handling Reveal Hidden 1–20 Attributes"
      lead="Football Manager hides seven psychological attributes — Professionalism, Ambition, Pressure, Temperament, Loyalty, Sportsmanship, and Controversy — behind a single Personality label and Media Handling Style line. Our exact constraint solver intersects all 40 priority rules with all 9 media visibility flags in under 1 millisecond."
      whyItMattersTitle="Why Static Personality Spreadsheets Give Wrong Ranges"
      whyItMattersParagraphs={[
        "Traditional Football Manager personality tables list every personality rule in isolation. In the actual game engine, personalities evaluate top-to-bottom: if a 19-year-old newgen displays Spirited alongside Evasive and Unflappable, the fact that he did NOT trigger Professional (Pro 18+) or Light-Hearted (Sportsmanship 15+) mathematically caps Professionalism at 15–17, Sportsmanship at 5–14, Controversy at 6–14, and pins Temperament to exact 15.",
        "Before signing a South American wonderkid or assigning a senior captain to a Mentoring group, check both Personality and Media Handling together. High-Professionalism veterans (Model Citizen, Model Professional, Resolute, Professional) pull young squadmates upward, while low-Temperament or Outspoken mentors can pass unwanted dressing-room traits downward."
      ]}
      steps={[
        {
          step: "01",
          title: "Set Origin, Age & Determination",
          detail: "Choose Newgen vs. Real Player and enter visible Determination (1–20 or FM27 word band) to lock cascade thresholds."
        },
        {
          step: "02",
          title: "Pick Personality + Media Tags",
          detail: "Open the player's Information screen in FM27 and select their exact Personality and every displayed Media Handling tag."
        },
        {
          step: "03",
          title: "Read Exact Pro/Amb Bounds",
          detail: "Check the narrowed Professionalism floor, Wonderkid Growth Index, Mentoring verdict, or batch-import all 16 Youth Intake kids via Ctrl+P."
        }
      ]}
      table={{
        caption: "Quick Reference: Best & Riskiest FM27 Wonderkid Personalities",
        headers: ["Personality", "Hidden Professionalism", "Key Secondary Lock", "Development Verdict"],
        rows: [
          ["Model Citizen", "15 – 20", "14+ Det/Pre, 12+ Amb, 15+ Loy/Spo/Tem", "Gold-standard wonderkid & mentor"],
          ["Model Professional (23+)", "20 (Exact)", "10 – 20 Temperament", "Maximum training growth mentor"],
          ["Professional", "18 – 20 (U23) / 18 – 19 (23+)", "10 – 20 Temperament", "Elite fast developer"],
          ["Perfectionist", "14 – 20", "14+ Amb & Det, 1 – 9 Tem", "Elite growth, watch yellow/red cards"],
          ["Resolute", "15 – 20", "15 – 17 Determination", "Top-tier academy & mentor target"],
          ["Fairly Professional", "15 – 20", "1 – 14 Determination", "Sleeper bargain (high hidden Pro)"],
          ["Spirited + Evasive", "15 – 17", "15+ Pressure, ≤15 Tem", "Big-match wonderkid"],
          ["Fickle + Evasive (Regen)", "15 – 20", "16+ Ambition, 4 – 6 Loyalty", "Develops fast, lock long contract"],
          ["Slack / Casual (Regen)", "1 – 4", "1 – 9 Determination", "Severe stagnation — avoid signing"]
        ]
      }}
      faqs={FAQS}
      clusterLinks={[
        {
          href: "/fm27-role-calculator",
          badge: "79 Dual-Phase Roles",
          title: "FM27 Player Role Fit Calculator",
          desc: "Find your wonderkid's highest-scoring In-Possession + Out-of-Possession role pairing."
        },
        {
          href: "/fm27-staff-calculator",
          badge: "Youth Intake Bleed",
          title: "Scout, Physio & HoYD Checker",
          desc: "Check Head of Youth Development personality transfer and Scout Adaptability."
        },
        {
          href: "/fm27-research-lab",
          badge: "446k Match Study",
          title: "FM27 Meta & Training Guide",
          desc: "See how weekly training schedules, Rest hearts, and hidden decimals govern attribute growth."
        }
      ]}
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
