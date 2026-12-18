import type { Metadata } from "next";
import Link from "next/link";
import { defaultOgImage, siteUrl } from "@/lib/siteMetadata";

export const metadata: Metadata = {
  title: "Terms of Use",
  description:
    "Terms of use for FM Workbench — unofficial fan-made Football Manager 27 and FM26 utilities, database usage guidelines, accuracy limitations, and external links.",
  alternates: { canonical: "/terms" },
  openGraph: {
    type: "website",
    url: `${siteUrl}/terms`,
    title: "Terms of Use | FM Workbench",
    description:
      "Terms of use for FM Workbench — unofficial fan-made FM27 and FM26 coaching calculators, databases, and guides.",
    images: [defaultOgImage]
  },
  twitter: {
    card: "summary_large_image",
    title: "Terms of Use | FM Workbench",
    description:
      "Terms of use for FM Workbench — unofficial fan-made FM27 and FM26 coaching calculators, databases, and guides.",
    images: [defaultOgImage.url]
  }
};

const LAST_UPDATED = "18 December 2026";

export default function TermsPage() {
  return (
    <div className="content-page">
      <div className="content-body">
        <h1>Terms of Use</h1>
        <p className="content-sub">Last updated: {LAST_UPDATED}</p>

        <h2>1. Acceptance of Terms</h2>
        <p>
          By accessing or using FM Workbench (fmworkbench.com), operated by the FM
          Workbench Team, you agree to be bound by these Terms of Use. If you do not
          agree with any part of these terms, please discontinue using the website.
        </p>
        <p>
          FM Workbench is provided free of charge as a fan-made set of planning tools,
          databases, and reference guides for Football Manager 27 (FM27) and Football
          Manager 26 (FM26). There are no user accounts, subscriptions, or paid tiers,
          and access may be updated or modified at any time as new game patches are
          released.
        </p>

        <h2>2. Unofficial Fan-Tool Status &amp; Intellectual Property</h2>
        <p>
          FM Workbench is an independent, unofficial resource. It is not affiliated
          with, endorsed by, sponsored by, or connected to Sports Interactive, SEGA, or
          the Football Manager franchise. Football Manager, FM26, FM27, club names, and
          related trademarks belong strictly to their respective rights holders.
        </p>
        <p>
          Original calculator implementations, interface layouts, editorial guides,
          written comparisons, and verification notes published on FM Workbench are
          maintained by the FM Workbench Team. You may share links to any tool or guide
          and reference individual results inside community posts, videos, or save
          write-ups with attribution back to fmworkbench.com. Automated scraping, bulk
          republishing of entire databases as competing directories, or commercial
          resale of site pages without prior permission is not allowed.
        </p>

        <h2>3. Accuracy, Estimates &amp; Save-State Differences</h2>
        <p>
          All star ratings, hiring checks, role fit scores, hidden-attribute ranges,
          wage figures, asking fees, and tactical presets are fan-made approximations or
          curated database snapshots compiled for Football Manager 27 (Patch 27.1) and
          FM26. Values shown on the site are never official Sports Interactive source
          data and should not be treated as guaranteed in-game outcomes.
        </p>
        <p>
          Actual figures in your save can vary based on database size, loaded leagues,
          active editor data files, dynamic Current or Potential Ability rolls, coach
          workload, club reputation, currency settings, and post-launch patches. Please
          review our <Link href="/methodology">Methodology page</Link> for a complete
          breakdown of verification limits and calibration tolerances.
        </p>

        <h2>4. Permitted Browser Use &amp; Optional Client Features</h2>
        <p>
          You agree to use FM Workbench lawfully and not to disrupt, overload, probe,
          or interfere with the static hosting infrastructure. Optional tools such as
          the clipboard table importer and screenshot OCR scanner run strictly inside
          your own browser memory; you are responsible for ensuring you have the right
          to inspect any screenshot or table you paste into your local session.
        </p>
        <p>
          Your theme preference, currency setting, bookmarked shortlists, and custom
          staff lists stay inside your browser&apos;s local storage as documented in our{" "}
          <Link href="/privacy">Privacy Policy</Link>. Clearing site data in your
          browser removes those records immediately.
        </p>

        <h2>5. Limitation of Liability, External Links &amp; Updates</h2>
        <p>
          FM Workbench is provided &quot;as is&quot; without warranties of any kind,
          express or implied, including uninterrupted availability or error-free data
          snapshots across future game updates. To the fullest extent permitted by law,
          the FM Workbench Team is not liable for indirect or incidental losses arising
          from reliance on site tools, guides, or third-party links.
        </p>
        <p>
          Pages may link to third-party resources such as Sports Interactive community
          forums, hosting documentation, or privacy controls. Those external sites are
          governed by their own terms and privacy policies. We may revise these Terms
          of Use periodically, and the date at the top of this page marks the latest
          published revision. For questions about these terms or data corrections, reach
          the FM Workbench Team via our <Link href="/contact">Contact page</Link> or
          email <a href="mailto:contact@fmworkbench.com">contact@fmworkbench.com</a>.
        </p>

        <Link href="/" className="content-back-link">← Back to the calculator</Link>
      </div>
    </div>
  );
}
