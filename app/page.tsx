import type { Metadata } from "next";
import Link from "next/link";
import { Fm27CalculatorClient } from "@/components/fm27/Fm27CalculatorClient";
import { siteName, siteUrl } from "@/lib/siteMetadata";

const pageTitle = "FM27 Coach Calculator — 9-Role Training Star Ratings | FM Workbench";
const pageDescription =
  "Free FM coach calculator built for Football Manager 27 and FM26. Enter word-based or 1–20 staff attributes and compare 0.5 to 5 star ratings across all 9 roles.";

export const metadata: Metadata = {
  title: { absolute: pageTitle },
  description: pageDescription,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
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
    question: "How are coach star ratings calculated in Football Manager 27?",
    answer:
      "FM27 evaluates coaches separately from 0.5 to 5 stars across nine training assignments. Outfield tactical and technical categories combine primary area coaching, tactical or technical delivery, and core mental attributes (Authority, Determination, and Motivating), while Goalkeeping, Fitness, and Set Pieces weight their specialist attributes alongside mental traits."
  },
  {
    question: "How do FM27 word-based staff attributes convert to numerical ratings?",
    answer:
      "FM27 displays staff attributes using eight descriptive tiers from Unsuited through Elite. Switching between Words (FM27) and 1–20 Numbers lets you evaluate both word-band star ranges and exact scouting attribute profiles."
  },
  {
    question: "Why do in-game training stars drop when a coach covers multiple roles?",
    answer:
      "Calculated ratings from 0.5 to 5 stars represent a coach's ceiling on a Light single-assignment workload. Assigning one coach to multiple training categories raises workload to Average or Heavy and lowers session star output unless additional coaches share the category."
  },
  {
    question: "Can I use this FM coach calculator for FM26 or older Football Manager versions?",
    answer:
      "FM Workbench is designed for Football Manager 27 and FM26, which share the nine training assignments and word-based staff attributes. Older Football Manager editions prior to FM26 used different Goalkeeping, Fitness, and numerical staff structures, so their results may not match."
  },
  {
    question: "Is FM Workbench an official Football Manager tool?",
    answer:
      "No. FM Workbench is an unofficial, fan-made utility and is not affiliated with Sports Interactive, SEGA, or Football Manager."
  }
];

const structuredData = [
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: siteName,
    url: siteUrl,
    description: "Unofficial FM27 and FM26 coaching calculators and staff databases."
  },
  {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "FM27 Coach Calculator",
    alternateName: [
      "FM Coach Calculator",
      "Football Manager Coach Calculator",
      "FM27 Coach Assignment Calculator",
      "FM27 Coach Rating Calculator",
      "FM26 Coach Calculator",
      "FM26 Coach Assignment Calculator"
    ],
    applicationCategory: "GameApplication",
    operatingSystem: "Web",
    description: pageDescription,
    url: siteUrl,
    isAccessibleForFree: true,
    creator: { "@type": "Organization", name: siteName, url: siteUrl }
  },
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "FM Workbench", item: `${siteUrl}/` }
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

export default function HomePage() {
  const seoFooter = (
    <section className="iw-seo-fold" aria-labelledby="calcGuideHeading">
      <h2 id="calcGuideHeading">How the FM27 Coach Assignment Calculator Works</h2>
      <p style={{ margin: "0 0 12px" }}>
        Football Manager 27 evaluates backroom staff from <strong>0.5 to 5 stars</strong> across nine specialized training assignments using descriptive word bands (<strong>Unsuited</strong> through <strong>Elite</strong>) alongside the classic 1–20 attribute scale. Enter any coach, assistant manager, or newgen profile above to compare every role before committing wages, or read our full{" "}
        <Link href="/methodology" style={{ color: "var(--accent-ink)", textDecoration: "underline" }}>
          rating methodology
        </Link>
        .
      </p>

      <div className="iw-seo-grid">
        <article className="iw-seo-card">
          <h3>Outfield Tactical &amp; Technical</h3>
          <p>
            Defending, Possession, and Attacking combine primary area skill, Tactical or Technical delivery, and core mental support from Authority, Determination, and Motivating.
          </p>
        </article>
        <article className="iw-seo-card">
          <h3>Goalkeeping &amp; Fitness</h3>
          <p>
            Dedicated specialist roles prioritize Goalkeeping or Fitness coaching ability supported by core mental attributes to reach elite session ceilings.
          </p>
        </article>
        <article className="iw-seo-card">
          <h3>Set Pieces &amp; Scouted Staff</h3>
          <p>
            Dead-ball routines value Set Pieces and Tactical Knowledge alongside delivery support. Need ready-made targets? Browse{" "}
            <Link href="/fm27-best-coaches" style={{ color: "var(--accent-ink)", textDecoration: "underline" }}>
              321 FM27 Best Coaches
            </Link>{" "}
            or{" "}
            <Link href="/fm27-football-legends" style={{ color: "var(--accent-ink)", textDecoration: "underline" }}>
              92 Football Legends
            </Link>
            .
          </p>
        </article>
      </div>

      <h2 style={{ marginTop: 6 }}>Frequently Asked Questions</h2>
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
      <Fm27CalculatorClient seoFooter={seoFooter} />
    </>
  );
}
