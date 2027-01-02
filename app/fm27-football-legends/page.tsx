import type { Metadata } from "next";
import Link from "next/link";
import { Fm27CoachesClient } from "@/components/fm27/Fm27CoachesClient";
import { buildFaqJsonLd, Fm27SeoGuide, type SeoFaqItem } from "@/components/fm27/Fm27SeoGuide";
import { defaultOgImage, siteName, siteUrl } from "@/lib/siteMetadata";

const pageTitle = "FM27 Football Legends: 32 Ex-Player Coaches & Staff";
const pageDescription =
  "Sign 32 verified former football legends as first-team coaches in FM27, including 16 €0 free agents like Pepe, Víctor Valdés, Ribéry, Van Nistelrooij & Aimar.";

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
    a: "Sixteen of the 32 verified former players start FM27 unattached, led by Pepe (5.0★ Defending Tactical), Víctor Valdés (4.5★ Goalkeeping), Adrien Silva (4.5★ Defending Tactical), Franck Ribéry, Gerald Vanenburg, Kolo Touré, Luisão, Bobby Zamora, and Rodrigo Caio."
  },
  {
    q: "Why aren't managers like Pep Guardiola, Xabi Alonso, or Thierry Henry included?",
    a: "Retired legends whose FM27 staff preference is locked strictly to Head Coach / Manager, Sporting Director, or Media Pundit reject first-team Coach contracts. This directory includes only the 32 former stars verified to accept actual coaching roles."
  },
  {
    q: "Which former football legends are best for Defending, Attacking, and Goalkeeping in FM27?",
    a: "Giuseppe Baresi (Inter) and free agent Pepe both reach the 5.0★ ceiling in Defending Tactical, with Adrien Silva at 4.5★ and John Terry, Kolo Touré, and Mauro Tassotti at 4.0★. Víctor Valdés (free agent) and Taffarel (Brazil Nat. Team) reach 4.5★ in Goalkeeping, while Bobby Zamora, Alexander Zickler, and Marek Mintál hit 4.0★ in Attacking."
  },
  {
    q: "Can ex-player coaches improve their star ratings during a long save?",
    a: "Yes. Younger retired players such as Pepe, Adrien Silva, Franck Ribéry, and Víctor Valdés continue taking coaching badges (Continental B, A, and Pro Licences), raising their tactical and technical coaching bands over future seasons."
  },
  {
    q: "Can I load these legends into the FM27 Coach Calculator?",
    a: "Yes — 31 of the 32 legends carry full 12-attribute staff ratings (all except star-only Rubén Sosa). Click any legend card or row to open their profile modal and launch their full 9-category breakdown in the FM27 Coach Calculator."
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
    license: `${siteUrl}/terms`,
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
    <Fm27SeoGuide
      faqGroupId="football-legends"
      byline="FM Workbench Team · Data: 27.1 (FM27 Starting Database)"
      heading="Hiring Ex-Player Football Legends in FM27"
      sections={[
        {
          heading: "Why Only Signable First-Team Coaches Make This Directory",
          paragraphs: [
            "Many Football Manager players search for iconic retired names only to discover those staff profiles refuse first-team Coach roles because their job preferences lock them strictly to Manager, Head Coach, Director of Football, or Media roles. Instead of inflating this list with unhireable managers, every entry among these 32 ex-players is verified to accept coaching assignments in FM27.",
            "Sixteen of the 32 start unattached on July 13, 2026, making them realistic additions for club-identity saves and storylines as well as genuinely strong training contributors. Pepe reaches the 5.0★ ceiling in Defending Tactical, Víctor Valdés delivers 4.5★ Goalkeeping coaching, and Adrien Silva hits 4.5★ in Defending Tactical with zero club buyout."
          ]
        },
        {
          heading: "Matching Iconic Careers to Real Backroom Training Needs",
          paragraphs: [
            "Legendary reputation never substitutes for fit on the training pitch, so pair nostalgic hires with the actual category where their attributes peak. Defensive organisers like Giuseppe Baresi, John Terry, Kolo Touré, Luisão, and Mauro Tassotti slot cleanly into Defending Tactical or Technical units, whereas wingers and technicians such as Franck Ribéry, Gerald Vanenburg, and Pablo Aimar bring stronger Possession and Technical value.",
            "Keep an eye on wage-to-star efficiency when courting famous names at Championship, Ligue 2, or lower-table top-flight clubs. Former stars with high global reputation sometimes demand first-team coach wages above what a lesser-known 4.5★ specialist asks, so opening their full 12-attribute breakdown in the Coach Calculator confirms real value before submitting an offer."
          ]
        },
        {
          heading: "Developing Younger Retired Icons Into Five-Star Mentors",
          paragraphs: [
            "Unlike veteran 60-year-old staff nearing retirement, recently retired icons such as Pepe, Adrien Silva, Rodrigo Caio, and Franck Ribéry still have long coaching careers ahead of them. Sponsoring their progression through Continental A and Pro Licence courses steadily improves tactical and technical coaching bands across multi-season saves.",
            "Combining a respected ex-player coach with high Determination and Authority alongside an academy-focused Head of Youth Development also strengthens club storytelling without sacrificing measurable training quality."
          ]
        }
      ]}
      table={{
        caption: "Notable Signable Ex-Player Coaches by FM27 Training Specialty",
        headers: ["Best Training Area", "Free-Agent Legends (€0 Compensation)", "Employed Legends (Compensation Required)"],
        rows: [
          ["Defending", "Pepe (5.0★), Adrien Silva (4.5★), Kolo Touré (4.0★), Luisão (4.0★), Ashley Cole (3.5★)", "Giuseppe Baresi (5.0★ · Inter), John Terry (4.0★ · Chelsea), Mauro Tassotti (4.0★ · Milan), Paulo Ferreira (4.0★ · Sporting CP)"],
          ["Attacking", "Bobby Zamora (4.0★), Javier Saviola (4.0★), Ruud van Nistelrooij (3.5★), Patrick Kluivert (3.5★)", "Alexander Zickler (4.0★ · Al Shabab), Marek Mintál (4.0★ · Nürnberg), Alexander Meier (4.0★ · Frankfurt), Ariel Ortega (4.0★ · River Plate)"],
          ["Possession & Technical", "Franck Ribéry (4.0★), Gerald Vanenburg (4.0★), Pablo Aimar (3.5★)", "Steve McManaman (4.0★ · Liverpool), Oliver Neuville (4.0★ · M'gladbach II), Paulo Ferreira (4.0★ Poss. Tac. / 3.5★ Poss. Tech. · Sporting CP), Nicky Butt (3.5★ · Southampton)"],
          ["Goalkeeping & Set Pieces", "Víctor Valdés (4.5★ GK), Rodrigo Caio (4.0★ Set Pieces)", "Taffarel (4.5★ GK · Brazil Nat. Team), Lucho González (4.0★ Set Pieces & Att. Tech · San Jose Earthquakes), Robert Kovač (4.0★ Defending & Set Pieces · Dortmund)"]
        ]
      }}
      faqs={LEGENDS_FAQS}
      summaryNote={
        <>
          Football Manager 27 directory of 32 verified, signable former players (including 16 free-agent coaches) — open verified profiles in the{" "}
          <Link href="/">FM27 Coach Calculator</Link> or browse{" "}
          <Link href="/fm27-best-coaches">321 Best Coaches</Link>.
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
      <Fm27CoachesClient
        initialMode="legends"
        h1Title="FM27 Football Legends"
        seoFooter={seoFooter}
      />
    </>
  );
}
