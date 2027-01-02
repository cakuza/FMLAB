import type { Metadata } from "next";
import Link from "next/link";
import { Fm27RecruitmentClient } from "@/components/fm27/Fm27RecruitmentClient";
import { buildFaqJsonLd, Fm27SeoGuide, type SeoFaqItem } from "@/components/fm27/Fm27SeoGuide";
import { defaultOgImage, siteName, siteUrl } from "@/lib/siteMetadata";

const pageTitle = "FM27 Best Head of Youth Development (HoYD), Scouts & Physios (55)";
const pageDescription =
  "Hire 55 verified FM27 HoYDs, Scouts & Physios (Data: 27.1) — 28 €0 free agents incl. Model Citizen Per Mertesacker, roaming scouts & side-by-side compare.";

export const metadata: Metadata = {
  title: { absolute: pageTitle },
  description: pageDescription,
  alternates: { canonical: "/fm27-best-hoyd-scouts-physios" },
  openGraph: {
    type: "website",
    url: "/fm27-best-hoyd-scouts-physios",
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

const BACKROOM_DB_FAQS: SeoFaqItem[] = [
  {
    q: "Who is the best free agent Head of Youth Development (HoYD) in FM27?",
    a: "Per Mertesacker starts Football Manager 27 unattached with a Model Citizen personality, Elite Working With Youngsters, Outstanding Judging Player Ability, and Elite Judging Player Potential. Jean-Sébastien Mérieux and Jean-Michel Vandamme also offer Model Citizen personalities on free transfers, while Ariel Paolorossi and Mauro Bianchessi provide top youth ratings at €0 compensation."
  },
  {
    q: "Who are the best free agent Scouts in Football Manager 27?",
    a: "Unattached scouts available on Day 1 include Riccardo Pecini (20 Judging Player Ability and 20 Judging Player Potential with Average Adaptability — deploy as Chief Scout or in Italy/France), Jamie Kyte (Elite Judging Player Potential), Pep Boada (Outstanding 18/19 judging, Very Good Adaptability), David Ebberson (Elite Judging Player Ability), Toninho Cruz and Antonio Fernández (Elite Adaptability for international roaming), Roberto Marta (Triple-Outstanding), Simon Wells, Markus Pilawa, and Eren Mert."
  },
  {
    q: "Who are the best free agent Physiotherapists and Sports Scientists in FM27?",
    a: "Lieven Maesschalck, Maik Liesbrock, and Charles de Oliveira Costa start FM27 without a club and combine Elite Physiotherapy with Outstanding Sports Science. Jon Fearn, Emili Ricart, Mick Rathbone, José María Baixaulí, Rickard Dahan, and Clément Hazard also hold Elite Physiotherapy as zero-compensation free agents, while Helge Riepenhof offers Outstanding Sports Science."
  },
  {
    q: "Why doesn't this directory show star ratings or /100 scores for Scouts and Physios?",
    a: "Football Manager calculates 0.5★–5.0★ ratings strictly for the 9 pitch training categories. Non-coaching roles (HoYD, Scout, Physio, Sports Scientist, Analyst, and Loan Manager) have no star formula in the game engine — only their highlighted in-game Key attribute bands and HoYD Personality drive results."
  },
  {
    q: "How do I check a custom regen Scout, HoYD, or Physio in my save?",
    a: "Open the FM27 Scout, Physio & HoYD Hiring Checker, select the staff role, and enter their visible FM27 qualitative word bands (or paste a profile screenshot) for an instant Key-attribute evaluation."
  }
];

const structuredData = [
  {
    "@context": "https://schema.org",
    "@type": "Dataset",
    name: "Football Manager 27 Best HoYD, Scouts & Medical Staff Database",
    description: pageDescription,
    url: `${siteUrl}/fm27-best-hoyd-scouts-physios`,
    isAccessibleForFree: true,
    license: `${siteUrl}/terms`,
    creator: { "@type": "Organization", name: siteName, url: siteUrl }
  },
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "FM Workbench", item: `${siteUrl}/` },
      { "@type": "ListItem", position: 2, name: "FM27 Best HoYD, Scouts & Physios", item: `${siteUrl}/fm27-best-hoyd-scouts-physios` }
    ]
  },
  buildFaqJsonLd(BACKROOM_DB_FAQS)
];

export default function Fm27BestBackroomStaffPage() {
  const seoFooter = (
    <Fm27SeoGuide
      faqGroupId="backroom-db"
      byline="FM Workbench Team · Data: 27.1 (27.1.0 Launch DB)"
      heading="FM27 Non-Coaching Staff Benchmarks & Common Questions"
      sections={[
        {
          heading: "Selecting a Head of Youth Development Who Shapes Intake Quality",
          paragraphs: [
            "Your Head of Youth Development acts as both evaluator and cultural filter for every annual youth intake. In FM27 Patch 27.1, Per Mertesacker stands out immediately as a free agent combining Model Citizen personality, Elite Working With Youngsters, Outstanding Judging Ability, and Elite Judging Potential — alongside fellow Model Citizen options Jean-Sébastien Mérieux and Jean-Michel Vandamme.",
            "Do not ignore Preferred Formation when choosing between two evenly matched academy directors. A HoYD committed to a 4-3-3 or 4-2-3-1 naturally steers more intake prospects toward wingers and central midfielders matching your tactical pipeline, reducing costly position retraining during their U18 and U21 years."
          ]
        },
        {
          heading: "Deploying Free-Agent Scouts by Adaptability Profile",
          paragraphs: [
            "Reading Adaptability accurately prevents one of the most common scouting mistakes in Football Manager. Unattached Chief Scout Riccardo Pecini carries maximum 20/20 Judging Player Ability and Potential, making him outstanding for reviewing reports, managing domestic assignments, or working inside Italy and France — yet his Average Adaptability makes him less ideal for remote roaming assignments in unfamiliar continents.",
            "Pair report-verification aces like Pecini, Jamie Kyte, and Pep Boada with high-Adaptability travellers such as Toninho Cruz, Antonio Fernández, or Roberto Marta. Dividing domestic precision from international roaming maximizes global knowledge speed without inflating your scouting travel expenses."
          ]
        },
        {
          heading: "Protecting Match Fitness Through Authentic Medical Hires",
          paragraphs: [
            "During heavy winter calendars and European runs, keeping key starters on the pitch often matters more than signing one extra squad player. Zero-compensation free agents Lieven Maesschalck, Maik Liesbrock, and Charles de Oliveira Costa pair Elite Physiotherapy with Outstanding Sports Science, covering both injury recovery and ongoing fatigue prevention inside a single hire.",
            "Notice that this directory deliberately omits invented star ratings or composite percentages for medical and scouting staff. Football Manager never assigns stars to those departments; comparing exact highlighted word bands keeps hiring decisions grounded strictly in how the game operates."
          ]
        }
      ]}
      table={{
        caption: "Top Day-1 Free-Agent vs. Contracted Specialists by Department (FM27)",
        headers: ["Department", "Best Free-Agent Hires", "Best Club-Contracted Hires"],
        rows: [
          ["Head of Youth Development", "Per Mertesacker (Model Citizen), Jean-Sébastien Mérieux (Model Citizen), Ariel Paolorossi, Mauro Bianchessi", "Andreas Steiert (Freiburg · Model Citizen), Pablo Blanco (Sevilla · Model Pro), José Ramón Alexanko (Barcelona)"],
          ["Scouts (Wonderkid & Domestic)", "Riccardo Pecini, Jamie Kyte, Pep Boada, David Ebberson, Simon Wells, Markus Pilawa", "Lluís Lainz (Barcelona), James Smith (Everton), Gaby Ruiz (Valladolid), Andrés Pardo (Leganés), Peter Braund (Ipswich)"],
          ["Roaming International Scouts", "Toninho Cruz (Elite Adaptability), Roberto Marta (Triple-Outstanding), Antonio Fernández (Elite Adaptability)", "João Amaral (Barcelona · Elite Adaptability), Sam Jewell (Chelsea · Elite Adaptability), Mark Curtis (Arsenal · Elite Adaptability)"],
          ["Physios & Sports Scientists", "Lieven Maesschalck, Maik Liesbrock, Charles de Oliveira Costa, Jon Fearn, Emili Ricart, Helge Riepenhof", "Sascha Weiß (Wolfsburg), Marco Dellacasa (Inter), Robert Percy Marshall (Bournemouth · Sports Sci)"]
        ]
      }}
      faqs={BACKROOM_DB_FAQS}
      summaryNote={
        <>
          Verified FM27 qualitative attribute bands across 55 real Heads of Youth Development, Scouts, and Medical staff — test custom staff profiles in the{" "}
          <Link href="/fm27-staff-calculator">Scout, Physio &amp; HoYD Checker</Link>, read the{" "}
          <Link href="/fm27-hoyd-youth-intake-scouting-guide">HoYD &amp; Scouting Guide</Link>, or browse{" "}
          <Link href="/fm27-best-coaches">321 Best Pitch Coaches</Link>.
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
      <Fm27RecruitmentClient
        mode="backroom"
        h1Title="FM27 Best HoYD, Scouts & Physios"
        seoFooter={seoFooter}
      />
    </>
  );
}
