import type { Metadata } from "next";
import Link from "next/link";
import { defaultOgImage, siteUrl } from "@/lib/siteMetadata";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Privacy policy for FM Workbench — what data is collected, how local browser tools work, and how Google AdSense advertising and cookies operate.",
  alternates: { canonical: "/privacy" },
  openGraph: {
    type: "website",
    url: `${siteUrl}/privacy`,
    title: "Privacy Policy | FM Workbench",
    description: "Privacy policy for FM Workbench — local browser tools, cookies, and Google AdSense disclosures.",
    images: [defaultOgImage]
  },
  twitter: {
    card: "summary_large_image",
    title: "Privacy Policy | FM Workbench",
    description: "Privacy policy for FM Workbench — local browser tools, cookies, and Google AdSense disclosures.",
    images: [defaultOgImage.url]
  }
};

const LAST_UPDATED = "30 December 2026";

export default function PrivacyPage() {
  return (
    <div className="content-page">
      <div className="content-body">
        <h1>Privacy Policy</h1>
        <p className="content-sub">Last updated: {LAST_UPDATED}</p>

        <h2>Overview</h2>
        <p>
          FM Workbench is a static web tool. There are no user accounts, no login system,
          and no database. The calculator runs entirely in your browser — attribute
          selections you enter are never transmitted to or stored by FM Workbench.
        </p>

        <h2>What we collect</h2>

        <h3>Calculator inputs &amp; local browser preferences</h3>
        <p>
          The attribute values, pasted staff/squad tables, and screenshots you inspect in
          the tools are processed inside your browser and are never uploaded to any server
          operated by FM Workbench (if you use the optional screenshot OCR scanner, your
          browser downloads open-source Tesseract.js worker assets from jsDelivr CDN on
          first scan while image pixels remain in local browser memory). To remember your
          theme, currency/scale preferences, custom optimizer squad, and bookmarked
          shortlists on your own device, FM Workbench stores four local storage keys
          (<code>fmwb_fm27_prefs_v1</code>, <code>fmwb_fm27_shortlist_v1</code>,{" "}
          <code>fmwb_fm27_rec_saved_v1</code>, and <code>fmwb_fm27_opt_squad_v1</code>) in
          your browser&apos;s <code>localStorage</code>, which you can clear at any time
          through your browser settings.
        </p>

        <h3>Hosting and server logs</h3>
        <p>
          FM Workbench is hosted on Vercel. Vercel may collect standard server access
          logs including IP address, browser type, referring URL, and page requested.
          This is standard web-hosting infrastructure logging. Refer to{" "}
          <a href="https://vercel.com/legal/privacy-notice" target="_blank" rel="noopener noreferrer">
            Vercel&apos;s Privacy Policy
          </a>{" "}
          for details of what Vercel retains.
        </p>

        <h3>Web analytics</h3>
        <p>
          FM Workbench uses Vercel Web Analytics to measure aggregate page traffic, anonymous
          tool interaction counts (such as which calculators, filters, or club save blueprints
          are used), referring websites, countries, and device categories. Custom interaction
          events never transmit your pasted staff tables, uploaded screenshots, or typed search
          text, and Vercel Web Analytics does not set first-party tracking cookies or build
          personally identifiable user profiles.
        </p>

        <h2>Google AdSense and advertising</h2>
        <p>
          FM Workbench uses Google AdSense to display advertisements. Google AdSense may
          use cookies and similar technologies to serve ads based on your prior visits to
          this and other websites.
        </p>
        <p>
          Google&apos;s use of advertising cookies enables it and its partners to serve ads
          based on your visit to FM Workbench and other sites on the internet. You can
          opt out of personalised advertising by visiting{" "}
          <a href="https://adssettings.google.com/" target="_blank" rel="noopener noreferrer">
            Google Ads Settings
          </a>{" "}
          or opt out of third-party vendor cookies for personalised advertising at{" "}
          <a href="https://optout.aboutads.info/" target="_blank" rel="noopener noreferrer">
            aboutads.info
          </a>
          . Visitors in the European Economic Area (EEA), the UK, and Switzerland are
          presented with applicable consent choices where required under Google&apos;s EU User
          Consent Policy.
        </p>
        <p>
          For more information on how Google uses data when you visit sites that use
          Google AdSense, see{" "}
          <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer">
            How Google uses data from sites that use our services
          </a>
          .
        </p>
        <h3>EEA, UK &amp; Switzerland Consent Management (CMP)</h3>
        <p>
          Visitors in the European Economic Area (EEA), the United Kingdom, and
          Switzerland are presented with a Google-certified Consent Management Platform
          (CMP) aligned with the IAB Transparency and Consent Framework (TCF) before
          personalised advertising cookies or ad-serving identifiers operate, offering
          clear Consent, Manage Options, and Do Not Consent choices. You can review,
          update, or withdraw your advertising consent choices at any time through the
          consent privacy settings control or via Google Ads Settings above.
        </p>

        <h2>Cookies</h2>
        <p>
          FM Workbench itself does not set any first-party tracking cookies. Google AdSense
          and certified ad-serving partners may set third-party cookies or read local
          identifiers for ad delivery, frequency capping, fraud prevention, and measurement
          as described above.
        </p>

        <h2>Third-party services</h2>
        <ul>
          <li>
            <strong>Vercel &amp; Vercel Web Analytics</strong> — hosting, CDN, and
            cookie-free aggregate usage analytics.{" "}
            <a href="https://vercel.com/legal/privacy-notice" target="_blank" rel="noopener noreferrer">
              Privacy policy
            </a>
          </li>
          <li>
            <strong>Google AdSense</strong> — advertising.{" "}
            <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">
              Privacy policy
            </a>
          </li>
          <li>
            <strong>Google Fonts</strong> — web font (Inter, served cleanly via Next.js font
            optimisation).{" "}
            <a href="https://fonts.google.com/faq#privacy" target="_blank" rel="noopener noreferrer">
              Privacy FAQ
            </a>
          </li>
          <li>
            <strong>jsDelivr CDN (Tesseract.js OCR, on-demand only)</strong> — loaded only if
            you click Scan Screenshot or paste an image for local browser OCR; your image
            pixels remain inside your browser and are never uploaded.
          </li>
        </ul>

        <h2>Children</h2>
        <p>
          FM Workbench is not directed at children under 13 and does not knowingly
          collect personal information from children.
        </p>

        <h2>Changes to this policy</h2>
        <p>
          This policy may be updated from time to time. The &quot;last updated&quot; date at
          the top of this page reflects the most recent revision.
        </p>

        <h2>Contact</h2>
        <p>
          For privacy questions or data inquiries, email the FM Workbench Team directly
          at <a href="mailto:contact@fmworkbench.com">contact@fmworkbench.com</a>, or
          review our <Link href="/terms">Terms of Use</Link> and{" "}
          <Link href="/contact">Contact page</Link>.
        </p>

        <Link href="/" className="content-back-link">← Back to the calculator</Link>
      </div>
    </div>
  );
}
