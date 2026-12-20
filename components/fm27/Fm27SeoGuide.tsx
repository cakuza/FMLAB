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

function renderFormattedCell(text: string): React.ReactNode {
  const parts = text.split(/(\b[0-5]\.[05]★)/g);
  if (parts.length === 1) return text;
  return parts.map((part, i) =>
    /^[0-5]\.[05]★$/.test(part) ? (
      <span key={i} className="iw-seo-star-tok">
        {part}
      </span>
    ) : (
      part
    )
  );
}

export function Fm27SeoGuide({
  heading,
  table,
  faqs,
  faqGroupId,
  summaryNote,
  sections,
  byline = "FM Workbench Team · Verified for Football Manager 27 (Patch 27.2) & FM26"
}: Fm27SeoGuideProps) {
  return (
    <article className="iw-seo-editorial" aria-labelledby={`${faqGroupId}-main-h2`}>
      <header className="iw-seo-head">
        <h2 id={`${faqGroupId}-main-h2`} className="iw-seo-h2">
          {heading}
        </h2>
        <p className="iw-seo-badge">
          <span className="iw-seo-badge-dot" aria-hidden="true" />
          <span>{byline}</span>
        </p>
      </header>

      {sections && sections.length > 0 && (
        <div className="iw-seo-sections">
          {sections.map((sec, sIdx) => (
            <section key={sIdx} className="iw-seo-sec">
              <div className="iw-seo-sec-head">
                <span className="iw-seo-step-num" aria-hidden="true">
                  0{sIdx + 1}
                </span>
                <h3 className="iw-seo-sec-h3">{sec.heading}</h3>
              </div>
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
        <h3 id={`${faqGroupId}-table-h3`} className="iw-seo-block-title">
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
                        <span className="iw-seo-row-dot" aria-hidden="true" />
                        {cell}
                      </th>
                    ) : (
                      <td key={cIdx}>{renderFormattedCell(cell)}</td>
                    )
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="iw-seo-faq-block" aria-labelledby={`${faqGroupId}-faq-h3`}>
        <h3 id={`${faqGroupId}-faq-h3`} className="iw-seo-block-title">
          Frequently Asked Questions
        </h3>
        <div className="iw-seo-faq-grid">
          {faqs.map((f, idx) => (
            <div key={idx} className="iw-seo-faq-card">
              <h4 className="iw-seo-faq-q">
                <span className="iw-seo-q-pill" aria-hidden="true">
                  Q{idx + 1}
                </span>
                <span>{f.q}</span>
              </h4>
              <p className="iw-seo-faq-p">{f.a}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="iw-micro-foot">
        {summaryNote && <p className="iw-micro-summary">{summaryNote}</p>}
        <div className="iw-micro-links">
          <nav aria-label="Footer navigation">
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
