"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ATTR_ORDER_12,
  buildStaffMemberFromDbCoach,
  type ImportedStaffMember,
  parseFmStaffHtmlOrTsv,
  QUICK_COACH_INDEX,
  type QuickCoachEntry,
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
  safeWritePrefs
} from "./Fm27Shell";

export function Fm27OptimizerClient({ seoFooter }: { seoFooter: React.ReactNode }) {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [rawText, setRawText] = useState<string>(SAMPLE_CLUB_HTML_TSV);
  const [extraCoaches, setExtraCoaches] = useState<ImportedStaffMember[]>([]);
  const [sourceLabel, setSourceLabel] = useState<string>("Sample Club Squad (8 Senior + 1 U21)");
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [pasteOpen, setPasteOpen] = useState<boolean>(false);
  const [helpOpen, setHelpOpen] = useState<boolean>(false);
  const [rulesOpen, setRulesOpen] = useState<boolean>(false);
  const [seniorOnly, setSeniorOnly] = useState<boolean>(true);
  const [enforceLocks, setEnforceLocks] = useState<boolean>(true);
  const [includeAssMan, setIncludeAssMan] = useState<boolean>(true);
  const [dbQuery, setDbQuery] = useState<string>("");
  const [dbFocused, setDbFocused] = useState<boolean>(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const prefs = safeReadPrefs();
    if (prefs.theme === "light") setTheme("light");
  }, []);

  useEffect(() => {
    const closeDropdown = () => setDbFocused(false);
    window.addEventListener("click", closeDropdown);
    return () => window.removeEventListener("click", closeDropdown);
  }, []);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg(null), 2200);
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

  const dbMatches = useMemo(() => {
    const q = stripAccents(dbQuery);
    if (!q) return [];
    return QUICK_COACH_INDEX.filter(
      (c) => c.normName.includes(q) || stripAccents(c.club).includes(q)
    ).slice(0, 7);
  }, [dbQuery]);

  const addCoachFromDb = (entry: QuickCoachEntry) => {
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

  return (
    <Fm27Shell activeNav="optimizer" theme={theme} seoFooter={seoFooter}>
      <header className="iw-top-bar">
        <div className="iw-h1-wrap">
          <h1 className="iw-h1">FM27 Auto-Assign Coaches</h1>
          <span className="iw-h1-sub">
            Optimal 9-role senior coach solver + Free-Agent gap finder (100% browser-local)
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
          `Search & add your club's coaches below (from ${QUICK_COACH_INDEX.length} verified profiles) or paste a staff table`,
          "Automatic DP solver assigns the highest-star lead coach to each of the 9 categories",
          "Click any green Free-Agent pill next to sub-4.0★ slots to copy upgrades"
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
        <div style={{ flex: "1 1 310px", minWidth: 0 }}>
          <div style={{ fontSize: 14, fontWeight: 600, color: "var(--ink-1)" }}>
            Add Coaches by Name — or Import a Staff Table (<code>.html</code> / <code>.csv</code> / TSV)
          </div>
          <p style={{ fontSize: 12.5, color: "var(--ink-3)", margin: "4px 0 0", lineHeight: 1.45 }}>
            Add coaches straight from our {QUICK_COACH_INDEX.length}-coach database, paste rows, or drop an exported staff table (from FM View Exporter or FM24).{" "}
            <button
              type="button"
              onClick={() => setHelpOpen((v) => !v)}
              style={{
                background: "none",
                border: "none",
                padding: 0,
                color: "var(--accent-ink)",
                fontSize: 12,
                fontWeight: 600,
                cursor: "pointer"
              }}
            >
              {helpOpen ? "Hide table columns ▴" : "Supported table columns ▾"}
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
              style={{ width: 204, paddingLeft: 12 }}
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
            style={{ display: "none" }}
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleFile(f);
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

      {helpOpen && (
        <div className="iw-tip-box" style={{ marginBottom: 12 }}>
          <strong>Supported Staff Table Columns:</strong> Include <code>Name</code>, <code>Role</code> (e.g. Coach, Assistant Manager, GK Coach, Fitness Coach), plus Coaching columns (Attacking, Defending, Fitness, Goalkeeping, Possession, Set Pieces, Tactical, Technical) and Mental/Knowledge columns (Authority, Determination, Motivating, Tactical Knowledge). Both FM27 Word bands (<em>Elite, Outstanding, Very Good</em>) and <code>1–20</code> integers parse automatically.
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
          <span style={{ fontSize: 12, color: "var(--ink-3)" }}>
            Active FM27 rules: <strong style={{ color: "var(--ink-2)" }}>Senior Staff Only · GK/Fitness Locks · Asst. Manager Included</strong>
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

        {extraCoaches.length > 0 && (
          <button
            type="button"
            className="iw-reset-btn"
            onClick={() => setExtraCoaches([])}
          >
            Clear +{extraCoaches.length} Added
          </button>
        )}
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

      {rawText === SAMPLE_CLUB_HTML_TSV && extraCoaches.length === 0 && (
        <div
          style={{
            marginBottom: 12,
            padding: "10px 14px",
            borderRadius: 11,
            background: "var(--gold-soft)",
            border: "1px solid var(--gold-line)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 10
          }}
        >
          <span style={{ fontSize: 12.5, color: "var(--ink-1)" }}>
            <strong style={{ color: "var(--gold-ink)" }}>SAMPLE DEMO LINEUP SHOWN BELOW:</strong> Search &amp; add your own coaches above, or clear the demo to start from scratch.
          </span>
          <button
            type="button"
            className="iw-chip"
            onClick={() => {
              setRawText("");
              setSourceLabel("My Custom Club Staff");
              showToast("Cleared demo staff — add your coaches using '+ Add coach' above!");
            }}
          >
            <span>Clear Demo &amp; Start Empty</span>
          </button>
        </div>
      )}

      {parsed.error && combinedCoaches.length === 0 ? (
        <div
          style={{
            padding: "16px 18px",
            borderRadius: 12,
            background: "rgba(239, 68, 68, 0.08)",
            border: "1px solid rgba(239, 68, 68, 0.28)",
            color: "#fca5a5",
            fontSize: 13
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
          <strong style={{ fontSize: 15, color: "var(--ink-1)", display: "block", marginBottom: 6 }}>
            Ready for Your Custom Club Coaching Lineup
          </strong>
          <p style={{ fontSize: 13, color: "var(--ink-3)", margin: "0 auto 12px", maxWidth: 520, lineHeight: 1.5 }}>
            Type a coach&apos;s name into <strong>+ Add coach</strong> above, click <strong>Paste Table</strong> to enter custom coaches, or load the sample squad to see the 9-slot solver in action.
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
              <span className="iw-kpi-lbl">Current Squad</span>
              <strong className="iw-kpi-val">{sourceLabel}</strong>
              <span className="iw-kpi-sub">
                {combinedCoaches.length - opt.excludedYouthOrNonCoaches.length} eligible senior coaches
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
              <span className="iw-kpi-sub">
                1-to-1 lead coach assignment for Light workload
              </span>
            </div>
            <div className="iw-kpi-card">
              <span className="iw-kpi-lbl">Weak / Missing Areas (&lt; 4.0★)</span>
              <strong
                className="iw-kpi-val tabular"
                style={{ color: opt.weakSlotCount > 0 ? "#fbbf24" : "var(--accent-ink)" }}
              >
                {opt.weakSlotCount} {opt.weakSlotCount === 1 ? "slot" : "slots"}
              </strong>
              <span className="iw-kpi-sub">
                {opt.weakSlotCount > 0
                  ? "Click any Free-Agent pill below to copy name into FM search"
                  : "All 9 training categories covered at 4.0★ or higher!"}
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
                            <span style={{ color: "#f87171", fontWeight: 600, fontSize: 12.5 }}>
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
                                  fontSize: 13.5,
                                  color: slot.stars >= 4.0 ? "var(--accent-ink)" : "#fbbf24"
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
                              {slot.recommendedFreeAgents.map((fa) => (
                                <button
                                  key={fa.id}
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
                              ))}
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
            <div style={{ marginTop: 14, fontSize: 12.5, color: "var(--ink-3)", lineHeight: 1.5 }}>
              <strong style={{ color: "var(--ink-2)" }}>
                Workload-Relief Support Coaches ({opt.unassignedCoaches.length}):
              </strong>{" "}
              {opt.unassignedCoaches
                .map((u) => `${u.name} (${u.job})`)
                .join(" · ")}{" "}
              — assign as secondary coaches on heavy categories to keep workload Light without lowering lead stars.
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
