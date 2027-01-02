"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { attributeLevels, type AttributeKey } from "@/lib/attributeLevels";
import {
  ATTR_ORDER_12,
  buildImportedStaffMember,
  buildStaffMemberFromDbCoach,
  type ImportedStaffMember,
  parseCoachOcrText,
  parseFmStaffHtmlOrTsv,
  QUICK_COACH_INDEX,
  type QuickCoachEntry,
  runDualPassBrowserOcr,
  SAMPLE_CLUB_HTML_TSV,
  solveOptimalStaffAssignments,
  stripAccents
} from "@/lib/fm27StaffOptimizer";
import { Fm27Flag, Fm27Stars } from "./Fm27Flag";
import {
  copyPlainText,
  Fm27QuickStart,
  Fm27Shell,
  safeReadPrefs,
  safeReadShortlist,
  safeWritePrefs
} from "./Fm27Shell";

const OPT_SQUAD_STORAGE_KEY = "fmwb_fm27_opt_squad_v1";

export function Fm27OptimizerClient({ seoFooter }: { seoFooter: React.ReactNode }) {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const hydratedRef = useRef<boolean>(false);
  const [rawText, setRawText] = useState<string>(SAMPLE_CLUB_HTML_TSV);
  const [extraCoaches, setExtraCoaches] = useState<ImportedStaffMember[]>([]);
  const [sourceLabel, setSourceLabel] = useState<string>("Sample Club Staff (8 Senior + 1 U21)");
  const [ocrBusy, setOcrBusy] = useState<boolean>(false);
  const [ocrStatus, setOcrStatus] = useState<string>("");
  const ocrFileRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [pasteOpen, setPasteOpen] = useState<boolean>(false);
  const [customOpen, setCustomOpen] = useState<boolean>(false);
  const [customName, setCustomName] = useState<string>("");
  const [customJob, setCustomJob] = useState<string>("Coach");
  const [customWords, setCustomWords] = useState<Record<AttributeKey, string>>({
    attacking: "Good",
    defending: "Good",
    fitness: "Average",
    goalkeeping: "Reasonable",
    possession: "Good",
    setPieces: "Average",
    tactical: "Good",
    technical: "Good",
    discipline: "Good",
    determination: "Good",
    motivating: "Good",
    tacticalKnowledge: "Good"
  });
  const [helpOpen, setHelpOpen] = useState<boolean>(false);
  const [rulesOpen, setRulesOpen] = useState<boolean>(false);
  const [seniorOnly, setSeniorOnly] = useState<boolean>(true);
  const [enforceLocks, setEnforceLocks] = useState<boolean>(true);
  const [includeAssMan, setIncludeAssMan] = useState<boolean>(true);
  const [dbQuery, setDbQuery] = useState<string>("");
  const [dbFocused, setDbFocused] = useState<boolean>(false);
  const [shortlistIds, setShortlistIds] = useState<string[]>([]);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const prefs = safeReadPrefs();
    if (prefs.theme === "light") setTheme("light");
    const syncShort = () => setShortlistIds(safeReadShortlist());
    syncShort();
    window.addEventListener("fmwb-shortlist-sync", syncShort);
    try {
      const savedRaw = localStorage.getItem(OPT_SQUAD_STORAGE_KEY);
      if (savedRaw) {
        const parsedSaved = JSON.parse(savedRaw);
        if (parsedSaved && typeof parsedSaved.rawText === "string") {
          setRawText(parsedSaved.rawText);
          if (Array.isArray(parsedSaved.extraCoaches)) {
            setExtraCoaches(parsedSaved.extraCoaches);
          }
          if (typeof parsedSaved.sourceLabel === "string" && parsedSaved.sourceLabel) {
            setSourceLabel(parsedSaved.sourceLabel);
          }
        }
      }
    } catch {
      // ignore sandbox errors
    }
    const rafHydrated = window.requestAnimationFrame(() => {
      hydratedRef.current = true;
    });
    return () => {
      window.cancelAnimationFrame(rafHydrated);
      window.removeEventListener("fmwb-shortlist-sync", syncShort);
    };
  }, []);

  useEffect(() => {
    if (!hydratedRef.current) return;
    try {
      const isDefaultSample = rawText === SAMPLE_CLUB_HTML_TSV && extraCoaches.length === 0;
      if (isDefaultSample) {
        localStorage.removeItem(OPT_SQUAD_STORAGE_KEY);
      } else {
        localStorage.setItem(
          OPT_SQUAD_STORAGE_KEY,
          JSON.stringify({ rawText, extraCoaches, sourceLabel })
        );
      }
    } catch {
      // ignore sandbox errors
    }
  }, [rawText, extraCoaches, sourceLabel]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const closeDropdown = () => setDbFocused(false);
    window.addEventListener("click", closeDropdown);
    return () => window.removeEventListener("click", closeDropdown);
  }, []);

  const showToast = (msg: string) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToastMsg(msg);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMsg(null);
      toastTimerRef.current = null;
    }, 2200);
  };

  const parsed = useMemo(() => parseFmStaffHtmlOrTsv(rawText), [rawText]);
  const combinedCoaches = useMemo(
    () => [...parsed.coaches, ...extraCoaches],
    [parsed.coaches, extraCoaches]
  );

  const opt = useMemo(
    () =>
      solveOptimalStaffAssignments(combinedCoaches, {
        seniorOnly,
        enforceJobLocks: enforceLocks,
        includeAssMan
      }),
    [combinedCoaches, seniorOnly, enforceLocks, includeAssMan]
  );

  const filledSlotStats = useMemo(() => {
    const filled = opt.slots.filter((s) => s.assignedCoach !== null);
    const avg = filled.length > 0 ? filled.reduce((acc, s) => acc + s.stars, 0) / filled.length : 0;
    return { count: filled.length, avg };
  }, [opt.slots]);

  const unaddedShortlistCoaches = useMemo(() => {
    const isDemo = rawText === SAMPLE_CLUB_HTML_TSV && extraCoaches.length === 0;
    const existingNorms = new Set(
      (isDemo ? extraCoaches : combinedCoaches).map((c) => stripAccents(c.name))
    );
    return QUICK_COACH_INDEX.filter(
      (c) => shortlistIds.includes(c.id) && !existingNorms.has(c.normName)
    );
  }, [shortlistIds, combinedCoaches, extraCoaches, rawText]);

  const importShortlistedCoaches = () => {
    if (unaddedShortlistCoaches.length === 0) return;
    if (rawText === SAMPLE_CLUB_HTML_TSV && extraCoaches.length === 0) {
      setRawText("");
      setSourceLabel("My Shortlisted Coaching Squad");
    }
    const builtBatch = unaddedShortlistCoaches.map((entry) => buildStaffMemberFromDbCoach(entry));
    setExtraCoaches((prev) => [...prev, ...builtBatch]);
    showToast(`Imported ${builtBatch.length} saved shortlist ${builtBatch.length === 1 ? "coach" : "coaches"}`);
  };

  const dbMatches = useMemo(() => {
    const q = stripAccents(dbQuery);
    if (!q) return [];
    return QUICK_COACH_INDEX.filter(
      (c) => c.normName.includes(q) || stripAccents(c.club).includes(q)
    ).slice(0, 7);
  }, [dbQuery]);

  const addCoachFromDb = (entry: QuickCoachEntry, opts?: { keepDemo?: boolean }) => {
    if (rawText === SAMPLE_CLUB_HTML_TSV && extraCoaches.length === 0) {
      if (opts?.keepDemo) {
        setSourceLabel("Sample Club Staff + Test Signing");
      } else {
        setRawText("");
        setSourceLabel("My Club Coaching Staff");
      }
    }
    if (extraCoaches.some((c) => c.name.toLowerCase() === entry.name.toLowerCase())) {
      showToast(`${entry.name} is already in your coaching squad`);
      setDbQuery("");
      setDbFocused(false);
      return;
    }
    const built = buildStaffMemberFromDbCoach(entry);
    setExtraCoaches((prev) => [...prev, built]);
    setDbQuery("");
    setDbFocused(false);
    showToast(`Added ${entry.name} (${built.job}) to squad`);
  };

  const handleFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const txt = String(reader.result || "");
      setRawText(txt);
      setExtraCoaches([]);
      setSourceLabel(file.name);
      setPasteOpen(false);
      showToast(`Imported ${file.name}`);
    };
    reader.readAsText(file);
  };

  const copyLineup = () => {
    const lines = [
      `FM27 Best 9-Role Coach Setup (${sourceLabel} · Avg ${opt.averageStars.toFixed(2)}★)`,
      ...opt.slots.map((s) =>
        s.assignedCoach
          ? `- ${s.categoryName}: ${s.assignedCoach.name} (${s.stars.toFixed(1)}★)`
          : `- ${s.categoryName}: UNASSIGNED`
      )
    ];
    copyPlainText(lines.join("\n"));
    showToast("Copied 9-role coaching lineup");
  };

  const addCustomCoach = () => {
    const cleanName = customName.trim() || `Custom Coach ${extraCoaches.length + 1}`;
    const built = buildImportedStaffMember(
      `custom_${Date.now()}`,
      cleanName,
      customJob,
      customWords
    );
    if (rawText === SAMPLE_CLUB_HTML_TSV && extraCoaches.length === 0) {
      setRawText("");
      setSourceLabel("My Club Coaching Staff");
    }
    setExtraCoaches((prev) => [...prev, built]);
    setCustomName("");
    setOcrStatus("");
    setCustomOpen(false);
    showToast(`Added ${cleanName} (${built.bestStars.toFixed(1)}★ best) — saved in browser`);
  };

  const scanCustomCoachScreenshot = async (file: File) => {
    setOcrBusy(true);
    setOcrStatus("Scanning screenshot...");
    try {
      const { invertedText, rawText: rawOcr } = await runDualPassBrowserOcr(file, setOcrStatus);
      let res = parseCoachOcrText(invertedText);
      if (res.matchedCount === 0) res = parseCoachOcrText(rawOcr);
      if (res.matchedCount === 0) {
        setOcrStatus("Could not detect coach attributes — crop tightly around Coaching & Mental stats.");
        return;
      }
      setCustomWords((prev) => {
        const next = { ...prev };
        (Object.keys(res.levels) as AttributeKey[]).forEach((k) => {
          const idx = res.levels[k];
          if (typeof idx === "number" && attributeLevels[idx]) {
            next[k] = attributeLevels[idx].label;
          }
        });
        return next;
      });
      setOcrStatus(`Matched ${res.matchedCount}/12 attributes — review and click Add Coach to Squad.`);
    } catch {
      setOcrStatus("Scanner unavailable offline — pick word bands below.");
    } finally {
      setOcrBusy(false);
    }
  };

  return (
    <Fm27Shell activeNav="optimizer" theme={theme} seoFooter={seoFooter}>
      <header className="iw-top-bar">
        <div className="iw-h1-wrap">
          <h1 className="iw-h1">FM27 Auto-Assign Staff</h1>
          <span className="iw-h1-sub">
            Assign your club&apos;s best coach to all 9 training categories &amp; test Free-Agent upgrades
          </span>
        </div>

        <div className="iw-pill-toggles">
          <button
            type="button"
            onClick={() => {
              setRawText(SAMPLE_CLUB_HTML_TSV);
              setExtraCoaches([]);
              setSourceLabel("Sample Club Staff (8 Senior + 1 U21)");
              showToast("Loaded sample club staff");
            }}
            className="iw-chip"
          >
            <span>Load Sample Staff</span>
          </button>
          <button type="button" onClick={copyLineup} className="iw-chip">
            <span>Copy Lineup</span>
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
          "Add your club's coaches below (search, + Import Shortlist, + Custom Coach, or import table)",
          "See the highest-star 1-to-1 coach assignment across all 9 categories",
          "Click any Free-Agent upgrade pill to copy their name — or click + Test to add & re-solve"
        ]}
      />

      {/* Quick-Add Coach + Table Import Bar */}
      <section
        className={`iw-dropzone ${isDragging ? "is-drag" : ""}`}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          const f = e.dataTransfer.files?.[0];
          if (f) handleFile(f);
        }}
        aria-label="Add coaches by name or import staff table"
      >
        <div style={{ flex: "1 1 290px", minWidth: 0 }}>
          <div style={{ fontSize: "0.875rem", fontWeight: 600, color: "var(--ink-1)" }}>
            Add Your Club&apos;s Coaches — or Import a Staff Table (<code>.html</code> / <code>.csv</code>)
          </div>
          <p style={{ fontSize: "0.78125rem", color: "var(--ink-3)", margin: "4px 0 0", lineHeight: 1.5 }}>
            Search 321 verified coaches &amp; 32 legends, enter any custom/regen coach, or import an exported table.{" "}
            <button
              type="button"
              onClick={() => setHelpOpen((v) => !v)}
              style={{
                background: "none",
                border: "none",
                padding: 0,
                color: "var(--accent-ink)",
                fontSize: "0.75rem",
                fontWeight: 600,
                cursor: "pointer"
              }}
            >
              {helpOpen ? "Hide table columns ▴" : "Supported columns ▾"}
            </button>
          </p>
        </div>

        <div
          style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}
          onClick={(e) => e.stopPropagation()}
        >
          <div style={{ position: "relative" }}>
            <input
              type="search"
              value={dbQuery}
              onFocus={() => setDbFocused(true)}
              onChange={(e) => {
                setDbQuery(e.target.value);
                setDbFocused(true);
              }}
              placeholder={`+ Add coach (${QUICK_COACH_INDEX.length})...`}
              aria-label="Add real coach from verified database to your squad"
              className="iw-search-pill"
              style={{ width: "100%", maxWidth: 220, paddingLeft: 12 }}
            />
            {dbFocused && dbMatches.length > 0 && (
              <div className="iw-quick-dropdown" role="listbox">
                {dbMatches.map((entry) => (
                  <button
                    key={entry.id}
                    type="button"
                    className="iw-quick-opt"
                    onClick={() => addCoachFromDb(entry)}
                  >
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 7, minWidth: 0 }}>
                      <Fm27Flag code={entry.natCode} />
                      <strong
                        style={{
                          fontSize: 12.5,
                          color: "var(--ink-1)",
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis"
                        }}
                      >
                        {entry.name}
                      </strong>
                    </span>
                    <span className="tabular" style={{ fontSize: 11.5, color: "var(--accent-ink)", fontWeight: 600 }}>
                      + Add ({entry.maxStars.toFixed(1)}★)
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {unaddedShortlistCoaches.length > 0 && (
            <button
              type="button"
              className="iw-chip is-active"
              onClick={importShortlistedCoaches}
              title="Add all coaches from your Saved Shortlist and auto-assign 9 slots"
            >
              <span>+ Import Shortlist ({unaddedShortlistCoaches.length})</span>
            </button>
          )}

          <button
            type="button"
            className={`iw-chip ${customOpen ? "is-active" : ""}`}
            onClick={() => setCustomOpen((v) => !v)}
          >
            <span>{customOpen ? "Close Custom ✕" : "+ Custom Coach"}</span>
          </button>

          <button
            type="button"
            className="iw-chip"
            onClick={() => setPasteOpen((v) => !v)}
          >
            <span>{pasteOpen ? "Hide Paste Box" : "Paste Table"}</span>
          </button>

          <input
            ref={fileRef}
            type="file"
            accept=".html,.htm,.txt,.csv,.tsv"
            aria-label="Import staff table file (.html, .csv, .tsv)"
            style={{ display: "none" }}
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleFile(f);
              e.target.value = "";
            }}
          />
          <button
            type="button"
            className="iw-primary-btn"
            onClick={() => fileRef.current?.click()}
          >
            Import Table (.html / .csv)
          </button>
        </div>
      </section>

      {customOpen && (
        <section
          aria-label="Add custom club coach"
          style={{
            marginBottom: 14,
            padding: "14px 16px",
            borderRadius: 13,
            background: "var(--bg-elevated)",
            border: "1px solid var(--accent-line)"
          }}
        >
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8, marginBottom: 10 }}>
            <input
              type="text"
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
              placeholder="Coach name (e.g. John Smith)..."
              aria-label="Custom coach name"
              className="iw-search-pill"
              style={{ width: "100%", maxWidth: 220, paddingLeft: 12 }}
            />
            <select
              value={customJob}
              onChange={(e) => setCustomJob(e.target.value)}
              aria-label="Custom coach contract role"
              className="iw-sort-pill"
            >
              <option value="Coach">Coach (All 9 Categories)</option>
              <option value="Assistant Manager">Assistant Manager</option>
              <option value="GK Coach">GK Coach (Goalkeeping Only)</option>
              <option value="Fitness Coach">Fitness Coach (Fitness Only)</option>
              <option value="Set Piece Coach">Set Piece Coach (Set Pieces Only)</option>
            </select>
            <button type="button" className="iw-primary-btn" onClick={addCustomCoach}>
              Add Coach to Squad
            </button>
            <input
              ref={ocrFileRef}
              type="file"
              accept="image/*"
              aria-label="Upload custom coach screenshot for OCR"
              style={{ display: "none" }}
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) scanCustomCoachScreenshot(f);
                e.target.value = "";
              }}
            />
            <button
              type="button"
              className="iw-chip"
              disabled={ocrBusy}
              onClick={() => ocrFileRef.current?.click()}
            >
              <span>{ocrBusy ? "Scanning..." : "Scan Coach Screenshot"}</span>
            </button>
          </div>
          {ocrStatus && (
            <div style={{ fontSize: 12, color: "var(--accent-ink)", marginBottom: 8 }}>{ocrStatus}</div>
          )}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(175px, 1fr))",
              gap: 6
            }}
          >
            {(
              [
                ["attacking", "Attacking"],
                ["defending", "Defending"],
                ["possession", "Possession"],
                ["tactical", "Tactical"],
                ["technical", "Technical"],
                ["fitness", "Fitness"],
                ["goalkeeping", "Goalkeeping"],
                ["setPieces", "Set Pieces"],
                ["discipline", "Authority"],
                ["determination", "Determination"],
                ["motivating", "Motivating"],
                ["tacticalKnowledge", "Tactical Know."]
              ] as [AttributeKey, string][]
            ).map(([k, lbl]) => (
              <label
                key={k}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 6,
                  padding: "5px 8px",
                  borderRadius: 8,
                  background: "var(--bg-canvas)",
                  border: "1px solid var(--line)",
                  fontSize: "0.75rem"
                }}
              >
                <span style={{ color: "var(--ink-2)", fontWeight: 500 }}>{lbl}</span>
                <select
                  value={customWords[k]}
                  onChange={(e) =>
                    setCustomWords((prev) => ({ ...prev, [k]: e.target.value }))
                  }
                  style={{
                    background: "var(--bg-canvas)",
                    border: "none",
                    color: "var(--ink-1)",
                    fontSize: "0.75rem",
                    fontWeight: 600,
                    outline: "none",
                    cursor: "pointer"
                  }}
                >
                  {attributeLevels.map((lvl) => (
                    <option key={lvl.id} value={lvl.label}>
                      {lvl.label}
                    </option>
                  ))}
                </select>
              </label>
            ))}
          </div>
        </section>
      )}

      {helpOpen && (
        <div className="iw-tip-box" style={{ marginBottom: 12 }}>
          <strong>Supported Staff Table Columns &amp; Patch 27.2 Export Tips:</strong> Include <code>Name</code>, <code>Role</code> (e.g. Coach, Assistant Manager, GK Coach, Fitness Coach), plus Coaching columns (Attacking, Defending, Fitness, Goalkeeping, Possession, Set Pieces, Tactical, Technical) and Mental/Knowledge columns (Authority, Determination, Motivating, Tactical Knowledge). Both FM27 Word bands (<em>Elite, Outstanding, Very Good</em>) and native Patch 27.2 <code>1–20</code> integers from <code>Preferences</code> parse automatically. Export quickly via a custom Staff view using <code>Ctrl+P → Web Page (.html)</code> or community exporters (<code>FM27 Exporter F8</code> / <code>FM View Exporter F9</code>).
        </div>
      )}

      {pasteOpen && (
        <div style={{ marginBottom: 14 }}>
          <textarea
            value={rawText}
            onChange={(e) => {
              setRawText(e.target.value);
              setSourceLabel("Pasted Staff Table");
            }}
            rows={5}
            className="iw-paste-area"
            placeholder="Paste tab-separated, CSV, or HTML staff rows here..."
          />
        </div>
      )}

      {/* Real-FM Eligibility & Contract Lock Controls */}
      <section className="iw-smart-bar" aria-label="FM27 coaching eligibility rules">
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <span style={{ fontSize: "0.75rem", color: "var(--ink-3)" }}>
            Contract rules:{" "}
            <strong style={{ color: "var(--ink-2)" }}>
              {[
                seniorOnly ? "Senior Staff Only" : "All Squad Staff",
                enforceLocks ? "Specialist Role Locks" : "Ignore Role Locks",
                includeAssMan ? "Asst. Manager Included" : "Asst. Manager Excluded"
              ].join(" · ")}
            </strong>
          </span>
          <button
            type="button"
            className="iw-reset-btn"
            onClick={() => setRulesOpen((v) => !v)}
            aria-expanded={rulesOpen}
          >
            {rulesOpen ? "Hide Rules ▴" : "Customize Rules ▾"}
          </button>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          {rawText === SAMPLE_CLUB_HTML_TSV && (
            <button
              type="button"
              className="iw-reset-btn"
              onClick={() => {
                setRawText("");
                setSourceLabel("My Club Coaching Staff");
                showToast("Cleared demo staff — add your own coaches above");
              }}
            >
              Clear Demo Squad ✕
            </button>
          )}
          {extraCoaches.length > 0 && (
            <button
              type="button"
              className="iw-reset-btn"
              onClick={() => {
                setExtraCoaches([]);
                if (rawText === SAMPLE_CLUB_HTML_TSV) {
                  setSourceLabel("Sample Club Staff (8 Senior + 1 U21)");
                }
              }}
            >
              Clear +{extraCoaches.length} Added
            </button>
          )}
        </div>
      </section>

      {rulesOpen && (
        <div className="iw-chips" style={{ marginBottom: 12 }}>
          <button
            type="button"
            className={`iw-chip ${seniorOnly ? "is-active" : ""}`}
            onClick={() => setSeniorOnly((v) => !v)}
            title="U21/U19 Coaches, Scouts, Physios & HoYDs cannot coach Senior Squad training in FM"
          >
            <span>{seniorOnly ? "✓ " : ""}Exclude U21 / Non-Senior Staff</span>
          </button>
          <button
            type="button"
            className={`iw-chip ${enforceLocks ? "is-active" : ""}`}
            onClick={() => setEnforceLocks((v) => !v)}
            title="GK Coaches can only coach Goalkeeping; Fitness Coaches can only coach Fitness; Set Piece Coaches only Set Pieces"
          >
            <span>{enforceLocks ? "✓ " : ""}Lock GK / Fitness / Set Piece Roles</span>
          </button>
          <button
            type="button"
            className={`iw-chip ${includeAssMan ? "is-active" : ""}`}
            onClick={() => setIncludeAssMan((v) => !v)}
          >
            <span>{includeAssMan ? "✓ " : ""}Include Asst. Manager &amp; Manager</span>
          </button>
        </div>
      )}

      {parsed.error && combinedCoaches.length === 0 ? (
        <div
          style={{
            padding: "16px 18px",
            borderRadius: 12,
            background: "var(--danger-soft)",
            border: "1px solid var(--danger-line)",
            color: "var(--danger-ink)",
            fontSize: "0.8125rem"
          }}
        >
          {parsed.error}
        </div>
      ) : combinedCoaches.length === 0 ? (
        <div
          style={{
            padding: "22px 20px",
            borderRadius: 14,
            background: "var(--bg-elevated)",
            border: "1px dashed var(--accent-line)",
            textAlign: "center"
          }}
        >
          <strong style={{ fontSize: "0.9375rem", color: "var(--ink-1)", display: "block", marginBottom: 6 }}>
            Ready for Your Club&apos;s Coaching Staff
          </strong>
          <p style={{ fontSize: "0.8125rem", color: "var(--ink-3)", margin: "0 auto 12px", maxWidth: 520, lineHeight: 1.5 }}>
            Search <strong>+ Add coach</strong> above, click <strong>+ Custom Coach</strong> to enter any coach&apos;s FM27 word bands, or load the sample squad.
          </p>
          <button
            type="button"
            className="iw-chip is-active"
            onClick={() => {
              setRawText(SAMPLE_CLUB_HTML_TSV);
              setSourceLabel("Sample Club Staff (8 Senior + 1 U21)");
            }}
          >
            <span>Restore Sample Lineup</span>
          </button>
        </div>
      ) : (
        <>
          {/* Summary KPI Strip */}
          <section className="iw-kpi-strip" aria-label="Squad optimization summary">
            <div className="iw-kpi-card">
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6 }}>
                <span className="iw-kpi-lbl">Current Squad</span>
                {rawText === SAMPLE_CLUB_HTML_TSV && extraCoaches.length === 0 && (
                  <span className="iw-legend-tag">DEMO</span>
                )}
              </div>
              <strong className="iw-kpi-val" style={{ fontSize: "1.0625rem" }}>{sourceLabel}</strong>
              <span className="iw-kpi-sub tabular">
                {combinedCoaches.length - opt.excludedYouthOrNonCoaches.length} eligible senior{" "}
                {combinedCoaches.length - opt.excludedYouthOrNonCoaches.length === 1 ? "coach" : "coaches"}
                {opt.excludedYouthOrNonCoaches.length > 0
                  ? ` · ${opt.excludedYouthOrNonCoaches.length} U21/non-coaching filtered`
                  : ""}
              </span>
            </div>
            <div className="iw-kpi-card">
              <span className="iw-kpi-lbl">9-Slot Average Rating</span>
              <strong className="iw-kpi-val tabular" style={{ color: "var(--accent-ink)" }}>
                {opt.averageStars.toFixed(2)} ★
              </strong>
              <span className="iw-kpi-sub tabular">
                {filledSlotStats.count > 0 && filledSlotStats.count < 9
                  ? `Filled slots avg: ${filledSlotStats.avg.toFixed(2)}★ (${filledSlotStats.count}/9 assigned · empty = 0★)`
                  : "One dedicated lead coach per category for Light workload"}
              </span>
            </div>
            <div className="iw-kpi-card">
              <span className="iw-kpi-lbl">Weak / Missing Areas (&lt; 4.0★)</span>
              <strong
                className="iw-kpi-val tabular"
                style={{ color: opt.weakSlotCount > 0 ? "var(--gold-ink)" : "var(--accent-ink)" }}
              >
                {opt.weakSlotCount} {opt.weakSlotCount === 1 ? "slot" : "slots"}
              </strong>
              <span className="iw-kpi-sub">
                {opt.weakSlotCount > 0
                  ? "Click any Free-Agent pill below to copy into FM search"
                  : "All 9 training categories covered at 4.0★ or higher"}
              </span>
            </div>
          </section>

          {/* 9-Role Optimal Assignment Matrix */}
          <section id="best-9-lineup" style={{ marginTop: 16 }}>
            <div className="iw-sec-head">
              <h2 className="iw-sec-title">Best 9-Role Coach Setup</h2>
              <span className="iw-sec-sub">Click any coach to inspect profile</span>
            </div>

            <div className="iw-opt-table-wrap" role="region" aria-label="Best 9-role coaching assignments">
              <table className="iw-clean-table iw-opt-table">
                <thead>
                  <tr>
                    <th style={{ width: "23%" }}>Training Category</th>
                    <th style={{ width: "28%" }}>Assigned Lead Coach</th>
                    <th style={{ width: "17%" }}>Star Rating</th>
                    <th style={{ width: "32%" }}>Free-Agent Upgrades (Not in Squad)</th>
                  </tr>
                </thead>
                <tbody>
                  {opt.slots.map((slot) => {
                    const c = slot.assignedCoach;
                    const calcHref = c
                      ? c.nums
                        ? `/#attrs=${ATTR_ORDER_12.map((k) => c.nums![k]).join(",")}&role=${slot.categoryId}&name=${encodeURIComponent(c.name)}`
                        : `/fm27-best-coaches#q=${encodeURIComponent(c.name)}`
                      : "/";
                    return (
                      <tr key={slot.categoryId}>
                        <td>
                          <strong style={{ fontSize: 13.5, color: "var(--ink-1)" }}>
                            {slot.categoryName}
                          </strong>
                        </td>
                        <td>
                          {c ? (
                            <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                              <div style={{ display: "inline-flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                                <Link
                                  href={calcHref}
                                  style={{
                                    color: "var(--ink-1)",
                                    fontWeight: 600,
                                    fontSize: 13.5,
                                    textDecoration: "none"
                                  }}
                                >
                                  {c.name} →
                                </Link>
                                {c.contractLockLabel && (
                                  <span className="iw-pers-tag">{c.contractLockLabel}</span>
                                )}
                              </div>
                              <span style={{ fontSize: 11.5, color: "var(--ink-3)" }}>{c.job}</span>
                            </div>
                          ) : (
                            <span style={{ color: "var(--danger-ink)", fontWeight: 600, fontSize: "0.78125rem" }}>
                              Unassigned (Need specialist)
                            </span>
                          )}
                        </td>
                        <td>
                          {c ? (
                            <div style={{ display: "inline-flex", alignItems: "center", gap: 7 }}>
                              <Fm27Stars value={slot.stars} size={13} />
                              <strong
                                className="tabular"
                                style={{
                                  fontSize: "0.84375rem",
                                  color: slot.stars >= 4.0 ? "var(--accent-ink)" : "var(--gold-ink)"
                                }}
                              >
                                {slot.stars.toFixed(1)}★
                              </strong>
                            </div>
                          ) : (
                            <span className="tabular" style={{ color: "var(--ink-4)" }}>
                              0.0★
                            </span>
                          )}
                        </td>
                        <td>
                          {slot.isWeakSlot && slot.recommendedFreeAgents.length > 0 ? (
                            <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
                              {slot.recommendedFreeAgents.map((fa) => {
                                const dbEntry = QUICK_COACH_INDEX.find(
                                  (x) => x.id === fa.id || x.normName === stripAccents(fa.name)
                                );
                                return (
                                  <span
                                    key={fa.id}
                                    style={{
                                      display: "inline-flex",
                                      alignItems: "center",
                                      gap: 2
                                    }}
                                  >
                                    <button
                                      type="button"
                                      className="iw-role-pill is-best"
                                      style={{ cursor: "pointer" }}
                                      title="Click to copy Free Agent name for FM search"
                                      onClick={() => {
                                        copyPlainText(fa.name);
                                        showToast(`Copied Free Agent "${fa.name}" (${fa.stars.toFixed(1)}★)`);
                                      }}
                                    >
                                      <Fm27Flag code={fa.natCode} />
                                      <span>{fa.name}</span>
                                      <strong className="tabular">{fa.stars.toFixed(1)}★ Free</strong>
                                    </button>
                                    {dbEntry && (
                                      <button
                                        type="button"
                                        className="iw-role-pill"
                                        style={{
                                          cursor: "pointer",
                                          fontWeight: 600,
                                          color: "var(--accent-ink)",
                                          borderColor: "var(--accent-line)"
                                        }}
                                        title={`Test signing ${fa.name} and re-solve all 9 training slots`}
                                        onClick={() => addCoachFromDb(dbEntry, { keepDemo: true })}
                                      >
                                        + Test
                                      </button>
                                    )}
                                  </span>
                                );
                              })}
                            </div>
                          ) : (
                            <span style={{ fontSize: 12, color: "var(--ink-3)" }}>
                              Strong coverage ({slot.stars.toFixed(1)}★)
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          {opt.unassignedCoaches.length > 0 && (
            <div style={{ marginTop: 14, fontSize: "0.78125rem", color: "var(--ink-3)", lineHeight: 1.5 }}>
              <strong style={{ color: "var(--ink-2)" }}>
                Extra Coaches ({opt.unassignedCoaches.length}):
              </strong>{" "}
              {opt.unassignedCoaches
                .map((u) => `${u.name} (${u.job})`)
                .join(" · ")}{" "}
              — assign alongside lead coaches on busy categories to keep workload Light.
            </div>
          )}

          {opt.excludedYouthOrNonCoaches.length > 0 && (
            <div style={{ marginTop: 6, fontSize: 12, color: "var(--ink-4)", lineHeight: 1.5 }}>
              <strong>Auto-excluded non-senior staff ({opt.excludedYouthOrNonCoaches.length}):</strong>{" "}
              {opt.excludedYouthOrNonCoaches.map((u) => `${u.name} (${u.job})`).join(" · ")}.
            </div>
          )}
        </>
      )}

      {toastMsg && <div className="iw-toast">{toastMsg}</div>}
    </Fm27Shell>
  );
}
