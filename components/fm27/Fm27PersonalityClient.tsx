"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { attributeLevels } from "@/lib/attributeLevels";
import {
  type MediaHandlingId,
  MEDIA_HANDLING_STYLES,
  parseYouthIntakeHtmlOrTsv,
  PERSONALITIES,
  SAMPLE_YOUTH_INTAKE_TSV,
  type ScoutReportHintId,
  solvePersonalityAndMedia
} from "@/lib/fm27PersonalitySolver";
import {
  copyPlainText,
  Fm27QuickStart,
  Fm27Shell,
  safeReadPrefs,
  safeWritePrefs
} from "./Fm27Shell";
import { Fm27InfoTip } from "./Fm27Tooltip";

interface ArchetypePreset {
  id: string;
  label: string;
  personalityId: string;
  mediaStyles: MediaHandlingId[];
  age23Plus: boolean;
  isNewgen: boolean;
  detRange: [number, number] | null;
}

const COMMON_12_IDS = new Set([
  "balanced",
  "spirited",
  "resolute",
  "fairly_professional",
  "driven",
  "fickle",
  "model_citizen",
  "perfectionist",
  "professional",
  "mercenary",
  "unambitious",
  "casual"
]);

const ARCHETYPES: ArchetypePreset[] = [
  {
    id: "evasive_unflappable",
    label: "Spirited + Evasive/Unflappable",
    personalityId: "spirited",
    mediaStyles: ["evasive", "unflappable"],
    age23Plus: false,
    isNewgen: true,
    detRange: [16, 16]
  },
  {
    id: "model_citizen",
    label: "Model Citizen Wonderkid",
    personalityId: "model_citizen",
    mediaStyles: ["reserved"],
    age23Plus: false,
    isNewgen: true,
    detRange: [18, 18]
  },
  {
    id: "perfectionist",
    label: "Driven Perfectionist",
    personalityId: "perfectionist",
    mediaStyles: ["media_friendly", "volatile"],
    age23Plus: false,
    isNewgen: true,
    detRange: [17, 17]
  },
  {
    id: "fickle_regen",
    label: "Fickle Regen (Hidden Pro?)",
    personalityId: "fickle",
    mediaStyles: ["evasive"],
    age23Plus: false,
    isNewgen: true,
    detRange: [15, 15]
  },
  {
    id: "balanced_level",
    label: "Balanced + Level-headed",
    personalityId: "balanced",
    mediaStyles: ["level_headed"],
    age23Plus: false,
    isNewgen: false,
    detRange: [14, 14]
  },
  {
    id: "mercenary_outspoken",
    label: "Mercenary + Outspoken",
    personalityId: "mercenary",
    mediaStyles: ["outspoken", "volatile"],
    age23Plus: false,
    isNewgen: true,
    detRange: [16, 16]
  }
];

const REPORT_HINT_OPTIONS: { id: ScoutReportHintId; label: string; group: "big" | "loy" }[] = [
  { id: "relishes_big", label: "Relishes big matches", group: "big" },
  { id: "uncomfortable_big", label: "Dislikes big matches", group: "big" },
  { id: "loyal_servant", label: "Fiercely loyal", group: "loy" },
  { id: "money_driven", label: "Driven by financial gain", group: "loy" }
];

const EXCLUSIVE_SOLO_MHS: MediaHandlingId[] = ["level_headed"];

export function Fm27PersonalityClient({ seoFooter }: { seoFooter: React.ReactNode }) {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [viewMode, setViewMode] = useState<"single" | "batch">("single");
  const [scale, setScale] = useState<"nums" | "words">("nums");
  const [personalityId, setPersonalityId] = useState<string>("spirited");
  const [mediaStyles, setMediaStyles] = useState<MediaHandlingId[]>(["evasive", "unflappable"]);
  const [age23Plus, setAge23Plus] = useState<boolean>(false);
  const [isNewgen, setIsNewgen] = useState<boolean>(true);
  const [detEnabled, setDetEnabled] = useState<boolean>(true);
  const [detNum, setDetNum] = useState<number>(16);
  const [detWordIdx, setDetWordIdx] = useState<number>(5);
  const [leaEnabled, setLeaEnabled] = useState<boolean>(false);
  const [leaNum, setLeaNum] = useState<number>(12);
  const [leaWordIdx, setLeaWordIdx] = useState<number>(3);
  const [reportHints, setReportHints] = useState<ScoutReportHintId[]>([]);

  const [persSearch, setPersSearch] = useState<string>("");
  const [tierFilter, setTierFilter] = useState<"all" | "elite" | "positive" | "neutral" | "warning">("all");
  const [showAll40, setShowAll40] = useState<boolean>(false);
  const [refineOpen, setRefineOpen] = useState<boolean>(false);
  const [activePreset, setActivePreset] = useState<string | null>("evasive_unflappable");
  const [batchRaw, setBatchRaw] = useState<string>(SAMPLE_YOUTH_INTAKE_TSV);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const resultPanelRef = useRef<HTMLElement | null>(null);
  const batchFileRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const prefs = safeReadPrefs();
    if (prefs.theme === "light") setTheme("light");
    if (prefs.calcScale === "words") setScale("words");
    try {
      const h = window.location.hash || "";
      if (h.includes("pers=")) {
        const params = new URLSearchParams(h.slice(1));
        const pId = params.get("pers");
        const found = pId ? PERSONALITIES.find((x) => x.id === pId) : undefined;
        if (found) {
          setPersonalityId(found.id);
          setMediaStyles([]);
          setActivePreset(null);
          if (found.minAge23) setAge23Plus(true);
          if (found.newgenOnly) setIsNewgen(true);
        }
      }
    } catch {
      // ignore hash errors
    }
  }, []);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg(null), 2100);
  };

  const detRange: [number, number] | undefined = useMemo(() => {
    if (!detEnabled) return undefined;
    if (scale === "nums") return [detNum, detNum];
    const lvl = attributeLevels[detWordIdx];
    return [lvl.minValue, lvl.maxValue];
  }, [detEnabled, scale, detNum, detWordIdx]);

  const leaRange: [number, number] | undefined = useMemo(() => {
    if (!leaEnabled) return undefined;
    if (scale === "nums") return [leaNum, leaNum];
    const lvl = attributeLevels[leaWordIdx];
    return [lvl.minValue, lvl.maxValue];
  }, [leaEnabled, scale, leaNum, leaWordIdx]);

  const decoded = useMemo(
    () =>
      solvePersonalityAndMedia({
        personalityId,
        mediaStyles,
        age23Plus,
        isNewgen,
        detRange,
        leaRange,
        reportHints
      }),
    [personalityId, mediaStyles, age23Plus, isNewgen, detRange, leaRange, reportHints]
  );

  const batchResult = useMemo(() => parseYouthIntakeHtmlOrTsv(batchRaw), [batchRaw]);

  const activePersonality = useMemo(
    () => PERSONALITIES.find((p) => p.id === personalityId) ?? PERSONALITIES[0],
    [personalityId]
  );

  const isExpandedList = showAll40 || persSearch.trim().length > 0 || tierFilter !== "all";

  const filteredPersonalities = useMemo(() => {
    const q = persSearch.trim().toLowerCase();
    return PERSONALITIES.filter((p) => {
      if (tierFilter !== "all" && p.tier !== tierFilter) return false;
      if (q && !p.label.toLowerCase().includes(q) && !p.summary.toLowerCase().includes(q)) {
        return false;
      }
      if (!isExpandedList && !COMMON_12_IDS.has(p.id) && p.id !== personalityId) {
        return false;
      }
      return true;
    });
  }, [persSearch, tierFilter, isExpandedList, personalityId]);

  const applyArchetype = (a: ArchetypePreset) => {
    setPersonalityId(a.personalityId);
    setMediaStyles(a.mediaStyles);
    setAge23Plus(a.age23Plus);
    setIsNewgen(a.isNewgen);
    if (a.detRange) {
      setDetEnabled(true);
      setDetNum(a.detRange[0]);
      const idx = attributeLevels.findIndex(
        (l) => a.detRange![0] >= l.minValue && a.detRange![0] <= l.maxValue
      );
      if (idx >= 0) setDetWordIdx(idx);
    } else {
      setDetEnabled(false);
    }
    setLeaEnabled(false);
    setReportHints([]);
    setActivePreset(a.id);
    setViewMode("single");
  };

  const toggleMediaStyle = (id: MediaHandlingId) => {
    setActivePreset(null);
    setMediaStyles((prev) => {
      if (prev.includes(id)) {
        return prev.filter((x) => x !== id);
      }
      if (EXCLUSIVE_SOLO_MHS.includes(id)) {
        return [id];
      }
      const next = prev.filter((x) => !EXCLUSIVE_SOLO_MHS.includes(x));
      if (id === "evasive") {
        return [...next.filter((x) => x !== "media_friendly" && x !== "outspoken"), id];
      }
      if (id === "media_friendly") {
        return [...next.filter((x) => x !== "evasive" && x !== "outspoken"), id];
      }
      if (id === "outspoken") {
        return [
          ...next.filter(
            (x) => x !== "media_friendly" && x !== "evasive" && x !== "reserved"
          ),
          id
        ];
      }
      if (id === "reserved") {
        return [...next.filter((x) => x !== "outspoken" && x !== "confrontational"), id];
      }
      if (id === "short_tempered") {
        return [...next.filter((x) => x !== "volatile" && x !== "unflappable" && x !== "reserved"), id];
      }
      if (id === "volatile") {
        return [...next.filter((x) => x !== "short_tempered" && x !== "unflappable" && x !== "reserved"), id];
      }
      if (id === "unflappable") {
        return [
          ...next.filter(
            (x) => x !== "volatile" && x !== "short_tempered" && x !== "confrontational"
          ),
          id
        ];
      }
      return [...next, id];
    });
  };

  const selectPersonality = (id: string) => {
    setActivePreset(null);
    setPersonalityId(id);
    const p = PERSONALITIES.find((x) => x.id === id);
    if (p?.minAge23 && !age23Plus) setAge23Plus(true);
    if (p?.newgenOnly && !isNewgen) setIsNewgen(true);
  };

  const toggleReportHint = (opt: (typeof REPORT_HINT_OPTIONS)[number]) => {
    setActivePreset(null);
    setReportHints((prev) => {
      if (prev.includes(opt.id)) return prev.filter((x) => x !== opt.id);
      const siblingIds = REPORT_HINT_OPTIONS.filter((o) => o.group === opt.group).map((o) => o.id);
      return [...prev.filter((x) => !siblingIds.includes(x)), opt.id];
    });
  };

  const copySummary = () => {
    const mhsText =
      mediaStyles.length > 0
        ? mediaStyles
            .map((m) => MEDIA_HANDLING_STYLES.find((s) => s.id === m)?.label ?? m)
            .join(", ")
        : "Any Media Handling";
    const lines = [
      `FM27 Decoded Profile: ${activePersonality.label} (${mhsText})`,
      `Wonderkid Growth Index: ${decoded.devScore}/100 (${decoded.devTier}) · Mentoring: ${decoded.mentorVerdict}`,
      ...decoded.orderedAttributes.map(
        (a) =>
          `- ${a.label}: ${a.min === a.max ? `${a.min} (Exact)` : a.min === 1 && a.max === 20 ? "Any (1–20)" : `${a.min}–${a.max}`}`
      )
    ];
    copyPlainText(lines.join("\n"));
    showToast("Copied hidden attribute report to clipboard");
  };

  const tierBadgeColor =
    decoded.devTier === "Elite Rocket"
      ? "var(--accent-ink)"
      : decoded.devTier === "Fast Developer"
      ? "#34d399"
      : decoded.devTier === "Red Flag"
      ? "#f87171"
      : "var(--gold-ink)";

  const proR = decoded.ranges.professionalism;
  const proStr = proR[0] === proR[1] ? `${proR[0]}` : `${proR[0]}–${proR[1]}`;

  return (
    <Fm27Shell activeNav="personality" theme={theme} seoFooter={seoFooter}>
      <header className="iw-top-bar">
        <div className="iw-h1-wrap">
          <h1 className="iw-h1">FM27 Personality Decoder</h1>
          <span className="iw-h1-sub">
            Exact hidden Professionalism &amp; Ambition solver
          </span>
        </div>

        <div className="iw-pill-toggles">
          <div className="iw-soft-seg" role="group" aria-label="Decoder mode">
            <button
              type="button"
              className={viewMode === "single" ? "is-active" : ""}
              onClick={() => setViewMode("single")}
            >
              Single Player
            </button>
            <button
              type="button"
              className={viewMode === "batch" ? "is-active" : ""}
              onClick={() => setViewMode("batch")}
            >
              Youth Intake (.html)
            </button>
          </div>

          <div className="iw-soft-seg" role="group" aria-label="Visible attribute input scale">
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
          "In FM27, open Player Profile → Overview",
          "Click their Personality & Media Handling Style below",
          "Read exact hidden Professionalism (1–20) on the right"
        ]}
        htmlHelpMode="players"
      />

      {viewMode === "batch" ? (
        <section aria-label="Batch Youth Intake Decoder">
          <div className="iw-dropzone">
            <div style={{ flex: "1 1 320px", minWidth: 0 }}>
              <div style={{ fontSize: 14, fontWeight: 600, color: "var(--ink-1)" }}>
                Youth Intake Day Batch Decoder (Sort all 16 regens by Hidden Professionalism)
              </div>
              <p style={{ fontSize: 12.5, color: "var(--ink-3)", margin: "4px 0 0", lineHeight: 1.45 }}>
                In FM27, open your Youth Candidates list (with <strong>Personality</strong>,{" "}
                <strong>Media Handling Style</strong> &amp; <strong>Determination</strong> columns visible) → press{" "}
                <strong>Ctrl+P → Web Page (.html)</strong> → drop the file here.
              </p>
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <input
                ref={batchFileRef}
                type="file"
                accept=".html,.htm,.txt,.csv,.tsv"
                style={{ display: "none" }}
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  const reader = new FileReader();
                  reader.onload = () => {
                    setBatchRaw(String(reader.result || ""));
                    showToast(`Decoded ${f.name}`);
                  };
                  reader.readAsText(f);
                }}
              />
              <button
                type="button"
                className="iw-primary-btn"
                onClick={() => batchFileRef.current?.click()}
              >
                Choose Intake .html
              </button>
              <button
                type="button"
                className="iw-chip"
                onClick={() => {
                  setBatchRaw(SAMPLE_YOUTH_INTAKE_TSV);
                  showToast("Loaded sample 5-player Youth Intake");
                }}
              >
                Load Sample Intake
              </button>
            </div>
          </div>

          <textarea
            value={batchRaw}
            onChange={(e) => setBatchRaw(e.target.value)}
            rows={4}
            className="iw-paste-area"
            aria-label="Paste Youth Intake HTML or tab-separated rows"
            style={{ marginBottom: 14 }}
          />

          {batchResult.error ? (
            <div className="iw-tip-box" style={{ borderColor: "rgba(239,68,68,0.4)", color: "#fca5a5" }}>
              {batchResult.error}
            </div>
          ) : (
            <div className="iw-opt-table-wrap" role="region" aria-label="Decoded Youth Intake Prospects">
              <table className="iw-clean-table iw-opt-table">
                <thead>
                  <tr>
                    <th>Youth Prospect</th>
                    <th>Personality + Media</th>
                    <th>Hidden Professionalism</th>
                    <th>Growth Verdict</th>
                  </tr>
                </thead>
                <tbody>
                  {batchResult.rows.map((r) => (
                    <tr key={r.id}>
                      <td>
                        <strong style={{ color: "var(--ink-1)" }}>{r.name}</strong>
                        <span style={{ fontSize: 11.5, color: "var(--ink-3)", marginLeft: 6 }}>
                          {r.age}y
                        </span>
                      </td>
                      <td style={{ fontSize: 12.5, color: "var(--ink-2)" }}>
                        <strong>{r.personalityLabel}</strong> · {r.mediaLabel}
                      </td>
                      <td className="tabular">
                        <strong
                          style={{
                            color:
                              r.proRange[0] >= 15
                                ? "var(--accent-ink)"
                                : r.proRange[1] <= 6
                                ? "#f87171"
                                : "var(--ink-1)"
                          }}
                        >
                          {r.proRange[0] === r.proRange[1]
                            ? `${r.proRange[0]} Exact`
                            : `${r.proRange[0]}–${r.proRange[1]}`}
                        </strong>
                        <span style={{ fontSize: 11.5, color: "var(--ink-3)", marginLeft: 8 }}>
                          Tem {r.temRange[0]}–{r.temRange[1]}
                        </span>
                      </td>
                      <td>
                        <span className="iw-role-pill is-best tabular">
                          {r.devTier} ({r.devScore}/100)
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      ) : (
        <>
          <section className="iw-smart-bar" aria-label="Quick wonderkid and player presets">
            <div className="iw-chips">
              <span style={{ fontSize: 12, color: "var(--ink-3)", marginRight: 2 }}>
                Quick test:
              </span>
              {ARCHETYPES.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  className={`iw-chip ${activePreset === a.id ? "is-active" : ""}`}
                  onClick={() => applyArchetype(a)}
                >
                  <span>{a.label}</span>
                </button>
              ))}
            </div>
          </section>

          <div className="iw-calc-split">
            <div>
              {/* 1. Personality Selector FIRST (EFEM + ChatGPT Smart Order!) */}
              <div className="iw-sec-head">
                <h2 className="iw-sec-title">
                  1. Select Player Personality ({isExpandedList ? "All 40" : "Top 12 Common"})
                </h2>
                <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                  {(["all", "elite", "positive", "warning"] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setTierFilter(t)}
                      className={`iw-mini-filter ${tierFilter === t ? "is-active" : ""}`}
                    >
                      {t === "all" ? "All" : t === "elite" ? "Elite" : t === "positive" ? "Positive" : "Red Flags"}
                    </button>
                  ))}
                  <input
                    type="search"
                    value={persSearch}
                    onChange={(e) => setPersSearch(e.target.value)}
                    placeholder="Search 40..."
                    aria-label="Search 40 FM27 personalities"
                    className="iw-mini-search"
                  />
                  {!persSearch.trim() && tierFilter === "all" && (
                    <button
                      type="button"
                      className="iw-reset-btn"
                      onClick={() => setShowAll40((v) => !v)}
                    >
                      {showAll40 ? "Top 12 ▴" : "All 40 ▾"}
                    </button>
                  )}
                </div>
              </div>

              <div className="iw-pers-grid">
                {filteredPersonalities.map((p) => {
                  const isSel = p.id === personalityId;
                  const dotColor =
                    p.tier === "elite"
                      ? "var(--accent-ink)"
                      : p.tier === "positive"
                      ? "#60a5fa"
                      : p.tier === "warning"
                      ? "#f87171"
                      : "var(--ink-4)";
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => selectPersonality(p.id)}
                      className={`iw-pers-pill ${isSel ? "is-active" : ""}`}
                      title={p.summary}
                    >
                      <span className="iw-pers-dot" style={{ background: dotColor }} />
                      <span className="iw-pers-lbl">{p.label}</span>
                      {p.newgenOnly && <span className="iw-pers-tag">Regen</span>}
                      {p.minAge23 && <span className="iw-pers-tag">23+</span>}
                    </button>
                  );
                })}
              </div>

              {/* 2. Media Handling Style Multi-Select */}
              <div className="iw-sec-head" style={{ marginTop: 16 }}>
                <h2 className="iw-sec-title">
                  2. Select Media Handling Style (from Overview → Information)
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setMediaStyles([]);
                    setActivePreset(null);
                  }}
                  className="iw-reset-btn"
                >
                  {mediaStyles.length === 0 ? "Any / Unknown" : "Clear Media Tags"}
                </button>
              </div>

              <div className="iw-mhs-grid">
                {MEDIA_HANDLING_STYLES.map((m) => {
                  const isSel = mediaStyles.includes(m.id);
                  const toneColor =
                    m.tone === "positive"
                      ? "var(--accent-ink)"
                      : m.tone === "warning"
                      ? "#f87171"
                      : "var(--ink-2)";
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => toggleMediaStyle(m.id)}
                      className={`iw-mhs-card ${isSel ? "is-active" : ""}`}
                    >
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6 }}>
                        <span style={{ fontWeight: 600, fontSize: 12.5, color: isSel ? "var(--ink-1)" : toneColor }}>
                          {m.label}
                        </span>
                        <span
                          style={{
                            fontSize: 10.5,
                            color: isSel ? "var(--accent-ink)" : "var(--ink-4)",
                            fontWeight: 600
                          }}
                        >
                          {isSel ? "Selected" : "+ Add"}
                        </span>
                      </div>
                      <span style={{ fontSize: 11, color: "var(--ink-3)", lineHeight: 1.35 }}>
                        {m.hint}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* 3. Progressive Disclosure: Optional Narrowing (Age, Determination & Scout Clues) */}
              <div style={{ marginTop: 16 }}>
                <button
                  type="button"
                  onClick={() => setRefineOpen((v) => !v)}
                  aria-expanded={refineOpen}
                  style={{
                    width: "100%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 8,
                    padding: "10px 13px",
                    borderRadius: 11,
                    border: "1px solid var(--line)",
                    background: "var(--bg-elevated)",
                    color: "var(--ink-1)",
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: "pointer"
                  }}
                >
                  <span>3. Optional: Narrow Further with Age, Determination &amp; Scout Clues</span>
                  <span style={{ fontSize: 12, color: "var(--accent-ink)" }}>
                    {refineOpen ? "Hide ▴" : `${age23Plus ? "23+" : "U23"} · Det ${detEnabled ? (scale === "nums" ? detNum : attributeLevels[detWordIdx].label) : "Any"} ▾`}
                  </span>
                </button>

                {refineOpen && (
                  <div style={{ marginTop: 10 }}>
                    <div className="iw-context-row">
                      <div className="iw-context-card">
                        <span className="iw-attr-lbl">Player Origin</span>
                        <div className="iw-soft-seg">
                          <button
                            type="button"
                            className={isNewgen ? "is-active" : ""}
                            onClick={() => {
                              setIsNewgen(true);
                              setActivePreset(null);
                            }}
                          >
                            Newgen / Regen
                          </button>
                          <button
                            type="button"
                            className={!isNewgen ? "is-active" : ""}
                            onClick={() => {
                              setIsNewgen(false);
                              setActivePreset(null);
                            }}
                          >
                            Real Player
                          </button>
                        </div>
                      </div>

                      <div className="iw-context-card">
                        <span className="iw-attr-lbl">Age Bracket</span>
                        <div className="iw-soft-seg">
                          <button
                            type="button"
                            className={!age23Plus ? "is-active" : ""}
                            onClick={() => {
                              setAge23Plus(false);
                              setActivePreset(null);
                            }}
                          >
                            Under 23
                          </button>
                          <button
                            type="button"
                            className={age23Plus ? "is-active" : ""}
                            onClick={() => {
                              setAge23Plus(true);
                              setActivePreset(null);
                            }}
                          >
                            23+ yrs
                          </button>
                        </div>
                      </div>

                      <div className="iw-context-card">
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6 }}>
                          <span className="iw-attr-lbl">Determination</span>
                          <button
                            type="button"
                            className="iw-reset-btn"
                            onClick={() => {
                              setDetEnabled((v) => !v);
                              setActivePreset(null);
                            }}
                          >
                            {detEnabled ? "Known" : "Any"}
                          </button>
                        </div>
                        {detEnabled ? (
                          <div className="iw-stepper">
                            <button
                              type="button"
                              className="iw-step-btn"
                              disabled={scale === "nums" ? detNum <= 1 : detWordIdx <= 0}
                              onClick={() => {
                                setActivePreset(null);
                                if (scale === "nums") setDetNum((n) => Math.max(1, n - 1));
                                else setDetWordIdx((i) => Math.max(0, i - 1));
                              }}
                              aria-label="Decrease Determination"
                            >
                              −
                            </button>
                            <span className="iw-step-val tabular" style={{ cursor: "default" }}>
                              {scale === "nums" ? detNum : attributeLevels[detWordIdx].label}
                            </span>
                            <button
                              type="button"
                              className="iw-step-btn"
                              disabled={scale === "nums" ? detNum >= 20 : detWordIdx >= 7}
                              onClick={() => {
                                setActivePreset(null);
                                if (scale === "nums") setDetNum((n) => Math.min(20, n + 1));
                                else setDetWordIdx((i) => Math.min(7, i + 1));
                              }}
                              aria-label="Increase Determination"
                            >
                              +
                            </button>
                          </div>
                        ) : (
                          <span style={{ fontSize: 12, color: "var(--ink-4)", padding: "4px 0" }}>1–20 (Unfiltered)</span>
                        )}
                      </div>

                      <div className="iw-context-card">
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6 }}>
                          <span className="iw-attr-lbl">Leadership</span>
                          <button
                            type="button"
                            className="iw-reset-btn"
                            onClick={() => {
                              setLeaEnabled((v) => !v);
                              setActivePreset(null);
                            }}
                          >
                            {leaEnabled ? "Known" : "Any"}
                          </button>
                        </div>
                        {leaEnabled ? (
                          <div className="iw-stepper">
                            <button
                              type="button"
                              className="iw-step-btn"
                              disabled={scale === "nums" ? leaNum <= 1 : leaWordIdx <= 0}
                              onClick={() => {
                                setActivePreset(null);
                                if (scale === "nums") setLeaNum((n) => Math.max(1, n - 1));
                                else setLeaWordIdx((i) => Math.max(0, i - 1));
                              }}
                              aria-label="Decrease Leadership"
                            >
                              −
                            </button>
                            <span className="iw-step-val tabular" style={{ cursor: "default" }}>
                              {scale === "nums" ? leaNum : attributeLevels[leaWordIdx].label}
                            </span>
                            <button
                              type="button"
                              className="iw-step-btn"
                              disabled={scale === "nums" ? leaNum >= 20 : leaWordIdx >= 7}
                              onClick={() => {
                                setActivePreset(null);
                                if (scale === "nums") setLeaNum((n) => Math.min(20, n + 1));
                                else setLeaWordIdx((i) => Math.min(7, i + 1));
                              }}
                              aria-label="Increase Leadership"
                            >
                              +
                            </button>
                          </div>
                        ) : (
                          <span style={{ fontSize: 12, color: "var(--ink-4)", padding: "4px 0" }}>1–20 (Unfiltered)</span>
                        )}
                      </div>
                    </div>

                    <div className="iw-sec-head" style={{ marginTop: 12 }}>
                      <h3 className="iw-sec-title">Coach / Scout Report Clues</h3>
                      {reportHints.length > 0 && (
                        <button
                          type="button"
                          className="iw-reset-btn"
                          onClick={() => setReportHints([])}
                        >
                          Clear Clues
                        </button>
                      )}
                    </div>
                    <div className="iw-chips">
                      {REPORT_HINT_OPTIONS.map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          className={`iw-chip ${reportHints.includes(opt.id) ? "is-active" : ""}`}
                          onClick={() => toggleReportHint(opt)}
                        >
                          <span>{opt.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Sticky Mobile Live Bar */}
              <div
                className="iw-sticky-live"
                role="status"
                aria-live="polite"
                onClick={() =>
                  resultPanelRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" })
                }
              >
                <span style={{ display: "inline-flex", alignItems: "center", gap: 7, minWidth: 0 }}>
                  <strong
                    style={{
                      fontSize: 12.5,
                      color: "var(--ink-1)",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis"
                    }}
                  >
                    {activePersonality.label} · Pro {proStr}
                  </strong>
                </span>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 6, flexShrink: 0 }}>
                  <strong className="tabular" style={{ fontSize: 13, color: tierBadgeColor }}>
                    Growth {decoded.devScore}/100
                  </strong>
                  <span style={{ fontSize: 11, color: "var(--accent-ink)", fontWeight: 600 }}>↓ Ranges</span>
                </span>
              </div>
            </div>

            {/* Right Sticky Result Panel */}
            <aside
              ref={resultPanelRef}
              className="iw-result-panel"
              aria-label="Decoded hidden attribute ranges"
            >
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
                    Decoded Psychological Profile
                  </span>
                  <span
                    className="iw-best-mini"
                    style={{
                      background: decoded.valid ? "var(--accent-soft)" : "rgba(239,68,68,0.16)",
                      color: decoded.valid ? tierBadgeColor : "#f87171",
                      border: "1px solid var(--line)"
                    }}
                  >
                    {decoded.valid ? decoded.devTier : "Impossible Combo"}
                  </span>
                  <button
                    type="button"
                    onClick={copySummary}
                    className="iw-reset-btn"
                  >
                    Copy Report
                  </button>
                </div>

                <div style={{ fontSize: 19, fontWeight: 600, letterSpacing: "-0.015em", marginTop: 4 }}>
                  {activePersonality.label}
                  {mediaStyles.length > 0 && (
                    <span style={{ fontSize: 13.5, fontWeight: 500, color: "var(--ink-3)", marginLeft: 8 }}>
                      ·{" "}
                      {mediaStyles
                        .map((m) => MEDIA_HANDLING_STYLES.find((s) => s.id === m)?.label)
                        .join(", ")}
                    </span>
                  )}
                </div>
                <p style={{ fontSize: 12.5, color: "var(--ink-3)", margin: "4px 0 12px" }}>
                  {activePersonality.summary}
                </p>

                {!decoded.valid ? (
                  <div
                    style={{
                      padding: "14px",
                      borderRadius: 12,
                      background: "rgba(239, 68, 68, 0.1)",
                      border: "1px solid rgba(239, 68, 68, 0.3)",
                      color: "#fca5a5",
                      fontSize: 13,
                      lineHeight: 1.5
                    }}
                  >
                    <strong>Why FM never displays this combination:</strong> {decoded.conflictReason}
                  </div>
                ) : (
                  <>
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "1fr 1fr",
                        gap: 8,
                        marginBottom: 14
                      }}
                    >
                      <div
                        style={{
                          padding: "10px 12px",
                          borderRadius: 11,
                          background: "var(--bg-canvas)",
                          border: "1px solid var(--line)"
                        }}
                      >
                        <div style={{ fontSize: 11, color: "var(--ink-3)" }}>Wonderkid Growth Index</div>
                        <div
                          className="tabular"
                          style={{ fontSize: 21, fontWeight: 700, color: tierBadgeColor, marginTop: 2 }}
                        >
                          {decoded.devScore}
                          <span style={{ fontSize: 12, fontWeight: 500, color: "var(--ink-3)" }}>/100</span>
                        </div>
                      </div>
                      <div
                        style={{
                          padding: "10px 12px",
                          borderRadius: 11,
                          background: "var(--bg-canvas)",
                          border: "1px solid var(--line)"
                        }}
                      >
                        <div style={{ fontSize: 11, color: "var(--ink-3)" }}>Mentoring Role</div>
                        <div style={{ fontSize: 13.5, fontWeight: 600, marginTop: 5, color: "var(--ink-1)" }}>
                          {decoded.mentorVerdict}
                        </div>
                      </div>
                    </div>

                    {/* 7 Hidden + 2 Visible Attribute Range Bars */}
                    <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
                      {decoded.orderedAttributes.map((attr) => {
                        const isExact = attr.min === attr.max;
                        const isUnconstrained = attr.min === 1 && attr.max === 20;
                        const leftPct = ((attr.min - 1) / 19) * 100;
                        const widthPct = Math.max(4, ((attr.max - attr.min) / 19) * 100);
                        const isInverse = attr.key === "controversy";
                        const goodHigh = !isInverse && attr.min >= 15;
                        const badLow = (!isInverse && attr.max <= 7) || (isInverse && attr.min >= 15);
                        const barColor = goodHigh
                          ? "var(--accent)"
                          : badLow
                          ? "#ef4444"
                          : isInverse && attr.max <= 5
                          ? "var(--accent)"
                          : "var(--supp-ink)";

                        return (
                          <div key={attr.key} title={attr.roleNote}>
                            <div
                              style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                fontSize: 12.5,
                                marginBottom: 4
                              }}
                            >
                              <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                                <strong
                                  style={{
                                    fontWeight: 600,
                                    color: isUnconstrained ? "var(--ink-3)" : "var(--ink-1)"
                                  }}
                                >
                                  {attr.label}
                                </strong>
                                <Fm27InfoTip content={attr.roleNote} label={`About ${attr.label}`} />
                                {!attr.isHidden && (
                                  <span style={{ fontSize: 10.5, color: "var(--ink-4)" }}>visible</span>
                                )}
                              </span>
                              <span
                                className="tabular"
                                style={{
                                  fontWeight: isUnconstrained ? 500 : 700,
                                  color: isUnconstrained
                                    ? "var(--ink-3)"
                                    : goodHigh
                                    ? "var(--accent-ink)"
                                    : badLow
                                    ? "#f87171"
                                    : "var(--ink-1)"
                                }}
                              >
                                {isExact ? (
                                  <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                                    <span>{attr.min}</span>
                                    <span className="iw-best-mini">EXACT</span>
                                  </span>
                                ) : isUnconstrained ? (
                                  "Any (1–20)"
                                ) : (
                                  `${attr.min} – ${attr.max}`
                                )}
                              </span>
                            </div>
                            <div className={`iw-range-track ${isUnconstrained ? "is-unconstrained" : ""}`}>
                              {!isUnconstrained && (
                                <div
                                  className="iw-range-fill"
                                  style={{
                                    left: isExact
                                      ? `calc(${leftPct}% - ${(leftPct / 100) * 6}px)`
                                      : `${leftPct}%`,
                                    width: isExact ? "6px" : `${widthPct}%`,
                                    background: barColor
                                  }}
                                />
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <div className="iw-tip-box" style={{ marginTop: 14 }}>
                      <strong>Dressing room &amp; pitch note:</strong> {decoded.dressingRoomNote}
                    </div>
                    <div style={{ fontSize: 12, color: "var(--ink-3)", marginTop: 8, lineHeight: 1.5 }}>
                      <strong style={{ color: "var(--ink-2)" }}>Contract retention:</strong> {decoded.contractNote}
                    </div>
                  </>
                )}
              </div>
            </aside>
          </div>
        </>
      )}

      {toastMsg && <div className="iw-toast">{toastMsg}</div>}
    </Fm27Shell>
  );
}
