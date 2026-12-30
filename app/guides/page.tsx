import type { Metadata } from "next";
import Link from "next/link";
import { defaultOgImage, siteUrl } from "@/lib/siteMetadata";

const pageTitle = "FM27 & FM26 Guides, Data Studies & Reference | FM Workbench";
const pageDescription =
  "Read 10 verified FM27 & FM26 guides and data studies (Data: 27.1) on wonderkid PA brackets, Bosman calendars, club budgets, dual-phase roles, and mentoring.";
const canonicalUrl = `${siteUrl}/guides`;

export const metadata: Metadata = {
  title: "FM27 & FM26 Guides, Data Studies & Reference",
  description: pageDescription,
  alternates: { canonical: "/guides" },
  openGraph: {
    type: "website",
    url: canonicalUrl,
    siteName: "FM Workbench",
    title: pageTitle,
    description: pageDescription,
    images: [defaultOgImage]
  },
  twitter: {
    card: "summary_large_image",
    title: pageTitle,
    description: pageDescription,
    images: [defaultOgImage.url]
  }
};

export default function GuidesHubPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${canonicalUrl}#webpage`,
        url: canonicalUrl,
        name: pageTitle,
        description: pageDescription,
        isPartOf: { "@type": "WebSite", name: "FM Workbench", url: siteUrl },
        publisher: { "@type": "Organization", name: "FM Workbench", url: siteUrl }
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${canonicalUrl}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
          { "@type": "ListItem", position: 2, name: "Guides & Data Studies", item: canonicalUrl }
        ]
      }
    ]
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="content-page">
        <div className="content-body">
          <h1>FM27 &amp; FM26 Guides &amp; Data Studies</h1>
          <p className="content-sub">
            By the FM Workbench Team · FM27 Mechanics &amp; Data: 27.1 Studies
          </p>

          <p>
            Every guide on FM Workbench pairs verified Patch 27.1 database snapshots with
            repeatable save decisions rather than recycled general advice. Our datasets
            track 321 senior coaches, 91 U21 wonderkids, 82 free agents and expiring
            contracts, 55 Heads of Youth Development, scouts, and medical staff, 34
            2026–27 club save profiles (20 verified and 14 estimated starting budgets), and 79 dual-phase player roles verified inside
            the tactics creator.
          </p>
          <p>
            Use the three tracks below to move straight from recruitment research into
            the interactive calculators and searchable directories. All figures reflect
            the July 13, 2026 Patch 27.1 database start date unless explicitly noted
            otherwise, and none use invented composite percentages or unofficial source
            code claims.
          </p>

          <h2>Track 1 — Patch 27.1 Recruitment &amp; Club Rebuild Data Studies</h2>
          <p>
            Empirical breakdowns drawn directly from our structured Football Manager 27
            wonderkid, free-agent, and starting-budget datasets:
          </p>
          <ul className="guide-index">
            <li>
              <Link href="/fm27-wonderkid-bargains-pa-brackets-guide" className="guide-title">FM27 Wonderkid Bargains, Negative PA Brackets &amp; Fee-vs-Wage Study</Link>
              <span className="guide-desc">Breaks down all 91 tracked U21 prospects (6 zero-fee free agents, 34
              bargain targets up to £8M including 15 at or below £3.5M, 21 mid-tier assets
              spanning £8M–£55M, and 30 elite valuations),
              exposes why low weekly wages hide massive asking fees, and explains how
              30-point negative Potential Ability brackets roll at save creation.
              Pairs with <Link href="/fm27-wonderkids">Wonderkids &amp; Bargains (91)</Link> and{" "}
              <Link href="/fm27-ca-calculator">CA &amp; Meta Score Calculator</Link>.</span>
            </li>
            <li>
              <Link href="/fm27-bosman-expiring-contracts-calendar-guide" className="guide-title">FM27 Bosman &amp; Free-Agent Calendar Guide: Day-1, Dec 2026 &amp; June 2027</Link>
              <span className="guide-desc">Maps all 82 tracked unattached and expiring contracts across four signing
              windows (30 Day-1 seniors, 12 U23 free prospects, 10 December 2026 expiries,
              and 30 June 2027 Bosman stars), flagging retirement locks, opening-day
              injuries, MLS option caveats, and England&apos;s one-month domestic delay.
              Pairs with <Link href="/fm27-best-free-agents">Free Agents &amp; Bosman (82)</Link>.</span>
            </li>
            <li>
              <Link href="/fm27-day-one-club-rebuild-budgets-guide" className="guide-title">FM27 Day-1 Club Rebuild Guide: 2026–27 Budgets, PSR &amp; Tier Playbooks</Link>
              <span className="guide-desc">Compares all 34 curated 2026–27 save ideas across five budget playbooks
              from zero-budget climbs (£0 at Sheffield Wednesday, Leeds United, and Adana
              Demirspor) up to Arsenal&apos;s £152.7M war chest, detailing exact Day-1
              sequencing and stamina-matched tactical shapes. Pairs with{" "}
              <Link href="/fm27-teams-to-manage">Teams &amp; Save Ideas (34)</Link>.</span>
            </li>
          </ul>

          <h2>Track 2 — Dual-Phase Tactics, Roles &amp; Player Development</h2>
          <p>
            Guides explaining FM27&apos;s separated In-Possession and Out-of-Possession
            tactical engine and the hidden mental attributes governing long-term growth:
          </p>
          <ul className="guide-index">
            <li>
              <Link href="/fm27-in-out-of-possession-roles-guide" className="guide-title">FM27 Dual-Phase Roles Guide (In &amp; Out of Possession)</Link>
              <span className="guide-desc">Explains how FM27 replaces Defend, Support, and Attack duties with 40
              In-Possession and 39 Out-of-Possession roles, rest-defence shape locks, and
              position retraining pairings. Pairs with{" "}
              <Link href="/fm27-best-tactics">Best Tactics &amp; Shapes (8)</Link>,{" "}
              <Link href="/fm27-role-calculator">Player Role Fit</Link>, and{" "}
              <Link href="/fm27-ca-calculator">CA &amp; Meta Score Calculator</Link>.</span>
            </li>
            <li>
              <Link href="/fm27-player-personalities-mentoring-guide" className="guide-title">FM27 Personalities &amp; Mentoring Guide</Link>
              <span className="guide-desc">Shows how intersecting 40 visible Personality labels with Media Handling
              Styles isolates hidden Professionalism, Ambition, Pressure, and Temperament
              ranges on youth intake regens and veteran mentors. Pairs with{" "}
              <Link href="/fm27-personality-calculator">Personality Decoder</Link> and{" "}
              <Link href="/fm27-research-lab">Meta &amp; Training Guide</Link>.</span>
            </li>
          </ul>

          <h2>Track 3 — Backroom Staff, Star Ratings &amp; Verification Methodology</h2>
          <p>
            Reference documentation covering the nine training categories, non-coaching
            Key-attribute hiring checks, and how FM Workbench calibrates its models:
          </p>
          <ul className="guide-index">
            <li>
              <Link href="/fm27-free-agent-coaches-guide" className="guide-title">FM27 Free Agent Coaches &amp; Backroom Staff Guide</Link>
              <span className="guide-desc">Covers Day-1 zero-compensation specialist hires, GK/Fitness/Set Piece
              contract locks, and pre-season audit steps. Pairs with{" "}
              <Link href="/fm27-best-coaches">Best Coaches (321)</Link> and{" "}
              <Link href="/fm27-staff-optimizer">Auto-Assign Staff</Link>.</span>
            </li>
            <li>
              <Link href="/fm27-hoyd-youth-intake-scouting-guide" className="guide-title">FM27 HoYD, Scouting &amp; Medical Staff Guide</Link>
              <span className="guide-desc">Breaks down academy intake personality alignment, domestic versus roaming
              scout Adaptability rules, and single-key Physiotherapy and Sports Science
              checks. Pairs with{" "}
              <Link href="/fm27-best-hoyd-scouts-physios">HoYD, Scouts &amp; Physios (55)</Link>{" "}
              and <Link href="/fm27-staff-calculator">Staff Hiring Checker</Link>.</span>
            </li>
            <li>
              <Link href="/fm26-coach-star-ratings-guide" className="guide-title">FM27 &amp; FM26 Coach Star Ratings Guide</Link>
              <span className="guide-desc">Documents how half-star steps from 0.5★ to 5.0★ respond to coaching skill,
              mental support attributes, staff attribute development, assignment overlap, and coaching workload.</span>
            </li>
            <li>
              <Link href="/fm26-staff-attributes-explained" className="guide-title">Staff Attributes Explained (Word Bands to Coaching Roles)</Link>
              <span className="guide-desc">Defines all eight qualitative word bands (Unsuited through Elite) and
              explains why Tactical Knowledge contributes differently from Tactical.</span>
            </li>
            <li>
              <Link href="/methodology" className="guide-title">Methodology &amp; Calibration Standards</Link>
              <span className="guide-desc">Outlines the 12-attribute calculator structure, 50-coach calibration
              benchmarks, accuracy limits, and unofficial approximation disclosures.</span>
            </li>
          </ul>

          <h2>Editorial Standards &amp; Patch Maintenance</h2>
          <p>
            Every article and data study in this hub is written and maintained by the{" "}
            <strong>FM Workbench Team</strong>. When Football Manager patches alter
            budgets, player contract statuses, or tactical role locks, updates are logged
            on our <Link href="/about">About page</Link>. If you spot a discrepancy in
            your active save, review our <Link href="/terms">Terms of Use</Link> and
            report it via our <Link href="/contact">Contact page</Link>.
          </p>
          <p>
            FM Workbench is an unofficial fan-made resource and is not affiliated with,
            endorsed by, or sponsored by Sports Interactive, SEGA, or Football Manager.
          </p>

          <Link href="/" className="content-back-link">← Back to the calculator</Link>
        </div>
      </div>
    </>
  );
}
