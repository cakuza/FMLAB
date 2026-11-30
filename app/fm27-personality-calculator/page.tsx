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
      heading="FM27 Personality & Media Handling Exact 1–20 Bounds"
      table={{
        caption: "Quick Reference: Common FM27 Wonderkid & Mentor Personalities",
        headers: ["Personality", "Hidden Professionalism", "Key Secondary Bound", "Mentoring / Scouting Note"],
        rows: [
          ["Model Citizen", "15 – 20", "14+ Det/Pre, 12+ Amb, 15+ Loy/Spo/Tem", "Elite wonderkid & mentor (verify non-Outspoken media)"],
          ["Model Professional (23+)", "20 (Exact)", "10 – 20 Temperament", "Maximum 20 Professionalism mentor"],
          ["Professional", "18 – 20 (U23) / 18 – 19 (23+)", "10 – 20 Temperament", "Guaranteed 18+ Professionalism"],
          ["Perfectionist", "14 – 20", "14+ Amb & Det, 1 – 9 Tem", "Strong training ethic; low Temperament (≤9)"],
          ["Resolute", "15 – 20", "15 – 17 Determination", "Guaranteed 15+ Professionalism"],
          ["Fairly Professional", "15 – 20", "1 – 14 Determination", "Underrated 15+ Professionalism bargain"],
          ["Spirited + Evasive", "15 – 17", "15+ Pressure, 10 – 15 Tem, ≤14 Con", "Proven 15–17 Professionalism & big-match Pressure"],
          ["Fickle + Evasive (Regen)", "15 – 20", "16+ Ambition, 4 – 6 Loyalty", "High Professionalism, but lock into a long contract"],
          ["Slack / Casual (Regen)", "1 – 4", "1 – 9 Determination", "Severe training stagnation — avoid signing"]
        ]
      }}
      faqs={FAQS}
      clusterLinks={[
        {
          href: "/fm27-role-calculator",
          badge: "79 Dual-Phase Roles",
          title: "FM27 Player Role Fit Calculator",
          desc: "Compare your wonderkid's 1–20 Key averages across all In-Possession & Out-of-Possession roles."
        },
        {
          href: "/fm27-staff-calculator",
          badge: "Youth Intake Bleed",
          title: "Scout, Physio & HoYD Checker",
          desc: "Check Head of Youth Development personality transfer and Scout Adaptability."
        },
        {
          href: "/fm27-research-lab",
          badge: "Sim Studies",
          title: "FM27 Meta & Training Guide",
          desc: "See published Fm-Match-Lab positional attribute impact and Training Intensity bands."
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
