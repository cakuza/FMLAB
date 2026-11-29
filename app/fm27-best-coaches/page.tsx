import type { Metadata } from "next";
import Link from "next/link";
import { Fm27CoachesClient } from "@/components/fm27/Fm27CoachesClient";
import { siteName, siteUrl } from "@/lib/siteMetadata";

const pageTitle = "FM27 Best Coaches — 5-Star Staff & Free Agents DB | FM Workbench";
const pageDescription =
  "Scout 321 verified 4.0★–5.0★ Football Manager 27 coaches across all 9 training roles, including 95 free agents, weekly wages, and 1-click search copy.";

export const metadata: Metadata = {
  title: { absolute: pageTitle },
  description: pageDescription,
  alternates: { canonical: "/fm27-best-coaches" },
  openGraph: {
    type: "website",
    url: "/fm27-best-coaches",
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
    question: "Who are the best 5-star free agent coaches in Football Manager 27?",
    answer:
      "Standout unattached FM27 specialists include Pepe (5.0★ Defending and Possession Tactical), Ricardo Carvalho (4.5★ Defending Tactical), Dennis Bergkamp (4.0★ Attacking and Possession Technical), and 95 free-agent coaches available with zero club compensation."
  },
  {
    question: "How do I filter FM27 coaches by Tactical vs Technical training roles?",
    answer:
      "Click Defending, Possession, or Attacking in the top visual pitch zones to reveal the Tactical and Technical focus selector, then combine it with Free Agents, Covers 3+ Roles, or 4.5★+ filters."
  },
  {
    question: "How do I avoid losing half a star on training workload in FM27?",
    answer:
      "Assign each specialist to a single primary training category so their workload stays Light, and keep an assistant manager or multi-role coach (Covers 3+ Roles) sharing high-volume squad categories."
  }
];

const structuredData = [
  {
    "@context": "https://schema.org",
    "@type": "Dataset",
    name: "Football Manager 27 Best Coaches Database (321 Specialists)",
    description: pageDescription,
    url: `${siteUrl}/fm27-best-coaches`,
    isAccessibleForFree: true,
    license: "https://creativecommons.org/licenses/by-nc/4.0/",
    creator: { "@type": "Organization", name: siteName, url: siteUrl }
  },
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "FM Workbench", item: `${siteUrl}/` },
      { "@type": "ListItem", position: 2, name: "FM27 Best Coaches", item: `${siteUrl}/fm27-best-coaches` }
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

export default function Fm27BestCoachesPage() {
  const seoFooter = (
    <section className="iw-seo-fold" aria-labelledby="bestCoachesGuideHeading">
      <h2 id="bestCoachesGuideHeading">Building a 5-Star Backroom Coaching Staff in FM27</h2>
      <p style={{ margin: "0 0 14px" }}>
        Our Football Manager 27 staff database indexes <strong>321 verified 4.0★–5.0★ specialist coaches</strong> across Defending, Possession, Attacking, Fitness, Goalkeeping, and Set Pieces. Filter by <strong>Free Agents (95)</strong> to sign elite staff without compensation, compare two targets side-by-side, explore{" "}
        <Link href="/fm27-football-legends" style={{ color: "var(--accent-ink)", textDecoration: "underline" }}>
          92 Signable Football Legends
        </Link>
        , or test custom regens in the{" "}
        <Link href="/" style={{ color: "var(--accent-ink)", textDecoration: "underline" }}>
          FM27 Coach Calculator
        </Link>
        .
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
        initialMode="coaches"
        h1Title="FM27 Best Coaches"
        seoFooter={seoFooter}
      />
    </>
  );
}
