import type { Metadata } from "next";
import Link from "next/link";
import { Fm27CoachesClient } from "@/components/fm27/Fm27CoachesClient";
import { buildFaqJsonLd, Fm27SeoGuide, type SeoFaqItem } from "@/components/fm27/Fm27SeoGuide";
import { defaultOgImage, siteName, siteUrl } from "@/lib/siteMetadata";

const pageTitle = "FM27 Football Legends — Signable Ex-Player Coaches | FM Workbench";
const pageDescription =
  "Hire 32 verified ex-player legends as first-team coaches in FM27, including 17 free agents like Pepe, Ruud van Nistelrooij, Pablo Aimar, and Ashley Cole.";

export const metadata: Metadata = {
  title: { absolute: pageTitle },
  description: pageDescription,
  alternates: { canonical: "/fm27-football-legends" },
  openGraph: {
    type: "website",
    url: "/fm27-football-legends",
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

const LEGENDS_FAQS: SeoFaqItem[] = [
  {
    q: "Which football legends are free agent coaches at the start of FM27?",
    a: "Seventeen of the 32 verified former players start FM27 unattached, led by Pepe (5.0★ Defending Tactical), Víctor Valdés (4.5★ Goalkeeping), Adrien Silva (4.5★ Defending Tactical), Franck Ribéry, Gerald Vanenburg, Kolo Touré, Luisão, Bobby Zamora, and Rodrigo Caio."
  },
  {
    q: "Why aren't managers like Pep Guardiola, Xabi Alonso, or Thierry Henry included?",
    a: "Retired legends whose FM27 staff preference is locked strictly to Head Coach / Manager, Sporting Director, or Media Pundit reject first-team Coach contracts. This directory includes only the 32 former stars verified to accept actual coaching roles."
  },
  {
    q: "Can ex-player coaches improve their star ratings during a long save?",
    a: "Yes. Younger retired players such as Pepe, Adrien Silva, Franck Ribéry, and Víctor Valdés continue taking coaching badges (Continental B, A, and Pro Licences), raising their tactical and technical coaching bands over future seasons."
  },
  {
    q: "Can I load any of these 32 legends into the FM27 Coach Calculator?",
    a: "Yes. Every record on this page has verified 12-attribute staff ratings — click Calculator on any legend row or card to open their full 9-category training breakdown."
  }
];

const structuredData = [
  {
    "@context": "https://schema.org",
    "@type": "Dataset",
    name: "Football Manager 27 Signable Football Legends Staff Database",
    description: pageDescription,
    url: `${siteUrl}/fm27-football-legends`,
    isAccessibleForFree: true,
    license: "https://creativecommons.org/licenses/by-nc/4.0/",
    creator: { "@type": "Organization", name: siteName, url: siteUrl }
  },
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "FM Workbench", item: `${siteUrl}/` },
      { "@type": "ListItem", position: 2, name: "FM27 Football Legends", item: `${siteUrl}/fm27-football-legends` }
    ]
  },
  buildFaqJsonLd(LEGENDS_FAQS)
];

export default function Fm27FootballLegendsPage() {
  const seoFooter = (
    <>
      <Fm27SeoGuide
        faqGroupId="football-legends"
        heading="Hiring Ex-Player Football Legends in FM27"
        table={{
          caption: "Notable Signable Ex-Player Coaches by FM27 Training Specialty",
          headers: ["Best Training Area", "Free-Agent Legends (€0 Compensation)", "Employed Legends (Compensation Required)"],
          rows: [
            ["Defending", "Pepe (5.0★), Adrien Silva (4.5★), Kolo Touré (4.0★), Luisão (4.0★)", "Giuseppe Baresi (5.0★ · Inter), John Terry (4.0★ · Chelsea), Mauro Tassotti (4.0★)"],
            ["Attacking", "Bobby Zamora (4.0★), Ruud van Nistelrooij, Henrik Larsson", "Alexander Zickler (4.0★), Marek Mintál (4.0★), Miroslav Klose"],
            ["Possession & Technical", "Franck Ribéry (4.0★), Gerald Vanenburg (4.0★)", "Steve McManaman (4.0★ · Liverpool), Pablo Aimar, Oliver Neuville (4.0★)"],
            ["Goalkeeping & Set Pieces", "Víctor Valdés (4.5★ GK), Rodrigo Caio (4.0★ Set Pieces)", "Cláudio Taffarel (4.5★ GK · Brazil), Robert Kovač (4.0★ Set Pieces)"]
          ]
        }}
        faqs={LEGENDS_FAQS}
      />
      <footer className="iw-micro-foot">
      <p className="iw-micro-summary">
        Football Manager 27 directory of 32 verified, signable former players (including 17 free-agent coaches) — open verified profiles in the{" "}
        <Link href="/">FM27 Coach Calculator</Link> or browse{" "}
        <Link href="/fm27-best-coaches">321 Best Coaches</Link>.
      </p>
      <div className="iw-micro-links">
        <nav aria-label="Footer navigation">
          <Link href="/">Coach Calculator</Link>
          <Link href="/fm27-staff-optimizer">Auto-Assign Staff</Link>
          <Link href="/fm27-staff-calculator">Scout, Physio &amp; HoYD</Link>
          <Link href="/fm27-personality-calculator">Personality Decoder</Link>
          <Link href="/fm27-role-calculator">Player Role Fit</Link>
          <Link href="/fm27-research-lab">Meta &amp; Training Guide</Link>
          <Link href="/fm27-best-coaches">Best Coaches (321)</Link>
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
      <Fm27CoachesClient
        initialMode="legends"
        h1Title="FM27 Football Legends"
        seoFooter={seoFooter}
      />
    </>
  );
}
