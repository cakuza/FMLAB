"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRightLeft, Copy, Layers, Shield, Sparkles } from "lucide-react";
import { FM27_SAVE_CLUBS } from "@/lib/fm27ClubPlannerData";
import { PLAYER_ATTR_LABELS } from "@/lib/fm27PlayerRoles";
import { stripAccents } from "@/lib/fm27StaffOptimizer";
import {
  FM27_LEGACY_ROLE_MAP,
  FM27_TACTICS,
  type Fm27TacticBlueprint,
  formatTacticClipboardSummary,
  resolveTacticRole,
  shortRoleLabel,
  TACTIC_ARCHETYPES,
  type TacticArchetypeId
} from "@/lib/fm27TacticsData";
import { Fm27Flag } from "./Fm27Flag";
import {
  copyPlainText,
  Fm27QuickStart,
  Fm27Shell,
  safeReadPrefs,
  safeWritePrefs
} from "./Fm27Shell";

const CLUB_BY_ID = new Map(FM27_SAVE_CLUBS.map((c) => [c.id, c]));

export function Fm27TacticsClient({ seoFooter }: { seoFooter: React.ReactNode }) {
  const pathname = usePathname();
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [view, setView] = useState<"board" | "converter">("board");
  const [archetype, setArchetype] = useState<"all" | TacticArchetypeId>("all");
  const [tacticId, setTacticId] = useState<string>("tac_4231_gegenpress");
  const [phaseView, setPhaseView] = useState<"ip" | "oop" | "both">("ip");
  const [selectedSlotCode, setSelectedSlotCode] = useState<string>("STC");
  const [convQuery, setConvQuery] = useState<string>("");
  const hashReadyRef = useRef<boolean>(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const inspectorRef = useRef<HTMLDivElement | null>(null);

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

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const syncPrefs = () => {
      const prefs = safeReadPrefs();
      setTheme(prefs.theme === "light" ? "light" : "dark");
    };
    syncPrefs();

    const applyHash = (rawInput?: string) => {
      try {
        const raw = typeof rawInput === "string" ? rawInput : window.location.hash || "";
        const h = raw.includes("#") ? raw.split("#")[1] || "" : raw.replace(/^#/, "");
        if (!h) return;
        const hp = new URLSearchParams(h);
        const tParam = hp.get("tactic");
        if (tParam && FM27_TACTICS.some((t) => t.id === tParam)) {
          setTacticId(tParam);
          setArchetype("all");
          setView("board");
        }
        const pParam = hp.get("phase");
        if (pParam === "ip" || pParam === "oop" || pParam === "both") {
          setPhaseView(pParam);
        }
        const vParam = hp.get("view");
        if (vParam === "board" || vParam === "converter") {
          setView(vParam);
        }
        const qParam = hp.get("q");
        if (qParam !== null) {
          setConvQuery(qParam);
        }
      } catch {
        // ignore malformed hash
      }
    };

    const onHashChange = () => applyHash();
    const onCmdk = (ev: Event) => {
      const d = (ev as CustomEvent).detail;
      const hashStr = typeof d === "string" ? d.split("#")[1] || "" : d?.hash || "";
      if (hashStr) applyHash(hashStr);
    };

    applyHash();
    const rafReady = window.requestAnimationFrame(() => {
      applyHash();
      hashReadyRef.current = true;
    });

    window.addEventListener("hashchange", onHashChange);
    window.addEventListener("fmwb-cmdk-jump", onCmdk as EventListener);
    window.addEventListener("fmwb-prefs-sync", syncPrefs);
    return () => {
      window.cancelAnimationFrame(rafReady);
      window.removeEventListener("hashchange", onHashChange);
      window.removeEventListener("fmwb-cmdk-jump", onCmdk as EventListener);
      window.removeEventListener("fmwb-prefs-sync", syncPrefs);
    };
  }, [pathname]);

  const filteredTactics = useMemo(() => {
    if (archetype === "all") return FM27_TACTICS;
    return FM27_TACTICS.filter((t) => t.archetype === archetype);
  }, [archetype]);

  const activeTactic: Fm27TacticBlueprint = useMemo(() => {
    return (
      filteredTactics.find((t) => t.id === tacticId) ??
      filteredTactics[0] ??
      FM27_TACTICS[0]
    );
  }, [filteredTactics, tacticId]);

  useEffect(() => {
    if (!activeTactic.slots.some((s) => s.slotCode === selectedSlotCode)) {
      setSelectedSlotCode(activeTactic.slots[activeTactic.slots.length - 1]?.slotCode ?? "GK");
    }
  }, [activeTactic, selectedSlotCode]);

  useEffect(() => {
    if (!hashReadyRef.current) return;
    const params = new URLSearchParams();
    if (view !== "board") params.set("view", view);
    if (view === "board" && activeTactic.id !== "tac_4231_gegenpress") {
      params.set("tactic", activeTactic.id);
    }
    if (view === "board" && phaseView !== "ip") params.set("phase", phaseView);
    if (view === "converter" && convQuery.trim()) params.set("q", convQuery.trim());
    const qs = params.toString();
    if (!qs && !window.location.hash) return;
    try {
      const basePath = window.location.pathname + window.location.search;
      window.history.replaceState(null, "", qs ? `#${qs}` : basePath);
    } catch {
      // ignore sandbox history errors
    }
  }, [view, activeTactic.id, phaseView, convQuery]);

  const activeSlot =
    activeTactic.slots.find((s) => s.slotCode === selectedSlotCode) ??
    activeTactic.slots[activeTactic.slots.length - 1];
  const activeIpRole = resolveTacticRole(activeSlot.ipRoleId);
  const activeOopRole = resolveTacticRole(activeSlot.oopRoleId);
  const fitTargetRole = phaseView === "oop" ? activeOopRole : activeIpRole;
  const fitTargetPhase = phaseView === "oop" ? "oop" : "ip";

  const matchedClubs = activeTactic.recommendedClubIds
    .map((cid) => CLUB_BY_ID.get(cid))
    .filter((c): c is NonNullable<typeof c> => Boolean(c));

  const filteredConverterRows = useMemo(() => {
    const nq = stripAccents(convQuery);
    if (!nq) return FM27_LEGACY_ROLE_MAP;
    return FM27_LEGACY_ROLE_MAP.filter((m) => {
      const ip = resolveTacticRole(m.ipRoleId);
      const oop = resolveTacticRole(m.oopRoleId);
      const hay = stripAccents(
        `${m.oldRole} ${ip.name} ${oop.name} ${m.shapeNote || ""} ${m.tip}`
      );
      return hay.includes(nq);
    });
  }, [convQuery]);

  return (
    <Fm27Shell activeNav="tactics" theme={theme} seoFooter={seoFooter}>
      <header className="iw-top-bar">
        <div className="iw-h1-wrap">
          <h1 className="iw-h1">FM27 Best Tactics &amp; Dual-Phase Formations</h1>
          <span className="iw-h1-sub">
            8 dual-phase In-Possession &amp; Out-of-Possession shape pairs · exact instruction tiles &amp; 16 FM24→FM27 role conversions
          </span>
        </div>

        <div className="iw-pill-toggles">
          <div className="iw-soft-seg" role="group" aria-label="Tactics Tool Mode">
            <button
              type="button"
              aria-pressed={view === "board"}
              className={view === "board" ? "is-active" : ""}
              onClick={() => setView("board")}
            >
              Tactics Board ({FM27_TACTICS.length})
            </button>
            <button
              type="button"
              aria-pressed={view === "converter"}
              className={view === "converter" ? "is-active" : ""}
              onClick={() => setView("converter")}
            >
              FM24 → 27 Roles ({FM27_LEGACY_ROLE_MAP.length})
            </button>
          </div>

          <div className="iw-soft-seg" role="group" aria-label="Theme">
            <button
              type="button"
              aria-pressed={theme === "dark"}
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
              aria-pressed={theme === "light"}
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
        steps={
          view === "board"
            ? [
                "Filter by tactical style or pick one of 8 dual-phase IP / OOP setups",
                "Switch between In Possession, Transition Shift arrows, and Out of Possession",
                "Click any starter to inspect 1–20 Key attributes or open Player Role Fit"
              ]
            : [
                "Search any legacy FM24 role (Mezzala, Segundo Volante, Carrilero, Anchor...)",
                "See its exact FM27 In-Possession + Out-of-Possession dual-phase equivalent",
                "Check shape-lock requirements (2 DMs / Back-3) or open 1–20 Role Fit"
              ]
        }
      />

      {view === "board" ? (
        <>
          {/* 5 Tactical Archetype Filter Tiles */}
          <section aria-label="Tactical style archetype filters">
            <div className="iw-zones-5">
              {TACTIC_ARCHETYPES.map((a) => {
                const cnt =
                  a.id === "all"
                    ? FM27_TACTICS.length
                    : FM27_TACTICS.filter((t) => t.archetype === a.id).length;
                return (
                  <button
                    key={a.id}
                    type="button"
                    aria-pressed={archetype === a.id}
                    className={`iw-zone-tile ${archetype === a.id ? "is-active" : ""}`}
                    onClick={() => {
                      setArchetype(a.id);
                      if (
                        a.id !== "all" &&
                        !FM27_TACTICS.some((t) => t.archetype === a.id && t.id === tacticId)
                      ) {
                        const firstMatch = FM27_TACTICS.find((t) => t.archetype === a.id);
                        if (firstMatch) setTacticId(firstMatch.id);
                      }
                    }}
                  >
                    <div className="iw-zone-top">
                      <span className="iw-zone-name">{a.shortName}</span>
                      <span className="iw-zone-cnt tabular">{cnt}</span>
                    </div>
                    <div className="iw-zone-sub">{a.sub}</div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Tactic Blueprint Selector Chips */}
          <section className="iw-smart-bar" aria-label="Select FM27 tactic blueprint">
            <div className="iw-chips">
              {filteredTactics.map((t) => {
                const isSel = activeTactic.id === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    aria-pressed={isSel}
                    className={`iw-chip ${isSel ? "is-active" : ""}`}
                    onClick={() => setTacticId(t.id)}
                  >
                    <Layers size={12} strokeWidth={2} />
                    <span>
                      {t.ipShape} → {t.oopShape} ({t.inGameStyle})
                    </span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              className="iw-chip"
              onClick={() => {
                copyPlainText(formatTacticClipboardSummary(activeTactic));
                showToast(`Copied "${activeTactic.name}" setup`);
              }}
            >
              <Copy size={12} strokeWidth={2} />
              <span>Copy Tactic Setup</span>
            </button>
          </section>

          {/* Active Tactic Headline Card */}
          <section
            aria-label="Selected FM27 tactic summary"
            style={{
              marginBottom: 14,
              padding: "14px 18px",
              borderRadius: 14,
              background: "var(--bg-elevated)",
              border: "1px solid var(--accent-line)"
            }}
          >
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "flex-start",
                justifyContent: "space-between",
                gap: "8px 14px",
                paddingBottom: 10,
                borderBottom: "1px solid var(--line)"
              }}
            >
              <div style={{ minWidth: 0, flex: "1 1 280px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                  <h2 style={{ margin: 0, fontSize: "1.0625rem", fontWeight: 700, color: "var(--ink-1)" }}>
                    {activeTactic.name}
                  </h2>
                  <span className="iw-pers-tag" style={{ color: "var(--accent-ink)", borderColor: "var(--accent-line)" }}>
                    {activeTactic.inGameStyle} · {activeTactic.mentality}
                  </span>
                </div>
                <div style={{ fontSize: 12.5, color: "var(--ink-3)", marginTop: 4 }}>
                  <strong style={{ color: "var(--accent-ink)" }}>In Possession:</strong> {activeTactic.ipShape}
                  {" · "}
                  <strong style={{ color: "var(--info-ink)" }}>Out of Possession:</strong> {activeTactic.oopShape}
                  {" · "}
                  Best for: {activeTactic.bestForSquad}
                </div>
              </div>

              <div className="iw-soft-seg" role="group" aria-label="Pitch phase view">
                <button
                  type="button"
                  aria-pressed={phaseView === "ip"}
                  className={phaseView === "ip" ? "is-active" : ""}
                  style={{ minHeight: 34 }}
                  onClick={() => setPhaseView("ip")}
                >
                  In Possession
                </button>
                <button
                  type="button"
                  aria-pressed={phaseView === "both"}
                  className={phaseView === "both" ? "is-active" : ""}
                  style={{ minHeight: 34 }}
                  onClick={() => setPhaseView("both")}
                >
                  Transition Shift
                </button>
                <button
                  type="button"
                  aria-pressed={phaseView === "oop"}
                  className={phaseView === "oop" ? "is-active" : ""}
                  style={{ minHeight: 34 }}
                  onClick={() => setPhaseView("oop")}
                >
                  Out of Possession
                </button>
              </div>
            </div>

            <p style={{ margin: "10px 0 8px", fontSize: 13, color: "var(--ink-2)", lineHeight: 1.55 }}>
              {activeTactic.summary}
            </p>

            {matchedClubs.length > 0 && (
              <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", fontSize: 12 }}>
                <span style={{ color: "var(--ink-3)", fontWeight: 600 }}>Best-fit 2026–27 saves:</span>
                {matchedClubs.map((c) => (
                  <Link
                    key={c.id}
                    href={`/fm27-teams-to-manage#club=${c.id}`}
                    className="iw-role-pill"
                    style={{ textDecoration: "none", display: "inline-flex", alignItems: "center", gap: 6 }}
                  >
                    <Fm27Flag code={c.natCode} />
                    <span>{c.name}</span>
                  </Link>
                ))}
              </div>
            )}
          </section>

          {/* Interactive 2D Dual-Phase Pitch + Selected Player Role Card */}
          <section className="iw-tactics-board-split">
            {/* Left: Interactive Dual-Phase Pitch */}
            <div
              className="iw-tactics-pitch-card"
              style={{
                padding: 14,
                borderRadius: 14,
                background: "var(--bg-elevated)",
                border: "1px solid var(--line)"
              }}
            >
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "2px 8px",
                  marginBottom: 10,
                  fontSize: 12,
                  color: "var(--ink-3)"
                }}
              >
                <span style={{ fontWeight: 700, color: "var(--ink-1)" }}>
                  {phaseView === "ip"
                    ? `In-Possession Shape (${activeTactic.ipShape})`
                    : phaseView === "oop"
                      ? `Out-of-Possession Block (${activeTactic.oopShape})`
                      : `Dual-Phase Transition Arrows (Solid = IP · Ring = OOP)`}
                </span>
                <span>Click any player</span>
              </div>

              <div
                role="group"
                aria-label={`${activeTactic.name} tactical pitch showing 11 players`}
                style={{
                  position: "relative",
                  width: "100%",
                  aspectRatio: "4 / 5",
                  borderRadius: 12,
                  overflow: "hidden",
                  background:
                    theme === "dark"
                      ? "linear-gradient(180deg, rgba(16, 42, 34, 0.92) 0%, rgba(12, 30, 26, 0.96) 100%)"
                      : "linear-gradient(180deg, #e7f4ee 0%, #dceee5 100%)",
                  border: "1px solid var(--accent-line)"
                }}
              >
                {/* SVG Pitch Markings + Transition Vectors (strict 4:5 aspect matching container) */}
                <svg
                  viewBox="0 0 100 125"
                  style={{
                    position: "absolute",
                    inset: 0,
                    width: "100%",
                    height: "100%",
                    pointerEvents: "none"
                  }}
                >
                  <defs>
                    <marker
                      id="fm27-shift-arrow"
                      markerWidth="4"
                      markerHeight="4"
                      refX="3"
                      refY="2"
                      orient="auto"
                    >
                      <polygon
                        points="0 0, 4 2, 0 4"
                        fill={theme === "dark" ? "#7dd3fc" : "#0284c7"}
                      />
                    </marker>
                  </defs>
                  {/* Pitch Boundary & Boxes */}
                  <g
                    stroke={theme === "dark" ? "rgba(255,255,255,0.16)" : "rgba(11,125,97,0.22)"}
                    strokeWidth="0.45"
                    fill="none"
                  >
                    <rect x="4" y="5" width="92" height="115" rx="1.8" />
                    <line x1="4" y1="62.5" x2="96" y2="62.5" />
                    <circle cx="50" cy="62.5" r="11.5" />
                    <rect x="26" y="5" width="48" height="17.5" />
                    <rect x="37" y="5" width="26" height="6.8" />
                    <rect x="26" y="102.5" width="48" height="17.5" />
                    <rect x="37" y="113.2" width="26" height="6.8" />
                  </g>

                  {phaseView === "both" &&
                    activeTactic.slots.map((s) => {
                      const dist = Math.hypot(s.oopX - s.ipX, (s.oopY - s.ipY) * 1.25);
                      if (dist < 2.2) return null;
                      return (
                        <g key={`vec-${s.slotCode}`}>
                          <circle
                            cx={s.oopX}
                            cy={s.oopY * 1.25}
                            r="2.5"
                            fill="none"
                            stroke={theme === "dark" ? "rgba(125,211,252,0.75)" : "#0284c7"}
                            strokeWidth="0.6"
                            strokeDasharray="1.4 1"
                          />
                          <line
                            x1={s.ipX}
                            y1={s.ipY * 1.25}
                            x2={s.oopX}
                            y2={s.oopY * 1.25}
                            stroke={theme === "dark" ? "rgba(125,211,252,0.72)" : "#0284c7"}
                            strokeWidth="0.55"
                            strokeDasharray="1.6 1.2"
                            markerEnd="url(#fm27-shift-arrow)"
                          />
                        </g>
                      );
                    })}
                </svg>

                {/* 11 Interactive Player Nodes */}
                {activeTactic.slots.map((s) => {
                  const ipRole = resolveTacticRole(s.ipRoleId);
                  const oopRole = resolveTacticRole(s.oopRoleId);
                  const isSel = s.slotCode === activeSlot.slotCode;
                  const px = phaseView === "oop" ? s.oopX : s.ipX;
                  const py = phaseView === "oop" ? s.oopY : s.ipY;
                  const activeRoleCompact = shortRoleLabel(phaseView === "oop" ? oopRole : ipRole);

                  return (
                    <button
                      key={s.slotCode}
                      type="button"
                      onClick={() => {
                        setSelectedSlotCode(s.slotCode);
                        if (typeof window !== "undefined" && window.innerWidth < 768) {
                          inspectorRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
                        }
                      }}
                      aria-pressed={isSel}
                      title={`${s.slotCode}: IP ${ipRole.name} / OOP ${oopRole.name}`}
                      style={{
                        position: "absolute",
                        left: `${px}%`,
                        top: `${py}%`,
                        transform: "translate(-50%, -50%)",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        gap: 2,
                        background: "transparent",
                        border: "none",
                        cursor: "pointer",
                        padding: 2,
                        zIndex: isSel ? 5 : 2
                      }}
                    >
                      <span
                        className="iw-pitch-node-circle tabular"
                        style={{
                          minWidth: 34,
                          height: 24,
                          padding: "0 6px",
                          borderRadius: 999,
                          display: "inline-flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: 10.5,
                          fontWeight: 700,
                          color: isSel ? "#fff" : theme === "dark" ? "#f1f5f9" : "#0f172a",
                          background: isSel
                            ? "var(--accent)"
                            : phaseView === "oop"
                              ? theme === "dark"
                                ? "#1e3a5f"
                                : "#dbeafe"
                              : theme === "dark"
                                ? "#18232d"
                                : "#ffffff",
                          border: `1.5px solid ${
                            isSel
                              ? "#ffffff"
                              : phaseView === "oop"
                                ? "var(--info-ink)"
                                : "var(--accent-line)"
                          }`,
                          boxShadow: "0 2px 6px rgba(0,0,0,0.35)"
                        }}
                      >
                        {s.slotCode}
                      </span>
                      <span
                        className="iw-pitch-node-role"
                        style={{
                          fontSize: 9.5,
                          fontWeight: 600,
                          lineHeight: 1.15,
                          padding: "1px 5px",
                          borderRadius: 4,
                          textAlign: "center",
                          whiteSpace: "nowrap",
                          color: theme === "dark" ? "#e2e8f0" : "#0f172a",
                          background:
                            theme === "dark" ? "rgba(10, 14, 18, 0.76)" : "rgba(255, 255, 255, 0.88)"
                        }}
                      >
                        {activeRoleCompact}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right: Selected Starter Dual-Phase Inspector + Demands */}
            <div ref={inspectorRef} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div
                style={{
                  padding: "14px 16px",
                  borderRadius: 14,
                  background: "var(--bg-elevated)",
                  border: "1px solid var(--line)"
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 8,
                    marginBottom: 8
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span
                      className="iw-pers-tag"
                      style={{ color: "var(--accent-ink)", borderColor: "var(--accent-line)" }}
                    >
                      Slot: {activeSlot.slotCode}
                    </span>
                    {(activeIpRole.shapeLock || activeOopRole.shapeLock) && (
                      <span
                        className="iw-pers-tag"
                        style={{ color: "var(--gold-ink)", borderColor: "var(--gold-line)" }}
                      >
                        Lock: {activeIpRole.shapeLock || activeOopRole.shapeLock}
                      </span>
                    )}
                  </div>
                  <Link
                    href={`/fm27-role-calculator#pos=${activeSlot.pos}&role=${fitTargetRole.id}&phase=${fitTargetPhase}&template=1`}
                    className="iw-chip is-active"
                    style={{ textDecoration: "none", minHeight: "1.7rem", fontSize: 12 }}
                  >
                    <span>Test {fitTargetPhase.toUpperCase()} Fit →</span>
                  </Link>
                </div>

                <p style={{ margin: "0 0 10px", fontSize: 12.5, color: "var(--ink-2)", lineHeight: 1.5 }}>
                  {activeSlot.note}
                </p>

                {/* IP vs OOP Role Boxes */}
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
                    gap: 10
                  }}
                >
                  <div
                    style={{
                      padding: "10px 12px",
                      borderRadius: 10,
                      background: "var(--bg-canvas)",
                      border: "1px solid var(--accent-line)"
                    }}
                  >
                    <div style={{ fontSize: 10.5, fontWeight: 700, color: "var(--accent-ink)", textTransform: "uppercase" }}>
                      In Possession (With Ball)
                    </div>
                    <div style={{ fontSize: 13.5, fontWeight: 700, color: "var(--ink-1)", margin: "2px 0 6px" }}>
                      {activeIpRole.name}
                    </div>
                    <div style={{ fontSize: 11.5, color: "var(--ink-3)", lineHeight: 1.45 }}>
                      <strong style={{ color: "var(--ink-2)" }}>Key (3×):</strong>{" "}
                      {activeIpRole.key.map((k) => PLAYER_ATTR_LABELS[k]).join(", ")}
                    </div>
                    {activeIpRole.pref.length > 0 && (
                      <div style={{ fontSize: 11, color: "var(--ink-4)", marginTop: 4, lineHeight: 1.4 }}>
                        <strong>Preferable:</strong>{" "}
                        {activeIpRole.pref.map((k) => PLAYER_ATTR_LABELS[k]).join(", ")}
                      </div>
                    )}
                  </div>

                  <div
                    style={{
                      padding: "10px 12px",
                      borderRadius: 10,
                      background: "var(--bg-canvas)",
                      border: "1px solid var(--line)"
                    }}
                  >
                    <div style={{ fontSize: 10.5, fontWeight: 700, color: "var(--info-ink)", textTransform: "uppercase" }}>
                      Out of Possession (Without Ball)
                    </div>
                    <div style={{ fontSize: 13.5, fontWeight: 700, color: "var(--ink-1)", margin: "2px 0 6px" }}>
                      {activeOopRole.name}
                    </div>
                    <div style={{ fontSize: 11.5, color: "var(--ink-3)", lineHeight: 1.45 }}>
                      <strong style={{ color: "var(--ink-2)" }}>Key:</strong>{" "}
                      {activeOopRole.key.map((k) => PLAYER_ATTR_LABELS[k]).join(", ")}
                    </div>
                    <div style={{ marginTop: 8 }}>
                      <Link
                        href={`/fm27-role-calculator#pos=${activeSlot.pos}&role=${activeOopRole.id}&phase=oop&template=1`}
                        style={{ fontSize: 11.5, color: "var(--info-ink)", textDecoration: "none", fontWeight: 600 }}
                      >
                        Check OOP Key Fit in Calculator →
                      </Link>
                    </div>
                  </div>
                </div>
              </div>

              {/* Athletic Demands & Weakness Fix */}
              <div
                style={{
                  padding: "13px 16px",
                  borderRadius: 14,
                  background: "var(--bg-elevated)",
                  border: "1px solid var(--line)",
                  fontSize: 12.5,
                  lineHeight: 1.5
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 6, fontWeight: 700, color: "var(--ink-1)", marginBottom: 6 }}>
                  <Sparkles size={14} style={{ color: "var(--accent-ink)" }} />
                  <span>Squad Requirements &amp; Counter-Tweak</span>
                </div>
                <p style={{ margin: "0 0 6px", color: "var(--ink-2)" }}>
                  <strong style={{ color: "var(--ink-1)" }}>Physical / Mental Baseline:</strong>{" "}
                  {activeTactic.keyAthleticDemands}
                </p>
                <p style={{ margin: "0 0 6px", color: "var(--ink-2)" }}>
                  <strong style={{ color: "var(--gold-ink)" }}>In-Match Fix:</strong>{" "}
                  {activeTactic.weaknessAndFix}
                </p>
                <p style={{ margin: 0, fontSize: 11.5, color: "var(--ink-4)" }}>
                  PC / Console / Touch dual-phase setup. On <strong>FM27 Mobile</strong> (single-phase classic engine), use the In-Possession base shape and Team Instructions.
                </p>
              </div>
            </div>
          </section>

          {/* Phase-Split Team Instructions Grid */}
          <section
            aria-label="In-Possession and Out-of-Possession Team Instructions"
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))",
              gap: 14,
              marginBottom: 16
            }}
          >
            <div
              style={{
                padding: "14px 16px",
                borderRadius: 14,
                background: "var(--bg-elevated)",
                border: "1px solid var(--accent-line)"
              }}
            >
              <div style={{ fontSize: 13, fontWeight: 700, color: "var(--accent-ink)", marginBottom: 10 }}>
                In-Possession Instruction Tiles
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                {activeTactic.ipInstructions.map((inst) => (
                  <div
                    key={inst.tile}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: 10,
                      padding: "6px 10px",
                      borderRadius: 8,
                      background: "var(--bg-canvas)",
                      border: "1px solid var(--line)",
                      fontSize: 12.5
                    }}
                  >
                    <span style={{ color: "var(--ink-3)" }}>{inst.tile}</span>
                    <strong style={{ color: "var(--ink-1)" }}>{inst.setting}</strong>
                  </div>
                ))}
              </div>
            </div>

            <div
              style={{
                padding: "14px 16px",
                borderRadius: 14,
                background: "var(--bg-elevated)",
                border: "1px solid var(--line)"
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  fontSize: 13,
                  fontWeight: 700,
                  color: "var(--info-ink)",
                  marginBottom: 10
                }}
              >
                <Shield size={14} />
                <span>Out-of-Possession Instruction Tiles</span>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                {activeTactic.oopInstructions.map((inst) => (
                  <div
                    key={inst.tile}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: 10,
                      padding: "6px 10px",
                      borderRadius: 8,
                      background: "var(--bg-canvas)",
                      border: "1px solid var(--line)",
                      fontSize: 12.5
                    }}
                  >
                    <span style={{ color: "var(--ink-3)" }}>{inst.tile}</span>
                    <strong style={{ color: "var(--ink-1)" }}>{inst.setting}</strong>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Complete 11-Starter Role Table */}
          <section className="iw-table-wrap" aria-label="Full 11-starter dual-phase lineup">
            <table className="iw-clean-table">
              <thead>
                <tr>
                  <th>Slot</th>
                  <th>In-Possession Role</th>
                  <th>Out-of-Possession Role</th>
                  <th className="iw-col-club">Transition Purpose</th>
                  <th className="iw-col-act" style={{ textAlign: "right" }}>1–20 Fit</th>
                </tr>
              </thead>
              <tbody>
                {activeTactic.slots.map((s) => {
                  const ip = resolveTacticRole(s.ipRoleId);
                  const oop = resolveTacticRole(s.oopRoleId);
                  const isSel = s.slotCode === activeSlot.slotCode;
                  return (
                    <tr
                      key={s.slotCode}
                      tabIndex={0}
                      onClick={() => setSelectedSlotCode(s.slotCode)}
                      onKeyDown={(e) => {
                        if (e.target !== e.currentTarget) return;
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setSelectedSlotCode(s.slotCode);
                        }
                      }}
                      style={{
                        cursor: "pointer",
                        background: isSel ? "var(--accent-soft)" : undefined
                      }}
                    >
                      <td className="tabular" style={{ fontWeight: 700, color: "var(--ink-1)" }}>
                        {s.slotCode}
                      </td>
                      <td>
                        <span className="iw-role-pill" style={{ color: "var(--accent-ink)" }}>
                          {ip.name}
                        </span>
                      </td>
                      <td>
                        <span className="iw-role-pill">{oop.name}</span>
                      </td>
                      <td className="iw-col-club" style={{ fontSize: 12, color: "var(--ink-2)" }}>
                        {s.note}
                      </td>
                      <td className="iw-col-act" style={{ textAlign: "right", whiteSpace: "nowrap" }}>
                        <Link
                          href={`/fm27-role-calculator#pos=${s.pos}&role=${ip.id}&phase=ip&template=1`}
                          onClick={(e) => e.stopPropagation()}
                          className="iw-chip"
                          style={{ textDecoration: "none" }}
                        >
                          <span>Role Fit →</span>
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </section>
        </>
      ) : (
        /* FM24 -> FM27 Role Translation Converter */
        <>
          <section className="iw-smart-bar" aria-label="Search legacy FM24 roles">
            <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: "var(--ink-2)" }}>
              <ArrowRightLeft size={15} style={{ color: "var(--accent-ink)" }} />
              <span>
                FM26 &amp; FM27 removed old Defend / Support / Attack duties — find your exact IP + OOP dual-phase equivalents below.
              </span>
            </div>

            <div className="iw-search-wrap" style={{ position: "relative" }}>
              <input
                type="search"
                value={convQuery}
                onChange={(e) => setConvQuery(e.target.value)}
                placeholder="Search Mezzala, Segundo Volante..."
                aria-label="Search legacy Football Manager roles"
                className="iw-search-pill"
                style={{ width: "100%", maxWidth: 245, paddingLeft: 12 }}
              />
            </div>
          </section>

          <section className="iw-table-wrap" aria-label="FM24 to FM27 role converter table">
            <table className="iw-clean-table">
              <thead>
                <tr>
                  <th>Legacy Role (FM24 &amp; Earlier)</th>
                  <th>FM27 In-Possession Role</th>
                  <th>FM27 Out-of-Possession Role</th>
                  <th className="iw-col-club">Setup &amp; Shape Lock Note</th>
                  <th className="iw-col-act" style={{ textAlign: "right" }}>Role Fit</th>
                </tr>
              </thead>
              <tbody>
                {filteredConverterRows.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{ textAlign: "center", padding: "28px 14px", color: "var(--ink-3)" }}>
                      No legacy role matches &ldquo;{convQuery}&rdquo;.{" "}
                      <button
                        type="button"
                        className="iw-reset-btn"
                        onClick={() => setConvQuery("")}
                      >
                        Reset search
                      </button>
                    </td>
                  </tr>
                ) : (
                  filteredConverterRows.map((m) => {
                    const ip = resolveTacticRole(m.ipRoleId);
                    const oop = resolveTacticRole(m.oopRoleId);
                    return (
                      <tr key={m.oldRole}>
                        <td>
                          <strong style={{ fontSize: 13.5, color: "var(--ink-1)" }}>{m.oldRole}</strong>
                          {m.shapeNote && (
                            <div style={{ marginTop: 3 }}>
                              <span
                                className="iw-pers-tag"
                                style={{ color: "var(--gold-ink)", borderColor: "var(--gold-line)" }}
                              >
                                {m.shapeNote}
                              </span>
                            </div>
                          )}
                        </td>
                        <td>
                          <span className="iw-role-pill" style={{ color: "var(--accent-ink)" }}>
                            {ip.name}
                          </span>
                        </td>
                        <td>
                          <span className="iw-role-pill">{oop.name}</span>
                        </td>
                        <td className="iw-col-club" style={{ fontSize: 12, color: "var(--ink-2)" }}>
                          {m.tip}
                        </td>
                        <td className="iw-col-act" style={{ textAlign: "right", whiteSpace: "nowrap" }}>
                          <Link
                            href={`/fm27-role-calculator#pos=${m.pos}&role=${ip.id}&phase=ip&template=1`}
                            className="iw-chip"
                            style={{ textDecoration: "none" }}
                          >
                            <span>1–20 Fit →</span>
                          </Link>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </section>
        </>
      )}

      {toastMsg && (
        <div className="iw-toast" role="status" aria-live="polite">
          {toastMsg}
        </div>
      )}
    </Fm27Shell>
  );
}
