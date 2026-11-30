"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { attributeLevels } from "@/lib/attributeLevels";
import {
  BACKROOM_ATTR_LABELS,
  type BackroomAttrKey,
  type BackroomRoleId,
  evaluateAllBackroomRoles,
  HOYD_PERSONALITIES,
  type HoydPersonalityTier,
  parseBackroomOcrText,
  type ScoutAssignmentMode
} from "@/lib/fm27BackroomRoles";
import { runDualPassBrowserOcr } from "@/lib/fm27StaffOptimizer";
import { Fm27QuickStart, Fm27Shell, safeReadPrefs, safeWritePrefs } from "./Fm27Shell";

function numToLevelIdx(n: number): number {
  const idx = attributeLevels.findIndex((l) => n <= l.maxValue);
  return idx >= 0 ? idx : 7;
}

function buildDefaultNums(): Record<BackroomAttrKey, number> {
  return {
    jpa: 16,
    jpp: 18,
    adaptability: 16,
    wwy: 16,
    physiotherapy: 18,
    sportsScience: 16,
    analyzingData: 16,
    peopleManagement: 14,
    negotiating: 14,
    tacticalKnowledge: 15,
    fitness: 14,
    authority: 14,
    determination: 16,
    motivating: 14
  };
}

function buildDefaultLevels(nums: Record<BackroomAttrKey, number>): Record<BackroomAttrKey, number> {
  const out = {} as Record<BackroomAttrKey, number>;
  (Object.keys(BACKROOM_ATTR_LABELS) as BackroomAttrKey[]).forEach((k) => {
    out[k] = numToLevelIdx(nums[k]);
  });
  return out;
}

export function Fm27BackroomClient({ seoFooter }: { seoFooter: React.ReactNode }) {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [scale, setScale] = useState<"words" | "nums">("words");
  const [selectedRole, setSelectedRole] = useState<BackroomRoleId>("physio");
  const [scoutMode, setScoutMode] = useState<ScoutAssignmentMode>("foreign");
  const [nums, setNums] = useState<Record<BackroomAttrKey, number>>(() => buildDefaultNums());
  const [levels, setLevels] = useState<Record<BackroomAttrKey, number>>(() =>
    buildDefaultLevels(buildDefaultNums())
  );
  const [hoydPers, setHoydPers] = useState<HoydPersonalityTier>("model_citizen");
  const [hoydFormationMatch, setHoydFormationMatch] = useState<boolean>(true);
  const [popover, setPopover] = useState<{ key: BackroomAttrKey; top: number; left: number } | null>(null);

  const [scanOpen, setScanOpen] = useState(false);
  const [scanBusy, setScanBusy] = useState(false);
  const [scanStatus, setScanStatus] = useState("");
  const [scanText, setScanText] = useState("");
  const scanFileRef = useRef<HTMLInputElement | null>(null);
  const resultPanelRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const prefs = safeReadPrefs();
    if (prefs.theme === "light") setTheme("light");
    if (prefs.calcScale === "nums") setScale("nums");
  }, []);

  useEffect(() => {
    const closePop = () => setPopover(null);
    window.addEventListener("click", closePop);
    return () => window.removeEventListener("click", closePop);
  }, []);

  const applyScanned = (raw: string) => {
    const res = parseBackroomOcrText(raw);
    if (res.matchedCount === 0) {
      setScanStatus("Could not detect staff attributes yet — crop around the attribute columns or paste text below.");
      return;
    }
    setLevels((prev) => ({ ...prev, ...(res.levels as Record<BackroomAttrKey, number>) }));
    setNums((prev) => ({ ...prev, ...(res.nums as Record<BackroomAttrKey, number>) }));
    setScanOpen(false);
    setScanText("");
    setScanStatus("");
  };

  const runBackroomImageOcr = async (file: File) => {
    setScanBusy(true);
    setScanStatus("Reading staff screenshot in browser...");
    try {
      const { invertedText, rawText } = await runDualPassBrowserOcr(file, (msg) => setScanStatus(msg));
      const invCnt = parseBackroomOcrText(invertedText).matchedCount;
      const rawCnt = parseBackroomOcrText(rawText).matchedCount;
      applyScanned(rawCnt > invCnt ? rawText : invertedText);
    } catch {
      setScanStatus("OCR unavailable offline — paste text below.");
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

  const active = useMemo(
    () => evaluated.find((e) => e.role.id === selectedRole) ?? evaluated[0],
    [evaluated, selectedRole]
  );

  const stepAttr = (key: BackroomAttrKey, dir: -1 | 1) => {
    if (scale === "words") {
      const next = Math.min(7, Math.max(0, levels[key] + dir));
      setLevels((prev) => ({ ...prev, [key]: next }));
      setNums((prev) => ({
        ...prev,
        [key]: Math.round(attributeLevels[next].estimatedValue)
      }));
    } else {
      const next = Math.min(20, Math.max(1, nums[key] + dir));
      setNums((prev) => ({ ...prev, [key]: next }));
      setLevels((prev) => ({ ...prev, [key]: numToLevelIdx(next) }));
    }
  };

  const renderCard = (key: BackroomAttrKey, tier: "key" | "tie") => {
    const isPrim = tier === "key";
    const lvlIdx = scale === "nums" ? numToLevelIdx(nums[key]) : levels[key];
    const lvlLabel = attributeLevels[lvlIdx]?.label ?? "Average";
    const nVal = scale === "nums" ? nums[key] : attributeLevels[lvlIdx]?.estimatedValue ?? 10;
    const valColor =
      lvlIdx >= 5 ? "var(--accent-ink)" : lvlIdx <= 1 ? "var(--ink-3)" : "var(--ink-1)";

    return (
      <div
        key={key}
        className={`iw-attr-card ${isPrim ? "is-primary" : "is-support"}`}
      >
        <div className="iw-attr-lbl-wrap">
          <span className="iw-attr-lbl">{BACKROOM_ATTR_LABELS[key]}</span>
          <span className={`iw-wgt-pill ${isPrim ? "is-primary" : "is-support"}`}>
            {isPrim ? "KEY" : "BONUS"}
          </span>
        </div>
        <div className="iw-stepper">
          <button
            type="button"
            className="iw-step-btn"
            disabled={scale === "nums" ? nums[key] <= 1 : levels[key] <= 0}
            aria-label={`Decrease ${BACKROOM_ATTR_LABELS[key]}`}
            onClick={() => stepAttr(key, -1)}
          >
            −
          </button>
          <button
            type="button"
            className="iw-step-val tabular"
            style={{ color: valColor }}
            onClick={(e) => {
              e.stopPropagation();
              const r = e.currentTarget.getBoundingClientRect();
              setPopover({
                key,
                top: Math.min(window.innerHeight - 250, r.bottom + 5),
                left: Math.min(window.innerWidth - 200, Math.max(10, r.left - 12))
              });
            }}
          >
            <span>{scale === "nums" ? `${nums[key]} · ${lvlLabel}` : lvlLabel}</span>
            <span style={{ fontSize: 10, opacity: 0.5 }}>▾</span>
          </button>
          <button
            type="button"
            className="iw-step-btn"
            disabled={scale === "nums" ? nums[key] >= 20 : levels[key] >= 7}
            aria-label={`Increase ${BACKROOM_ATTR_LABELS[key]}`}
            onClick={() => stepAttr(key, 1)}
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

  const toneColor = (t: "elite" | "good" | "warn" | "bad") =>
    t === "elite"
      ? "var(--accent-ink)"
      : t === "good"
      ? "#60a5fa"
      : t === "warn"
      ? "#fbbf24"
      : "#f87171";

  const shortVerdict = (t: "elite" | "good" | "warn" | "bad") =>
    t === "elite" ? "Hire (Elite)" : t === "good" ? "Strong" : t === "warn" ? "Backup" : "Avoid";

  return (
    <Fm27Shell activeNav="staffcalc" theme={theme} seoFooter={seoFooter}>
      <header className="iw-top-bar">
        <div className="iw-h1-wrap">
          <h1 className="iw-h1">Scout, Physio &amp; Head of Youth Checker</h1>
          <span className="iw-h1-sub">
            Real FM Key attributes (non-coaches don&apos;t use star ratings)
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
          "Pick the staff job you are hiring for below",
          "Set ONLY the Key attribute(s) FM highlights on their profile",
          "Read the instant Hire / Avoid verdict on the right"
        ]}
      />

      {/* 6 Backroom Specialist Tiles — ZERO fake numbers or invented percentages! */}
      <section aria-label="Backroom specialist roles">
        <div className="iw-zones-6">
          {evaluated.map((ev) => {
            const isAct = ev.role.id === selectedRole;
            return (
              <button
                key={ev.role.id}
                type="button"
                className={`iw-zone-tile ${isAct ? "is-active" : ""}`}
                onClick={() => setSelectedRole(ev.role.id)}
              >
                <div className="iw-zone-top">
                  <span className="iw-zone-name">{ev.role.shortName}</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 4 }}>
                  <strong style={{ fontSize: 12, color: toneColor(ev.tone) }}>
                    {shortVerdict(ev.tone)}
                  </strong>
                  <span style={{ fontSize: 11, color: "var(--ink-4)" }}>
                    {ev.activeKeyKeys.length} Key {ev.activeKeyKeys.length === 1 ? "stat" : "stats"}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {selectedRole === "scout" ? (
          <div className="iw-style-subbar">
            <span className="iw-style-subbar-lbl">Scout Assignment:</span>
            <button
              type="button"
              className={`iw-style-pill ${scoutMode === "foreign" ? "is-active" : ""}`}
              onClick={() => setScoutMode("foreign")}
            >
              Scouting Foreign Countries (Needs Adaptability)
            </button>
            <button
              type="button"
              className={`iw-style-pill ${scoutMode === "domestic" ? "is-active" : ""}`}
              onClick={() => setScoutMode("domestic")}
            >
              Domestic / Chief Scout (Adaptability Not Needed)
            </button>
          </div>
        ) : (
          <div className="iw-style-subbar is-specialist">
            <span className="iw-style-subbar-lbl">In-Game Rule:</span>
            <span style={{ color: "var(--ink-2)", fontSize: 12 }}>{active.role.inGameTruth}</span>
          </div>
        )}
      </section>

      <div className="iw-calc-split">
        <div>
          <div className="iw-sec-head">
            <h2 className="iw-sec-title">
              1. Must-Have Key {active.activeKeyKeys.length === 1 ? "Attribute" : "Attributes"} ({active.activeKeyKeys.length})
            </h2>
            <span className="iw-sec-sub">Highlighted in green inside FM27</span>
          </div>
          <div className="iw-attr-grid">
            {active.activeKeyKeys.map((k) => renderCard(k, "key"))}
          </div>

          {selectedRole === "hoyd" && (
            <div
              style={{
                marginTop: 14,
                padding: "13px 15px",
                borderRadius: 12,
                background: "var(--accent-soft)",
                border: "1px solid var(--accent-line)"
              }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: "var(--accent-ink)" }}>
                  2. Must-Check HoYD Youth Intake Rules (Personality &amp; Preferred Formation)
                </div>
                <Link
                  href="/fm27-personality-calculator"
                  style={{ fontSize: 11.5, color: "var(--accent-ink)", fontWeight: 600, textDecoration: "none" }}
                >
                  Check HoYD Hidden Personality →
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
                >
                  <span>{hoydFormationMatch ? "✓ Matches My Club Formation" : "⚠ Different Preferred Formation"}</span>
                </button>
              </div>
              <p style={{ fontSize: 12, color: "var(--ink-2)", margin: "8px 0 0", lineHeight: 1.45 }}>
                {HOYD_PERSONALITIES.find((x) => x.id === hoydPers)?.note}
              </p>
            </div>
          )}

          {active.role.tieBreakerKeys.length > 0 && (
            <>
              <div className="iw-sec-head" style={{ marginTop: 16 }}>
                <h2 className="iw-sec-title">
                  {selectedRole === "hoyd" ? "3." : "2."} Secondary Tie-Breakers (Only if two candidates tie on Key stats)
                </h2>
              </div>
              <div className="iw-attr-grid" style={{ marginBottom: 14 }}>
                {active.role.tieBreakerKeys.map((k) => renderCard(k, "tie"))}
              </div>
            </>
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
            <strong style={{ fontSize: 12.5, color: "var(--ink-1)" }}>
              {active.role.fullName}
            </strong>
            <strong style={{ fontSize: 13, color: toneColor(active.tone) }}>
              {active.verdict} ↓
            </strong>
          </div>
        </div>

        {/* Right Sticky Hiring Verdict Panel — 100% Honest, Zero Fake Percentages */}
        <aside ref={resultPanelRef} className="iw-result-panel" aria-label="Backroom staff hiring verdict">
          <div>
            <span
              style={{
                fontSize: 11,
                fontWeight: 600,
                color: "var(--ink-3)",
                textTransform: "uppercase",
                letterSpacing: "0.04em"
              }}
            >
              Hiring Verdict · {active.role.fullName}
            </span>

            <div
              style={{
                marginTop: 10,
                padding: "14px",
                borderRadius: 12,
                background: "var(--bg-canvas)",
                border: "1px solid var(--line)"
              }}
            >
              <div style={{ fontSize: 20, fontWeight: 700, color: toneColor(active.tone) }}>
                {active.verdict}
              </div>
              <p style={{ fontSize: 13, color: "var(--ink-2)", margin: "6px 0 0", lineHeight: 1.5 }}>
                {active.summaryLine}
              </p>
            </div>

            <div className="iw-tip-box" style={{ marginTop: 12 }}>
              <strong>What to check in FM27:</strong> {active.actionTip}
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
                All 6 Non-Coach Jobs for These Stats
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                {evaluated.map((ev) => (
                  <button
                    key={ev.role.id}
                    type="button"
                    className={`iw-rank-row ${ev.role.id === selectedRole ? "is-selected" : ""}`}
                    onClick={() => setSelectedRole(ev.role.id)}
                  >
                    <span style={{ fontSize: 12.5, fontWeight: 500, color: "var(--ink-1)" }}>
                      {ev.role.fullName}
                    </span>
                    <strong style={{ fontSize: 12, color: toneColor(ev.tone) }}>
                      {shortVerdict(ev.tone)}
                    </strong>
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
          aria-label="Scan backroom staff screenshot"
        >
          <div className="iw-mobile-sheet" style={{ maxWidth: 480, margin: "0 auto" }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <strong style={{ fontSize: 15 }}>Scan Staff Screenshot (Ctrl+V)</strong>
              <button type="button" className="iw-reset-btn" onClick={() => setScanOpen(false)}>
                Close ✕
              </button>
            </div>
            <p style={{ fontSize: 12.5, color: "var(--ink-3)", margin: 0, lineHeight: 1.5 }}>
              Snip the staff member&apos;s attributes in FM27 and press <strong>Ctrl+V</strong>, or upload an image below.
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
            <button
              type="button"
              className="iw-primary-btn"
              disabled={scanBusy}
              onClick={() => scanFileRef.current?.click()}
            >
              {scanBusy ? "Scanning..." : "Choose Screenshot"}
            </button>
            {scanStatus && <div style={{ fontSize: 12, color: "var(--accent-ink)" }}>{scanStatus}</div>}
            <textarea
              value={scanText}
              onChange={(e) => setScanText(e.target.value)}
              rows={3}
              className="iw-paste-area"
              placeholder="Or paste attribute lines (e.g. Physiotherapy Elite)..."
            />
            {scanText.trim() && (
              <button type="button" className="iw-chip" onClick={() => applyScanned(scanText)}>
                Apply Pasted Text
              </button>
            )}
          </div>
        </div>
      )}

      {popover && (
        <div
          className="iw-popover is-open"
          style={{ top: popover.top, left: popover.left }}
          onClick={(e) => e.stopPropagation()}
        >
          {attributeLevels.map((lvl, idx) => (
            <button
              key={lvl.id}
              type="button"
              className={`iw-pop-opt ${levels[popover.key] === idx ? "is-sel" : ""}`}
              onClick={() => {
                setLevels((prev) => ({ ...prev, [popover.key]: idx }));
                setNums((prev) => ({ ...prev, [popover.key]: Math.round(lvl.estimatedValue) }));
                setPopover(null);
              }}
            >
              <span>{lvl.label}</span>
              <span className="tabular" style={{ fontSize: 11, color: "var(--ink-3)" }}>
                {lvl.minValue}–{lvl.maxValue}
              </span>
            </button>
          ))}
        </div>
      )}
    </Fm27Shell>
  );
}
