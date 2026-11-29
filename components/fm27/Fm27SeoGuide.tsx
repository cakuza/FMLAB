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
  lead: string;
  whyItMattersTitle: string;
  whyItMattersParagraphs: string[];
  steps: SeoStepCard[];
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
  lead,
  whyItMattersTitle,
  whyItMattersParagraphs,
  steps,
  table,
  faqs,
  faqGroupId,
  clusterLinks
}: Fm27SeoGuideProps) {
  return (
    <article className="iw-seo-editorial" aria-labelledby={`${faqGroupId}-main-h2`}>
      {/* 1. Editorial Header & Direct Answer Lead */}
      <div className="iw-seo-hero">
        <span className="iw-seo-kicker">
          <Sparkles size={12} strokeWidth={2.2} aria-hidden="true" />
          <span>{kicker}</span>
        </span>
        <h2 id={`${faqGroupId}-main-h2`} className="iw-seo-h2">
          {heading}
        </h2>
        <p className="iw-seo-lead">{lead}</p>
      </div>

      {/* 2. Clear 3-Step Workflow Cards ("What does this tool actually solve?") */}
      <div className="iw-seo-steps-grid">
        {steps.map((s) => (
          <div key={s.step} className="iw-seo-step-card">
            <span className="iw-seo-step-num tabular">{s.step}</span>
            <h3 className="iw-seo-h3">{s.title}</h3>
            <p className="iw-seo-p-sm">{s.detail}</p>
          </div>
        ))}
      </div>

      {/* 3. Deep Gameplay Value & Full-Width Featured-Snippet Reference Table */}
      <div className="iw-seo-prose" style={{ marginBottom: 24 }}>
        <h3 className="iw-seo-h3-lg">{whyItMattersTitle}</h3>
        {whyItMattersParagraphs.map((p, idx) => (
          <p key={idx}>{p}</p>
        ))}
      </div>

      <div
        className="iw-seo-table-card"
        role="region"
        aria-labelledby={`${faqGroupId}-tbl-cap`}
        tabIndex={0}
        style={{ marginBottom: 36 }}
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

      {/* 4. Native Accessible <details>/<summary> FAQ Accordion (modern-web-guidance accordion) */}
      <section className="iw-seo-faq-wrap" aria-labelledby={`${faqGroupId}-faq-h2`}>
        <h2 id={`${faqGroupId}-faq-h2`} className="iw-seo-h2-sm">
          Frequently Asked Questions
        </h2>
        <div className="iw-seo-accordion">
          {faqs.map((f, idx) => (
            <details key={idx} open={idx === 0}>
              <summary>{f.q}</summary>
              <div className="iw-seo-faq-ans">
                <p>{f.a}</p>
              </div>
            </details>
          ))}
        </div>
      </section>

      {/* 5. Topic-Cluster Internal Cross-Link Cards */}
      <div className="iw-seo-cluster">
        <div className="iw-seo-cluster-lbl">Continue Your FM27 Backroom &amp; Squad Audit</div>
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

      {/* 6. Clean Legal & Reference Micro-Footer */}
      <footer className="iw-micro-foot" style={{ marginTop: 28 }}>
        <div className="iw-micro-links">
          <nav aria-label="Footer navigation">
            <Link href="/">Coach Calculator</Link>
            <Link href="/fm27-staff-optimizer">Auto-Assign Squad</Link>
            <Link href="/fm27-staff-calculator">Scout &amp; HoYD</Link>
            <Link href="/fm27-personality-calculator">Personality Decoder</Link>
            <Link href="/fm27-role-calculator">79-Role Fit</Link>
            <Link href="/fm27-research-lab">Research Lab</Link>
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
