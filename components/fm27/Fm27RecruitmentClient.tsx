"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  FM27_BACKROOM_STAFF,
  FM27_FREE_AGENTS,
  FM27_WONDERKIDS,
  type BackroomDept,
  type Fm27BackroomRecord,
  type Fm27FreeAgentRecord,
  type Fm27WonderkidRecord,
  type FreeAgentWindow,
  type PosGroup,
  type WonderkidBudgetTier,
  type WonderkidPosSlot
} from "@/lib/fm27RecruitmentData";
import { FM27_DUAL_ROLES, type PlayerPosGroup } from "@/lib/fm27PlayerRoles";
import { stripAccents } from "@/lib/fm27StaffOptimizer";
import { Fm27Flag } from "./Fm27Flag";
import {
  copyPlainText,
  Fm27Shell,
  type Fm27ActiveNav,
  safeReadPrefs,
  safeReadRecSaved,
  safeWritePrefs,
  safeWriteRecSaved
} from "./Fm27Shell";

type FaWindowFilter = "free_now" | FreeAgentWindow | "all";

function initials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function inferRoleCalcHref(posStr: string, roleName: string): string {
  const ipRoles = FM27_DUAL_ROLES.filter((r) => r.phase === "ip" && r.name === roleName);
  if (ipRoles.length === 0) return "/fm27-role-calculator";
  if (ipRoles.length === 1) {
    return `/fm27-role-calculator#pos=${ipRoles[0].pos}&role=${ipRoles[0].id}&phase=ip`;
  }
  const pUpper = posStr.toUpperCase();
  const preferredOrder: PlayerPosGroup[] = [];
  if (pUpper.includes("GK")) preferredOrder.push("gk");
  if (pUpper.includes("ST")) preferredOrder.push("st");
  if (pUpper.includes("AM (L)") || pUpper.includes("AM (R)") || pUpper.includes("M (L)") || pUpper.includes("M (R)")) {
    preferredOrder.push("w");
  }
  if (pUpper.includes("AM (C)")) preferredOrder.push("am");
  if (pUpper.includes("M (C)")) preferredOrder.push("cm");
  if (pUpper.includes("DM")) preferredOrder.push("dm");
  if (pUpper.includes("WB") || pUpper.includes("D (L)") || pUpper.includes("D (R)")) preferredOrder.push("fb");
  if (pUpper.includes("D (C)")) preferredOrder.push("cb");

  for (const pref of preferredOrder) {
    const found = ipRoles.find((r) => r.pos === pref);
    if (found) return `/fm27-role-calculator#pos=${found.pos}&role=${found.id}&phase=ip`;
  }
  return `/fm27-role-calculator#pos=${ipRoles[0].pos}&role=${ipRoles[0].id}&phase=ip`;
}

export function Fm27RecruitmentClient({
  mode,
  h1Title,
  seoFooter
}: {
  mode: "freeagents" | "wonderkids" | "backroom";
  h1Title: string;
  seoFooter: React.ReactNode;
}) {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [period, setPeriod] = useState<"wk" | "yr">("wk");
  const [curr, setCurr] = useState<"GBP" | "EUR">("GBP");
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [savedOnly, setSavedOnly] = useState(false);
  const [q, setQ] = useState("");
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  // Free Agents state — defaults to "free_now" (40 unattached Day-1 free agents so Benzema & Mahrez lead Row #1!)
  const [faWindow, setFaWindow] = useState<FaWindowFilter>("free_now");
  const [faPos, setFaPos] = useState<"ALL" | PosGroup>("ALL");
  const [faUnder27, setFaUnder27] = useState(false);
  const [faLowWage, setFaLowWage] = useState(false);
  const [faHideRet, setFaHideRet] = useState(false);
  const [faSort, setFaSort] = useState<"ca_desc" | "pa_desc" | "wage_asc" | "age_asc">("ca_desc");
  const [activeFa, setActiveFa] = useState<Fm27FreeAgentRecord | null>(null);

  // Wonderkids state
  const [wkTier, setWkTier] = useState<"all" | WonderkidBudgetTier>("all");
  const [wkPos, setWkPos] = useState<"ALL" | WonderkidPosSlot>("ALL");
  const [wkNoGiants, setWkNoGiants] = useState(false);
  const [wkU17, setWkU17] = useState(false);
  const [wk180, setWk180] = useState(false);
  const [wkReady, setWkReady] = useState(false);
  const [wkSort, setWkSort] = useState<"pa_desc" | "ca_desc" | "wage_asc" | "age_asc">("pa_desc");
  const [activeWk, setActiveWk] = useState<Fm27WonderkidRecord | null>(null);

  // Backroom state
  const [brDept, setBrDept] = useState<"all" | BackroomDept>("all");
  const [brFreeOnly, setBrFreeOnly] = useState(false);
  const [brElitePers, setBrElitePers] = useState(false);
  const [brRoamingOnly, setBrRoamingOnly] = useState(false);
  const [brMedSub, setBrMedSub] = useState<"all" | "physio" | "scientist">("all");
  const [brSort, setBrSort] = useState<"rank_asc" | "free_first" | "age_asc">("rank_asc");
  const [activeBr, setActiveBr] = useState<Fm27BackroomRecord | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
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
      setPeriod(prefs.wagePeriod === "yr" ? "yr" : "wk");
      setCurr(prefs.currency === "EUR" ? "EUR" : "GBP");
    };
    const syncSaved = () => setSavedIds(safeReadRecSaved());

    syncPrefs();
    syncSaved();

    const applyHashQuery = (rawHash?: string) => {
      try {
        const h = (typeof rawHash === "string" ? rawHash : window.location.hash || "").replace(/^#/, "");
        if (h.includes("q=")) {
          const hp = new URLSearchParams(h);
          const qp = hp.get("q");
          if (qp) {
            setQ(qp);
            setSavedOnly(false);
            // Expand window/tier/dept so Command Palette jump always reveals the selected target
            setFaWindow("all");
            setFaPos("ALL");
            setFaUnder27(false);
            setFaLowWage(false);
            setFaHideRet(false);
            setWkTier("all");
            setWkPos("ALL");
            setWkNoGiants(false);
            setWkU17(false);
            setWk180(false);
            setWkReady(false);
            setBrDept("all");
            setBrFreeOnly(false);
            setBrElitePers(false);
            setBrRoamingOnly(false);
            setBrMedSub("all");
          }
        }
      } catch {
        // ignore
      }
    };

    const onHashChange = () => applyHashQuery();
    const onCmdkJump = (ev: Event) => {
      const detail = (ev as CustomEvent<{ hash?: string }>).detail;
      applyHashQuery(detail?.hash);
    };

    applyHashQuery();
    window.addEventListener("hashchange", onHashChange);
    window.addEventListener("fmwb-cmdk-jump", onCmdkJump as EventListener);
    window.addEventListener("fmwb-prefs-sync", syncPrefs);
    window.addEventListener("fmwb-shortlist-sync", syncSaved);
    return () => {
      window.removeEventListener("hashchange", onHashChange);
      window.removeEventListener("fmwb-cmdk-jump", onCmdkJump as EventListener);
      window.removeEventListener("fmwb-prefs-sync", syncPrefs);
      window.removeEventListener("fmwb-shortlist-sync", syncSaved);
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveFa(null);
        setActiveWk(null);
        setActiveBr(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const toggleSaved = (id: string, name: string) => {
    const exists = savedIds.includes(id);
    const next = exists ? savedIds.filter((x) => x !== id) : [...savedIds, id];
    setSavedIds(next);
    safeWriteRecSaved(next);
    showToast(exists ? `Removed "${name}" from saved targets` : `Saved "${name}" to shortlist`);
  };

  const fmtWage = (wageK: number, isFree: boolean, age?: number) => {
    if (isFree) {
      return <span style={{ color: "var(--accent-ink)", fontWeight: 600, fontSize: 12.5 }}>Free</span>;
    }
    if (!wageK || wageK <= 0) {
      return (
        <span style={{ color: "var(--ink-4)", fontSize: 12 }}>
          {typeof age === "number" && age <= 20 ? "Youth" : "Unlisted"}
        </span>
      );
    }
    const sym = curr === "EUR" ? "€" : "£";
    const rate = curr === "EUR" ? 1.17 : 1;
    if (period === "yr") {
      const y = wageK * 52 * rate;
      return y >= 1000 ? (
        <span className="tabular" style={{ fontWeight: 600 }}>
          {sym}
          {(y / 1000).toFixed(2)}M
          <span style={{ color: "var(--ink-3)", fontSize: 11, fontWeight: 400 }}>/yr</span>
        </span>
      ) : (
        <span className="tabular" style={{ fontWeight: 600 }}>
          {sym}
          {Math.round(y)}k
          <span style={{ color: "var(--ink-3)", fontSize: 11, fontWeight: 400 }}>/yr</span>
        </span>
      );
    }
    const w = wageK * rate;
    if (w < 1) {
      const exact = Math.round(w * 1000);
      return (
        <span className="tabular" style={{ fontWeight: 600 }}>
          {sym}
          {exact}
          <span style={{ color: "var(--ink-3)", fontSize: 11, fontWeight: 400 }}>/wk</span>
        </span>
      );
    }
    const numStr = w >= 20 ? w.toFixed(1).replace(/\.0$/, "") : w.toFixed(2).replace(/\.00$/, "");
    return (
      <span className="tabular" style={{ fontWeight: 600 }}>
        {sym}
        {numStr}k
        <span style={{ color: "var(--ink-3)", fontSize: 11, fontWeight: 400 }}>/wk</span>
      </span>
    );
  };

  const qNorm = stripAccents(q.trim());

  const filteredFa = useMemo(() => {
    return FM27_FREE_AGENTS.filter((p) => {
      if (savedOnly && !savedIds.includes(p.id)) return false;
      if (faWindow === "free_now") {
        if (p.window !== "day1_free" && p.window !== "young_free") return false;
      } else if (faWindow !== "all" && p.window !== faWindow) {
        return false;
      }
      if (faPos !== "ALL" && !p.posGroups.includes(faPos)) return false;
      if (faUnder27 && p.age >= 27) return false;
      if (faLowWage) {
        const isFree = p.club === "Free Agent";
        if (!isFree && (p.wageK <= 0 || p.wageK > 25)) return false;
      }
      if (faHideRet && p.statusTag?.includes("Ret")) return false;
      if (qNorm) {
        const hay = stripAccents(
          `${p.name} ${p.club} ${p.clubAlias || ""} ${p.nat} ${p.pos} ${p.roleFit} ${p.statusTag || ""}`
        );
        if (!hay.includes(qNorm)) return false;
      }
      return true;
    }).sort((a, b) => {
      if (faSort === "ca_desc") return b.ca - a.ca || b.paSort - a.paSort;
      if (faSort === "pa_desc") return b.paCeiling - a.paCeiling || b.paSort - a.paSort || b.ca - a.ca;
      if (faSort === "wage_asc") {
        const wa = a.club === "Free Agent" ? -1 : a.wageK > 0 ? a.wageK : 9999;
        const wb = b.club === "Free Agent" ? -1 : b.wageK > 0 ? b.wageK : 9999;
        return wa - wb || b.ca - a.ca;
      }
      return a.age - b.age || b.paCeiling - a.paCeiling;
    });
  }, [savedOnly, savedIds, faWindow, faPos, faUnder27, faLowWage, faHideRet, qNorm, faSort]);

  const filteredWk = useMemo(() => {
    return FM27_WONDERKIDS.filter((p) => {
      if (savedOnly && !savedIds.includes(p.id)) return false;
      if (wkTier !== "all" && p.tier !== wkTier) return false;
      if (wkPos !== "ALL" && p.posSlot !== wkPos) return false;
      if (wkNoGiants && p.isGiantClub) return false;
      if (wkU17 && p.age > 17) return false;
      if (wk180 && p.paCeiling < 175) return false;
      if (wkReady && p.ca < 140) return false;
      if (qNorm) {
        const hay = stripAccents(
          `${p.name} ${p.club} ${p.clubAlias || ""} ${p.nat} ${p.pos} ${p.roleFit} ${p.noteTag || ""}`
        );
        if (!hay.includes(qNorm)) return false;
      }
      return true;
    }).sort((a, b) => {
      if (wkSort === "pa_desc") return b.paSort - a.paSort || b.paCeiling - a.paCeiling || b.ca - a.ca;
      if (wkSort === "ca_desc") return b.ca - a.ca || b.paSort - a.paSort;
      if (wkSort === "wage_asc") {
        const wa = a.club === "Free Agent" ? -1 : a.wageK > 0 ? a.wageK : 9999;
        const wb = b.club === "Free Agent" ? -1 : b.wageK > 0 ? b.wageK : 9999;
        return wa - wb || b.paSort - a.paSort;
      }
      return a.age - b.age || b.paSort - a.paSort;
    });
  }, [savedOnly, savedIds, wkTier, wkPos, wkNoGiants, wkU17, wk180, wkReady, qNorm, wkSort]);

  const filteredBr = useMemo(() => {
    return FM27_BACKROOM_STAFF.filter((s) => {
      if (savedOnly && !savedIds.includes(s.id)) return false;
      if (brDept !== "all" && s.dept !== brDept) return false;
      if (brFreeOnly && !s.isFree) return false;
      if (
        brElitePers &&
        ![
          "Model Citizen",
          "Model Professional",
          "Perfectionist",
          "Professional",
          "Resolute",
          "Fairly Professional"
        ].includes(s.personality || "")
      ) {
        return false;
      }
      if (
        brRoamingOnly &&
        !s.keyBands.some(
          (b) => b.shortLabel === "Adaptability" && (b.band === "Elite" || b.band === "Outstanding")
        )
      ) {
        return false;
      }
      if (brMedSub !== "all" && s.medSub !== brMedSub) return false;
      if (qNorm) {
        const hay = stripAccents(
          `${s.name} ${s.club} ${s.clubAlias || ""} ${s.nat} ${s.roleLabel} ${s.personality || ""} ${s.specialtyTag}`
        );
        if (!hay.includes(qNorm)) return false;
      }
      return true;
    }).sort((a, b) => {
      if (brSort === "free_first") {
        if (a.isFree !== b.isFree) return a.isFree ? -1 : 1;
        return a.rankOrder - b.rankOrder;
      }
      if (brSort === "age_asc") return a.age - b.age || a.rankOrder - b.rankOrder;
      if (brDept === "all" && a.dept !== b.dept) {
        const order: Record<BackroomDept, number> = { hoyd: 0, scout: 1, medical: 2 };
        return order[a.dept] - order[b.dept];
      }
      return a.rankOrder - b.rankOrder;
    });
  }, [savedOnly, savedIds, brDept, brFreeOnly, brElitePers, brRoamingOnly, brMedSub, qNorm, brSort]);

  const activeNav: Fm27ActiveNav =
    mode === "freeagents" ? "freeagents" : mode === "wonderkids" ? "wonderkids" : "backroomdb";

  const currentModeIds = useMemo(() => {
    if (mode === "freeagents") return new Set(FM27_FREE_AGENTS.map((x) => x.id));
    if (mode === "wonderkids") return new Set(FM27_WONDERKIDS.map((x) => x.id));
    return new Set(FM27_BACKROOM_STAFF.map((x) => x.id));
  }, [mode]);

  const savedInCurrentMode = savedIds.filter((id) => currentModeIds.has(id));

  const copySavedList = () => {
    if (savedInCurrentMode.length === 0) {
      showToast("No saved targets on this page yet — click a bookmark icon first");
      return;
    }
    const lines: string[] = [];
    if (mode === "freeagents") {
      for (const id of savedInCurrentMode) {
        const p = FM27_FREE_AGENTS.find((x) => x.id === id);
        if (p) lines.push(`${p.name} (${p.pos}, ${p.age}) — CA ${p.ca} / PA ${p.pa} — ${p.club} (${p.expiryLabel})`);
      }
    } else if (mode === "wonderkids") {
      for (const id of savedInCurrentMode) {
        const p = FM27_WONDERKIDS.find((x) => x.id === id);
        if (p) lines.push(`${p.name} (${p.pos}, ${p.age}) — CA ${p.ca} / PA ${p.pa} — ${p.club}`);
      }
    } else {
      for (const id of savedInCurrentMode) {
        const s = FM27_BACKROOM_STAFF.find((x) => x.id === id);
        if (s) {
          const bands = s.keyBands.map((b) => `${b.shortLabel}: ${b.band}`).join(", ");
          lines.push(
            `${s.name} (${s.roleLabel}, ${s.club}) — ${bands}${s.personality ? ` · ${s.personality}` : ""}`
          );
        }
      }
    }
    copyPlainText(lines.join("\n"));
    showToast(`Copied ${lines.length} saved FM27 targets`);
  };

  const lowWageChipLabel = curr === "EUR" ? "Free or ≤ €30k/wk" : "Free or ≤ £25k/wk";
  const bargainSubLabel = curr === "EUR" ? "Selling clubs · ≤ €6k/wk" : "Selling clubs · ≤ £5.2k/wk";

  const countLabel =
    mode === "freeagents"
      ? faWindow === "free_now" && !qNorm && faPos === "ALL" && !faUnder27 && !faLowWage && !faHideRet && !savedOnly
        ? `${filteredFa.length} unattached Day-1 free agents (${FM27_FREE_AGENTS.length} total incl. 2026/27 Bosman deals)`
        : `${filteredFa.length} verified FM27 27.1.0 free agents & expiring contracts`
      : mode === "wonderkids"
        ? `${filteredWk.length} verified U21 wonderkids (FM27 27.1.0 Pre-Game Editor)`
        : `${filteredBr.length} verified FM27 HoYDs, Scouts & Medical specialists`;

  const onSelectBackroomDept = (nextDept: "all" | BackroomDept) => {
    setBrDept(nextDept);
    if (nextDept === "hoyd") {
      setBrRoamingOnly(false);
      setBrMedSub("all");
    } else if (nextDept === "scout") {
      setBrElitePers(false);
      setBrMedSub("all");
    } else if (nextDept === "medical") {
      setBrElitePers(false);
      setBrRoamingOnly(false);
    }
  };

  return (
    <Fm27Shell activeNav={activeNav} theme={theme} seoFooter={seoFooter}>
      <header className="iw-top-bar">
        <div className="iw-h1-wrap">
          <h1 className="iw-h1">{h1Title}</h1>
          <span className="iw-h1-sub tabular">{countLabel}</span>
        </div>

        <div className="iw-pill-toggles">
          <button
            type="button"
            className={`iw-chip ${savedOnly ? "is-active" : ""}`}
            aria-pressed={savedOnly}
            onClick={() => setSavedOnly(!savedOnly)}
          >
            <span>Saved</span>
            <strong
              className="tabular"
              style={{ color: savedOnly ? "inherit" : "var(--accent-ink)" }}
            >
              {savedInCurrentMode.length}
            </strong>
          </button>

          <button type="button" className="iw-chip" onClick={copySavedList}>
            <span>Copy List</span>
          </button>

          {mode !== "backroom" && (
            <>
              <div className="iw-soft-seg" role="group" aria-label="Salary period">
                <button
                  type="button"
                  className={period === "wk" ? "is-active" : ""}
                  onClick={() => {
                    setPeriod("wk");
                    safeWritePrefs({ wagePeriod: "wk" });
                  }}
                >
                  Weekly
                </button>
                <button
                  type="button"
                  className={period === "yr" ? "is-active" : ""}
                  onClick={() => {
                    setPeriod("yr");
                    safeWritePrefs({ wagePeriod: "yr" });
                  }}
                >
                  Annual
                </button>
              </div>

              <div className="iw-soft-seg" role="group" aria-label="Currency">
                <button
                  type="button"
                  className={curr === "GBP" ? "is-active" : ""}
                  onClick={() => {
                    setCurr("GBP");
                    safeWritePrefs({ currency: "GBP" });
                  }}
                >
                  £ GBP
                </button>
                <button
                  type="button"
                  className={curr === "EUR" ? "is-active" : ""}
                  onClick={() => {
                    setCurr("EUR");
                    safeWritePrefs({ currency: "EUR" });
                  }}
                >
                  € EUR
                </button>
              </div>
            </>
          )}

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

      {/* ── Top Visual Category Tiles ── */}
      {mode === "freeagents" && (
        <section aria-label="Contract window filters">
          <div className="iw-zones-5">
            {[
              {
                id: "free_now" as const,
                name: "Day-1 Free Agents",
                sub: "Free now · Instant join",
                cnt: FM27_FREE_AGENTS.filter(
                  (x) => x.window === "day1_free" || x.window === "young_free"
                ).length
              },
              {
                id: "young_free" as const,
                name: "U23 Free Prospects",
                sub: "Unattached wonderkids",
                cnt: FM27_FREE_AGENTS.filter((x) => x.window === "young_free").length
              },
              {
                id: "dec_2026" as const,
                name: "Expiring Dec '26",
                sub: "Sign pre-contract Day 1",
                cnt: FM27_FREE_AGENTS.filter((x) => x.window === "dec_2026").length
              },
              {
                id: "jun_2027" as const,
                name: "Expiring Jun '27",
                sub: "Jan 1 / May 31 Bosman",
                cnt: FM27_FREE_AGENTS.filter((x) => x.window === "jun_2027").length
              },
              {
                id: "all" as const,
                name: "All 80 Targets",
                sub: "Free + 2026/27 Bosman",
                cnt: FM27_FREE_AGENTS.length
              }
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                aria-pressed={faWindow === t.id}
                className={`iw-zone-tile ${faWindow === t.id ? "is-active" : ""}`}
                onClick={() => setFaWindow(t.id)}
              >
                <div className="iw-zone-top">
                  <span className="iw-zone-name">{t.name}</span>
                  <span className="iw-zone-cnt tabular">{t.cnt}</span>
                </div>
                <div className="iw-zone-sub">{t.sub}</div>
              </button>
            ))}
          </div>
        </section>
      )}

      {mode === "wonderkids" && (
        <section aria-label="Wonderkid budget tier filters">
          <div className="iw-zones-5">
            {[
              { id: "all" as const, name: "All Wonderkids", sub: "Every budget tier", cnt: FM27_WONDERKIDS.length },
              {
                id: "free" as const,
                name: "Free Agents",
                sub: "Unattached on Day 1",
                cnt: FM27_WONDERKIDS.filter((x) => x.tier === "free").length
              },
              {
                id: "bargain" as const,
                name: "Bargain Club Gems",
                sub: bargainSubLabel,
                cnt: FM27_WONDERKIDS.filter((x) => x.tier === "bargain").length
              },
              {
                id: "mid" as const,
                name: "Academy & Mid-Tier",
                sub: "Loan / breakout targets",
                cnt: FM27_WONDERKIDS.filter((x) => x.tier === "mid").length
              },
              {
                id: "elite" as const,
                name: "World-Class Elite",
                sub: "168–200 PA superstars",
                cnt: FM27_WONDERKIDS.filter((x) => x.tier === "elite").length
              }
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                aria-pressed={wkTier === t.id}
                className={`iw-zone-tile ${wkTier === t.id ? "is-active" : ""}`}
                onClick={() => setWkTier(t.id)}
              >
                <div className="iw-zone-top">
                  <span className="iw-zone-name">{t.name}</span>
                  <span className="iw-zone-cnt tabular">{t.cnt}</span>
                </div>
                <div className="iw-zone-sub">{t.sub}</div>
              </button>
            ))}
          </div>
        </section>
      )}

      {mode === "backroom" && (
        <section aria-label="Backroom department filters">
          <div className="iw-zones-4">
            {[
              { id: "all" as const, name: "All Backroom Staff", sub: "HoYD, Scouts & Medical", cnt: FM27_BACKROOM_STAFF.length },
              {
                id: "hoyd" as const,
                name: "Head of Youth Dev",
                sub: "Youth Work · Potential · Personality",
                cnt: FM27_BACKROOM_STAFF.filter((x) => x.dept === "hoyd").length
              },
              {
                id: "scout" as const,
                name: "Scouts & Chief Scouts",
                sub: "Judge Ability · Potential · Adaptability",
                cnt: FM27_BACKROOM_STAFF.filter((x) => x.dept === "scout").length
              },
              {
                id: "medical" as const,
                name: "Physios & Sports Sci",
                sub: "Injury rehab & recovery",
                cnt: FM27_BACKROOM_STAFF.filter((x) => x.dept === "medical").length
              }
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                aria-pressed={brDept === t.id}
                className={`iw-zone-tile ${brDept === t.id ? "is-active" : ""}`}
                onClick={() => onSelectBackroomDept(t.id)}
              >
                <div className="iw-zone-top">
                  <span className="iw-zone-name">{t.name}</span>
                  <span className="iw-zone-cnt tabular">{t.cnt}</span>
                </div>
                <div className="iw-zone-sub">{t.sub}</div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* ── Smart Filter Chips + Search + Sort ── */}
      <section className="iw-smart-bar">
        {mode === "freeagents" && (
          <div className="iw-chips">
            {(["ALL", "GK", "DEF", "MID", "ATT"] as const).map((pg) => (
              <button
                key={pg}
                type="button"
                aria-pressed={faPos === pg}
                className={`iw-chip ${faPos === pg ? "is-active" : ""}`}
                onClick={() => setFaPos(pg)}
              >
                {pg === "ALL" ? "All Positions" : pg}
              </button>
            ))}
            <button
              type="button"
              aria-pressed={faUnder27}
              className={`iw-chip ${faUnder27 ? "is-active" : ""}`}
              onClick={() => setFaUnder27(!faUnder27)}
            >
              Under 27 yrs
            </button>
            <button
              type="button"
              aria-pressed={faLowWage}
              className={`iw-chip ${faLowWage ? "is-active" : ""}`}
              onClick={() => setFaLowWage(!faLowWage)}
            >
              {lowWageChipLabel}
            </button>
            <button
              type="button"
              aria-pressed={faHideRet}
              className={`iw-chip ${faHideRet ? "is-active" : ""}`}
              onClick={() => setFaHideRet(!faHideRet)}
            >
              Hide Retiring (Ret)
            </button>
          </div>
        )}

        {mode === "wonderkids" && (
          <div className="iw-chips">
            <select
              value={wkPos}
              onChange={(e) => setWkPos(e.target.value as "ALL" | WonderkidPosSlot)}
              className="iw-sort-pill"
              aria-label="Filter wonderkid position"
            >
              <option value="ALL">All Positions (85)</option>
              <option value="GK">Goalkeepers (GK)</option>
              <option value="CB">Centre-Backs (CB)</option>
              <option value="FB">Full-Backs &amp; Wing-Backs</option>
              <option value="DM_CM">DM &amp; Central Midfield</option>
              <option value="AM_W">AM &amp; Wingers</option>
              <option value="ST">Strikers (ST)</option>
            </select>
            <button
              type="button"
              aria-pressed={wkNoGiants}
              className={`iw-chip ${wkNoGiants ? "is-active" : ""}`}
              onClick={() => setWkNoGiants(!wkNoGiants)}
            >
              Exclude Giant Clubs
            </button>
            <button
              type="button"
              aria-pressed={wkU17}
              className={`iw-chip ${wkU17 ? "is-active" : ""}`}
              onClick={() => setWkU17(!wkU17)}
            >
              17 &amp; Under
            </button>
            <button
              type="button"
              aria-pressed={wk180}
              className={`iw-chip ${wk180 ? "is-active" : ""}`}
              onClick={() => setWk180(!wk180)}
            >
              175+ PA Ceiling
            </button>
            <button
              type="button"
              aria-pressed={wkReady}
              className={`iw-chip ${wkReady ? "is-active" : ""}`}
              onClick={() => setWkReady(!wkReady)}
            >
              Ready Now (CA 140+)
            </button>
          </div>
        )}

        {mode === "backroom" && (
          <div className="iw-chips">
            <button
              type="button"
              aria-pressed={!brFreeOnly && !brElitePers && !brRoamingOnly && brMedSub === "all"}
              className={`iw-chip ${!brFreeOnly && !brElitePers && !brRoamingOnly && brMedSub === "all" ? "is-active" : ""}`}
              onClick={() => {
                setBrFreeOnly(false);
                setBrElitePers(false);
                setBrRoamingOnly(false);
                setBrMedSub("all");
              }}
            >
              All Specialists
            </button>
            <button
              type="button"
              aria-pressed={brFreeOnly}
              className={`iw-chip ${brFreeOnly ? "is-active" : ""}`}
              onClick={() => setBrFreeOnly(!brFreeOnly)}
            >
              <span>Free Agents</span>
              <span className="tabular" style={{ opacity: 0.72 }}>
                {FM27_BACKROOM_STAFF.filter((s) => (brDept === "all" || s.dept === brDept) && s.isFree).length}
              </span>
            </button>
            {(brDept === "all" || brDept === "hoyd") && (
              <button
                type="button"
                aria-pressed={brElitePers}
                className={`iw-chip ${brElitePers ? "is-active" : ""}`}
                onClick={() => {
                  const next = !brElitePers;
                  if (next) {
                    setBrRoamingOnly(false);
                    setBrMedSub("all");
                  }
                  setBrElitePers(next);
                }}
              >
                Model Citizen / Pro HoYD
              </button>
            )}
            {(brDept === "all" || brDept === "scout") && (
              <button
                type="button"
                aria-pressed={brRoamingOnly}
                className={`iw-chip ${brRoamingOnly ? "is-active" : ""}`}
                onClick={() => {
                  const next = !brRoamingOnly;
                  if (next) {
                    setBrElitePers(false);
                    setBrMedSub("all");
                  }
                  setBrRoamingOnly(next);
                }}
              >
                High-Adaptability Roaming
              </button>
            )}
            {(brDept === "all" || brDept === "medical") && (
              <>
                <button
                  type="button"
                  aria-pressed={brMedSub === "physio"}
                  className={`iw-chip ${brMedSub === "physio" ? "is-active" : ""}`}
                  onClick={() => {
                    const next = brMedSub === "physio" ? "all" : "physio";
                    if (next === "physio") {
                      setBrElitePers(false);
                      setBrRoamingOnly(false);
                    }
                    setBrMedSub(next);
                  }}
                >
                  Physios Only
                </button>
                <button
                  type="button"
                  aria-pressed={brMedSub === "scientist"}
                  className={`iw-chip ${brMedSub === "scientist" ? "is-active" : ""}`}
                  onClick={() => {
                    const next = brMedSub === "scientist" ? "all" : "scientist";
                    if (next === "scientist") {
                      setBrElitePers(false);
                      setBrRoamingOnly(false);
                    }
                    setBrMedSub(next);
                  }}
                >
                  Sports Scientists
                </button>
              </>
            )}
          </div>
        )}

        <div className="iw-search-sort">
          <div className="iw-search-wrap" style={{ position: "relative" }}>
            <svg
              style={{
                position: "absolute",
                left: 10,
                top: "50%",
                transform: "translateY(-50%)",
                color: "var(--ink-4)",
                pointerEvents: "none"
              }}
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              className="iw-search-pill"
              placeholder={
                mode === "backroom"
                  ? "Search staff, club, personality..."
                  : "Search player, club, position..."
              }
              aria-label="Search directory"
            />
          </div>

          {mode === "freeagents" && (
            <select
              value={faSort}
              onChange={(e) => setFaSort(e.target.value as typeof faSort)}
              className="iw-sort-pill"
              aria-label="Sort free agents"
            >
              <option value="ca_desc">Best Current Ability (CA)</option>
              <option value="pa_desc">Highest Potential (PA)</option>
              <option value="wage_asc">Lowest Wage First</option>
              <option value="age_asc">Youngest First</option>
            </select>
          )}

          {mode === "wonderkids" && (
            <select
              value={wkSort}
              onChange={(e) => setWkSort(e.target.value as typeof wkSort)}
              className="iw-sort-pill"
              aria-label="Sort wonderkids"
            >
              <option value="pa_desc">Highest Potential (PA)</option>
              <option value="ca_desc">Ready Now (Highest CA)</option>
              <option value="wage_asc">Lowest Wage First</option>
              <option value="age_asc">Youngest First</option>
            </select>
          )}

          {mode === "backroom" && (
            <select
              value={brSort}
              onChange={(e) => setBrSort(e.target.value as typeof brSort)}
              className="iw-sort-pill"
              aria-label="Sort backroom staff"
            >
              <option value="rank_asc">Best Key Attributes</option>
              <option value="free_first">Free Agents First</option>
              <option value="age_asc">Youngest First</option>
            </select>
          )}
        </div>
      </section>

      {/* ── Whisper-Quiet 1-Line CA / PA Legend on Player Directories ── */}
      {mode === "freeagents" && (
        <div style={{ fontSize: 11.5, color: "var(--ink-3)", margin: "-6px 0 8px" }}>
          CA = Current Ability (140+ top-flight starter) · PA = Potential Ceiling · Foreign Bosman talks open 6 months out (1 month for England-to-England deals).
        </div>
      )}
      {mode === "wonderkids" && (
        <div style={{ fontSize: 11.5, color: "var(--ink-3)", margin: "-6px 0 8px" }}>
          CA = Current Ability (140+ first-team ready) · PA = Potential Ceiling (ranges like 150–180 roll a new value each save).
        </div>
      )}

      {/* ── Table Output: Free Agents & Bosman 2027 ── */}
      {mode === "freeagents" &&
        (filteredFa.length > 0 ? (
          <section className="iw-table-wrap">
            <table className="iw-clean-table iw-rec-table">
              <thead>
                <tr>
                  <th className="iw-col-rec-ability">CA / PA</th>
                  <th className="iw-col-coach">
                    Player{" "}
                    <span className="iw-th-hint" style={{ fontWeight: 400, color: "var(--ink-3)" }}>
                      (click name to copy)
                    </span>
                  </th>
                  <th className="iw-col-club">Club &amp; Window</th>
                  <th className="iw-col-roles">Best FM27 Role</th>
                  <th className="iw-col-rec-wage" style={{ textAlign: "right" }}>
                    {period === "yr" ? "Annual" : "Weekly"}
                  </th>
                  <th className="iw-col-rec-act" style={{ textAlign: "right" }}>
                    Save
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredFa.map((p) => {
                  const saved = savedIds.includes(p.id);
                  const isFree = p.club === "Free Agent";
                  const isWarn = Boolean(p.isWarnTag);
                  return (
                    <tr
                      key={p.id}
                      tabIndex={0}
                      onClick={() => setActiveFa(p)}
                      onKeyDown={(e) => {
                        if (e.target !== e.currentTarget) return;
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setActiveFa(p);
                        }
                      }}
                    >
                      <td className="iw-col-rec-ability">
                        <div className="tabular" style={{ display: "inline-flex", alignItems: "baseline", gap: 4 }}>
                          <strong style={{ fontSize: 14, color: "var(--ink-1)" }}>{p.ca}</strong>
                          <span style={{ fontSize: 11.5, color: "var(--ink-3)" }}>/ {p.pa}</span>
                        </div>
                      </td>
                      <td className="iw-col-coach">
                        <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
                          <div className="iw-avatar">{initials(p.name)}</div>
                          <div style={{ minWidth: 0 }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                              <button
                                type="button"
                                className="iw-name-copy"
                                title="Click to copy player name for FM27 Ctrl+F search"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  copyPlainText(p.name);
                                  showToast(`Copied "${p.name}" — paste into FM27 search (Ctrl+F)`);
                                }}
                              >
                                <span>{p.name}</span>
                                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                                  <rect x="9" y="9" width="13" height="13" rx="2" />
                                  <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                                </svg>
                              </button>
                              {p.statusTag && (
                                <span
                                  className="iw-role-pill"
                                  style={
                                    isWarn
                                      ? {
                                          borderColor: "var(--gold-line)",
                                          background: "var(--gold-soft)",
                                          color: "var(--gold-ink)",
                                          fontSize: 10.5
                                        }
                                      : {
                                          borderColor: "var(--accent-line)",
                                          color: "var(--accent-ink)",
                                          fontSize: 10.5
                                        }
                                  }
                                >
                                  {p.statusTag}
                                </span>
                              )}
                            </div>
                            <div className="iw-meta-flag" style={{ fontSize: 12, color: "var(--ink-3)", marginTop: 1 }}>
                              <Fm27Flag code={p.natCode} />
                              <span>
                                {p.natCode} · {p.age} yrs · {p.pos}
                                <span className="iw-mobile-club-inline">
                                  {" "}· {isFree ? "Free Agent" : `${p.club} (${p.expiryLabel})`}
                                </span>
                              </span>
                            </div>
                            <div className="iw-mobile-roles-inline">
                              <span className="iw-role-pill is-best" style={{ fontSize: 11 }}>
                                {p.roleFit}
                              </span>
                              {p.engDomestic && (
                                <span className="iw-role-pill" style={{ fontSize: 10.5 }}>
                                  Eng Domestic: May 31
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="iw-col-club">
                        {isFree ? (
                          <span style={{ color: "var(--accent-ink)", fontWeight: 600, fontSize: 12.5 }}>
                            Free Agent
                          </span>
                        ) : (
                          <div>
                            <div style={{ color: "var(--ink-1)", fontSize: 13, fontWeight: 500 }}>
                              {p.club}
                              {p.clubAlias && (
                                <span style={{ color: "var(--ink-4)", fontSize: 11, marginLeft: 4 }}>
                                  ({p.clubAlias})
                                </span>
                              )}
                            </div>
                            <div style={{ color: "var(--ink-3)", fontSize: 11.5 }}>
                              Ends {p.expiryLabel}
                              {p.engDomestic ? " · Eng: May 31" : ""}
                            </div>
                          </div>
                        )}
                      </td>
                      <td className="iw-col-roles">
                        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 5 }}>
                          <span className="iw-role-pill is-best">{p.roleFit}</span>
                          {p.engDomestic && (
                            <span className="iw-role-pill" style={{ fontSize: 11 }} title="English domestic clubs can offer pre-contracts 1 month before expiry (May 31, 2027); non-English clubs on Jan 1, 2027">
                              Eng Domestic: May 31
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="iw-col-rec-wage" style={{ textAlign: "right", whiteSpace: "nowrap" }}>
                        {fmtWage(p.wageK, isFree, p.age)}
                      </td>
                      <td className="iw-col-rec-act" style={{ textAlign: "right", whiteSpace: "nowrap" }}>
                        <button
                          type="button"
                          className={`iw-icon-act ${saved ? "is-saved" : ""}`}
                          title={saved ? `Remove ${p.name} from saved targets` : `Save ${p.name}`}
                          aria-label={saved ? `Remove ${p.name} from saved targets` : `Save ${p.name}`}
                          aria-pressed={saved}
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleSaved(p.id, p.name);
                          }}
                        >
                          <svg
                            width="14"
                            height="14"
                            viewBox="0 0 24 24"
                            fill={saved ? "currentColor" : "none"}
                            stroke="currentColor"
                            strokeWidth="2"
                          >
                            <path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z" />
                          </svg>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </section>
        ) : (
          <EmptyFilterState
            onReset={() => {
              setSavedOnly(false);
              setFaWindow("free_now");
              setFaPos("ALL");
              setFaUnder27(false);
              setFaLowWage(false);
              setFaHideRet(false);
              setQ("");
            }}
          />
        ))}

      {/* ── Table Output: Wonderkids & Bargains ── */}
      {mode === "wonderkids" &&
        (filteredWk.length > 0 ? (
          <section className="iw-table-wrap">
            <table className="iw-clean-table iw-rec-table">
              <thead>
                <tr>
                  <th className="iw-col-rec-ability">CA → PA</th>
                  <th className="iw-col-coach">
                    Wonderkid{" "}
                    <span className="iw-th-hint" style={{ fontWeight: 400, color: "var(--ink-3)" }}>
                      (click name to copy)
                    </span>
                  </th>
                  <th className="iw-col-club">FM27 Club</th>
                  <th className="iw-col-roles">Best FM27 Role</th>
                  <th className="iw-col-rec-wage" style={{ textAlign: "right" }}>
                    {period === "yr" ? "Annual" : "Weekly"}
                  </th>
                  <th className="iw-col-rec-act" style={{ textAlign: "right" }}>
                    Save
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredWk.map((p) => {
                  const saved = savedIds.includes(p.id);
                  const isFree = p.club === "Free Agent";
                  return (
                    <tr
                      key={p.id}
                      tabIndex={0}
                      onClick={() => setActiveWk(p)}
                      onKeyDown={(e) => {
                        if (e.target !== e.currentTarget) return;
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setActiveWk(p);
                        }
                      }}
                    >
                      <td className="iw-col-rec-ability">
                        <div className="tabular" style={{ display: "inline-flex", alignItems: "baseline", gap: 4 }}>
                          <span style={{ fontSize: 12.5, color: "var(--ink-3)" }}>{p.ca} →</span>
                          <strong style={{ fontSize: 13.5, color: "var(--accent-ink)" }}>{p.pa}</strong>
                        </div>
                      </td>
                      <td className="iw-col-coach">
                        <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
                          <div className="iw-avatar">{initials(p.name)}</div>
                          <div style={{ minWidth: 0 }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                              <button
                                type="button"
                                className="iw-name-copy"
                                title="Click to copy wonderkid name for FM27 Ctrl+F search"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  copyPlainText(p.name);
                                  showToast(`Copied "${p.name}" — paste into FM27 search (Ctrl+F)`);
                                }}
                              >
                                <span>{p.name}</span>
                                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                                  <rect x="9" y="9" width="13" height="13" rx="2" />
                                  <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                                </svg>
                              </button>
                              {p.noteTag && (
                                <span
                                  className="iw-role-pill"
                                  style={{ borderColor: "var(--accent-line)", color: "var(--accent-ink)", fontSize: 10.5 }}
                                >
                                  {p.noteTag}
                                </span>
                              )}
                            </div>
                            <div className="iw-meta-flag" style={{ fontSize: 12, color: "var(--ink-3)", marginTop: 1 }}>
                              <Fm27Flag code={p.natCode} />
                              <span>
                                {p.natCode} · {p.age} yrs · {p.pos}
                                <span className="iw-mobile-club-inline">
                                  {" "}· {isFree ? "Free Agent" : p.club}
                                </span>
                              </span>
                            </div>
                            <div className="iw-mobile-roles-inline">
                              <span className="iw-role-pill is-best" style={{ fontSize: 11 }}>
                                {p.roleFit}
                              </span>
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="iw-col-club">
                        {isFree ? (
                          <span style={{ color: "var(--accent-ink)", fontWeight: 600, fontSize: 12.5 }}>
                            Free Agent
                          </span>
                        ) : (
                          <span style={{ color: "var(--ink-2)", fontSize: 13 }}>
                            {p.club}
                            {p.clubAlias && (
                              <span style={{ color: "var(--ink-4)", fontSize: 11, marginLeft: 4 }}>
                                ({p.clubAlias})
                              </span>
                            )}
                          </span>
                        )}
                      </td>
                      <td className="iw-col-roles">
                        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 5 }}>
                          <span className="iw-role-pill is-best">{p.roleFit}</span>
                        </div>
                      </td>
                      <td className="iw-col-rec-wage" style={{ textAlign: "right", whiteSpace: "nowrap" }}>
                        {fmtWage(p.wageK, isFree, p.age)}
                      </td>
                      <td className="iw-col-rec-act" style={{ textAlign: "right", whiteSpace: "nowrap" }}>
                        <button
                          type="button"
                          className={`iw-icon-act ${saved ? "is-saved" : ""}`}
                          title={saved ? `Remove ${p.name} from saved targets` : `Save ${p.name}`}
                          aria-label={saved ? `Remove ${p.name} from saved targets` : `Save ${p.name}`}
                          aria-pressed={saved}
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleSaved(p.id, p.name);
                          }}
                        >
                          <svg
                            width="14"
                            height="14"
                            viewBox="0 0 24 24"
                            fill={saved ? "currentColor" : "none"}
                            stroke="currentColor"
                            strokeWidth="2"
                          >
                            <path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z" />
                          </svg>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </section>
        ) : (
          <EmptyFilterState
            onReset={() => {
              setSavedOnly(false);
              setWkTier("all");
              setWkPos("ALL");
              setWkNoGiants(false);
              setWkU17(false);
              setWk180(false);
              setWkReady(false);
              setQ("");
            }}
          />
        ))}

      {/* ── Table Output: Backroom Staff (HoYD, Scouts, Physios) ── */}
      {mode === "backroom" &&
        (filteredBr.length > 0 ? (
          <section className="iw-table-wrap">
            <table className="iw-clean-table iw-rec-table">
              <thead>
                <tr>
                  <th className="iw-col-rec-role">Role</th>
                  <th className="iw-col-coach">
                    Staff Member{" "}
                    <span className="iw-th-hint" style={{ fontWeight: 400, color: "var(--ink-3)" }}>
                      (click name to copy)
                    </span>
                  </th>
                  <th className="iw-col-club">FM27 Club</th>
                  <th className="iw-col-roles">Key &amp; Secondary Bands</th>
                  <th className="iw-col-rec-wage" style={{ textAlign: "right" }}>
                    Personality / Fit
                  </th>
                  <th className="iw-col-rec-act" style={{ textAlign: "right" }}>
                    Save
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredBr.map((s) => {
                  const saved = savedIds.includes(s.id);
                  return (
                    <tr
                      key={s.id}
                      tabIndex={0}
                      onClick={() => setActiveBr(s)}
                      onKeyDown={(e) => {
                        if (e.target !== e.currentTarget) return;
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setActiveBr(s);
                        }
                      }}
                    >
                      <td className="iw-col-rec-role">
                        <span className="iw-role-pill" style={{ fontWeight: 600, fontSize: 11.5 }}>
                          {s.roleLabel}
                        </span>
                      </td>
                      <td className="iw-col-coach">
                        <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
                          <div className="iw-avatar">{initials(s.name)}</div>
                          <div style={{ minWidth: 0 }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                              <button
                                type="button"
                                className="iw-name-copy"
                                title="Click to copy staff name for FM27 Ctrl+F search"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  copyPlainText(s.name);
                                  showToast(`Copied "${s.name}" — paste into FM27 Staff Search`);
                                }}
                              >
                                <span>{s.name}</span>
                                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                                  <rect x="9" y="9" width="13" height="13" rx="2" />
                                  <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                                </svg>
                              </button>
                            </div>
                            <div className="iw-meta-flag" style={{ fontSize: 12, color: "var(--ink-3)", marginTop: 1 }}>
                              <Fm27Flag code={s.natCode} />
                              <span>
                                {s.natCode} · {s.age} yrs
                                <span className="iw-mobile-club-inline">
                                  {" "}· {s.isFree ? "Free Agent" : s.club}
                                </span>
                              </span>
                            </div>
                            <div className="iw-mobile-roles-inline">
                              {s.keyBands.map((kb) => (
                                <span
                                  key={kb.label}
                                  className={`iw-role-pill ${kb.isPrimaryKey && kb.band === "Elite" ? "is-best" : ""}`}
                                  style={{ fontSize: 10.5, opacity: kb.isPrimaryKey ? 1 : 0.82 }}
                                >
                                  {kb.shortLabel}: <strong>{kb.band}</strong>
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="iw-col-club">
                        {s.isFree ? (
                          <span style={{ color: "var(--accent-ink)", fontWeight: 600, fontSize: 12.5 }}>
                            Free Agent
                          </span>
                        ) : (
                          <span style={{ color: "var(--ink-2)", fontSize: 13 }}>
                            {s.club}
                            {s.clubAlias && (
                              <span style={{ color: "var(--ink-4)", fontSize: 11, marginLeft: 4 }}>
                                ({s.clubAlias})
                              </span>
                            )}
                          </span>
                        )}
                      </td>
                      <td className="iw-col-roles">
                        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 5 }}>
                          {s.keyBands.map((kb) => (
                            <span
                              key={kb.label}
                              className={`iw-role-pill ${kb.isPrimaryKey && kb.band === "Elite" ? "is-best" : ""}`}
                              style={kb.isPrimaryKey ? undefined : { opacity: 0.82 }}
                            >
                              {kb.shortLabel}: <strong>{kb.band}</strong>
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="iw-col-rec-wage" style={{ textAlign: "right", whiteSpace: "nowrap" }}>
                        {s.personality ? (
                          <span
                            style={{
                              fontSize: 12,
                              fontWeight: 600,
                              color:
                                s.personality === "Model Citizen" || s.personality === "Model Professional"
                                  ? "var(--accent-ink)"
                                  : "var(--ink-2)"
                            }}
                          >
                            {s.personality}
                          </span>
                        ) : (
                          <span style={{ fontSize: 12, color: "var(--ink-3)" }}>{s.specialtyTag}</span>
                        )}
                      </td>
                      <td className="iw-col-rec-act" style={{ textAlign: "right", whiteSpace: "nowrap" }}>
                        <button
                          type="button"
                          className={`iw-icon-act ${saved ? "is-saved" : ""}`}
                          title={saved ? `Remove ${s.name} from saved targets` : `Save ${s.name}`}
                          aria-label={saved ? `Remove ${s.name} from saved targets` : `Save ${s.name}`}
                          aria-pressed={saved}
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleSaved(s.id, s.name);
                          }}
                        >
                          <svg
                            width="14"
                            height="14"
                            viewBox="0 0 24 24"
                            fill={saved ? "currentColor" : "none"}
                            stroke="currentColor"
                            strokeWidth="2"
                          >
                            <path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z" />
                          </svg>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </section>
        ) : (
          <EmptyFilterState
            onReset={() => {
              setSavedOnly(false);
              setBrDept("all");
              setBrFreeOnly(false);
              setBrElitePers(false);
              setBrRoamingOnly(false);
              setBrMedSub("all");
              setQ("");
            }}
          />
        ))}

      {/* ── Compact Detail Modal on Row Click ── */}
      {(activeFa || activeWk || activeBr) && (
        <div
          className="iw-mobile-sheet-backdrop"
          onClick={() => {
            setActiveFa(null);
            setActiveWk(null);
            setActiveBr(null);
          }}
          role="dialog"
          aria-modal="true"
          aria-label="Target scouting summary"
        >
          <div
            className="iw-mobile-sheet"
            style={{ maxWidth: 468, margin: "auto" }}
            onClick={(e) => e.stopPropagation()}
          >
            {activeFa && (
              <>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10 }}>
                  <div>
                    <div style={{ fontSize: 17, fontWeight: 700, color: "var(--ink-1)" }}>{activeFa.name}</div>
                    <div className="iw-meta-flag" style={{ fontSize: 12.5, color: "var(--ink-3)", marginTop: 3 }}>
                      <Fm27Flag code={activeFa.natCode} />
                      <span>
                        {activeFa.nat} · {activeFa.age} yrs · {activeFa.pos}
                      </span>
                    </div>
                  </div>
                  <button type="button" className="iw-reset-btn" onClick={() => setActiveFa(null)}>
                    Close ✕
                  </button>
                </div>

                <div className="iw-result-kpi-pair" style={{ marginTop: 10 }}>
                  <div>
                    <div style={{ fontSize: 11, color: "var(--ink-3)" }}>FM27 27.1.0 Ability</div>
                    <div className="tabular" style={{ fontSize: 16, fontWeight: 700, color: "var(--ink-1)" }}>
                      CA {activeFa.ca}{" "}
                      <span style={{ fontSize: 12.5, color: "var(--ink-3)", fontWeight: 500 }}>
                        / PA {activeFa.pa}
                      </span>
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: 11, color: "var(--ink-3)" }}>Contract Window</div>
                    <div style={{ fontSize: 13.5, fontWeight: 600, color: "var(--accent-ink)" }}>
                      {activeFa.club === "Free Agent" ? "Free Agent (Join Now)" : `Ends ${activeFa.expiryLabel}`}
                    </div>
                  </div>
                </div>

                <div style={{ fontSize: 12.5, color: "var(--ink-2)", display: "flex", flexDirection: "column", gap: 6 }}>
                  <div>
                    <strong>Club:</strong> {activeFa.club}
                    {activeFa.clubAlias ? ` (FM27 search name: ${activeFa.clubAlias})` : ""}
                  </div>
                  <div>
                    <strong>Current Wage:</strong> {fmtWage(activeFa.wageK, activeFa.club === "Free Agent", activeFa.age)}
                  </div>
                  <div>
                    <strong>Recommended FM27 Role:</strong> {activeFa.roleFit}
                  </div>
                  {activeFa.engDomestic && (
                    <div>
                      <strong>Pre-Contract Timing:</strong> Foreign clubs can offer on Jan 1, 2027; other English clubs wait until May 31, 2027 (1-month domestic rule).
                    </div>
                  )}
                  {activeFa.statusTag && (
                    <div>
                      <strong>In-Game Note:</strong> {activeFa.statusTag}
                    </div>
                  )}
                </div>

                <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 12 }}>
                  <button
                    type="button"
                    className="iw-chip is-active"
                    onClick={() => {
                      copyPlainText(activeFa.name);
                      showToast(`Copied "${activeFa.name}" — paste into FM27 search`);
                    }}
                  >
                    Copy Name (Ctrl+F)
                  </button>
                  <button
                    type="button"
                    className="iw-chip"
                    aria-pressed={savedIds.includes(activeFa.id)}
                    onClick={() => toggleSaved(activeFa.id, activeFa.name)}
                  >
                    {savedIds.includes(activeFa.id) ? "Saved ✓" : "Save Target"}
                  </button>
                  <Link
                    href={inferRoleCalcHref(activeFa.pos, activeFa.roleFit)}
                    className="iw-chip"
                    style={{ textDecoration: "none" }}
                  >
                    Test {activeFa.roleFit} →
                  </Link>
                </div>
              </>
            )}

            {activeWk && (
              <>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10 }}>
                  <div>
                    <div style={{ fontSize: 17, fontWeight: 700, color: "var(--ink-1)" }}>{activeWk.name}</div>
                    <div className="iw-meta-flag" style={{ fontSize: 12.5, color: "var(--ink-3)", marginTop: 3 }}>
                      <Fm27Flag code={activeWk.natCode} />
                      <span>
                        {activeWk.nat} · {activeWk.age} yrs · {activeWk.pos}
                      </span>
                    </div>
                  </div>
                  <button type="button" className="iw-reset-btn" onClick={() => setActiveWk(null)}>
                    Close ✕
                  </button>
                </div>

                <div className="iw-result-kpi-pair" style={{ marginTop: 10 }}>
                  <div>
                    <div style={{ fontSize: 11, color: "var(--ink-3)" }}>CA → PA Ceiling</div>
                    <div className="tabular" style={{ fontSize: 16, fontWeight: 700, color: "var(--accent-ink)" }}>
                      {activeWk.ca} → {activeWk.pa}
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: 11, color: "var(--ink-3)" }}>Start Club &amp; Wage</div>
                    <div style={{ fontSize: 13.5, fontWeight: 600, color: "var(--ink-1)" }}>
                      {activeWk.club} · {fmtWage(activeWk.wageK, activeWk.club === "Free Agent", activeWk.age)}
                    </div>
                  </div>
                </div>

                <div style={{ fontSize: 12.5, color: "var(--ink-2)", display: "flex", flexDirection: "column", gap: 6 }}>
                  {activeWk.clubAlias && (
                    <div>
                      <strong>FM27 Unlicensed Club Name:</strong> {activeWk.clubAlias}
                    </div>
                  )}
                  <div>
                    <strong>Best FM27 Role Fit:</strong> {activeWk.roleFit}
                  </div>
                  {activeWk.noteTag && (
                    <div>
                      <strong>Scouting Tag:</strong> {activeWk.noteTag}
                    </div>
                  )}
                </div>

                <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 12 }}>
                  <button
                    type="button"
                    className="iw-chip is-active"
                    onClick={() => {
                      copyPlainText(activeWk.name);
                      showToast(`Copied "${activeWk.name}" — paste into FM27 search`);
                    }}
                  >
                    Copy Name (Ctrl+F)
                  </button>
                  <button
                    type="button"
                    className="iw-chip"
                    aria-pressed={savedIds.includes(activeWk.id)}
                    onClick={() => toggleSaved(activeWk.id, activeWk.name)}
                  >
                    {savedIds.includes(activeWk.id) ? "Saved ✓" : "Save Target"}
                  </button>
                  <Link
                    href={inferRoleCalcHref(activeWk.pos, activeWk.roleFit)}
                    className="iw-chip"
                    style={{ textDecoration: "none" }}
                  >
                    Test {activeWk.roleFit} →
                  </Link>
                </div>
              </>
            )}

            {activeBr && (
              <>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10 }}>
                  <div>
                    <div style={{ fontSize: 17, fontWeight: 700, color: "var(--ink-1)" }}>{activeBr.name}</div>
                    <div className="iw-meta-flag" style={{ fontSize: 12.5, color: "var(--ink-3)", marginTop: 3 }}>
                      <Fm27Flag code={activeBr.natCode} />
                      <span>
                        {activeBr.nat} · {activeBr.age} yrs · {activeBr.roleLabel}
                      </span>
                    </div>
                  </div>
                  <button type="button" className="iw-reset-btn" onClick={() => setActiveBr(null)}>
                    Close ✕
                  </button>
                </div>

                <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 10 }}>
                  {activeBr.keyBands.map((kb) => (
                    <span
                      key={kb.label}
                      className={`iw-role-pill ${kb.isPrimaryKey && kb.band === "Elite" ? "is-best" : ""}`}
                    >
                      {kb.label}: <strong>{kb.band}</strong>
                    </span>
                  ))}
                </div>

                <div style={{ fontSize: 12.5, color: "var(--ink-2)", display: "flex", flexDirection: "column", gap: 6, marginTop: 8 }}>
                  <div>
                    <strong>FM27 Start Club:</strong>{" "}
                    {activeBr.isFree
                      ? "Free Agent (Zero Compensation)"
                      : `${activeBr.club}${activeBr.clubAlias ? ` (${activeBr.clubAlias})` : ""}`}
                  </div>
                  {activeBr.personality && (
                    <div>
                      <strong>Academy Intake Personality:</strong> {activeBr.personality}
                    </div>
                  )}
                  <div>
                    <strong>Recruitment Note:</strong> {activeBr.specialtyTag}
                  </div>
                </div>

                <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 12 }}>
                  <button
                    type="button"
                    className="iw-chip is-active"
                    onClick={() => {
                      copyPlainText(activeBr.name);
                      showToast(`Copied "${activeBr.name}" — paste into FM27 Staff Search`);
                    }}
                  >
                    Copy Name (Ctrl+F)
                  </button>
                  <button
                    type="button"
                    className="iw-chip"
                    aria-pressed={savedIds.includes(activeBr.id)}
                    onClick={() => toggleSaved(activeBr.id, activeBr.name)}
                  >
                    {savedIds.includes(activeBr.id) ? "Saved ✓" : "Save Target"}
                  </button>
                  <Link
                    href={`/fm27-staff-calculator#role=${activeBr.checkerRoleId}`}
                    className="iw-chip"
                    style={{ textDecoration: "none" }}
                  >
                    Open Hiring Checker →
                  </Link>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {toastMsg && (
        <div className="iw-toast" role="status" aria-live="polite">
          {toastMsg}
        </div>
      )}
    </Fm27Shell>
  );
}

function EmptyFilterState({ onReset }: { onReset: () => void }) {
  return (
    <div style={{ padding: "44px 16px", textAlign: "center", color: "var(--ink-3)" }}>
      <div style={{ fontSize: 15, fontWeight: 600, color: "var(--ink-1)", marginBottom: 4 }}>
        No targets match these filters
      </div>
      <div style={{ fontSize: 13, marginBottom: 14 }}>
        Clear one of the active filter chips or search terms to view the full verified pool.
      </div>
      <button type="button" className="iw-chip is-active" onClick={onReset}>
        Reset all filters
      </button>
    </div>
  );
}
