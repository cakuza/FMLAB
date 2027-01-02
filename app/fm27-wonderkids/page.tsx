import type { Metadata } from "next";
import Link from "next/link";
import { Fm27RecruitmentClient } from "@/components/fm27/Fm27RecruitmentClient";
import { buildFaqJsonLd, Fm27SeoGuide, type SeoFaqItem } from "@/components/fm27/Fm27SeoGuide";
import { defaultOgImage, siteName, siteUrl } from "@/lib/siteMetadata";

const pageTitle = "FM27 Best Wonderkids & Cheap Bargains List (Data: 27.1)";
const pageDescription =
  "Scout 91 verified FM27 wonderkids (Data: 27.1) by starting fee — €0 free U21s, sub-£3.5M bargains like Däulet Orynbasar & Rui Araki, and 180+ PA superstars.";

export const metadata: Metadata = {
  title: { absolute: pageTitle },
  description: pageDescription,
  alternates: { canonical: "/fm27-wonderkids" },
  openGraph: {
    type: "website",
    url: "/fm27-wonderkids",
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

const WONDERKIDS_FAQS: SeoFaqItem[] = [
  {
    q: "Who has the highest Potential Ability (PA) among FM27 wonderkids?",
    a: "Lamine Yamal (Barcelona, CA 180 / PA 195) holds the highest fixed potential in Football Manager 27 (Data: 27.1), followed by Pau Cubarsí (PA 185), Yan Diomandé (PA 185), Désiré Doué (PA 184), Arda Güler (PA 184), Jérémy Jacquet (PA 182), Nico Paz (PA 181), and dynamic 170–200 PA prospects Ayyoub Bouaddi and Max Dowman."
  },
  {
    q: "Who are the best cheap bargain wonderkids in FM27?",
    a: "Top estimated sub-£3.5M transfer bargains include Däulet Orynbasar (Qaırat-Jastar ST, PA 140–170, ~£1.2M), Rui Araki (Gamba Osaka GK, PA 150–180, ~£2.9M), Adnan Efe Fettahoğlu (Fenerbahçe AM, PA 130–160, ~£360k), Belal Ateya (Al Ahly, fixed PA 165, <£3M), Laciné Megnan (Montpellier ST, PA 150–180, ~£2.7M), Guille López (~£0.8M), Sergio Esteban (~£0.9M), and Matteo Cocchi (Inter U23 DL, ~£2.5M). Note that low-wage Ajax prodigy Abdellah Ouazane (£4.3k/wk, PA 160–190) carries a £34M–£51M starting club valuation."
  },
  {
    q: "Are there any true free agent wonderkids at the start of FM27?",
    a: "Yes. Six genuinely uncontracted U21 prospects verified in FM27 Data: 27.1 (July 13, 2026) include Mamadou Sow (20, MC/DM, PA 120–150), Ahmed Khaled (19, AMR/ST/AMC, PA 120–150), Moïse Diarrassouba (17, AMR, PA 120–150), Amourricho van Axel Dongen (21, AML, CA 113 / PA 130), Sam Rak-Sakyi (21, DM/MC, PA 130), and Jadel Katongo (21, DC/DR, PA 126)."
  },
  {
    q: "What do PA ranges like 150–180 or 170–200 mean in Football Manager 27?",
    a: "Players assigned negative Potential Ability codes in the FM27 database roll a fixed PA within that 30-point bracket whenever you create a new career save (for example, -95 rolls between 160 and 190, and -10 rolls between 170 and 200)."
  },
  {
    q: "How do I develop wonderkids fastest once I sign them in FM27?",
    a: "High hidden Professionalism drives rapid attribute growth, while regular senior match minutes accelerate development after age 18. Check each signing's Personality + Media Handling in our Personality Decoder and assign them to a Model Citizen or Resolute mentoring group."
  }
];

const structuredData = [
  {
    "@context": "https://schema.org",
    "@type": "Dataset",
    name: "Football Manager 27 Verified Wonderkids & Cheap Bargains Database (Data: 27.1)",
    description: pageDescription,
    url: `${siteUrl}/fm27-wonderkids`,
    isAccessibleForFree: true,
    license: `${siteUrl}/terms`,
    creator: { "@type": "Organization", name: siteName, url: siteUrl }
  },
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "FM Workbench", item: `${siteUrl}/` },
      { "@type": "ListItem", position: 2, name: "FM27 Wonderkids & Bargains", item: `${siteUrl}/fm27-wonderkids` }
    ]
  },
  buildFaqJsonLd(WONDERKIDS_FAQS)
];

export default function Fm27WonderkidsPage() {
  const seoFooter = (
    <Fm27SeoGuide
      faqGroupId="wonderkids-db"
      byline="FM Workbench Team · Data: 27.1 (27.1.0 Launch DB)"
      heading="FM27 Wonderkids by Position, Budget Tier & Common Questions"
      sections={[
        {
          heading: "Separating Affordable Transfer Fees From Low Weekly Wages",
          paragraphs: [
            "Wonderkid lists often blur two very different financial numbers: weekly wage and actual club asking price. A teenager earning £4.3k per week at Ajax or Barcelona looks cheap on salary screens, yet clubs still demand £34M to £51M or massive sell-on clauses to release a dynamic 160–190 Potential Ability asset like Abdellah Ouazane. Filtering by starting transfer fee tier keeps smaller clubs focused on genuinely reachable signings.",
            "Inside the FM27 27.1 snapshot, standout sub-£3.5M transfer bargains include Däulet Orynbasar (Qaırat-Jastar, ~£1.2M), Rui Araki (Gamba Osaka, ~£2.9M), Adnan Efe Fettahoğlu (Fenerbahçe, ~£360k), Belal Ateya (Al Ahly, fixed PA 165, under £3M), Laciné Megnan (Montpellier, ~£2.7M), and Matteo Cocchi (Inter U23, ~£2.5M). For zero-budget saves, six uncontracted U21 prospects verified in Data: 27.1 — led by Mamadou Sow (20, PA 120–150), Ahmed Khaled (19, PA 120–150), and Moïse Diarrassouba (17, PA 120–150) — anchor the true free-agent U21 group."
          ]
        },
        {
          heading: "Understanding Fixed Potential Versus Negative PA Ranges",
          paragraphs: [
            "Players assigned fixed Potential Ability ratings — such as Lamine Yamal at 195, Pau Cubarsí and Yan Diomandé at 185, or Désiré Doué at 184 — carry identical ceilings across every new career save. Negative database brackets operate differently: a -10 youngster rolls anywhere between 170 and 200 PA when you create your save, while -95 spans 160 to 190 and -85 spans 140 to 170.",
            "Because dynamic brackets vary by up to 30 points from save to save, never rely blindly on internet reputation when buying dynamic prospects mid-save. Always pair database potential bands with repeated in-game scout reports and coach assessments before triggering an eight-figure bid, and use the 8-league CA/wage benchmark selector plus side-by-side compare modal above to see which wonderkid clears your division median today."
          ]
        },
        {
          heading: "Turning Teenage Potential Into Senior First-Team Output",
          paragraphs: [
            "Between ages 15 and 18, training facilities, quality coaching stars, and high hidden Professionalism carry the heaviest developmental load. From age 18 onward, competitive senior match minutes accelerate growth far faster than staying in U21 reserve fixtures — even when loaned to a lower division where the teenager starts every week.",
            "Before promoting a bargain wonderkid straight into your rotation, verify their Personality and Media Handling combination for weak Professionalism and inspect their key dual-phase attributes inside the Role Fit calculator so individual training focuses target real positional weaknesses."
          ]
        }
      ]}
      table={{
        caption: "Standout FM27 (Data: 27.1) Wonderkids by Position (Elite vs. Low-Wage Bargain)",
        headers: ["Position Group", "Highest-PA Elite Wonderkid", "Best Low-Wage / Bargain Alternative"],
        rows: [
          ["Goalkeeper (GK)", "Dennis Seimen (Stuttgart · PA 168), Robin Risser (Lens · CA 140 / PA 162)", "Rui Araki (Gamba Osaka · ~£2.9M · £360/wk), Kerem Matışlı (Bursaspor · ~£1.6M), Quenten Attigah (AZ)"],
          ["Centre-Back (CB)", "Pau Cubarsí (Barcelona · PA 185), Jérémy Jacquet (Liverpool · PA 182), Luka Vušković (178)", "Albert Navarro (Atalanta U23 · ~£2.8M), Kanta Doi (FC Tokyo · ~£1.7M), Jadel Katongo (Free)"],
          ["Full-Back / Wing-Back", "Nico O'Reilly (Man City · PA 175), Lewis Hall (Newcastle · PA 170)", "Matteo Cocchi (Inter U23 · ~£2.5M), Ângelo (São Paulo · ~£0.8M), Saba Kharebashvili (Başakşehir · ~£6.5M)"],
          ["DM / Central Midfield", "Ayyoub Bouaddi (Man City · PA 170–200), Kobbie Mainoo (177), Warren Zaïre-Emery (160–190)", "Mamadou Sow (Free · 120–150), Federico Steffanoni (Atalanta U23 · ~£2.9M), Zé Lucas (Cruzeiro · ~£6.5M)"],
          ["AM / Winger", "Lamine Yamal (PA 195), Yan Diomandé (185), Max Dowman (170–200), Désiré Doué (184)", "Belal Ateya (Al Ahly · PA 165 · <£3M), Adnan Efe Fettahoğlu (Fenerbahçe · ~£360k), Ahmed Khaled (Free)"],
          ["Striker (ST)", "Francesco Pio Esposito (Inter · PA 172), Endrick (R. Madrid · PA 150–180)", "Däulet Orynbasar (Qaırat-Jastar · ~£1.2M), Laciné Megnan (Montpellier · ~£2.7M), Guille López (~£0.8M)"]
        ]
      }}
      faqs={WONDERKIDS_FAQS}
      summaryNote={
        <>
          CA, PA, ages, and clubs verified against the FM27 27.1 database (Data: 27.1), paired with estimated starting market fee and wage tiers — audit attribute efficiency in{" "}
          <Link href="/fm27-ca-calculator">CA &amp; Meta Score Calculator</Link>, check hidden Professionalism in{" "}
          <Link href="/fm27-personality-calculator">Personality Decoder</Link>, test tactical roles in{" "}
          <Link href="/fm27-role-calculator">Player Role Fit</Link>, or browse{" "}
          <Link href="/fm27-best-free-agents">FM27 Free Agents &amp; Bosman 2027</Link>.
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
        mode="wonderkids"
        h1Title="FM27 Wonderkids & Bargains"
        seoFooter={seoFooter}
      />
    </>
  );
}
