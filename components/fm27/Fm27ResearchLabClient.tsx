"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Fm27QuickStart, Fm27Shell, safeReadPrefs, safeWritePrefs } from "./Fm27Shell";

type StudyTab = "elasticity" | "training" | "effectiveness";
type PosFilter = "squad" | "st" | "am" | "wb" | "cb" | "dm" | "gk";

interface ElasticityRow {
  attr: string;
  ptsPer38: Record<Exclude<PosFilter, "gk">, number>;
  curveNote: string;
  isSituational?: boolean;
}

interface RoleTypeGuide {
  title: string;
  examples: string;
  mustHave: string;
  note: string;
}

const POSITION_ROLE_TYPES: Record<PosFilter, RoleTypeGuide[]> = {
  squad: [
    {
      title: "High-Press / Transition XI",
      examples: "4-2-3-1 / 4-3-3 Gegenpress",
      mustHave: "Acceleration, Pace, Stamina, Anticipation",
      note: "Fast recovery speed & Stamina win the ball higher and generate markedly more open-play chances."
    },
    {
      title: "Set-Piece & Cross-Heavy XI",
      examples: "3-4-2-1 / Wing-Play",
      mustHave: "Jumping Reach (16+), Strength, Crossing, Bravery",
      note: "Jumping Reach from 16 → 20 snowballs aerial goal difference at both ends of the pitch."
    },
    {
      title: "Patient Possession XI",
      examples: "3-2-4-1 / Control Possession",
      mustHave: "First Touch, Dribbling, Anticipation, Concentration, Agility",
      note: "Even in possession tactics, Dribbling + Agility beat press traps better than slow 18-Passing midfielders."
    }
  ],
  st: [
    {
      title: "1. Speed / Run-in-Behind Striker",
      examples: "Channel Forward · Advanced Forward · Poacher",
      mustHave: "Acceleration, Pace, Off The Ball, Anticipation, Composure",
      note: "Separates from defenders to get far more 1-on-1 shots — Pace beats high Finishing every time here."
    },
    {
      title: "2. Aerial / Hold-Up Striker",
      examples: "Target Forward · Physical Centre Forward",
      mustHave: "Jumping Reach (16+), Strength, Heading, Bravery, Balance",
      note: "Works great even with 12–13 Pace if fed crosses and set pieces; 17+ Jumping Reach dominates CBs."
    },
    {
      title: "3. Link-Up / Dropping Striker",
      examples: "False Nine · Deep-Lying Forward",
      mustHave: "First Touch, Passing, Vision, Decisions, Balance, Dribbling",
      note: "Drags centre-backs out so fast Inside Forwards / Second Strikers score behind him."
    }
  ],
  am: [
    {
      title: "1. Goal-Scoring Wide Forward",
      examples: "Inside Forward · Wide Forward · Second Striker",
      mustHave: "Acceleration, Pace, Dribbling, Off The Ball, Agility",
      note: "Cuts inside onto through-balls; speed + Dribbling create far more goals than Long Shots."
    },
    {
      title: "2. Touchline Byline Winger",
      examples: "Winger · Wide Midfielder",
      mustHave: "Pace, Acceleration, Dribbling, Crossing, Stamina",
      note: "Beats the full-back to the byline to feed low cutbacks or far-post headers to a Target Forward."
    },
    {
      title: "3. Central #10 Creator",
      examples: "Advanced Playmaker · Free Role · Channel Midfielder",
      mustHave: "First Touch, Technique, Vision, Passing, Agility, Flair",
      note: "Needs Agility & Balance to turn in tight half-spaces before playing the final pass."
    }
  ],
  wb: [
    {
      title: "1. Overlapping Flank Runner",
      examples: "Wing-Back · Advanced Wing-Back",
      mustHave: "Pace, Acceleration, Stamina, Work Rate, Crossing",
      note: "Covers the entire flank for 90 minutes — Stamina 15+ is mandatory so Pace doesn't collapse after 65'."
    },
    {
      title: "2. Inverted Midfield Creator",
      examples: "Playmaking Wing-Back · Inside Wing-Back",
      mustHave: "Passing, First Touch, Decisions, Composure, Tackling, Vision",
      note: "Steps into DM alongside your #6 during build-up to stop counter-attacks and switch play."
    },
    {
      title: "3. Back-Three Stay-Home Defender",
      examples: "Inside Full-Back · Holding Full-Back",
      mustHave: "Tackling, Marking, Positioning, Jumping Reach, Strength, Pace",
      note: "Tucks in as a 3rd Centre-Back when your opposite Wing-Back bombs forward."
    }
  ],
  cb: [
    {
      title: "1. High-Line Recovery Defender",
      examples: "Covering Centre-Back · Wide Centre-Back",
      mustHave: "Pace (15+), Acceleration, Anticipation, Jumping Reach, Tackling",
      note: "Essential if you press high — slow 11-Pace defenders get destroyed by balls over the top."
    },
    {
      title: "2. Build-Up Progressive Defender",
      examples: "Ball-Playing Centre-Back · Advanced CB · Overlapping CB",
      mustHave: "Jumping Reach, Pace, Passing, Composure, First Touch, Vision",
      note: "Breaks the first press line; still prioritize Jumping Reach & Pace first so he doesn't leak goals."
    },
    {
      title: "3. Low-Block Box Dominator",
      examples: "No-Nonsense CB · Stopping Centre-Back",
      mustHave: "Jumping Reach (17+), Strength, Heading, Bravery, Positioning",
      note: "In deep defensive blocks with no space behind, aerial reach + Strength clear every cross."
    }
  ],
  dm: [
    {
      title: "1. Defensive Shield / Destroyer",
      examples: "Screening DM · Dropping DM · Half-Back",
      mustHave: "Positioning, Anticipation, Concentration, Tackling, Strength, Stamina",
      note: "Sits in front of your CBs to block central cutbacks and protect transitions."
    },
    {
      title: "2. Tempo Controller (#6)",
      examples: "Deep-Lying Playmaker · Midfield Playmaker",
      mustHave: "First Touch, Passing, Composure, Decisions, Vision, Positioning",
      note: "Recycles possession cleanly; pair him with an athletic ball-winner or Inside Wing-Back."
    },
    {
      title: "3. Two-Way Engine (#8)",
      examples: "Box-to-Box Midfielder · Pressing CM · Wide CM",
      mustHave: "Stamina, Acceleration, Pace, Work Rate (13+), Off The Ball, Tackling",
      note: "Arrives late in the box and tracks runners back — physical athleticism carries this role."
    }
  ],
  gk: [
    {
      title: "1. High-Line Sweeper Keeper",
      examples: "Sweeper Keeper (OOP)",
      mustHave: "Agility, Reflexes, One on Ones, Anticipation, Acceleration",
      note: "Rushes off his line to sweep through-balls behind a high defensive block."
    },
    {
      title: "2. Press-Resistant Build-Up Keeper",
      examples: "Ball-Playing Goalkeeper (IP)",
      mustHave: "Agility, Reflexes, Kicking, Composure, Passing, First Touch",
      note: "Acts as an extra defender in build-up; never sacrifice Agility & Reflexes for Passing alone."
    },
    {
      title: "3. Classic Penalty-Box Shot Stopper",
      examples: "Line-Holding Keeper · Goalkeeper",
      mustHave: "Agility, Reflexes, Aerial Reach, Handling, Command of Area",
      note: "Ideal behind a low/mid block facing frequent crosses and set pieces."
    }
  ]
};

const OUTFIELD_ELASTICITY: ElasticityRow[] = [
  {
    attr: "Acceleration",
    ptsPer38: { squad: 2.58, st: 0.48, am: 0.21, wb: 0.24, cb: 0.24, dm: 0.17 },
    curveNote: "First-step burst — wins loose balls and separates from markers across every position"
  },
  {
    attr: "Pace",
    ptsPer38: { squad: 2.36, st: 0.60, am: 0.29, wb: 0.29, cb: 0.15, dm: 0.08 },
    curveNote: "Top speed — #1 point winner for run-in-behind Strikers, Wingers & Wing-Backs"
  },
  {
    attr: "Strength",
    ptsPer38: { squad: 1.37, st: 0.14, am: 0.18, wb: 0.11, cb: 0.04, dm: 0.04 },
    curveNote: "Wins shoulder-to-shoulder duels and holds off defenders while shooting"
  },
  {
    attr: "Jumping Reach",
    ptsPer38: { squad: 1.33, st: 0.49, am: 0.04, wb: 0.09, cb: 0.25, dm: 0.05 },
    curveNote: "Dominates corners, crosses & Target Forward headers (huge leap from 16 → 20)"
  },
  {
    attr: "Stamina",
    ptsPer38: { squad: 1.29, st: 0.25, am: 0.13, wb: 0.19, cb: 0.10, dm: 0.06 },
    curveNote: "Prevents speed & tackling drop-off after minute 65"
  },
  {
    attr: "Anticipation",
    ptsPer38: { squad: 0.91, st: 0.14, am: 0.11, wb: 0.14, cb: 0.07, dm: 0.06 },
    curveNote: "#1 mental attribute — reacts earliest to rebounds, crosses & through-balls"
  },
  {
    attr: "Concentration",
    ptsPer38: { squad: 0.89, st: 0.09, am: 0.08, wb: 0.12, cb: 0.09, dm: 0.06 },
    curveNote: "Cuts down late-match defensive mistakes after minute 75"
  },
  {
    attr: "Dribbling",
    ptsPer38: { squad: 0.88, st: 0.34, am: 0.24, wb: 0.22, cb: 0.03, dm: 0.05 },
    curveNote: "#1 technical attribute — carries the ball past markers to open cutback lanes"
  },
  {
    attr: "Work Rate",
    ptsPer38: { squad: 0.65, st: 0.08, am: 0.09, wb: 0.10, cb: 0.04, dm: 0.07 },
    curveNote: "Reaching 12–13 matters a lot; going from 14 → 20 adds minimal extra impact"
  },
  {
    attr: "Balance",
    ptsPer38: { squad: 0.62, st: 0.15, am: 0.11, wb: 0.09, cb: 0.05, dm: 0.05 },
    curveNote: "Keeps dribblers and Target Forwards upright under physical contact"
  },
  {
    attr: "Finishing",
    ptsPer38: { squad: 0.55, st: 0.16, am: 0.08, wb: 0.03, cb: 0.01, dm: 0.02 },
    curveNote: "Helpful tie-breaker, but a fast striker with 13 Finishing outscores a slow striker with 18 Finishing"
  },
  {
    attr: "Agility",
    ptsPer38: { squad: 0.34, st: 0.13, am: 0.10, wb: 0.08, cb: 0.03, dm: 0.03 },
    curveNote: "Sharp turning speed in tight spaces (#1 must-have stat on Goalkeepers!)"
  },
  {
    attr: "Off The Ball",
    ptsPer38: { squad: 0.33, st: 0.11, am: 0.08, wb: 0.05, cb: 0.00, dm: 0.02 },
    curveNote: "Finds channels behind the line — pairs best with high Acceleration & Pace"
  },
  // Situational / role-specific attributes (prioritize on Playmakers / False Nines after physical floor is met)
  {
    attr: "Passing",
    isSituational: true,
    ptsPer38: { squad: 0.31, st: 0.03, am: 0.09, wb: 0.06, cb: 0.03, dm: 0.05 },
    curveNote: "Key on Playmakers & False 9s; inflates wage if bought without physical athleticism"
  },
  {
    attr: "Vision",
    isSituational: true,
    ptsPer38: { squad: 0.28, st: 0.04, am: 0.08, wb: 0.04, cb: 0.01, dm: 0.04 },
    curveNote: "Valuable on #10s & Deep-Lying Playmakers, minor standalone impact elsewhere"
  },
  {
    attr: "Decisions",
    isSituational: true,
    ptsPer38: { squad: 0.26, st: 0.04, am: 0.05, wb: 0.04, cb: 0.04, dm: 0.04 },
    curveNote: "Consumes substantial Current Ability budget for modest isolated match impact"
  },
  {
    attr: "Marking",
    isSituational: true,
    ptsPer38: { squad: 0.24, st: 0.00, am: 0.01, wb: 0.05, cb: 0.08, dm: 0.05 },
    curveNote: "Pace + Jumping Reach stop far more goals than 18 Marking with 11 Pace"
  },
  {
    attr: "Flair",
    isSituational: true,
    ptsPer38: { squad: 0.19, st: 0.05, am: 0.06, wb: 0.04, cb: 0.00, dm: 0.00 },
    curveNote: "Creative unpredictability — needs Dribbling & Agility to produce end product"
  }
];

const GK_ELASTICITY: { attr: string; tier: "S-Tier" | "A-Tier" | "B-Tier"; pts: number; note: string }[] = [
  { attr: "Agility", tier: "S-Tier", pts: 0.67, note: "#1 Goalkeeper attribute — dive speed & second-save recovery" },
  { attr: "Reflexes", tier: "S-Tier", pts: 0.63, note: "Close-range shot-stopping & 1-on-1 reaction saves" },
  { attr: "Aerial Reach", tier: "A-Tier", pts: 0.37, note: "Claiming high crosses & corner kicks cleanly" },
  { attr: "Concentration", tier: "A-Tier", pts: 0.25, note: "Avoids costly blunders in quiet matches" },
  { attr: "Command of Area", tier: "B-Tier", pts: 0.21, note: "Organizes six-yard box & defensive line" },
  { attr: "Handling", tier: "B-Tier", pts: 0.19, note: "Holds shots cleanly instead of parrying rebounds to strikers" }
];

function barStatusLabel(val: number): string {
  if (val < 35) return "Low / Unfamiliar";
  if (val < 55) return "Developing";
  if (val < 70) return "Solid";
  return "Strong / Fluid";
}

export function Fm27ResearchLabClient({ seoFooter }: { seoFooter: React.ReactNode }) {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [tab, setTab] = useState<StudyTab>("elasticity");
  const [posFilter, setPosFilter] = useState<PosFilter>("st");
  const [showTraps, setShowTraps] = useState<boolean>(false);

  // Interactive FM27 4-Bar Tactical Effectiveness Checklist state
  const [tuBar, setTuBar] = useState<number>(44);
  const [buyInBar, setBuyInBar] = useState<number>(62);
  const [nextMatchBar, setNextMatchBar] = useState<number>(48);
  const [abilityBar, setAbilityBar] = useState<number>(72);
  const [matchesPlayed, setMatchesPlayed] = useState<number>(4);

  useEffect(() => {
    const prefs = safeReadPrefs();
    if (prefs.theme === "light") setTheme("light");
  }, []);

  const sortedOutfield = useMemo(() => {
    if (posFilter === "gk") return [];
    const base = showTraps
      ? OUTFIELD_ELASTICITY
      : OUTFIELD_ELASTICITY.filter((r) => !r.isSituational);
    return [...base].sort((a, b) => b.ptsPer38[posFilter] - a.ptsPer38[posFilter]);
  }, [posFilter, showTraps]);

  const teDiagnostic = useMemo(() => {
    const actions: { priority: string; title: string; detail: string }[] = [];
    if (tuBar < 55) {
      actions.push({
        priority: "FIX #1 · TACTICAL UNDERSTANDING",
        title: "Build Tactical Understanding Before Tweaking Anything Else",
        detail:
          matchesPlayed < 8
            ? `Only ${matchesPlayed} matches played in this tactic — schedule 2× Match Practice sessions per week and keep the same In/Out-of-Possession shape while familiarity builds.`
            : "Frequent formation or instruction changes are resetting familiarity. Keep 1 consistent shape for 4–5 straight matches."
      });
    }
    if (nextMatchBar < 65) {
      actions.push({
        priority: "FIX #2 · NEXT MATCH INFO (ZERO FATIGUE)",
        title: "Hire a Stronger Performance Analyst",
        detail:
          "Next Match Info comes from your Performance Analyst (Analyzing Data + Tactical Knowledge) and scout opposition reports — match-day preparation with zero physical tiredness."
      });
    }
    if (buyInBar < 65) {
      actions.push({
        priority: "FIX #3 · PLAYER BUY-IN",
        title: "Build Dressing-Room Backing & Praise Training",
        detail:
          "Player Buy-In reflects squad morale, captain support, and manager reputation. Praise players training at 7.75+ weekly to lift morale fast."
      });
    }
    if (abilityBar < 65) {
      actions.push({
        priority: "FIX #4 · PLAYER ABILITY / ROLE FIT",
        title: "Simplify Roles to Match Your Squad's Actual Stats",
        detail:
          "Avoid assigning Playmaking Wing-Back or Ball-Playing GK to lower-league players lacking Passing & Composure — switch to simpler roles."
      });
    }
    if (actions.length === 0) {
      actions.push({
        priority: "READY FOR MATCHDAY",
        title: "All 4 Tactical Effectiveness Bars Are Healthy",
        detail:
          "Once Tactical Understanding is Fluid (~70%+), shift weekly training away from extra tactical sessions toward Quickness, Attacking Movement, and Rest."
      });
    }
    return actions;
  }, [tuBar, buyInBar, nextMatchBar, abilityBar, matchesPlayed]);

  const readinessState =
    tuBar < 55 ? "Needs Pre-Match Fix" : tuBar >= 68 && buyInBar >= 60 ? "Match-Ready" : "Developing";

  return (
    <Fm27Shell activeNav="research" theme={theme} seoFooter={seoFooter}>
      <header className="iw-top-bar">
        <div className="iw-h1-wrap">
          <h1 className="iw-h1">FM27 Meta Attributes &amp; Training Guide</h1>
          <span className="iw-h1-sub">
            Role-by-role recruitment priorities, weekly training &amp; 4-bar tactic check
          </span>
        </div>

        <div className="iw-pill-toggles">
          <div className="iw-soft-seg" role="group" aria-label="Theme">
            <button
              type="button"
              className={theme === "dark" ? "is-active" : ""}
              onClick={() => {
                setTheme("dark");
                safeWritePrefs({ theme: "dark" });
              }}
            >
              Dark
            </button>
            <button
              type="button"
              className={theme === "light" ? "is-active" : ""}
              onClick={() => {
                setTheme("light");
                safeWritePrefs({ theme: "light" });
              }}
            >
              Light
            </button>
          </div>
        </div>
      </header>

      <Fm27QuickStart
        steps={[
          "Pick a Position below (Striker, CB, WB...) to compare role types",
          "Check which attributes win matches vs role-specific stats",
          "Switch tabs for the 2-session Training setup or 4-Bar Tactic check"
        ]}
      />

      {/* 3 Single-Row Accessible Study Tabs (modern-web-guidance tabs Strategy 1) */}
      <section className="iw-smart-bar" aria-label="Research lab sections">
        <div className="iw-chips" role="tablist" aria-label="Meta and training guide sections">
          <button
            type="button"
            role="tab"
            aria-selected={tab === "elasticity"}
            className={`iw-chip ${tab === "elasticity" ? "is-active" : ""}`}
            onClick={(e) => {
              setTab("elasticity");
              e.currentTarget.scrollIntoView({ block: "nearest", inline: "nearest" });
            }}
          >
            <span>1. Stats by Role</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "training"}
            className={`iw-chip ${tab === "training" ? "is-active" : ""}`}
            onClick={(e) => {
              setTab("training");
              e.currentTarget.scrollIntoView({ block: "nearest", inline: "nearest" });
            }}
          >
            <span>2. Weekly Training</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "effectiveness"}
            className={`iw-chip ${tab === "effectiveness" ? "is-active" : ""}`}
            onClick={(e) => {
              setTab("effectiveness");
              e.currentTarget.scrollIntoView({ block: "nearest", inline: "nearest" });
            }}
          >
            <span>3. 4-Bar Check</span>
          </button>
        </div>
      </section>

      {tab === "elasticity" && (
        <div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
            <div className="iw-chips">
              <span style={{ fontSize: 12, color: "var(--ink-3)" }}>Position:</span>
              {(
                [
                  { id: "st", label: "Striker (ST)" },
                  { id: "am", label: "Winger / AM" },
                  { id: "wb", label: "Full-Back / WB" },
                  { id: "cb", label: "Centre-Back (CB)" },
                  { id: "dm", label: "DM / CM" },
                  { id: "gk", label: "Goalkeeper (GK)" },
                  { id: "squad", label: "Whole Squad" }
                ] as { id: PosFilter; label: string }[]
              ).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className={`iw-mini-filter ${posFilter === p.id ? "is-active" : ""}`}
                  onClick={() => setPosFilter(p.id)}
                >
                  {p.label}
                </button>
              ))}
            </div>

            {posFilter !== "gk" && (
              <button
                type="button"
                className={`iw-chip ${showTraps ? "is-active" : ""}`}
                onClick={() => setShowTraps((v) => !v)}
              >
                <span>
                  {showTraps
                    ? "✓ Showing Role-Specific Stats"
                    : "+ Show Role-Specific Stats (Passing, Vision...)"}
                </span>
              </button>
            )}
          </div>

          {/* Role-Type Breakdown Cards */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
              gap: 10,
              marginBottom: 16
            }}
          >
            {POSITION_ROLE_TYPES[posFilter].map((rt) => (
              <div key={rt.title} className="iw-kpi-card" style={{ padding: "13px 15px" }}>
                <div style={{ fontSize: 13.5, fontWeight: 600, color: "var(--ink-1)" }}>{rt.title}</div>
                <div style={{ fontSize: 11.5, color: "var(--accent-ink)", fontWeight: 600, marginTop: 2 }}>
                  {rt.examples}
                </div>
                <div style={{ fontSize: 12, color: "var(--ink-1)", marginTop: 7 }}>
                  <strong>Prioritize:</strong> {rt.mustHave}
                </div>
                <p style={{ fontSize: 12, color: "var(--ink-3)", margin: "5px 0 0", lineHeight: 1.45 }}>
                  {rt.note}
                </p>
              </div>
            ))}
          </div>

          <div className="iw-sec-head">
            <h2 className="iw-sec-title">
              League Points Gained per +5 Attribute Increase (38-Match Sims · <code>Fm-Match-Lab</code>, <code>FM-Arena</code> &amp; <code>PlayGM</code>)
            </h2>
            <Link
              href="/fm27-role-calculator"
              style={{ fontSize: 12, fontWeight: 600, color: "var(--accent-ink)", textDecoration: "none" }}
            >
              Test a specific player in Role Fit →
            </Link>
          </div>

          {posFilter === "gk" ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {GK_ELASTICITY.map((row) => (
                <div key={row.attr} className="iw-research-row">
                  <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 195 }}>
                    <span className="iw-best-mini">{row.tier}</span>
                    <strong style={{ fontSize: 13.5 }}>{row.attr}</strong>
                  </div>
                  <div style={{ flex: 1, minWidth: 160 }}>
                    <div className="iw-bar-track">
                      <div
                        className="iw-bar-fill"
                        style={{ width: `${Math.round((row.pts / 0.7) * 100)}%` }}
                      />
                    </div>
                    <div style={{ fontSize: 11.5, color: "var(--ink-3)", marginTop: 3 }}>{row.note}</div>
                  </div>
                  <strong className="tabular" style={{ fontSize: 13.5, color: "var(--accent-ink)", minWidth: 96, textAlign: "right" }}>
                    +{row.pts.toFixed(2)} pts/yr
                  </strong>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {sortedOutfield.map((row, idx) => {
                const val = row.ptsPer38[posFilter];
                const maxScale = posFilter === "squad" ? 2.65 : 0.65;
                const pct = Math.min(100, Math.max(4, Math.round((val / maxScale) * 100)));
                const dynTier = row.isSituational
                  ? "Role-Specific"
                  : idx < 2
                  ? "S-Tier"
                  : idx < 7
                  ? "A-Tier"
                  : "B-Tier";
                return (
                  <div key={row.attr} className="iw-research-row">
                    <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 195 }}>
                      <span
                        className="iw-best-mini"
                        style={{
                          background:
                            dynTier === "S-Tier"
                              ? "var(--accent)"
                              : dynTier === "A-Tier"
                              ? "var(--accent-soft)"
                              : dynTier === "Role-Specific"
                              ? "var(--supp-soft)"
                              : "var(--bg-pill)",
                          color:
                            dynTier === "S-Tier"
                              ? "#fff"
                              : dynTier === "A-Tier"
                              ? "var(--accent-ink)"
                              : dynTier === "Role-Specific"
                              ? "var(--supp-ink)"
                              : "var(--ink-3)"
                        }}
                      >
                        {dynTier}
                      </span>
                      <strong style={{ fontSize: 13.5 }}>{row.attr}</strong>
                    </div>

                    <div style={{ flex: 1, minWidth: 160 }}>
                      <div className="iw-bar-track">
                        <div
                          className={`iw-bar-fill ${row.isSituational ? "is-muted" : ""}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <div style={{ fontSize: 11.5, color: "var(--ink-3)", marginTop: 3 }}>
                        {row.curveNote}
                      </div>
                    </div>

                    <strong
                      className="tabular"
                      style={{
                        fontSize: 13.5,
                        color: row.isSituational
                          ? "var(--ink-3)"
                          : val >= (posFilter === "squad" ? 1.2 : 0.22)
                          ? "var(--accent-ink)"
                          : "var(--ink-2)",
                        minWidth: 96,
                        textAlign: "right"
                      }}
                    >
                      +{val.toFixed(2)} pts/yr
                    </strong>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {tab === "training" && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))", gap: 12 }}>
          <div className="iw-kpi-card">
            <span className="iw-kpi-lbl">Rule 1 · Less Is More</span>
            <strong className="iw-kpi-val" style={{ fontSize: 16 }}>
              2 Key Sessions (Quickness / Match Practice) + Rest Beats Full Calendars
            </strong>
            <p className="iw-kpi-sub" style={{ marginTop: 6 }}>
              Packing 3 sessions every day drains condition and causes muscle tears without faster growth. Schedule 2 high-impact sessions surrounded by <strong>Rest</strong> and <strong>Recovery</strong> sessions.
            </p>
          </div>

          <div className="iw-kpi-card">
            <span className="iw-kpi-lbl">Rule 2 · Hidden Decimals</span>
            <strong className="iw-kpi-val" style={{ fontSize: 16 }}>
              Attributes Are Stored as Decimals (e.g. 13.4 → 13.6 Shows &ldquo;14&rdquo;)
            </strong>
            <p className="iw-kpi-sub" style={{ marginTop: 6 }}>
              Don&apos;t panic when training arrows turn flat for a month — players develop along decimal steps, and growth naturally slows down once a player approaches his Potential ceiling.
            </p>
          </div>

          <div className="iw-kpi-card">
            <span className="iw-kpi-lbl">Rule 3 · When to Loan Wonderkids</span>
            <strong className="iw-kpi-val" style={{ fontSize: 16 }}>
              Under-18: Keep in Academy · Age 18+: Needs 25+ Starts
            </strong>
            <p className="iw-kpi-sub" style={{ marginTop: 6 }}>
              15–17 year olds grow best at your club under 4.5★+ <Link href="/" style={{ color: "var(--accent-ink)" }}>Coaches</Link> and high{" "}
              <Link href="/fm27-personality-calculator" style={{ color: "var(--accent-ink)" }}>Professionalism</Link>. At 18, loan them to a club guaranteeing Regular Starter minutes.
            </p>
          </div>

          <div className="iw-kpi-card">
            <span className="iw-kpi-lbl">Rule 4 · Training → Rest Screen Setup</span>
            <strong className="iw-kpi-val" style={{ fontSize: 16 }}>
              Top Heart = &ldquo;Double Intensity&rdquo; · Low Hearts = &ldquo;No Pitch or Gym Work&rdquo;
            </strong>
            <p className="iw-kpi-sub" style={{ marginTop: 6 }}>
              In <code>Training → Rest</code>, set fully fresh players to Double Intensity and tired players to <strong>No Pitch or Gym Work</strong> to maximize growth while preventing hamstring injuries.
            </p>
          </div>
        </div>
      )}

      {tab === "effectiveness" && (
        <div className="iw-calc-split">
          <div>
            <div className="iw-sec-head">
              <h2 className="iw-sec-title">Match Your 4 FM27 Tactical Effectiveness Bars</h2>
              <span className="iw-sec-sub">See what to fix first before matchday</span>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {[
                {
                  label: "1. Tactical Understanding (Largest Pillar)",
                  val: tuBar,
                  set: setTuBar,
                  hint: "Your squad's familiarity with In-Possession + Out-of-Possession shapes (~half of overall Effectiveness)"
                },
                {
                  label: "2. Player Buy-In",
                  val: buyInBar,
                  set: setBuyInBar,
                  hint: "Squad morale, captain backing & manager reputation"
                },
                {
                  label: "3. Next Match Info",
                  val: nextMatchBar,
                  set: setNextMatchBar,
                  hint: "Opposition report quality from your Performance Analyst & Scouts"
                },
                {
                  label: "4. Player Ability",
                  val: abilityBar,
                  set: setAbilityBar,
                  hint: "Whether your XI has the right attributes for their assigned In/Out-of-Possession roles"
                }
              ].map((b) => (
                <div key={b.label} className="iw-slider-card">
                  <div className="iw-slider-head">
                    <span className="iw-attr-lbl" style={{ color: "var(--ink-1)", fontWeight: 600 }}>
                      {b.label}
                    </span>
                    <span className="tabular" style={{ fontSize: 12.5, fontWeight: 700, color: "var(--accent-ink)" }}>
                      {b.val}% · {barStatusLabel(b.val)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={10}
                    max={100}
                    value={b.val}
                    onChange={(e) => b.set(Number(e.target.value))}
                    aria-label={b.label}
                    style={{ width: "100%", accentColor: "#10a37f" }}
                  />
                  <span style={{ fontSize: 11.5, color: "var(--ink-3)" }}>{b.hint}</span>
                </div>
              ))}

              <div className="iw-slider-card">
                <div className="iw-slider-head">
                  <span className="iw-attr-lbl" style={{ color: "var(--ink-1)", fontWeight: 600 }}>
                    Matches Played in Current Tactic
                  </span>
                  <strong className="tabular" style={{ fontSize: 13, color: "var(--ink-1)" }}>
                    {matchesPlayed} matches
                  </strong>
                </div>
                <input
                  type="range"
                  min={0}
                  max={30}
                  value={matchesPlayed}
                  onChange={(e) => setMatchesPlayed(Number(e.target.value))}
                  aria-label="Matches played in current tactic"
                  style={{ width: "100%", accentColor: "#10a37f" }}
                />
              </div>
            </div>
          </div>

          <aside className="iw-result-panel" aria-label="Tactical effectiveness action plan">
            <div>
              <span style={{ fontSize: 11, fontWeight: 600, color: "var(--ink-3)", textTransform: "uppercase" }}>
                Tactical Readiness Diagnosis
              </span>
              <div
                style={{
                  fontSize: 22,
                  fontWeight: 700,
                  marginTop: 6,
                  color:
                    readinessState === "Match-Ready"
                      ? "var(--accent-ink)"
                      : readinessState === "Developing"
                      ? "var(--gold-ink)"
                      : "#f87171"
                }}
              >
                {readinessState}
              </div>
              <p style={{ fontSize: 12.5, color: "var(--ink-3)", margin: "4px 0 14px" }}>
                {tuBar < 55
                  ? "Tactical Understanding is still low — expect misplaced passes and broken pressing traps until familiarity builds."
                  : "Tactical Understanding is in a solid zone — your XI will carry out your In/Out-of-Possession instructions."}
              </p>

              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {teDiagnostic.map((d) => (
                  <div key={d.title} className="iw-tip-box">
                    <div style={{ fontSize: 10.5, fontWeight: 700, color: "var(--accent-ink)", marginBottom: 2 }}>
                      {d.priority}
                    </div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: "var(--ink-1)", marginBottom: 3 }}>
                      {d.title}
                    </div>
                    <div style={{ fontSize: 12, color: "var(--ink-2)", lineHeight: 1.5 }}>{d.detail}</div>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </div>
      )}
    </Fm27Shell>
  );
}
