import React from "react";
import Link from "next/link";

export interface SeoTableSpec {
  caption: string;
  headers: string[];
  rows: string[][];
}

export interface SeoFaqItem {
  q: string;
  a: string;
}

export interface SeoEditorialSection {
  heading: string;
  paragraphs: string[];
}

export interface Fm27SeoGuideProps {
  heading: string;
  table: SeoTableSpec;
  faqs: SeoFaqItem[];
  faqGroupId: string;
  summaryNote?: React.ReactNode;
  sections?: SeoEditorialSection[];
  byline?: string;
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
  heading,
  table,
  faqs,
  faqGroupId,
  summaryNote,
  sections,
  byline = "FM Workbench Team · Verified on Football Manager 27 (Patch 27.1) & FM26"
}: Fm27SeoGuideProps) {
  return (
    <article className="iw-seo-editorial" aria-labelledby={`${faqGroupId}-main-h2`}>
      <header className="iw-seo-head">
        <h2 id={`${faqGroupId}-main-h2`} className="iw-seo-h2">
          {heading}
        </h2>
        <p className="iw-seo-byline">{byline}</p>
      </header>

      {sections && sections.length > 0 && (
        <div className="iw-seo-sections">
          {sections.map((sec, sIdx) => (
            <section key={sIdx} className="iw-seo-sec">
              <h3 className="iw-seo-sec-h3">{sec.heading}</h3>
              {sec.paragraphs.map((p, pIdx) => (
                <p key={pIdx} className="iw-seo-p">
                  {p}
                </p>
              ))}
            </section>
          ))}
        </div>
      )}

      <section className="iw-seo-ref-block" aria-labelledby={`${faqGroupId}-table-h3`}>
        <h3 id={`${faqGroupId}-table-h3`} className="iw-seo-sec-h3">
          {table.caption}
        </h3>
        <div
          className="iw-seo-table-card"
          role="region"
          aria-label={table.caption}
          tabIndex={0}
        >
          <table className="iw-seo-ref-table tabular">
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
      </section>

      <section className="iw-seo-faq-block" aria-labelledby={`${faqGroupId}-faq-h3`}>
        <h3 id={`${faqGroupId}-faq-h3`} className="iw-seo-sec-h3">
          Frequently Asked Questions
        </h3>
        <div className="iw-seo-faq-grid">
          {faqs.map((f, idx) => (
            <div key={idx} className="iw-seo-faq-card">
              <h4 className="iw-seo-faq-q">{f.q}</h4>
              <p className="iw-seo-faq-p">{f.a}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="iw-micro-foot">
        {summaryNote && <p className="iw-micro-summary">{summaryNote}</p>}
        <div className="iw-micro-links">
          <nav aria-label="Footer navigation">
            <Link href="/">Coach Calculator</Link>
            <Link href="/fm27-staff-optimizer">Auto-Assign Staff</Link>
            <Link href="/fm27-staff-calculator">Staff Hiring Checker</Link>
            <Link href="/fm27-personality-calculator">Personality Decoder</Link>
            <Link href="/fm27-role-calculator">Player Role Fit</Link>
            <Link href="/fm27-research-lab">Meta &amp; Training Guide</Link>
            <Link href="/fm27-best-coaches">Best Coaches (321)</Link>
            <Link href="/fm27-best-hoyd-scouts-physios">Best HoYD, Scouts &amp; Physios (55)</Link>
            <Link href="/fm27-football-legends">Football Legends (32)</Link>
            <Link href="/fm27-wonderkids">Wonderkids (91)</Link>
            <Link href="/fm27-best-free-agents">Free Agents &amp; Bosman (82)</Link>
            <Link href="/fm27-teams-to-manage">Teams &amp; Save Ideas (34)</Link>
            <Link href="/fm27-best-tactics">Best Tactics (8)</Link>
            <Link href="/guides">Guides (10)</Link>
            <Link href="/methodology">Methodology</Link>
            <Link href="/about">About</Link>
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms</Link>
            <Link href="/contact">Contact</Link>
          </nav>
          <span>Unofficial fan-made tool · Not affiliated with Sports Interactive, SEGA, or Football Manager.</span>
        </div>
      </footer>
    </article>
  );
}
