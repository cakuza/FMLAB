import type { Metadata } from "next";
import Link from "next/link";
import { defaultOgImage, siteUrl } from "@/lib/siteMetadata";

export const metadata: Metadata = {
  title: "About",
  description:
    "FM Workbench is an unofficial fan-made Football Manager 27 and FM26 coaching suite for estimating star ratings and scouting verified staff.",
  alternates: { canonical: "/about" },
  openGraph: {
    type: "website",
    url: `${siteUrl}/about`,
    title: "About | FM Workbench",
    description: "What FM Workbench is, why it exists, and what tools and guides it includes for FM27 and FM26.",
    images: [defaultOgImage]
  },
  twitter: {
    card: "summary_large_image",
    title: "About | FM Workbench",
    description: "What FM Workbench is, why it exists, and what tools and guides it includes for FM27 and FM26.",
    images: [defaultOgImage.url]
  }
};

export default function AboutPage() {
  return (
    <div className="content-page">
      <div className="content-body">
        <h1>About FM Workbench</h1>
        <p className="content-sub">Unofficial FM27 &amp; FM26 coaching utilities</p>

        <h2>What FM Workbench is</h2>
        <p>
          FM Workbench is an unofficial, fan-made collection of practical utilities for
          Football Manager 27 (FM27) and FM26 players. The site is built and maintained
          independently and has no affiliation with Sports Interactive, SEGA, or the
          Football Manager franchise.
        </p>

        <h2>Why it exists</h2>
        <p>
          Modern Football Manager editions display coach attributes using qualitative word
          bands such as Average, Good, Very Good, Outstanding, and Elite. This makes it
          harder to quickly compare coaches or know which assignment fits a coach best
          before committing wages or reassigning backroom staff.
        </p>
        <p>
          FM Workbench translates those word levels (or custom numeric ratings) into
          estimated assignment star ratings and pairs them with verified coaching databases
          so you can make faster, better-informed decisions in your save.
        </p>

        <h2>The FM27 Workspace Suite</h2>
        <p>
          FM Workbench provides thirteen integrated tools and databases alongside reference guides:
        </p>
        <ul>
          <li>
            <Link href="/">FM27 Coach Calculator</Link> — evaluate all nine training
            assignments (Attacking, Defending, and Possession Tactical/Technical, plus
            Goalkeeping, Fitness, and Set Pieces) from visible coach attributes or a pasted screenshot.
          </li>
          <li>
            <Link href="/fm27-best-coaches">FM27 Best Coaches (321)</Link> — scout verified
            4.0★–5.0★ specialists (including 95 free-agent coaches) with weekly/annual wages and 1-click search copy.
          </li>
          <li>
            <Link href="/fm27-best-hoyd-scouts-physios">Best HoYD, Scouts &amp; Physios (55)</Link> — filter
            verified Heads of Youth Development, Scouts, Physiotherapists, and Sports Scientists by FM27 word bands and free-agent availability.
          </li>
          <li>
            <Link href="/fm27-football-legends">FM27 Football Legends (32)</Link> — hire
            verified former players as signable first-team coaches in your backroom team.
          </li>
          <li>
            <Link href="/fm27-wonderkids">FM27 Wonderkids (91)</Link> — filter U21 wonderkids
            by budget tier, asking fee, Potential Ability ceiling, and tactical role template.
          </li>
          <li>
            <Link href="/fm27-best-free-agents">Free Agents &amp; Bosman (82)</Link> — browse
            82 unattached Day-1 free-agent players and 2026/27 expiring contracts with estimated wage bands.
          </li>
          <li>
            <Link href="/fm27-teams-to-manage">Teams &amp; Save Ideas (34)</Link> — explore
            34 2026–27 club storylines (fallen giants, youth factories &amp; war chests) with starting budgets, Day-1 checklists, and budget-matched targets.
          </li>
          <li>
            <Link href="/fm27-best-tactics">Best Tactics &amp; Shapes (8)</Link> — inspect
            dual-phase In-Possession &amp; Out-of-Possession formation pairs, pitch shift vectors, phase-split instruction tiles, and FM24→FM27 role conversions.
          </li>
          <li>
            <Link href="/fm27-staff-optimizer">Auto-Assign Staff</Link> — assign your club&apos;s
            senior coaches 1-to-1 across all nine training categories and spot free-agent upgrades.
          </li>
          <li>
            <Link href="/fm27-staff-calculator">Staff Hiring Checker</Link> — check
            Scouts, Heads of Youth Development, Physios, Sports Scientists, Analysts, and Loan Managers
            using FM27&apos;s highlighted Key attributes.
          </li>
          <li>
            <Link href="/fm27-personality-calculator">Personality Decoder</Link> — intersect
            player Personality and Media Handling Style to solve exact 1–20 hidden Professionalism,
            Ambition, and Pressure ranges.
          </li>
          <li>
            <Link href="/fm27-role-calculator">Player Role Fit</Link> — compare 1–20 Key and
            Preferable averages across all 40 In-Possession and 39 Out-of-Possession FM27 roles.
          </li>
          <li>
            <Link href="/fm27-research-lab">Meta &amp; Training Guide</Link> — browse published
            match-simulation attribute findings, FM27 Training Intensity bands, and the 4-Gauge
            Tactical Effectiveness troubleshooter.
          </li>
        </ul>
        <p>
          The coach calculator model uses 12 visible attributes with role-specific weights per
          assignment. <Link href="/methodology">Read the methodology</Link> for full details, or
          explore our in-depth editorial guides on{" "}
          <Link href="/fm27-free-agent-coaches-guide">Free Agent Coaches</Link>,{" "}
          <Link href="/fm27-player-personalities-mentoring-guide">Personalities &amp; Mentoring</Link>,{" "}
          <Link href="/fm27-in-out-of-possession-roles-guide">Dual-Phase Roles</Link>, and{" "}
          <Link href="/fm27-hoyd-youth-intake-scouting-guide">HoYD, Scouting &amp; Medical Staff</Link>.
        </p>

        <h2>Unofficial status</h2>
        <p>
          FM Workbench is entirely fan-made. It is not affiliated with, endorsed by,
          sponsored by, or connected to Sports Interactive, SEGA, or Football Manager.
          The formula is a fan-made approximation, not derived from any official source
          code or documentation. All Football Manager trademarks belong to their
          respective owners.
        </p>

        <Link href="/" className="content-back-link">← Back to the calculator</Link>
      </div>
    </div>
  );
}
