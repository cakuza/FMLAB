import type { Metadata } from "next";
import Link from "next/link";
import { Fm27RecruitmentClient } from "@/components/fm27/Fm27RecruitmentClient";
import { buildFaqJsonLd, Fm27SeoGuide, type SeoFaqItem } from "@/components/fm27/Fm27SeoGuide";
import { defaultOgImage, siteName, siteUrl } from "@/lib/siteMetadata";

const pageTitle = "FM27 Best Wonderkids & Cheap Bargains List (27.1.0)";
const pageDescription =
  "Scout 85 verified Football Manager 27 wonderkids by budget — €0 free agents, low-wage steals like Abdellah Ouazane and Rui Araki, and 180+ PA superstars.";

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
    a: "Lamine Yamal (Barcelona, CA 180 / PA 195) holds the highest fixed potential in Football Manager 27 (27.1.0), followed by Pau Cubarsí (PA 185), Yan Diomandé (PA 185), Désiré Doué (PA 184), Arda Güler (PA 183), Jérémy Jacquet (PA 182), Nico Paz (PA 181), and dynamic 170–200 PA prospects Ayyoub Bouaddi and Max Dowman."
  },
  {
    q: "Who are the best cheap bargain wonderkids in FM27?",
    a: "Top low-wage wonderkids at smaller or selling clubs include Abdellah Ouazane (Ajax, PA 160–190, £4.3k/wk), Rui Araki (Gamba Osaka GK, PA 150–180, £357/wk), Belal Ateya (Al Ahly, fixed PA 165, £250/wk), Zé Lucas (Cruzeiro, PA 150–180), Laciné Megnan (Montpellier, PA 150–180), Saba Kharebashvili (Başakşehir, PA 150–180), and Sergio Esteban (Atlético Madrid C)."
  },
  {
    q: "Are there any €0 free agent wonderkids at the start of FM27?",
    a: "Yes. Däulet Orynbasar (17, ST, PA 140–170) and Lazola Maku (19, MC, PA 150) start unattached on July 13, 2026 alongside 130–160 PA free agents Matteo Cocchi (DL), Luka Topalović (MC), Mattia Mosconi (ST), Albert Navarro (DC), Jamal Iddrissou (ST), Federico Steffanoni (MC), and Jona Benkotić (MC)."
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
    name: "Football Manager 27 Verified Wonderkids & Cheap Bargains Database (27.1.0)",
    description: pageDescription,
    url: `${siteUrl}/fm27-wonderkids`,
    isAccessibleForFree: true,
    license: "https://creativecommons.org/licenses/by-nc/4.0/",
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
      heading="FM27 Wonderkids by Position, Budget Tier & Common Questions"
      table={{
        caption: "Standout FM27 27.1.0 Wonderkids by Position (Elite vs. Low-Wage Bargain)",
        headers: ["Position Group", "Highest-PA Elite Wonderkid", "Best Low-Wage / Bargain Alternative"],
        rows: [
          ["Goalkeeper (GK)", "Dennis Seimen (Stuttgart · PA 168), Robin Risser (Lens · CA 140 / PA 162)", "Rui Araki (Gamba Osaka · PA 150–180 · £357/wk), Quenten Attigah (AZ · PA 140–170)"],
          ["Centre-Back (CB)", "Pau Cubarsí (Barcelona · PA 185), Jérémy Jacquet (Liverpool · PA 182), Luka Vušković (178)", "Jacobo Ramón (Como/Lago · CA 147 · £6.8k/wk), Jorge Domínguez (A. Madrid · PA 166), Albert Navarro (Free)"],
          ["Full-Back / Wing-Back", "Nico O'Reilly (Man City · PA 175), Lewis Hall (Newcastle · PA 170)", "Saba Kharebashvili (Başakşehir · PA 150–180), Ângelo (São Paulo · PA 163), Matteo Cocchi (Free)"],
          ["DM / Central Midfield", "Ayyoub Bouaddi (Man City · PA 170–200), Kobbie Mainoo (177), Warren Zaïre-Emery (160–190)", "Zé Lucas (Cruzeiro · PA 150–180), Matvey Kislyak (CSKA · £2k/wk), Lazola Maku (Free · PA 150)"],
          ["AM / Winger", "Lamine Yamal (PA 195), Yan Diomandé (185), Max Dowman (170–200), Désiré Doué (184)", "Abdellah Ouazane (Ajax · PA 160–190 · £4.3k/wk), Belal Ateya (Al Ahly · PA 165 · £250/wk)"],
          ["Striker (ST)", "Francesco Pio Esposito (Inter · PA 172), Endrick (R. Madrid · PA 150–180)", "Laciné Megnan (Montpellier · PA 150–180), Däulet Orynbasar (Free · PA 140–170), Sergio Esteban (A. Madrid C)"]
        ]
      }}
      faqs={WONDERKIDS_FAQS}
      summaryNote={
        <>
          All CA, PA, ages, wages, and clubs verified against the FM27 (27.1.0 / 27.1.1) Pre-Game Editor as of July 13, 2026 — check hidden Professionalism in{" "}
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
