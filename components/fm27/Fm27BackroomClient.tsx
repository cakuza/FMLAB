"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { attributeLevels } from "@/lib/attributeLevels";
import {
  BACKROOM_ATTR_LABELS,
  type BackroomAttrKey,
  BACKROOM_ROLES,
  type BackroomRoleId,
  evaluateAllBackroomRoles,
  HOYD_PERSONALITIES,
  type HoydPersonalityTier,
  parseBackroomOcrText,
  type ScoutAssignmentMode
} from "@/lib/fm27BackroomRoles";
import { runDualPassBrowserOcr } from "@/lib/fm27StaffOptimizer";
import { Fm27QuickStart, Fm27Shell, safeReadPrefs, safeWritePrefs } from "./Fm27Shell";

const SPECIALIST_KEYS: BackroomAttrKey[] = [
  "jpa",
  "jpp",
  "wwy",
  "adaptability",
  "physiotherapy",
  "sportsScience",
  "analyzingData",
  "peopleManagement"
];

const SUPPORT_KEYS: BackroomAttrKey[] = [
  "tacticalKnowledge",
  "fitness",
  "authority",
  "determination",
  "motivating"
];

const PRESETS: {
  id: string;
  label: string;
  role: BackroomRoleId;
  hoydPers: HoydPersonalityTier;
  scoutMode?: ScoutAssignmentMode;
  vals: Partial<Record<BackroomAttrKey, number>>;
}[] = [
  {
    id: "wonderkid_scout",
    label: "South America Wonderkid Scout",
    role: "scout",
    hoydPers: "balanced",
    scoutMode: "foreign",
    vals: { jpa: 17, jpp: 20, adaptability: 19, tacticalKnowledge: 15, determination: 18, motivating: 13 }
  },
  {
    id: "domestic_chief",
    label: "Domestic Chief Scout",
    role: "scout",
    hoydPers: "professional",
    scoutMode: "domestic",
    vals: { jpa: 19, jpp: 19, adaptability: 4, tacticalKnowledge: 17, determination: 17, motivating: 14 }
  },
  {
    id: "elite_hoyd",
    label: "Model Citizen HoYD",
    role: "hoyd",
    hoydPers: "model_citizen",
    vals: { wwy: 20, jpp: 19, jpa: 17, determination: 18, tacticalKnowledge: 16, authority: 16 }
  },
  {
    id: "lead_physio",
    label: "Elite Head Physio",
    role: "physio",
    hoydPers: "professional",
    vals: { physiotherapy: 20, sportsScience: 15, authority: 16, determination: 18, motivating: 16 }
  },
  {
    id: "chief_analyst",
    label: "Chief Data Analyst",
    role: "analyst",
    hoydPers: "professional",
    vals: { analyzingData: 20, tacticalKnowledge: 18, jpa: 15, determination: 17 }
  }
];

function numToLevelIdx(n: number): number {
  const idx = attributeLevels.findIndex((l) => n <= l.maxValue);
  return idx >= 0 ? idx : 7;
}

function buildDefaultNums(patch?: Partial<Record<BackroomAttrKey, number>>): Record<BackroomAttrKey, number> {
  const base: Record<BackroomAttrKey, number> = {
    jpa: 17,
    jpp: 20,
    adaptability: 19,
    wwy: 12,
    physiotherapy: 6,
    sportsScience: 8,
    analyzingData: 12,
    peopleManagement: 13,
    tacticalKnowledge: 15,
    fitness: 8,
    authority: 13,
    determination: 18,
    motivating: 13
  };
  if (patch) {
    (Object.keys(BACKROOM_ATTR_LABELS) as BackroomAttrKey[]).forEach((k) => {
      base[k] = patch[k] ?? 10;
    });
  }
  return base;
}

export function Fm27BackroomClient({ seoFooter }: { seoFooter: React.ReactNode }) {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [scale, setScale] = useState<"words" | "nums">("words");
  const [selectedRole, setSelectedRole] = useState<BackroomRoleId>("scout");
  const [scoutMode, setScoutMode] = useState<ScoutAssignmentMode>("foreign");
  const [hoydPers, setHoydPers] = useState<HoydPersonalityTier>("model_citizen");
  const [hoydFormationMatch, setHoydFormationMatch] = useState<boolean>(true);
  const [showAll13, setShowAll13] = useState<boolean>(false);
  const [activePreset, setActivePreset] = useState<string | null>("wonderkid_scout");
  const [nums, setNums] = useState<Record<BackroomAttrKey, number>>(() =>
    buildDefaultNums(PRESETS[0].vals)
  );
  const [levels, setLevels] = useState<Record<BackroomAttrKey, number>>(() => {
    const d = buildDefaultNums(PRESETS[0].vals);
    const out = {} as Record<BackroomAttrKey, number>;
    (Object.keys(d) as BackroomAttrKey[]).forEach((k) => {
      out[k] = numToLevelIdx(d[k]);
    });
    return out;
  });

  const [scanOpen, setScanOpen] = useState<boolean>(false);
  const [scanBusy, setScanBusy] = useState<boolean>(false);
  const [scanStatus, setScanStatus] = useState<string>("");
  const [scanRawText, setScanRawText] = useState<string>("");
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const resultPanelRef = useRef<HTMLElement | null>(null);
  const scanFileRef = useRef<HTMLInputElement | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg(null), 2200);
  };

  useEffect(() => {
    const prefs = safeReadPrefs();
    if (prefs.theme === "light") setTheme("light");
    if (prefs.calcScale === "nums") setScale("nums");
  }, []);

  const applyScannedBackroom = (rawTxt: string) => {
    const res = parseBackroomOcrText(rawTxt);
    if (res.matchedCount === 0) {
      setScanStatus("No backroom attributes found yet. Crop tightly around Judging Ability/Potential, Physio, or Mental columns.");
      return false;
    }
    setNums((prev) => ({ ...prev, ...(res.nums as Record<BackroomAttrKey, number>) }));
    setLevels((prev) => ({ ...prev, ...(res.levels as Record<BackroomAttrKey, number>) }));
    setActivePreset(null);
    setScanOpen(false);
    setScanStatus("");
    setScanRawText("");
    showToast(`Matched ${res.matchedCount} specialist attributes from scan`);
    return true;
  };

  const runBackroomImageOcr = async (file: File) => {
    setScanBusy(true);
    try {
      const { invertedText, rawText } = await runDualPassBrowserOcr(file, setScanStatus);
      let ok = applyScannedBackroom(invertedText);
      if (!ok) ok = applyScannedBackroom(rawText);
    } catch {
      setScanStatus("Could not load OCR script. Paste raw attribute text below instead.");
    } finally {
      setScanBusy(false);
    }
  };

  useEffect(() => {
    const onGlobalPaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (let i = 0; i < items.length; i++) {
        if (items[i].type.startsWith("image/")) {
          const f = items[i].getAsFile();
          if (f) {
            e.preventDefault();
            setScanOpen(true);
            runBackroomImageOcr(f);
            break;
          }
        }
      }
    };
    window.addEventListener("paste", onGlobalPaste);
    return () => window.removeEventListener("paste", onGlobalPaste);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const evaluated = useMemo(
    () => evaluateAllBackroomRoles(nums, scale, levels, hoydPers, scoutMode, hoydFormationMatch),
    [nums, scale, levels, hoydPers, scoutMode, hoydFormationMatch]
  );

  const sorted = useMemo(
    () => [...evaluated].sort((a, b) => b.score - a.score || b.stars - a.stars),
    [evaluated]
  );
  const bestScore = sorted[0]?.score ?? 80;
  const active = evaluated.find((e) => e.role.id === selectedRole) ?? evaluated[0];
  const isBestSelected = active.score === bestScore;

  const applyPreset = (p: (typeof PRESETS)[number]) => {
    const nextNums = buildDefaultNums(p.vals);
    const nextLvls = {} as Record<BackroomAttrKey, number>;
    (Object.keys(nextNums) as BackroomAttrKey[]).forEach((k) => {
      nextLvls[k] = numToLevelIdx(nextNums[k]);
    });
    setNums(nextNums);
    setLevels(nextLvls);
    setSelectedRole(p.role);
    setHoydPers(p.hoydPers);
    if (p.scoutMode) setScoutMode(p.scoutMode);
    setActivePreset(p.id);
  };

  const stepAttr = (key: BackroomAttrKey, dir: -1 | 1) => {
    setActivePreset(null);
    if (scale === "nums") {
      const next = Math.min(20, Math.max(1, nums[key] + dir));
      setNums((prev) => ({ ...prev, [key]: next }));
      setLevels((prev) => ({ ...prev, [key]: numToLevelIdx(next) }));
    } else {
      const next = Math.min(7, Math.max(0, levels[key] + dir));
      setLevels((prev) => ({ ...prev, [key]: next }));
      setNums((prev) => ({
        ...prev,
        [key]: Math.round(attributeLevels[next].estimatedValue)
      }));
    }
  };

  const resetAverage = () => {
    const avgN = {} as Record<BackroomAttrKey, number>;
    const avgL = {} as Record<BackroomAttrKey, number>;
    (Object.keys(BACKROOM_ATTR_LABELS) as BackroomAttrKey[]).forEach((k) => {
      avgN[k] = 10;
      avgL[k] = 3;
    });
    setNums(avgN);
    setLevels(avgL);
    setHoydPers("balanced");
    setActivePreset(null);
  };

  const activeWeights =
    active.role.id === "scout" && scoutMode === "domestic"
      ? ({ jpa: 0.43, jpp: 0.41, tacticalKnowledge: 0.07, determination: 0.06, motivating: 0.03 } as Partial<Record<BackroomAttrKey, number>>)
      : active.role.weights;

  const renderCard = (key: BackroomAttrKey) => {
    const w = activeWeights[key] || 0;
    const isPrim = active.role.primaryKeys.includes(key) && w > 0;
    const isSupp = !isPrim && w > 0;
    const lvlIdx = scale === "nums" ? numToLevelIdx(nums[key]) : levels[key];
    const lvlLabel = attributeLevels[lvlIdx].label;
    const nVal = scale === "nums" ? nums[key] : attributeLevels[levels[key]].estimatedValue;

    return (
      <div
        key={key}
        className={`iw-attr-card ${isPrim ? "is-primary" : isSupp ? "is-support" : ""}`}
      >
        <div className="iw-attr-lbl-wrap">
          <span className="iw-attr-lbl">{BACKROOM_ATTR_LABELS[key]}</span>
          {w > 0 && (
            <span className={`iw-wgt-pill tabular ${isPrim ? "is-primary" : "is-support"}`}>
              {Math.round(w * 100)}%
            </span>
          )}
        </div>

        <div className="iw-stepper">
          <button
            type="button"
            className="iw-step-btn"
            disabled={scale === "nums" ? nums[key] <= 1 : levels[key] <= 0}
            onClick={() => stepAttr(key, -1)}
            aria-label={`Decrease ${BACKROOM_ATTR_LABELS[key]}`}
          >
            −
          </button>
          <span
            className="iw-step-val tabular"
            style={{
              cursor: "default",
              justifyContent: "center",
              color: lvlIdx >= 5 ? "var(--accent-ink)" : "var(--ink-1)"
            }}
          >
            {scale === "nums" ? `${nums[key]} · ${lvlLabel}` : lvlLabel}
          </span>
          <button
            type="button"
            className="iw-step-btn"
            disabled={scale === "nums" ? nums[key] >= 20 : levels[key] >= 7}
            onClick={() => stepAttr(key, 1)}
            aria-label={`Increase ${BACKROOM_ATTR_LABELS[key]}`}
          >
            +
          </button>
        </div>

        <div
          className="iw-attr-mini-bar"
          style={{ width: `${Math.round((nVal / 20) * 100)}%` }}
        />
      </div>
    );
  };

  return (
    <Fm27Shell activeNav="staffcalc" theme={theme} seoFooter={seoFooter}>
      <header className="iw-top-bar">
        <div className="iw-h1-wrap">
          <h1 className="iw-h1">Scout, Physio &amp; HoYD Calculator</h1>
          <span className="iw-h1-sub">
            Scouts, HoYD intake bleed, Physios &amp; Analysts
          </span>
        </div>

        <div className="iw-pill-toggles">
          <button
            type="button"
            className="iw-chip"
            onClick={() => {
              setScanOpen(true);
              setScanStatus("");
            }}
            title="Paste (Ctrl+V) or upload a Scout, HoYD, or Physio screenshot"
          >
            <span>Scan Screenshot</span>
          </button>

          <div className="iw-soft-seg" role="group" aria-label="Attribute input scale">
            <button
              type="button"
              className={scale === "words" ? "is-active" : ""}
              onClick={() => {
                setScale("words");
                safeWritePrefs({ calcScale: "words" });
              }}
            >
              Words (FM27)
            </button>
            <button
              type="button"
              className={scale === "nums" ? "is-active" : ""}
              onClick={() => {
                setScale("nums");
                safeWritePrefs({ calcScale: "nums" });
              }}
            >
              1–20 Numbers
            </button>
          </div>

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
          "Click the role you are hiring (Scout, HoYD, Physio...)",
          "Adjust only the attributes FM27 actually highlights for that job",
          "Check suitability & youth intake impact"
        ]}
      />

      {/* 6 Backroom Specialist Tiles */}
      <section aria-label="Backroom specialist roles">
        <div className="iw-zones-6">
          {evaluated.map((ev) => {
            const isAct = ev.role.id === selectedRole;
            const isBest = ev.score === bestScore;
            return (
              <button
                key={ev.role.id}
                type="button"
                className={`iw-zone-tile ${isAct ? "is-active" : ""}`}
                onClick={() => setSelectedRole(ev.role.id)}
              >
                <div className="iw-zone-top">
                  <span className="iw-zone-name">{ev.role.shortName}</span>
                  {isBest && <span className="iw-best-mini">BEST</span>}
                </div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 4 }}>
                  <span style={{ fontSize: 11.5, color: "var(--ink-3)" }}>{ev.tierLabel}</span>
                  <strong className="tabular" style={{ fontSize: 13.5, color: "var(--accent-ink)" }}>
                    {ev.score}/100
                  </strong>
                </div>
              </button>
            );
          })}
        </div>

        {selectedRole === "scout" ? (
          <div className="iw-style-subbar">
            <span className="iw-style-subbar-lbl">Assignment:</span>
            <button
              type="button"
              className={`iw-style-pill ${scoutMode === "foreign" ? "is-active" : ""}`}
              onClick={() => setScoutMode("foreign")}
            >
              Foreign Region
            </button>
            <button
              type="button"
              className={`iw-style-pill ${scoutMode === "domestic" ? "is-active" : ""}`}
              onClick={() => setScoutMode("domestic")}
            >
              Domestic / Chief
            </button>
          </div>
        ) : (
          <div className="iw-style-subbar is-specialist">
            <span className="iw-style-subbar-lbl">What FM27 checks:</span>
            <span style={{ color: "var(--ink-2)", fontSize: 12 }}>{active.role.inGameTruth}</span>
          </div>
        )}
      </section>

      {/* Sample Presets */}
      <section className="iw-smart-bar" aria-label="Backroom staff presets">
        <div className="iw-chips">
          <span style={{ fontSize: 12, color: "var(--ink-3)", marginRight: 2 }}>Try archetype:</span>
          {PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              className={`iw-chip ${activePreset === p.id ? "is-active" : ""}`}
              onClick={() => applyPreset(p)}
            >
              <span>{p.label}</span>
            </button>
          ))}
        </div>
        <button type="button" onClick={resetAverage} className="iw-reset-btn">
          Reset to Average
        </button>
      </section>

      <div className="iw-calc-split">
        <div>
          <div className="iw-sec-head">
            <h2 className="iw-sec-title">
              {showAll13
                ? "All 13 Backroom Attributes"
                : `${active.role.fullName} — Relevant Attributes (${active.role.relevantKeys.length})`}
            </h2>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
              <span className="iw-sec-sub">
                <span style={{ color: "var(--accent-ink)", fontWeight: 600 }}>Green</span> = primary
              </span>
              <button
                type="button"
                className="iw-reset-btn"
                onClick={() => setShowAll13((v) => !v)}
              >
                {showAll13 ? `Role Only (${active.role.relevantKeys.length}) ▴` : "Show All 13 ▾"}
              </button>
            </div>
          </div>

          {showAll13 ? (
            <>
              <div className="iw-attr-grid">{SPECIALIST_KEYS.map((k) => renderCard(k))}</div>
              <div className="iw-sec-head">
                <h2 className="iw-sec-title">Mental &amp; Coaching Support Attributes (5)</h2>
              </div>
              <div className="iw-attr-grid" style={{ marginBottom: 14 }}>
                {SUPPORT_KEYS.map((k) => renderCard(k))}
              </div>
            </>
          ) : (
            <div className="iw-attr-grid" style={{ marginBottom: 14 }}>
              {active.role.relevantKeys
                .filter(
                  (k) =>
                    !(selectedRole === "scout" && scoutMode === "domestic" && k === "adaptability") &&
                    !(selectedRole === "scout" && scoutMode === "foreign" && k === "tacticalKnowledge")
                )
                .map((k) => renderCard(k))}
            </div>
          )}

          {/* HoYD Personality + Formation Youth Intake Bleed Selector (Focused when HoYD is active) */}
          {selectedRole === "hoyd" && (
            <div
              style={{
                padding: "12px 14px",
                borderRadius: 12,
                background: "var(--accent-soft)",
                border: "1px solid var(--accent-line)"
              }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
                <div style={{ fontSize: 12.5, fontWeight: 600, color: "var(--accent-ink)" }}>
                  HoYD Youth Intake Check: Personality &amp; Preferred Formation
                </div>
                <Link
                  href="/fm27-personality-calculator"
                  style={{ fontSize: 11.5, color: "var(--accent-ink)", fontWeight: 600, textDecoration: "none" }}
                >
                  Check HoYD Personality →
                </Link>
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {HOYD_PERSONALITIES.map((hp) => (
                  <button
                    key={hp.id}
                    type="button"
                    onClick={() => setHoydPers(hp.id)}
                    className={`iw-chip ${hoydPers === hp.id ? "is-active" : ""}`}
                  >
                    <span>{hp.label}</span>
                  </button>
                ))}
                <button
                  type="button"
                  className={`iw-chip ${hoydFormationMatch ? "is-active" : ""}`}
                  onClick={() => setHoydFormationMatch((v) => !v)}
                  title="A 4-4-2 HoYD generates wide midfielders and 0 AMCs even if your first team plays 4-2-3-1!"
                >
                  <span>{hoydFormationMatch ? "✓ Matches Club Formation" : "⚠ Mismatched HoYD Formation"}</span>
                </button>
              </div>
              <p style={{ fontSize: 11.5, color: "var(--ink-2)", margin: "8px 0 0", lineHeight: 1.45 }}>
                {HOYD_PERSONALITIES.find((x) => x.id === hoydPers)?.note}{" "}
                {!hoydFormationMatch && (
                  <strong style={{ color: "#fbbf24" }}>
                    Note: A HoYD spawns youth regens in his own Preferred Formation (e.g., a 4-4-2 HoYD spawns 0 natural AMCs).
                  </strong>
                )}
              </p>
            </div>
          )}

          {/* Sticky Mobile Live Bar */}
          <div
            className="iw-sticky-live"
            role="status"
            aria-live="polite"
            onClick={() =>
              resultPanelRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" })
            }
          >
            <span style={{ display: "inline-flex", alignItems: "center", gap: 8, minWidth: 0 }}>
              <strong style={{ fontSize: 12.5, color: "var(--ink-1)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                {active.role.shortName}
              </strong>
              {isBestSelected && <span className="iw-best-mini">BEST</span>}
            </span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6, flexShrink: 0 }}>
              <strong className="tabular" style={{ fontSize: 14, color: "var(--accent-ink)" }}>
                {active.score}/100 · {active.tierLabel}
              </strong>
              <span style={{ fontSize: 11, color: "var(--ink-2)", fontWeight: 600 }}>↓ All 6</span>
            </span>
          </div>
        </div>

        <aside ref={resultPanelRef} className="iw-result-panel" aria-label="Calculated specialist suitability">
          <div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 600,
                  color: "var(--ink-3)",
                  textTransform: "uppercase",
                  letterSpacing: "0.04em"
                }}
              >
                Specialist Suitability Index
              </span>
              {isBestSelected && <span className="iw-best-mini">BEST FIT</span>}
            </div>

            <div style={{ fontSize: 19, fontWeight: 600, letterSpacing: "-0.015em", marginTop: 4 }}>
              {active.role.fullName}
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 12,
                marginTop: 12,
                padding: "14px",
                borderRadius: 12,
                background: "var(--bg-canvas)",
                border: "1px solid var(--line)"
              }}
            >
              <div>
                <div className="tabular" style={{ fontSize: 32, fontWeight: 700, lineHeight: 1, color: "var(--accent-ink)" }}>
                  {active.score}
                  <span style={{ fontSize: 15, fontWeight: 500, color: "var(--ink-3)" }}>/100</span>
                </div>
                <div style={{ fontSize: 11.5, color: "var(--ink-3)", marginTop: 5 }}>
                  Weighted Specialist Benchmark
                </div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontSize: 14, fontWeight: 600, color: "var(--ink-1)" }}>
                  {active.tierLabel}
                </div>
                <div style={{ fontSize: 11, color: "var(--ink-4)", marginTop: 2 }}>
                  FM hides non-coach stars
                </div>
              </div>
            </div>

            <div className="iw-tip-box" style={{ marginTop: 12 }}>
              <strong>Key upgrade lever:</strong> {active.nextTip}
            </div>

            <div style={{ marginTop: 16 }}>
              <div
                style={{
                  fontSize: 11,
                  fontWeight: 600,
                  color: "var(--ink-3)",
                  textTransform: "uppercase",
                  letterSpacing: "0.04em",
                  marginBottom: 8
                }}
              >
                All 6 Backroom Roles Compared
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                {sorted.map((ev) => (
                  <button
                    key={ev.role.id}
                    type="button"
                    className={`iw-rank-row ${ev.role.id === selectedRole ? "is-selected" : ""}`}
                    onClick={() => setSelectedRole(ev.role.id)}
                  >
                    <span style={{ fontSize: 12.5, fontWeight: 500, color: "var(--ink-1)" }}>
                      {ev.role.fullName}
                    </span>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                      <span style={{ fontSize: 11.5, color: "var(--ink-3)" }}>{ev.tierLabel}</span>
                      <strong className="tabular" style={{ fontSize: 12.5, color: "var(--accent-ink)" }}>
                        {ev.score}/100
                      </strong>
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </aside>
      </div>

      {scanOpen && (
        <div
          className="iw-mobile-sheet-backdrop"
          onClick={() => !scanBusy && setScanOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Scan Scout, Physio or HoYD screenshot"
        >
          <div className="iw-mobile-sheet" style={{ maxWidth: 520 }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <strong style={{ fontSize: 15 }}>Scan Backroom Staff Screenshot (Ctrl+V)</strong>
              <button type="button" className="iw-reset-btn" onClick={() => setScanOpen(false)}>
                Close ✕
              </button>
            </div>
            <p style={{ fontSize: 12.5, color: "var(--ink-3)", margin: 0, lineHeight: 1.45 }}>
              Press <strong>Ctrl+V</strong> after taking a screenshot of any Scout, Physio, HoYD, or Analyst attribute column — or choose an image file below (100% free in-browser OCR).
            </p>
            <input
              ref={scanFileRef}
              type="file"
              accept="image/*"
              style={{ display: "none" }}
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) runBackroomImageOcr(f);
              }}
            />
            <div style={{ display: "flex", gap: 8 }}>
              <button
                type="button"
                className="iw-primary-btn"
                disabled={scanBusy}
                onClick={() => scanFileRef.current?.click()}
              >
                {scanBusy ? "Scanning..." : "Choose Screenshot Image"}
              </button>
            </div>
            {scanStatus && (
              <div style={{ fontSize: 12, color: "var(--accent-ink)" }}>{scanStatus}</div>
            )}
            <textarea
              value={scanRawText}
              onChange={(e) => setScanRawText(e.target.value)}
              rows={3}
              className="iw-paste-area"
              placeholder="Or paste attribute text (e.g. Judging Player Potential Outstanding)..."
            />
            {scanRawText.trim() && (
              <button
                type="button"
                className="iw-chip"
                onClick={() => applyScannedBackroom(scanRawText)}
              >
                <span>Parse Pasted Text</span>
              </button>
            )}
          </div>
        </div>
      )}

      {toastMsg && <div className="iw-toast">{toastMsg}</div>}
    </Fm27Shell>
  );
}
