"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  type MediaHandlingId,
  MEDIA_HANDLING_STYLES,
  parseYouthIntakeHtmlOrTsv,
  PERSONALITIES,
  SAMPLE_YOUTH_INTAKE_TSV,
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

const EXCLUSIVE_SOLO_MHS: MediaHandlingId[] = ["level_headed"];

function fmtRange(r: [number, number]): string {
  if (r[0] === r[1]) return `${r[0]} Exact`;
  if (r[0] === 1 && r[1] === 20) return "1–20";
  return `${r[0]}–${r[1]}`;
}

export function Fm27PersonalityClient({ seoFooter }: { seoFooter: React.ReactNode }) {
  const pathname = usePathname();
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [batchOpen, setBatchOpen] = useState<boolean>(false);
  const [personalityId, setPersonalityId] = useState<string>("spirited");
  const [mediaStyles, setMediaStyles] = useState<MediaHandlingId[]>(["evasive"]);
  const [age23Plus, setAge23Plus] = useState<boolean>(false);
  const [isNewgen, setIsNewgen] = useState<boolean>(true);
  const [detEnabled, setDetEnabled] = useState<boolean>(false);
  const [detNum, setDetNum] = useState<number>(16);
  const [leaEnabled, setLeaEnabled] = useState<boolean>(false);
  const [leaNum, setLeaNum] = useState<number>(12);

  const [persSearch, setPersSearch] = useState<string>("");
  const [tierFilter, setTierFilter] = useState<"all" | "elite" | "positive" | "neutral" | "warning">("all");
  const [showAll40, setShowAll40] = useState<boolean>(false);
  const [refineOpen, setRefineOpen] = useState<boolean>(false);
  const [batchRaw, setBatchRaw] = useState<string>(SAMPLE_YOUTH_INTAKE_TSV);
  const [numPopover, setNumPopover] = useState<{
    field: "det" | "lea";
    top: number;
    left: number;
  } | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const hashReadyRef = useRef<boolean>(false);
  const resultPanelRef = useRef<HTMLElement | null>(null);
  const batchFileRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const onDocClick = () => setNumPopover(null);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setNumPopover(null);
    };
    window.addEventListener("click", onDocClick);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("click", onDocClick);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  useEffect(() => {
    const prefs = safeReadPrefs();
    if (prefs.theme === "light") setTheme("light");
    const syncFromHash = (rawHash?: string) => {
      try {
        const h = typeof rawHash === "string" ? rawHash : window.location.hash || "";
        const clean = h.startsWith("#") ? h.slice(1) : h;
        if (clean.includes("pers=")) {
          const params = new URLSearchParams(clean);
          const pId = params.get("pers");
          const found = pId ? PERSONALITIES.find((x) => x.id === pId) : undefined;
          if (found) {
            setPersonalityId(found.id);
            const rawMedia = params.get("media");
            if (rawMedia !== null) {
              const validMediaIds = new Set(MEDIA_HANDLING_STYLES.map((m) => m.id));
              const parsedMedia = rawMedia
                .split(",")
                .map((s) => s.trim() as MediaHandlingId)
                .filter((s) => validMediaIds.has(s));
              setMediaStyles(parsedMedia);
            } else {
              setMediaStyles([]);
            }
            if (params.get("age") === "23plus" || found.minAge23) setAge23Plus(true);
            else if (params.get("age") === "u23") setAge23Plus(false);
            if (params.get("real") === "1") setIsNewgen(false);
            else if (params.get("real") === "0" || found.newgenOnly) setIsNewgen(true);
          }
        }
      } catch {
        // ignore hash errors
      }
    };
    const onCmdk = (ev: Event) => {
      const d = (ev as CustomEvent).detail;
      const hashStr = typeof d === "string" ? d.split("#")[1] || "" : d?.hash || "";
      if (hashStr) syncFromHash(hashStr);
    };
    const onHash = () => syncFromHash();
    syncFromHash();
    const rafReady = window.requestAnimationFrame(() => {
      syncFromHash();
      hashReadyRef.current = true;
    });
    window.addEventListener("hashchange", onHash);
    window.addEventListener("popstate", onHash);
    window.addEventListener("fmwb-cmdk-jump", onCmdk as EventListener);
    return () => {
      window.cancelAnimationFrame(rafReady);
      window.removeEventListener("hashchange", onHash);
      window.removeEventListener("popstate", onHash);
      window.removeEventListener("fmwb-cmdk-jump", onCmdk as EventListener);
    };
  }, [pathname]);

  useEffect(() => {
    if (!hashReadyRef.current) return;
    const isDefaultState =
      personalityId === "spirited" &&
      mediaStyles.length === 1 &&
      mediaStyles[0] === "evasive" &&
      !age23Plus &&
      isNewgen;
    if (isDefaultState && !window.location.hash) return;
    const params = new URLSearchParams();
    params.set("pers", personalityId);
    if (mediaStyles.length > 0) params.set("media", mediaStyles.join(","));
    params.set("age", age23Plus ? "23plus" : "u23");
    params.set("real", isNewgen ? "0" : "1");
    try {
      window.history.replaceState(null, "", `#${params.toString()}`);
    } catch {
      // ignore sandbox errors
    }
  }, [personalityId, mediaStyles, age23Plus, isNewgen]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showToast = (msg: string) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToastMsg(msg);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMsg(null);
      toastTimerRef.current = null;
    }, 2100);
  };

  const detRange: [number, number] | undefined = useMemo(
    () => (detEnabled ? [detNum, detNum] : undefined),
    [detEnabled, detNum]
  );

  const leaRange: [number, number] | undefined = useMemo(
    () => (leaEnabled ? [leaNum, leaNum] : undefined),
    [leaEnabled, leaNum]
  );

  const decoded = useMemo(
    () =>
      solvePersonalityAndMedia({
        personalityId,
        mediaStyles,
        age23Plus,
        isNewgen,
        detRange,
        leaRange
      }),
    [personalityId, mediaStyles, age23Plus, isNewgen, detRange, leaRange]
  );

  const batchResult = useMemo(
    () => (batchOpen ? parseYouthIntakeHtmlOrTsv(batchRaw) : null),
    [batchOpen, batchRaw]
  );

  const exportBatchCsv = () => {
    if (!batchResult || batchResult.rows.length === 0) return;
    const esc = (v: string | number) => {
      const s = String(v);
      return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const lines = [
      "Name,Age,Personality,Media Handling,Valid Combo,Professionalism,Ambition,Pressure,Temperament"
    ];
    for (const r of batchResult.rows) {
      lines.push(
        [
          r.name,
          r.age,
          r.personalityLabel,
          r.mediaLabel,
          r.valid ? "Yes" : "Check",
          fmtRange(r.proRange),
          fmtRange(r.ambRange),
          fmtRange(r.preRange),
          fmtRange(r.temRange)
        ]
          .map(esc)
          .join(",")
      );
    }
    const blob = new Blob([lines.join("\r\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "fm27-youth-intake-decoded.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast(`Downloaded ${batchResult.rows.length} decoded prospects as CSV`);
  };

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

  const toggleMediaStyle = (id: MediaHandlingId) => {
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
    const p = PERSONALITIES.find((x) => x.id === id);
    const nextAge23 = p?.minAge23 ? true : age23Plus;
    const nextNewgen = p?.newgenOnly ? true : isNewgen;
    setPersonalityId(id);
    if (p?.minAge23 && !age23Plus) setAge23Plus(true);
    if (p?.newgenOnly && !isNewgen) setIsNewgen(true);

    if (mediaStyles.length > 0 || detEnabled || leaEnabled) {
      const probe = solvePersonalityAndMedia({
        personalityId: id,
        mediaStyles,
        age23Plus: nextAge23,
        isNewgen: nextNewgen,
        detRange,
        leaRange
      });
      if (!probe.valid) {
        setMediaStyles([]);
        setDetEnabled(false);
        setLeaEnabled(false);
      }
    }
  };

  const proR = decoded.ranges.professionalism;
  const proStr = proR[0] === proR[1] ? `${proR[0]}` : `${proR[0]}–${proR[1]}`;
  const proColor =
    proR[0] >= 15
      ? "var(--accent-ink)"
      : proR[1] <= 6
      ? "var(--danger-ink)"
      : "var(--ink-1)";

  const copySummary = () => {
    const mhsText =
      mediaStyles.length > 0
        ? mediaStyles
            .map((m) => MEDIA_HANDLING_STYLES.find((s) => s.id === m)?.label ?? m)
            .join(", ")
        : "Any Media Handling";
    const lines = [
      `FM27 Decoded Profile: ${activePersonality.label} (${mhsText})`,
      `Hidden Professionalism: ${proStr}/20 · Mentoring: ${decoded.mentorVerdict}`,
      ...decoded.orderedAttributes.map(
        (a) =>
          `- ${a.label}: ${a.min === a.max ? `${a.min} (Exact)` : a.min === 1 && a.max === 20 ? "Any (1–20)" : `${a.min}–${a.max}`}`
      )
    ];
    copyPlainText(lines.join("\n"));
    showToast("Copied hidden attribute report to clipboard");
  };

  return (
    <Fm27Shell activeNav="personality" theme={theme} seoFooter={seoFooter}>
      <header className="iw-top-bar">
        <div className="iw-h1-wrap">
          <h1 className="iw-h1">FM27 Personality Decoder</h1>
          <span className="iw-h1-sub">
            Reveal exact 1–20 hidden Professionalism, Ambition &amp; Pressure ranges
          </span>
        </div>

        <div className="iw-pill-toggles">
          <button
            type="button"
            className={`iw-chip ${batchOpen ? "is-active" : ""}`}
            onClick={() => setBatchOpen((v) => !v)}
            aria-expanded={batchOpen}
          >
            <span>{batchOpen ? "Close Youth Intake Batch ✕" : "Youth Intake Batch ▾"}</span>
          </button>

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
          "Open Player Profile → Personal Information in FM27",
          "Click the Personality & Media Handling Style shown on screen",
          "See the 1–20 hidden Professionalism, Ambition & Pressure ranges right away"
        ]}
      />

      {batchOpen && (
        <section
          aria-label="Batch Youth Intake Decoder"
          style={{
            marginBottom: 18,
            padding: "14px",
            borderRadius: 14,
            background: "var(--bg-elevated)",
            border: "1px solid var(--accent-line)"
          }}
        >
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, flexWrap: "wrap", marginBottom: 10 }}>
            <div style={{ flex: "1 1 300px" }}>
              <div style={{ fontSize: 14, fontWeight: 600, color: "var(--ink-1)" }}>
                Youth Intake Batch Table Decoder
              </div>
              <p style={{ fontSize: "0.78125rem", color: "var(--ink-3)", margin: "3px 0 0", lineHeight: 1.5 }}>
                Paste rows below (<code>Name, Age, Personality, Media Handling Style, Det</code>) or import an exported <code>.html</code> / <code>.csv</code> squad table.
              </p>
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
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
                  e.target.value = "";
                }}
              />
              <button
                type="button"
                className="iw-primary-btn"
                onClick={() => batchFileRef.current?.click()}
              >
                Import Table (.html / .csv)
              </button>
              <button
                type="button"
                className="iw-chip"
                onClick={() => {
                  setBatchRaw(SAMPLE_YOUTH_INTAKE_TSV);
                  showToast("Loaded sample 5-player Youth Intake");
                }}
              >
                Reset Sample
              </button>
              <button
                type="button"
                className="iw-reset-btn"
                onClick={() => setBatchOpen(false)}
              >
                Close ✕
              </button>
            </div>
          </div>

          <textarea
            value={batchRaw}
            onChange={(e) => setBatchRaw(e.target.value)}
            rows={4}
            className="iw-paste-area"
            style={{ marginBottom: 10 }}
            aria-label="Youth intake TSV, CSV, or HTML rows"
            placeholder="Name, Age, Personality, Media Handling Style, Det..."
          />

          {!batchResult || batchResult.error ? (
            <div className="iw-tip-box" style={{ borderColor: "var(--danger-line)", color: "var(--danger-ink)" }}>
              {batchResult?.error ?? "Paste or import rows to decode."}
            </div>
          ) : (
            <div className="iw-opt-table-wrap" role="region" aria-label="Decoded Youth Intake Prospects">
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, flexWrap: "wrap", marginBottom: 6 }}>
                <div style={{ fontSize: "0.75rem", color: "var(--accent-ink)", fontWeight: 600 }}>
                  Decoded {batchResult.rows.length} players (sorted by hidden Professionalism floor):
                </div>
                {batchResult.rows.length > 0 && (
                  <button
                    type="button"
                    className="iw-chip"
                    onClick={exportBatchCsv}
                  >
                    Download CSV
                  </button>
                )}
              </div>
              <table className="iw-clean-table iw-opt-table">
                <thead>
                  <tr>
                    <th>Youth Prospect</th>
                    <th>Personality + Media</th>
                    <th>Hidden Professionalism</th>
                    <th>Hidden Ambition &amp; Pressure</th>
                  </tr>
                </thead>
                <tbody>
                  {batchResult.rows.map((r) => (
                    <tr key={r.id}>
                      <td>
                        <strong style={{ color: "var(--ink-1)" }}>{r.name}</strong>
                        <span className="tabular" style={{ fontSize: "0.75rem", color: "var(--ink-3)", marginLeft: 6 }}>
                          {r.age}y
                        </span>
                      </td>
                      <td style={{ fontSize: "0.78125rem", color: "var(--ink-2)" }}>
                        <strong>{r.personalityLabel}</strong> · {r.mediaLabel}
                        {!r.valid && (
                          <span style={{ marginLeft: 6, fontSize: "0.6875rem", color: "var(--danger-ink)", fontWeight: 600 }}>
                            (Check tag combo)
                          </span>
                        )}
                      </td>
                      <td className="tabular">
                        <strong
                          style={{
                            color:
                              r.proRange[0] >= 15
                                ? "var(--accent-ink)"
                                : r.proRange[1] <= 6
                                ? "var(--danger-ink)"
                                : "var(--ink-1)"
                          }}
                        >
                          {fmtRange(r.proRange)}
                        </strong>
                        <span style={{ fontSize: "0.75rem", color: "var(--ink-3)", marginLeft: 8 }}>
                          Temp {fmtRange(r.temRange)}
                        </span>
                      </td>
                      <td className="tabular" style={{ fontSize: "0.75rem", color: "var(--ink-2)" }}>
                        Ambition <strong>{fmtRange(r.ambRange)}</strong> · Pressure <strong>{fmtRange(r.preRange)}</strong>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* Main Single-Player Decoder ALWAYS stays visible */}
      <div className="iw-calc-split">
        <div>
          <div className="iw-sec-head">
            <h2 className="iw-sec-title">
              1. Player&apos;s Personality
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

          {filteredPersonalities.length === 0 ? (
            <div style={{ padding: "12px 14px", borderRadius: 10, border: "1px solid var(--line)", fontSize: "0.8125rem", color: "var(--ink-3)", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
              <span>No matching personalities for &ldquo;{persSearch}&rdquo;.</span>
              <button
                type="button"
                className="iw-reset-btn"
                onClick={() => {
                  setPersSearch("");
                  setTierFilter("all");
                }}
              >
                Clear Filter
              </button>
            </div>
          ) : (
            <div className="iw-pers-grid">
              {filteredPersonalities.map((p) => {
                const isSel = p.id === personalityId;
                const dotColor =
                  p.tier === "elite"
                    ? "var(--accent-ink)"
                    : p.tier === "positive"
                    ? "var(--info-ink)"
                    : p.tier === "warning"
                    ? "var(--danger-ink)"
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
          )}

          {/* 2. Media Handling Style Multi-Select */}
          <div className="iw-sec-head" style={{ marginTop: 16 }}>
            <h2 className="iw-sec-title">
              2. Media Handling Style
            </h2>
            {mediaStyles.length > 0 ? (
              <button
                type="button"
                onClick={() => setMediaStyles([])}
                className="iw-reset-btn"
              >
                Clear Media Tags
              </button>
            ) : (
              <span className="iw-sec-sub">Optional · Select tags shown on Personal Information</span>
            )}
          </div>

          <div className="iw-mhs-grid">
            {MEDIA_HANDLING_STYLES.map((m) => {
              const isSel = mediaStyles.includes(m.id);
              const toneColor =
                m.tone === "positive"
                  ? "var(--accent-ink)"
                  : m.tone === "warning"
                  ? "var(--danger-ink)"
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

          {/* 3. Progressive Disclosure: Optional Narrowing (Age, Determination & Leadership) */}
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
              <span>3. Optional: Narrow Further with Age, Determination &amp; Leadership</span>
              <span style={{ fontSize: 12, color: "var(--accent-ink)" }}>
                {refineOpen ? "Hide ▴" : `${age23Plus ? "23+" : "U23"} · Det ${detEnabled ? detNum : "Any"} ▾`}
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
                        onClick={() => setIsNewgen(true)}
                      >
                        Newgen / Regen
                      </button>
                      <button
                        type="button"
                        className={!isNewgen ? "is-active" : ""}
                        onClick={() => setIsNewgen(false)}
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
                        onClick={() => setAge23Plus(false)}
                      >
                        Under 23
                      </button>
                      <button
                        type="button"
                        className={age23Plus ? "is-active" : ""}
                        onClick={() => setAge23Plus(true)}
                      >
                        23+ yrs
                      </button>
                    </div>
                  </div>

                  <div className="iw-context-card">
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6 }}>
                      <span className="iw-attr-lbl">Determination (1–20)</span>
                      <button
                        type="button"
                        className="iw-reset-btn"
                        onClick={() => setDetEnabled((v) => !v)}
                      >
                        {detEnabled ? "Clear" : "Set 1–20"}
                      </button>
                    </div>
                    {detEnabled ? (
                      <div className="iw-stepper">
                        <button
                          type="button"
                          className="iw-step-btn"
                          disabled={detNum <= 1}
                          onClick={() => setDetNum((n) => Math.max(1, n - 1))}
                          aria-label="Decrease Determination"
                        >
                          −
                        </button>
                        <button
                          type="button"
                          className="iw-step-val tabular"
                          onClick={(e) => {
                            e.stopPropagation();
                            const r = e.currentTarget.getBoundingClientRect();
                            setNumPopover({
                              field: "det",
                              top: Math.min(window.innerHeight - 240, r.bottom + 5),
                              left: Math.min(window.innerWidth - 210, Math.max(10, r.left))
                            });
                          }}
                        >
                          <span>{detNum}</span>
                          <span style={{ fontSize: 10, opacity: 0.5 }}>▾</span>
                        </button>
                        <button
                          type="button"
                          className="iw-step-btn"
                          disabled={detNum >= 20}
                          onClick={() => setDetNum((n) => Math.min(20, n + 1))}
                          aria-label="Increase Determination"
                        >
                          +
                        </button>
                      </div>
                    ) : (
                      <span style={{ fontSize: "0.75rem", color: "var(--ink-4)", padding: "4px 0" }}>1–20 (Unfiltered)</span>
                    )}
                  </div>

                  <div className="iw-context-card">
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6 }}>
                      <span className="iw-attr-lbl">Leadership (1–20)</span>
                      <button
                        type="button"
                        className="iw-reset-btn"
                        onClick={() => setLeaEnabled((v) => !v)}
                      >
                        {leaEnabled ? "Clear" : "Set 1–20"}
                      </button>
                    </div>
                    {leaEnabled ? (
                      <div className="iw-stepper">
                        <button
                          type="button"
                          className="iw-step-btn"
                          disabled={leaNum <= 1}
                          onClick={() => setLeaNum((n) => Math.max(1, n - 1))}
                          aria-label="Decrease Leadership"
                        >
                          −
                        </button>
                        <button
                          type="button"
                          className="iw-step-val tabular"
                          onClick={(e) => {
                            e.stopPropagation();
                            const r = e.currentTarget.getBoundingClientRect();
                            setNumPopover({
                              field: "lea",
                              top: Math.min(window.innerHeight - 240, r.bottom + 5),
                              left: Math.min(window.innerWidth - 210, Math.max(10, r.left))
                            });
                          }}
                        >
                          <span>{leaNum}</span>
                          <span style={{ fontSize: 10, opacity: 0.5 }}>▾</span>
                        </button>
                        <button
                          type="button"
                          className="iw-step-btn"
                          disabled={leaNum >= 20}
                          onClick={() => setLeaNum((n) => Math.min(20, n + 1))}
                          aria-label="Increase Leadership"
                        >
                          +
                        </button>
                      </div>
                    ) : (
                      <span style={{ fontSize: "0.75rem", color: "var(--ink-4)", padding: "4px 0" }}>1–20 (Unfiltered)</span>
                    )}
                  </div>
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
                  fontSize: "0.78125rem",
                  color: "var(--ink-1)",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis"
                }}
              >
                {activePersonality.label}
              </strong>
            </span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6, flexShrink: 0 }}>
              <strong className="tabular" style={{ fontSize: "0.8125rem", color: proColor }}>
                Prof. {proStr}/20
              </strong>
              <span style={{ fontSize: 11, color: "var(--accent-ink)", fontWeight: 600 }}>↓ All Stats</span>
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
                Hidden Attributes (1–20 Scale)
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
              {mediaStyles.length > 0 ? (
                <>
                  <strong style={{ color: "var(--ink-2)", fontWeight: 600 }}>
                    Base {activePersonality.label} rule:
                  </strong>{" "}
                  {activePersonality.summary} (narrowed below by Media Style)
                </>
              ) : (
                activePersonality.summary
              )}
            </p>

            {!decoded.valid ? (
              <div
                style={{
                  padding: "14px",
                  borderRadius: 12,
                  background: "var(--danger-soft)",
                  border: "1px solid var(--danger-line)",
                  color: "var(--danger-ink)",
                  fontSize: "0.8125rem",
                  lineHeight: 1.5
                }}
              >
                <strong>Why FM never displays this combination:</strong> {decoded.conflictReason}
              </div>
            ) : (
              <>
                <div className="iw-result-kpi-pair">
                  <div>
                    <div style={{ fontSize: "0.6875rem", color: "var(--ink-3)" }}>Hidden Professionalism</div>
                    <div
                      className="tabular"
                      style={{ fontSize: "1.3125rem", fontWeight: 700, color: proColor, marginTop: 2 }}
                    >
                      {proStr}
                      <span style={{ fontSize: "0.75rem", fontWeight: 500, color: "var(--ink-3)", marginLeft: 5 }}>
                        / 20
                      </span>
                    </div>
                  </div>
                  <div>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6, flexWrap: "wrap" }}>
                      <span style={{ fontSize: "0.6875rem", color: "var(--ink-3)" }}>Mentoring Group Fit</span>
                      <div className="iw-soft-seg" role="group" aria-label="Player age bracket for mentoring">
                        <button
                          type="button"
                          className={!age23Plus ? "is-active" : ""}
                          disabled={Boolean(activePersonality.minAge23)}
                          onClick={() => setAge23Plus(false)}
                          style={{ padding: "1px 7px", fontSize: 10.5 }}
                        >
                          U23
                        </button>
                        <button
                          type="button"
                          className={age23Plus ? "is-active" : ""}
                          onClick={() => setAge23Plus(true)}
                          style={{ padding: "1px 7px", fontSize: 10.5 }}
                        >
                          23+
                        </button>
                      </div>
                    </div>
                    <div style={{ fontSize: "0.8125rem", fontWeight: 600, marginTop: 5, color: "var(--ink-1)" }}>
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
                      ? "var(--danger-ink)"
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
                            fontSize: "0.78125rem",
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
                              <span style={{ fontSize: "0.6875rem", color: "var(--ink-4)" }}>in-game</span>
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
                                ? "var(--danger-ink)"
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
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 10 }}>
                  <Link
                    href="/fm27-player-personalities-mentoring-guide"
                    className="iw-chip"
                    style={{ textDecoration: "none", minHeight: "1.75rem", fontSize: "0.75rem" }}
                  >
                    <span>Test in 3-Player Mentoring Simulator →</span>
                  </Link>
                </div>
              </>
            )}
          </div>
        </aside>
      </div>

      {numPopover && (
        <div
          className="iw-popover"
          style={{ top: numPopover.top, left: numPopover.left }}
          onClick={(e) => e.stopPropagation()}
        >
          <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 4 }}>
            {Array.from({ length: 20 }, (_, i) => i + 1).map((n) => {
              const curVal = numPopover.field === "det" ? detNum : leaNum;
              const on = curVal === n;
              return (
                <button
                  key={n}
                  type="button"
                  className="tabular iw-num-pick-btn"
                  style={{
                    background: on ? "var(--accent)" : "transparent",
                    color: on ? "#fff" : "var(--ink-1)"
                  }}
                  onClick={() => {
                    if (numPopover.field === "det") setDetNum(n);
                    else setLeaNum(n);
                    setNumPopover(null);
                  }}
                >
                  {n}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {toastMsg && <div className="iw-toast">{toastMsg}</div>}
    </Fm27Shell>
  );
}
