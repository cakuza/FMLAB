import type { Metadata } from "next";
import Link from "next/link";
import { Fm27OptimizerClient } from "@/components/fm27/Fm27OptimizerClient";
import { siteName, siteUrl } from "@/lib/siteMetadata";

const pageTitle = "FM27 Staff Auto-Optimizer — Ctrl+P HTML 9-Role Assigner | FM Workbench";
const pageDescription =
  "Drop your Football Manager 27 or FM26 Ctrl+P (.html) staff export to automatically assign coaches across all 9 training categories for maximum star ratings and spot free-agent upgrades.";

export const metadata: Metadata = {
  title: { absolute: pageTitle },
  description: pageDescription,
  alternates: { canonical: "/fm27-staff-optimizer" },
  openGraph: {
    type: "website",
    url: "/fm27-staff-optimizer",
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

const structuredData = [
  {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "FM27 Staff Auto-Optimizer & Ctrl+P HTML Importer",
    applicationCategory: "GameApplication",
    operatingSystem: "Web",
    description: pageDescription,
    url: `${siteUrl}/fm27-staff-optimizer`,
    isAccessibleForFree: true,
    creator: { "@type": "Organization", name: siteName, url: siteUrl }
  },
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "FM Workbench", item: `${siteUrl}/` },
      { "@type": "ListItem", position: 2, name: "FM27 Auto-Assign Squad", item: `${siteUrl}/fm27-staff-optimizer` }
    ]
  }
];

export default function Fm27StaffOptimizerPage() {
  const seoFooter = (
    <footer className="iw-micro-foot">
      <p className="iw-micro-summary">
        Exact bipartite 9-role assignment solver for Football Manager 27 &amp; FM26 Ctrl+P (.html) exports — recruit missing specialists from our{" "}
        <Link href="/fm27-best-coaches">321 Best Coaches Database</Link> or test single profiles in the{" "}
        <Link href="/">FM27 Coach Calculator</Link>.
      </p>
      <div className="iw-micro-links">
        <nav aria-label="Footer navigation">
          <Link href="/">Coach Calculator</Link>
          <Link href="/fm27-best-coaches">Best Coaches (321)</Link>
          <Link href="/fm27-football-legends">Football Legends (92)</Link>
          <Link href="/fm27-staff-calculator">Scout &amp; HoYD Calc</Link>
          <Link href="/methodology">Methodology</Link>
          <Link href="/privacy">Privacy</Link>
        </nav>
        <span>Unofficial fan-made tool · Not affiliated with Sports Interactive or SEGA.</span>
      </div>
    </footer>
  );

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <Fm27OptimizerClient seoFooter={seoFooter} />
    </>
  );
}
