import type { Metadata } from "next";
import Link from "next/link";
import { Fm27BackroomClient } from "@/components/fm27/Fm27BackroomClient";
import { buildFaqJsonLd, Fm27SeoGuide, type SeoFaqItem } from "@/components/fm27/Fm27SeoGuide";
import { defaultOgImage, siteName, siteUrl } from "@/lib/siteMetadata";

const pageTitle = "FM27 Scout, Physio, Analyst & HoYD Hiring Checker | FM Workbench";
const pageDescription =
  "Evaluate Football Manager 27 Scouts, HoYDs, Physios, Sports Scientists, Analysts, and Loan Managers using exact in-game highlighted Key attributes.";

export const metadata: Metadata = {
  title: { absolute: pageTitle },
  description: pageDescription,
  alternates: { canonical: "/fm27-staff-calculator" },
  openGraph: {
    type: "website",
    url: "/fm27-staff-calculator",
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
    q: "Do Scouts, Physios, Analysts, or Heads of Youth Development have star ratings or percentage formulas in FM27?",
    a: "No. Unlike First-Team Coaches, non-coaching backroom staff do not use star formulas in Football Manager 27. Instead, FM27 highlights specific Key attributes on each job profile — plus Personality and Preferred Formation for your Head of Youth Development."
  },
  {
    q: "What makes an ideal Head of Youth Development (HoYD) in FM27?",
    a: "Three factors govern an elite HoYD: strong Working With Youngsters, Judging Player Potential, and Judging Player Ability; a high-Professionalism Personality (Model Citizen, Model Professional, Resolute, Professional, or Fairly Professional) passed toward academy intakes; and a Preferred Formation matching your first-team shape."
  },
  {
    q: "When does Adaptability matter for Scouts in Football Manager 27?",
    a: "FM27 highlights Adaptability for Chief Scouts and for Scouts sent to foreign regions where they lack local knowledge. If a Scout will only cover your domestic league, switch the assignment toggle to Scouting Domestic League Only so low Adaptability does not penalize them."
  },
  {
    q: "What is the difference between a Performance Analyst and a Recruitment Analyst in FM27?",
    a: "FM27 highlights Analysing Data and Tactical Knowledge on Performance Analysts (who help power your pre-match Next Match Information bar), whereas Recruitment Analysts highlight Analysing Data and Judging Player Ability."
  }
];

const structuredData = [
  {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "FM27 Backroom Staff Hiring Checker (Scout, HoYD, Physio, Analyst)",
    alternateName: [
      "FM27 Scout Checker",
      "FM27 HoYD Checker",
      "FM27 Physio & Sports Scientist Checker"
    ],
    applicationCategory: "GameApplication",
    operatingSystem: "Web",
    description: pageDescription,
    url: `${siteUrl}/fm27-staff-calculator`,
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    creator: { "@type": "Organization", name: siteName, url: siteUrl }
  },
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "FM Workbench", item: `${siteUrl}/` },
      { "@type": "ListItem", position: 2, name: "Scout, Physio & HoYD Checker", item: `${siteUrl}/fm27-staff-calculator` }
    ]
  },
  buildFaqJsonLd(FAQS)
];

export default function Fm27StaffCalculatorPage() {
  const seoFooter = (
    <Fm27SeoGuide
      faqGroupId="backroom"
      heading="Evaluating Non-Coaching Backroom Staff Without Fake Scores"
      sections={[
        {
          heading: "Why Backroom Jobs Rely on Highlighted Key Attributes",
          paragraphs: [
            "Unlike first-team pitch coaches, Scouts, Heads of Youth Development, Physiotherapists, Sports Scientists, Analysts, and Loan Managers do not produce half-star ratings inside Football Manager 27. Instead, the game highlights the specific Key attributes tied to each job's real simulation role. Assigning invented percentage weights or synthetic scores out of 100 obscures what the game engine actually checks.",
            "Evaluating candidates directly against highlighted Key attributes lets you reject deceptive high-reputation hires immediately. A glamorous retired striker with Elite Attacking coaching still makes a weak Chief Scout if Judging Player Potential and Judging Player Ability sit at Competent, regardless of club fame."
          ]
        },
        {
          heading: "Domestic Scouts Versus Roaming International Assignments",
          paragraphs: [
            "Compare two unattached scouts when filling a recruitment seat at a Championship or Serie B club. Scout A carries Outstanding Judging Ability, Outstanding Judging Potential, and Unsuited Adaptability; Scout B holds Good in both judging stats with Elite Adaptability. For your domestic league assignment, Scout A delivers cleaner current and potential reports because Adaptability is not needed at home.",
            "Send Scout B abroad instead, where unfamiliar languages and regions stall knowledge gain for low-Adaptability scouts. Switching the domestic toggle before comparing candidates keeps you from wasting strong home-league judges or misallocating limited travel budgets."
          ]
        },
        {
          heading: "Hiring Medical Staff and Academy Leads With Real Fit",
          paragraphs: [
            "Physiotherapists hinge on Physiotherapy alone as their highlighted Key stat, while Sports Scientists rely solely on Sports Science (medical staff do not even carry a Fitness coaching attribute). People Management, Determination, and Motivating serve only as sensible tie-breakers when two applicants match on the primary medical rating.",
            "For your Head of Youth Development, pair Working With Youngsters, Judging Potential, and Judging Ability with a high-Professionalism Personality such as Model Citizen or Model Professional and a Preferred Formation matching your senior tactics. Those traits influence both youth intake temperament and the positions emerging from your academy each spring."
          ]
        }
      ]}
      table={{
        caption: "In-Game Highlighted Key Attributes by FM27 Non-Coaching Job",
        headers: ["Backroom Job", "FM27 Highlighted Key Attributes", "Secondary Tie-Breaker / Extra Rule"],
        rows: [
          ["Scout / Chief Scout (Foreign)", "Judging Ability + Judging Potential + Adaptability", "Tactical Knowledge + Determination"],
          ["Scout (Domestic League Only)", "Judging Ability + Judging Potential", "Adaptability not needed domestically"],
          ["Head of Youth Dev (HoYD)", "Working With Youngsters + Judging Potential + Ability", "High-Pro Personality + Preferred Formation"],
          ["Physio / Head Physio", "Physiotherapy (Sole Key Attribute)", "People Management / Determination / Motivating"],
          ["Sports Scientist", "Sports Science (Sole Key Attribute)", "Determination (Medical staff have no Fitness stat)"],
          ["Performance Analyst", "Analysing Data + Tactical Knowledge", "Helps feed Next Match Info opposition reports"],
          ["Recruitment Analyst", "Analysing Data + Judging Player Ability", "Judging Player Potential + Determination"],
          ["Loan Manager", "Judging Ability + Potential + People Mgmt + Analysing Data", "Working With Youngsters + Determination"]
        ]
      }}
      faqs={FAQS}
      summaryNote={
        <>
          Checks Football Manager 27 non-coaching staff strictly against in-game highlighted Key attributes without invented star percentages — read our{" "}
          <Link href="/fm27-hoyd-youth-intake-scouting-guide">HoYD, Scouting &amp; Medical Staff Guide</Link> and{" "}
          <Link href="/fm26-staff-attributes-explained">Staff Attributes Explained</Link>.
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
      <Fm27BackroomClient seoFooter={seoFooter} />
    </>
  );
}
