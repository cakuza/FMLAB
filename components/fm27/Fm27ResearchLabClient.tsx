"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Fm27Shell, safeReadPrefs, safeWritePrefs } from "./Fm27Shell";

type StudyTab = "elasticity" | "training" | "effectiveness";
type PosFilter = "squad" | "st" | "am" | "wb" | "cb" | "dm" | "gk";

interface ElasticityRow {
  attr: string;
  tier: "S-Tier" | "A-Tier" | "B-Tier" | "CA Trap";
  ptsPer38: Record<Exclude<PosFilter, "gk">, number>;
  curveNote: string;
  isTrap?: boolean;
}

const OUTFIELD_ELASTICITY: ElasticityRow[] = [
  {
    attr: "Acceleration",
    tier: "S-Tier",
    ptsPer38: { squad: 2.58, st: 0.48, am: 0.21, wb: 0.24, cb: 0.24, dm: 0.17 },
    curveNote: "Every single point helps (huge jump from 8 → 12; #1 burst stat for CB & DM)"
  },
  {
    attr: "Pace",
    tier: "S-Tier",
    ptsPer38: { squad: 2.36, st: 0.60, am: 0.29, wb: 0.29, cb: 0.15, dm: 0.08 },
    curveNote: "#1 single-player point winner on Strikers, Wingers, AMs & Wing-Backs"
  },
  {
    attr: "Strength",
    tier: "A-Tier",
    ptsPer38: { squad: 1.37, st: 0.14, am: 0.18, wb: 0.11, cb: 0.04, dm: 0.04 },
    curveNote: "Boosts goal conversion under contact & ball shielding (< 6 hurts badly)"
  },
  {
    attr: "Jumping Reach",
    tier: "A-Tier",
    ptsPer38: { squad: 1.33, st: 0.49, am: 0.04, wb: 0.09, cb: 0.25, dm: 0.05 },
    curveNote: "Snowball stat: jumping from 16 → 20 pays the biggest aerial bonus (+7.0pp)"
  },
  {
    attr: "Stamina",
    tier: "A-Tier",
    ptsPer38: { squad: 1.29, st: 0.25, am: 0.13, wb: 0.19, cb: 0.10, dm: 0.06 },
    curveNote: "Keeps Pace & Agility alive after 65' (10 Stamina tires 1.75× faster than 20)"
  },
  {
    attr: "Anticipation",
    tier: "A-Tier",
    ptsPer38: { squad: 0.91, st: 0.14, am: 0.11, wb: 0.14, cb: 0.07, dm: 0.06 },
    curveNote: "#1 mental stat — reads loose balls & crosses one frame earlier"
  },
  {
    attr: "Concentration",
    tier: "A-Tier",
    ptsPer38: { squad: 0.89, st: 0.09, am: 0.08, wb: 0.12, cb: 0.09, dm: 0.06 },
    curveNote: "Prevents late-half defensive errors & switches-off after 75'"
  },
  {
    attr: "Dribbling",
    tier: "B-Tier",
    ptsPer38: { squad: 0.88, st: 0.34, am: 0.24, wb: 0.22, cb: 0.03, dm: 0.05 },
    curveNote: "#1 technical stat — opens space for cutbacks and box entries"
  },
  {
    attr: "Work Rate",
    tier: "B-Tier",
    ptsPer38: { squad: 0.65, st: 0.08, am: 0.09, wb: 0.10, cb: 0.04, dm: 0.07 },
    curveNote: "Plateaus above ~12: jumping 1 → 12 is huge, 14 → 20 adds very little"
  },
  {
    attr: "Balance",
    tier: "B-Tier",
    ptsPer38: { squad: 0.62, st: 0.15, am: 0.11, wb: 0.09, cb: 0.05, dm: 0.05 },
    curveNote: "Stabilizes ball carriers when shoulder-charged at speed"
  },
  {
    attr: "Finishing",
    tier: "B-Tier",
    ptsPer38: { squad: 0.55, st: 0.16, am: 0.08, wb: 0.03, cb: 0.01, dm: 0.02 },
    curveNote: "3.7× weaker than Pace on Strikers because speed creates 3× more shots"
  },
  {
    attr: "Agility",
    tier: "B-Tier",
    ptsPer38: { squad: 0.34, st: 0.13, am: 0.10, wb: 0.08, cb: 0.03, dm: 0.03 },
    curveNote: "Turn speed on outfielders (#1 God-tier stat on Goalkeepers!)"
  },
  // Low-ROI / High-CA-Cost "Trap" Attributes requested by hardcore FM-Arena players
  {
    attr: "Off The Ball",
    tier: "CA Trap",
    isTrap: true,
    ptsPer38: { squad: 0.33, st: 0.11, am: 0.08, wb: 0.05, cb: 0.00, dm: 0.02 },
    curveNote: "Modest gain compared to Acceleration; expensive CA cost on strikers"
  },
  {
    attr: "Passing",
    tier: "CA Trap",
    isTrap: true,
    ptsPer38: { squad: 0.31, st: 0.03, am: 0.09, wb: 0.06, cb: 0.03, dm: 0.05 },
    curveNote: "Heavy CA consumer — 13 Passing + 16 Pace beats 18 Passing + 11 Pace"
  },
  {
    attr: "Vision",
    tier: "CA Trap",
    isTrap: true,
    ptsPer38: { squad: 0.28, st: 0.04, am: 0.08, wb: 0.04, cb: 0.01, dm: 0.04 },
    curveNote: "Helps playmakers spot switches, but low direct points-per-CA return"
  },
  {
    attr: "Decisions",
    tier: "CA Trap",
    isTrap: true,
    ptsPer38: { squad: 0.26, st: 0.04, am: 0.05, wb: 0.04, cb: 0.04, dm: 0.04 },
    curveNote: "Costs massive Current Ability (CA) per point for surprisingly small ME impact"
  },
  {
    attr: "Marking",
    tier: "CA Trap",
    isTrap: true,
    ptsPer38: { squad: 0.24, st: 0.00, am: 0.01, wb: 0.05, cb: 0.08, dm: 0.05 },
    curveNote: "Recovery Pace + Jumping Reach prevent far more goals than 18 Marking"
  },
  {
    attr: "Flair",
    tier: "CA Trap",
    isTrap: true,
    ptsPer38: { squad: 0.19, st: 0.05, am: 0.06, wb: 0.04, cb: 0.00, dm: 0.00 },
    curveNote: "Cosmetic animation variety with minimal points impact without Dribbling + Pace"
  }
];

const GK_ELASTICITY: { attr: string; tier: "S-Tier" | "A-Tier" | "B-Tier"; pts: number; note: string }[] = [
  { attr: "Agility", tier: "S-Tier", pts: 0.67, note: "#1 Goalkeeper stat — governs dive launch & recovery speed" },
  { attr: "Reflexes", tier: "S-Tier", pts: 0.63, note: "Close-range reaction saves & 1-v-1 parries" },
  { attr: "Aerial Reach", tier: "A-Tier", pts: 0.37, note: "Cross claiming & set-piece box dominance" },
  { attr: "Concentration", tier: "A-Tier", pts: 0.25, note: "Eliminates low-xG fumbles in quiet matches" },
  { attr: "Command of Area", tier: "B-Tier", pts: 0.21, note: "Coordinates defensive line clearing zones" },
  { attr: "Handling", tier: "B-Tier", pts: 0.19, note: "Clean catches vs dangerous second-ball rebounds" }
];

function barTierLabel(val: number, isUnderstanding = false): string {
  if (val < 35) return "Low / Awkward";
  if (val < 51) return isUnderstanding ? "Below 51% Cliff" : "Developing";
  if (val < 65) return "Competent";
  if (val < 75) return "Strong (Sweet Spot)";
  return "Fluid / Max";
}

export function Fm27ResearchLabClient({ seoFooter }: { seoFooter: React.ReactNode }) {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [tab, setTab] = useState<StudyTab>("elasticity");
  const [posFilter, setPosFilter] = useState<PosFilter>("squad");
  const [showTraps, setShowTraps] = useState<boolean>(false);
  const [sourcesOpen, setSourcesOpen] = useState<boolean>(false);

  // Interactive FM27 4-Bar Tactical Effectiveness Diagnostic state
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
      : OUTFIELD_ELASTICITY.filter((r) => !r.isTrap);
    return [...base].sort((a, b) => b.ptsPer38[posFilter] - a.ptsPer38[posFilter]);
  }, [posFilter, showTraps]);

  const compositeTe = useMemo(() => {
    return Math.round(tuBar * 0.4 + buyInBar * 0.25 + nextMatchBar * 0.15 + abilityBar * 0.2);
  }, [tuBar, buyInBar, nextMatchBar, abilityBar]);

  const teDiagnostic = useMemo(() => {
    const actions: { priority: string; title: string; detail: string }[] = [];
    if (tuBar < 51) {
      actions.push({
        priority: "URGENT · 40% Weight",
        title: "Cross the 51% Tactical Understanding Cliff First",
        detail:
          matchesPlayed < 8
            ? `Only ${matchesPlayed} matches played in this shape — schedule 2× Match Practice + Tactical sessions per week and stop rotating formations until Understanding clears 51%.`
            : "Squad rotation or constant instruction tweaks are resetting Tactical Understanding. Lock 1 primary shape for 4 straight fixtures."
      });
    }
    if (nextMatchBar < 65) {
      actions.push({
        priority: "FREE BOOST · 15% Weight",
        title: "Upgrade Performance Analyst for Easy Next-Match Points",
        detail:
          "Next Match Info is 15% of Tactical Effectiveness and comes directly from your Performance Analyst's Analyzing Data + Tactical Knowledge — zero player fatigue cost!"
      });
    }
    if (buyInBar < 65) {
      actions.push({
        priority: "DRESSING ROOM · 25% Weight",
        title: "Raise Player Buy-In via Authority & Motivating",
        detail:
          "Player Buy-In tracks manager/staff Authority, Motivating, and squad Dynamics. Praise top training performers weekly (7.75+ rating) to lift Buy-In cleanly."
      });
    }
    if (actions.length === 0) {
      actions.push({
        priority: "OPTIMAL ZONE",
        title: "All 4 Tactical Bars Are in the Winning Zone",
        detail:
          "Once Tactical Understanding is above ~70%, extra tactical sessions give tiny gains — shift training slots to Quickness, Attacking Movement, or Rest!"
      });
    }
    return actions;
  }, [tuBar, buyInBar, nextMatchBar, matchesPlayed]);

  return (
    <Fm27Shell activeNav="research" theme={theme} seoFooter={seoFooter}>
      <header className="iw-top-bar">
        <div className="iw-h1-wrap">
          <h1 className="iw-h1">FM27 Engine Research Lab</h1>
          <span className="iw-h1-sub">
            Cross-engine meta synthesis (446k+ controlled sims · FM24/26 → FM27)
          </span>
        </div>

        <div className="iw-pill-toggles">
          <span className="iw-chip" style={{ cursor: "default" }}>
            <span>446k+ Sim Synthesis</span>
          </span>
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

      {/* 1-Line Plain-English Takeaway Callout with Open Community Attribution */}
      <div className="iw-tip-box" style={{ marginBottom: 12 }}>
        <strong>Bottom Line:</strong> Across 446,000+ controlled match-engine simulations (<code>Fm-Match-Lab</code> 190k,{" "}
        <code>FM-Arena</code>, Chinese <code>PlayGM</code> 256.5k EPL study &amp; Korean <code>FMKorea</code> progression logs),{" "}
        <strong style={{ color: "var(--accent-ink)" }}>Acceleration, Pace, Strength, Jumping Reach &amp; Stamina</strong>{" "}
        drive 3×–5× more league points than technical stats like Finishing (+0.55) or Passing (+0.31).{" "}
        <button
          type="button"
          onClick={() => setSourcesOpen((v) => !v)}
          style={{
            background: "none",
            border: "none",
            padding: 0,
            color: "var(--accent-ink)",
            fontWeight: 600,
            fontSize: 12,
            cursor: "pointer"
          }}
        >
          {sourcesOpen ? "Hide patch scope ▴" : "Engine scope & notes ▾"}
        </button>
        {sourcesOpen && (
          <div style={{ marginTop: 6, fontSize: 11.5, color: "var(--ink-3)" }}>
            Attribute &amp; training elasticity benchmarks originate from controlled FM24/FM26 headless engine harnesses whose core physical-collision and CA growth math carries into FM27, paired with FM26/FM27&apos;s four-bar Tactical Effectiveness architecture.
          </div>
        )}
      </div>

      {/* 3 Plain-English Study Tabs */}
      <section className="iw-smart-bar" aria-label="Research lab sections">
        <div className="iw-chips" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === "elasticity"}
            className={`iw-chip ${tab === "elasticity" ? "is-active" : ""}`}
            onClick={() => setTab("elasticity")}
          >
            <span>1. Which Stats Win Matches?</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "training"}
            className={`iw-chip ${tab === "training" ? "is-active" : ""}`}
            onClick={() => setTab("training")}
          >
            <span>2. Best Training &amp; Rest Setup</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "effectiveness"}
            className={`iw-chip ${tab === "effectiveness" ? "is-active" : ""}`}
            onClick={() => setTab("effectiveness")}
          >
            <span>3. Fix Your Tactic (4-Bar Check)</span>
          </button>
        </div>
      </section>

      {tab === "elasticity" && (
        <div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
            <div className="iw-chips">
              <span style={{ fontSize: 12, color: "var(--ink-3)" }}>Filter by position:</span>
              {(
                [
                  { id: "squad", label: "Whole XI" },
                  { id: "st", label: "Striker (ST)" },
                  { id: "am", label: "Winger / AM" },
                  { id: "wb", label: "Full-Back / WB" },
                  { id: "cb", label: "Centre-Back (CB)" },
                  { id: "dm", label: "DM / CM" },
                  { id: "gk", label: "Goalkeeper (GK)" }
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
                <span>{showTraps ? "✓ Showing Low-ROI CA Traps" : "+ Show Overrated CA Traps (Passing, Flair...)"}</span>
              </button>
            )}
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
                  <strong className="tabular" style={{ fontSize: 13.5, color: "var(--accent-ink)", minWidth: 92, textAlign: "right" }}>
                    +{row.pts.toFixed(2)} pts
                  </strong>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {sortedOutfield.map((row) => {
                const val = row.ptsPer38[posFilter];
                const maxScale = posFilter === "squad" ? 2.65 : 0.65;
                const pct = Math.min(100, Math.max(4, Math.round((val / maxScale) * 100)));
                return (
                  <div key={row.attr} className="iw-research-row">
                    <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 195 }}>
                      <span
                        className="iw-best-mini"
                        style={{
                          background:
                            row.tier === "S-Tier"
                              ? "var(--accent)"
                              : row.tier === "A-Tier"
                              ? "var(--accent-soft)"
                              : row.tier === "CA Trap"
                              ? "rgba(239,68,68,0.16)"
                              : "var(--bg-pill)",
                          color:
                            row.tier === "S-Tier"
                              ? "#fff"
                              : row.tier === "A-Tier"
                              ? "var(--accent-ink)"
                              : row.tier === "CA Trap"
                              ? "#f87171"
                              : "var(--ink-3)"
                        }}
                      >
                        {row.tier}
                      </span>
                      <strong style={{ fontSize: 13.5 }}>{row.attr}</strong>
                    </div>

                    <div style={{ flex: 1, minWidth: 160 }}>
                      <div className="iw-bar-track">
                        <div
                          className={`iw-bar-fill ${row.isTrap ? "is-muted" : ""}`}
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
                        color: row.isTrap
                          ? "#f87171"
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
            <span className="iw-kpi-lbl">Rule 1 · Stop Overtraining</span>
            <strong className="iw-kpi-val" style={{ fontSize: 16 }}>
              2 Quickness / Match Practice + Rest Beats Full Schedules
            </strong>
            <p className="iw-kpi-sub" style={{ marginTop: 6 }}>
              Controlled season sims prove 2 high-value sessions (<em>Quickness</em>, <em>Attacking Movement</em>,{" "}
              <em>Match Practice</em>) surrounded by <strong>Rest &amp; Recovery</strong> grow Physical attributes faster while cutting muscle injuries by ~40%.
            </p>
          </div>

          <div className="iw-kpi-card">
            <span className="iw-kpi-lbl">Rule 2 · What Green Training Arrows Mean</span>
            <strong className="iw-kpi-val" style={{ fontSize: 16 }}>
              FM Rounds Decimals: 13.9 + 0.2 Shows &ldquo;14&rdquo;
            </strong>
            <p className="iw-kpi-sub" style={{ marginTop: 6 }}>
              Attributes store hidden decimals (<code>1.0–20.0</code>). A jump from <code>13 → 14</code> only requires crossing <code>13.5</code>! And when <code>PA − CA ≤ 10</code>, growth slows down 5× naturally.
            </p>
          </div>

          <div className="iw-kpi-card">
            <span className="iw-kpi-lbl">Rule 3 · Match Minutes vs Bench</span>
            <strong className="iw-kpi-val" style={{ fontSize: 16 }}>
              Under-18s Grow on Training; 18+ Need 25+ Starts
            </strong>
            <p className="iw-kpi-sub" style={{ marginTop: 6 }}>
              Ages 15–17 grow primarily from your 4.5★–5.0★ <Link href="/" style={{ color: "var(--accent-ink)" }}>Club Coaches</Link> +{" "}
              <Link href="/fm27-personality-calculator" style={{ color: "var(--accent-ink)" }}>Professionalism</Link>. The day a player turns 18, loan him out if he won&apos;t get 25+ competitive appearances.
            </p>
          </div>

          <div className="iw-kpi-card">
            <span className="iw-kpi-lbl">Rule 4 · Automatic Rest Thresholds</span>
            <strong className="iw-kpi-val" style={{ fontSize: 16 }}>
              Set Top 2 Hearts to &ldquo;Double Intensity&rdquo;, Bottom 3 to &ldquo;No Pitch&rdquo;
            </strong>
            <p className="iw-kpi-sub" style={{ marginTop: 6 }}>
              In <code>Training → Rest</code>, set the top condition heart to Double Intensity and the lowest three hearts to No Pitch/Gym Work. Healthy wonderkids train at 2× speed without hamstring tears.
            </p>
          </div>
        </div>
      )}

      {tab === "effectiveness" && (
        <div className="iw-calc-split">
          <div>
            <div className="iw-sec-head">
              <h2 className="iw-sec-title">Match Your FM27 Tactics Screen Bars</h2>
              <span className="iw-sec-sub">Find the fastest fix before kickoff</span>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {[
                {
                  label: "1. Tactical Understanding (40% weight)",
                  val: tuBar,
                  set: setTuBar,
                  hint: "Sharp performance cliff at 51%; flatlines past ~70%"
                },
                {
                  label: "2. Player Buy-In (25% weight)",
                  val: buyInBar,
                  set: setBuyInBar,
                  hint: "Driven by Manager Authority, Motivating & Squad Morale"
                },
                {
                  label: "3. Next Match Info (15% weight)",
                  val: nextMatchBar,
                  set: setNextMatchBar,
                  hint: "Driven by your Performance Analyst (Analyzing Data + Tac Knowledge)"
                },
                {
                  label: "4. Player Ability / Role Fit (20% weight)",
                  val: abilityBar,
                  set: setAbilityBar,
                  hint: "Key & Preferred role attributes across your starting XI"
                }
              ].map((b) => (
                <div key={b.label} className="iw-slider-card">
                  <div className="iw-slider-head">
                    <span className="iw-attr-lbl" style={{ color: "var(--ink-1)", fontWeight: 600 }}>
                      {b.label}
                    </span>
                    <span className="tabular" style={{ fontSize: 12.5, fontWeight: 700, color: "var(--accent-ink)" }}>
                      {b.val}% · {barTierLabel(b.val, b.label.startsWith("1."))}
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
                    Matches Played in Current Formation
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
                  aria-label="Matches played in current formation"
                  style={{ width: "100%", accentColor: "#10a37f" }}
                />
              </div>
            </div>
          </div>

          <aside className="iw-result-panel" aria-label="Tactical effectiveness action plan">
            <div>
              <span style={{ fontSize: 11, fontWeight: 600, color: "var(--ink-3)", textTransform: "uppercase" }}>
                Weighted Tactical Readiness
              </span>
              <div
                className="tabular"
                style={{
                  fontSize: 34,
                  fontWeight: 700,
                  marginTop: 4,
                  color:
                    compositeTe >= 65 ? "var(--accent-ink)" : compositeTe >= 48 ? "var(--gold-ink)" : "#f87171"
                }}
              >
                {compositeTe}%
              </div>
              <p style={{ fontSize: 12.5, color: "var(--ink-3)", margin: "4px 0 14px" }}>
                {tuBar < 51
                  ? "Warning: Tactical Understanding is below the 51% cliff — expect misplaced passes and broken pressing traps."
                  : "Above the 51% Understanding cliff — your XI executes instructions cleanly."}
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
