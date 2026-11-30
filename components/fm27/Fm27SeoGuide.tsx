import React from "react";
import Link from "next/link";
import { ArrowUpRight, CheckCircle2, Sparkles } from "lucide-react";

export interface SeoStepCard {
  step: string;
  title: string;
  detail: string;
}

export interface SeoTableSpec {
  caption: string;
  headers: string[];
  rows: string[][];
}

export interface SeoFaqItem {
  q: string;
  a: string;
}

export interface SeoClusterLink {
  href: string;
  badge: string;
  title: string;
  desc: string;
}

export interface Fm27SeoGuideProps {
  kicker: string;
  heading: string;
  lead?: string;
  whyItMattersTitle?: string;
  whyItMattersParagraphs?: string[];
  steps?: SeoStepCard[];
  table: SeoTableSpec;
  faqs: SeoFaqItem[];
  faqGroupId: string;
  clusterLinks: SeoClusterLink[];
}

export function buildFaqJsonLd(faqs: SeoFaqItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: f.a
      }
    }))
  };
}

export function Fm27SeoGuide({
  kicker,
  heading,
  table,
  faqs,
  faqGroupId,
  clusterLinks
}: Fm27SeoGuideProps) {
  return (
    <article className="iw-seo-editorial" aria-labelledby={`${faqGroupId}-main-h2`}>
      {/* Compact Reference Header + Useful Cheat-Sheet Table (Zero filler essays!) */}
      <div className="iw-seo-hero" style={{ marginBottom: 16 }}>
        <span className="iw-seo-kicker">
          <Sparkles size={12} strokeWidth={2.2} aria-hidden="true" />
          <span>{kicker}</span>
        </span>
        <h2 id={`${faqGroupId}-main-h2`} className="iw-seo-h2" style={{ fontSize: 19, marginBottom: 0 }}>
          {heading}
        </h2>
      </div>

      <div
        className="iw-seo-table-card"
        role="region"
        aria-labelledby={`${faqGroupId}-tbl-cap`}
        tabIndex={0}
        style={{ marginBottom: 28 }}
      >
        <div id={`${faqGroupId}-tbl-cap`} className="iw-seo-table-title">
          <CheckCircle2 size={14} strokeWidth={2} style={{ color: "var(--accent-ink)", flexShrink: 0 }} aria-hidden="true" />
          <span>{table.caption}</span>
        </div>
        <table className="iw-seo-ref-table">
          <thead>
            <tr>
              {table.headers.map((h) => (
                <th key={h} scope="col">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row, rIdx) => (
              <tr key={rIdx}>
                {row.map((cell, cIdx) =>
                  cIdx === 0 ? (
                    <th key={cIdx} scope="row">
                      {cell}
                    </th>
                  ) : (
                    <td key={cIdx}>{cell}</td>
                  )
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Collapsed-by-default Native <details>/<summary> FAQ Accordion */}
      <section className="iw-seo-faq-wrap" aria-labelledby={`${faqGroupId}-faq-h2`} style={{ marginBottom: 28 }}>
        <h2 id={`${faqGroupId}-faq-h2`} className="iw-seo-h2-sm" style={{ fontSize: 16 }}>
          Common FM27 Questions
        </h2>
        <div className="iw-seo-accordion">
          {faqs.map((f, idx) => (
            <details key={idx}>
              <summary>{f.q}</summary>
              <div className="iw-seo-faq-ans">
                <p>{f.a}</p>
              </div>
            </details>
          ))}
        </div>
      </section>

      {/* Compact Related Tools */}
      <div className="iw-seo-cluster">
        <div className="iw-seo-cluster-lbl">Related FM27 Tools</div>
        <div className="iw-seo-cluster-grid">
          {clusterLinks.map((cl) => (
            <Link key={cl.href} href={cl.href} className="iw-seo-cluster-card">
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                <span className="iw-seo-cluster-badge">{cl.badge}</span>
                <ArrowUpRight size={14} strokeWidth={2} style={{ color: "var(--ink-3)" }} aria-hidden="true" />
              </div>
              <strong className="iw-seo-cluster-title">{cl.title}</strong>
              <span className="iw-seo-cluster-desc">{cl.desc}</span>
            </Link>
          ))}
        </div>
      </div>

      {/* Clean Legal Micro-Footer */}
      <footer className="iw-micro-foot" style={{ marginTop: 24 }}>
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
          <span>Unofficial fan-made tool · Not affiliated with Sports Interactive, SEGA, or Football Manager.</span>
        </div>
      </footer>
    </article>
  );
}
