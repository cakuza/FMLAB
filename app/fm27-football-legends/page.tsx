import type { Metadata } from "next";
import Link from "next/link";
import { Fm27CoachesClient } from "@/components/fm27/Fm27CoachesClient";
import { siteName, siteUrl } from "@/lib/siteMetadata";

const pageTitle = "FM27 Football Legends — Signable Ex-Player Coaches | FM Workbench";
const pageDescription =
  "Hire 92 iconic former players in Football Manager 27, including 56 signable first-team coaches and 34 free agents like Pepe, Dennis Bergkamp, and Taffarel.";

export const metadata: Metadata = {
  title: { absolute: pageTitle },
  description: pageDescription,
  alternates: { canonical: "/fm27-football-legends" },
  openGraph: {
    type: "website",
    url: "/fm27-football-legends",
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

const faqItems = [
  {
    question: "Which retired football legends can be signed as coaches in FM27?",
    answer:
      "Football Manager 27 features 56 signable former-player coaches, assistant managers, and goalkeeping specialists—including Pepe, Dennis Bergkamp, Taffarel, Franck Ribéry, Miroslav Klose, Ashley Cole, Kolo Touré, Ricardo Carvalho, and Víctor Valdés—who can join your training pitch directly."
  },
  {
    question: "Which legendary former players are free agent coaches in FM27?",
    answer:
      "There are 34 unattached former-player coaches available at the start of FM27 without club compensation, led by Pepe, Dennis Bergkamp, Víctor Valdés, Franck Ribéry, Patrick Kluivert, Edgar Davids, and Dimitar Berbatov."
  },
  {
    question: "Can I evaluate how a legend coach develops in the FM27 Coach Calculator?",
    answer:
      "Yes. Click any legend card to inspect all 9 training area ratings and 12 in-game staff attributes, then click Open in Calculator to simulate coaching course upgrades."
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
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqItems.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer }
    }))
  }
];

export default function Fm27FootballLegendsPage() {
  const seoFooter = (
    <section className="iw-seo-fold" aria-labelledby="legendsGuideHeading">
      <h2 id="legendsGuideHeading">Recruiting Former Football Legends onto Your FM27 Coaching Staff</h2>
      <p style={{ margin: "0 0 14px" }}>
        Building a dream backroom room with world-famous retired icons is one of the best storylines in Football Manager 27. Our curated hub separates <strong>56 signable pitch coaches, assistant managers, and goalkeeping specialists</strong> from <strong>36 iconic managers and sporting directors</strong>, complete with former clubs, honours, contract statuses, and direct{" "}
        <Link href="/" style={{ color: "var(--accent-ink)", textDecoration: "underline" }}>
          FM27 Coach Calculator
        </Link>{" "}
        and{" "}
        <Link href="/fm27-best-coaches" style={{ color: "var(--accent-ink)", textDecoration: "underline" }}>
          321 Best Coaches
        </Link>{" "}
        integration.
      </p>

      <div>
        {faqItems.map((f) => (
          <details key={f.question} className="iw-faq-item">
            <summary>{f.question}</summary>
            <p>{f.answer}</p>
          </details>
        ))}
      </div>

      <footer className="iw-site-links">
        <nav aria-label="Footer navigation">
          <Link href="/">FM27 Calculator</Link>
          <Link href="/fm27-best-coaches">Best Coaches (321)</Link>
          <Link href="/fm27-football-legends">Football Legends (92)</Link>
          <Link href="/methodology">Methodology</Link>
          <Link href="/fm26-staff-attributes-explained">Attributes Guide</Link>
          <Link href="/fm26-coach-star-ratings-guide">Star Ratings Guide</Link>
          <Link href="/about">About</Link>
          <Link href="/privacy">Privacy</Link>
          <Link href="/contact">Contact</Link>
        </nav>
        <span>
          FM Workbench is an unofficial, fan-made tool and is not affiliated with Sports Interactive, SEGA, or Football Manager.
        </span>
      </footer>
    </section>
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
