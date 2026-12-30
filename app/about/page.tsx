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

        <h2>Who Builds FM Workbench</h2>
        <p>
          FM Workbench is built, researched, and maintained by the{" "}
          <strong>FM Workbench Team</strong>, a group of long-time Football Manager
          players who started the project in <strong>June 2026</strong> after growing
          frustrated by having to cross-check word-band coach attributes manually across
          spreadsheets and forum posts.
        </p>
        <p>
          Every calculator, staff shortlist, wonderkid profile, free-agent snapshot, and
          tactical pair on the site is designed around practical Day-1 and season-to-season
          save decisions — not generic summaries. The site is free to use with no accounts,
          no paywalls, and no server-side storage of your save data.
        </p>

        <h2>What FM Workbench is</h2>
        <p>
          FM Workbench is an unofficial, fan-made collection of practical utilities for
          Football Manager 27 (FM27) and FM26 players. The site is built and maintained
          independently by the FM Workbench Team and has no affiliation with Sports
          Interactive, SEGA, or the Football Manager franchise.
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
          FM Workbench provides fourteen integrated tools and databases alongside reference guides:
        </p>
        <ul>
          <li>
            <Link href="/">FM27 Coach Calculator</Link> — evaluate all nine training
            assignments (Attacking, Defending, and Possession Tactical/Technical, plus
            Goalkeeping, Fitness, and Set Pieces) from visible coach attributes or a pasted screenshot.
          </li>
          <li>
            <Link href="/fm27-best-coaches">FM27 Best Coaches (321)</Link> — scout verified
            4.0★–5.0★ specialists (including 89 free-agent coaches) with weekly/annual wages and 1-click search copy.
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
            <Link href="/fm27-ca-calculator">CA &amp; Meta Score Calculator</Link> — compare
            Estimated Current Ability (1–200), Weak-Foot and extra-position CA overhead, and
            non-linear 1–100 Match-Engine Meta Score side by side.
          </li>
          <li>
            <Link href="/fm27-research-lab">Meta &amp; Training Guide</Link> — browse published
            match-simulation attribute findings, interactive Weekly Training injury/set-piece
            guardrails, the 4-Gauge Tactical Effectiveness troubleshooter, and the downloadable
            AI Co-Manager Knowledge Pack.
          </li>
        </ul>
        <p>
          The coach calculator model uses 12 visible attributes with role-specific weights per
          assignment. <Link href="/methodology">Read the methodology</Link> for full details,
          browse the complete <Link href="/guides">Guides &amp; Data Studies hub (10)</Link>, or
          jump directly to our Data: 27.1 studies on{" "}
          <Link href="/fm27-wonderkid-bargains-pa-brackets-guide">Wonderkid Bargains &amp; PA Brackets</Link>,{" "}
          <Link href="/fm27-bosman-expiring-contracts-calendar-guide">Bosman &amp; Free-Agent Calendars</Link>, and{" "}
          <Link href="/fm27-day-one-club-rebuild-budgets-guide">Day-1 Club Rebuild Budgets</Link>{" "}
          alongside our guides on{" "}
          <Link href="/fm27-free-agent-coaches-guide">Free Agent Coaches</Link>,{" "}
          <Link href="/fm27-player-personalities-mentoring-guide">Personalities &amp; Mentoring</Link>,{" "}
          <Link href="/fm27-in-out-of-possession-roles-guide">Dual-Phase Roles</Link>, and{" "}
          <Link href="/fm27-hoyd-youth-intake-scouting-guide">HoYD, Scouting &amp; Medical Staff</Link>.
        </p>

        <h2>In-Game Verification &amp; Data Curation Standards</h2>
        <p>
          Rather than recycling unverified forum rumors or invented percentage scores, the
          FM Workbench Team cross-checks tool outputs and database entries against live
          saves running <strong>Football Manager 27 (Patch 27.2 mechanics; player, staff &amp; budget directories: Data 27.1)</strong>{" "}
          and FM26:
        </p>
        <ul>
          <li>
            <strong>50-coach calibration check:</strong> Calculator outputs across all
            nine training assignments are benchmarked against 50 in-game coach profiles
            spanning lower-league Unsuited/Reasonable staff through Elite European
            specialists so boundary rounding stays predictable.
          </li>
          <li>
            <strong>Dual-phase role lock verification:</strong> All 40 In-Possession and
            39 Out-of-Possession roles and their Key/Preferable attribute highlights are
            verified directly inside the FM27 Patch 27.2 tactics creator.
          </li>
          <li>
            <strong>Honest database caveats:</strong> Dynamic Potential Ability players,
            retiring Day-1 free agents, and newly promoted club budgets are labelled with
            patch-date context so you know where save-to-save randomness applies.
          </li>
        </ul>

        <h2>2026 Release &amp; Maintenance Log</h2>
        <ul>
          <li>
            <strong>June 2026:</strong> Launched FM Workbench with the core FM26 9-role
            Coach Star Rating Calculator, Methodology documentation, and attribute guides.
          </li>
          <li>
            <strong>November 2026:</strong> Upgraded the workspace for FM27 with Auto-Assign
            Staff, Staff Hiring Checker, Personality Decoder, Player Role Fit (79 dual-phase
            roles), and local browser screenshot OCR.
          </li>
          <li>
            <strong>Early December 2026:</strong> Added the verified 321 Best Coaches,
            55 HoYD/Scouts/Physios, 32 Football Legends, 91 Wonderkids, and 82 Free Agents
            &amp; Bosman directories alongside four in-depth FM27 guides.
          </li>
          <li>
            <strong>Mid December 2026:</strong> Shipped 34 Teams &amp; Save Ideas, 8
            dual-phase Best Tactics &amp; Shapes with pitch shift vectors, EUR/GBP/USD
            conversion, Terms of Use, and expanded visible on-page methodology notes on
            every tool and database route.
          </li>
          <li>
            <strong>Late December 2026 (Patch 27.2):</strong> Launched the{" "}
            <Link href="/fm27-ca-calculator">FM27 CA &amp; Meta Score Calculator</Link>,
            embedded the interactive 3-player Mentoring Group &amp; Player Trait Risk
            Checker, added interactive Weekly Training schedule guardrails, and published
            the downloadable Patch 27.2 AI Co-Manager reference pack.
          </li>
        </ul>

        <h2>Unofficial status</h2>
        <p>
          FM Workbench is entirely fan-made by the FM Workbench Team. It is not affiliated
          with, endorsed by, sponsored by, or connected to Sports Interactive, SEGA, or
          Football Manager. The formula is a fan-made approximation, not derived from any
          official source code or documentation. All Football Manager trademarks belong to
          their respective owners. Read our <Link href="/terms">Terms of Use</Link> and{" "}
          <Link href="/privacy">Privacy Policy</Link> for usage and data disclosures.
        </p>

        <Link href="/" className="content-back-link">← Back to the calculator</Link>
      </div>
    </div>
  );
}
