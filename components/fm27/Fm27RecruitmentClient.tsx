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
  type PlayerPosSlot,
  type WonderkidBudgetTier
} from "@/lib/fm27RecruitmentData";
import { FM27_DUAL_ROLES, type PlayerPosGroup } from "@/lib/fm27PlayerRoles";
import { FM27_DIVISION_BENCHMARKS, type Fm27DivisionId } from "@/lib/fm27LeagueBenchmarks";
import {
  buildRecruitmentCaHandoffHref,
  compareBackroomStaff,
  compareFreeAgents,
  compareWonderkids,
  evaluateRecruitmentBenchmark,
  matchesLowWageFilter
} from "@/lib/fm27RecruitmentCompare";
import { stripAccents } from "@/lib/fm27StaffOptimizer";
import { Fm27Flag } from "./Fm27Flag";
import {
  copyPlainText,
  Fm27Shell,
  type Fm27ActiveNav,
  safeReadPrefs,
  safeReadRecSaved,
  safeReadShortlist,
  safeWritePrefs,
  safeWriteRecSaved
} from "./Fm27Shell";

type FaWindowFilter = "free_now" | FreeAgentWindow | "all";

function ScaleIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 3v18M3 7h18M5 7l-2 7h6l-2-7M19 7l-2 7h6l-2-7" />
    </svg>
  );
}

function initials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function matchesPosSlot(posStr: string, primarySlot: PlayerPosSlot, filterSlot: "ALL" | PlayerPosSlot): boolean {
  if (filterSlot === "ALL") return true;
  if (primarySlot === filterSlot) return true;
  const p = posStr.toUpperCase();
  if (filterSlot === "GK") return p.includes("GK");
  if (filterSlot === "CB") return p.includes("D (C)") || p.includes("D (RC)") || p.includes("D (LC)");
  if (filterSlot === "FB") return p.includes("WB") || p.includes("D (L)") || p.includes("D (R)") || p.includes("D (RL)");
  if (filterSlot === "DM_CM") return p.includes("DM") || p.includes("M (C)");
  if (filterSlot === "AM_W") return p.includes("AM (") || p.includes("M (L)") || p.includes("M (R)");
  if (filterSlot === "ST") return p.includes("ST");
  return false;
}

function inferRoleCalcHref(posStr: string, roleName: string, playerName: string): string {
  const ipRoles = FM27_DUAL_ROLES.filter((r) => r.phase === "ip" && r.name === roleName);
  const encName = encodeURIComponent(playerName);
  if (ipRoles.length === 0) return "/fm27-role-calculator";
  if (ipRoles.length === 1) {
    return `/fm27-role-calculator#pos=${ipRoles[0].pos}&role=${ipRoles[0].id}&phase=ip&template=1&player=${encName}`;
  }
  const pUpper = posStr.toUpperCase();
  const preferredOrder: PlayerPosGroup[] = [];
  if (pUpper.includes("GK")) preferredOrder.push("gk");
  if (pUpper.includes("ST")) preferredOrder.push("st");
  const primaryToken = pUpper.split(",")[0]?.trim() || "";
  if (primaryToken.startsWith("DM")) preferredOrder.push("dm");
  if (primaryToken.startsWith("M (C)")) preferredOrder.push("cm");
  if (pUpper.includes("AM (L)") || pUpper.includes("AM (R)") || pUpper.includes("M (L)") || pUpper.includes("M (R)")) {
    preferredOrder.push("w");
  }
  if (pUpper.includes("AM (C)")) preferredOrder.push("am");
  if (pUpper.includes("M (C)") && !preferredOrder.includes("cm")) preferredOrder.push("cm");
  if (pUpper.includes("DM") && !preferredOrder.includes("dm")) preferredOrder.push("dm");
  if (pUpper.includes("WB") || pUpper.includes("D (L)") || pUpper.includes("D (R)")) preferredOrder.push("fb");
  if (pUpper.includes("D (C)")) preferredOrder.push("cb");

  for (const pref of preferredOrder) {
    const found = ipRoles.find((r) => r.pos === pref);
    if (found) {
      return `/fm27-role-calculator#pos=${found.pos}&role=${found.id}&phase=ip&template=1&player=${encName}`;
    }
  }
  return `/fm27-role-calculator#pos=${ipRoles[0].pos}&role=${ipRoles[0].id}&phase=ip&template=1&player=${encName}`;
}

function buildBackroomCheckerHref(s: Fm27BackroomRecord): string {
  const params = new URLSearchParams();
  params.set("role", s.checkerRoleId);
  params.set("name", s.name);

  for (const kb of s.keyBands) {
    if (kb.shortLabel === "Youth Work") params.set("wwy", kb.band);
    else if (kb.shortLabel === "Judge Ability") params.set("jpa", kb.band);
    else if (kb.shortLabel === "Judge Potential") params.set("jpp", kb.band);
    else if (kb.shortLabel === "Adaptability") {
      params.set("adaptability", kb.band);
      // If non-roaming scout has Average/Competent/Good adaptability, default checker to domestic/known-region mode
      if (s.dept === "scout") {
        const isHighAda = kb.band === "Elite" || kb.band === "Outstanding" || kb.band === "Very Good";
        params.set("scoutMode", isHighAda ? "foreign" : "domestic");
      }
    } else if (kb.shortLabel === "Physiotherapy") params.set("physiotherapy", kb.band);
    else if (kb.shortLabel === "Sports Sci") params.set("sportsScience", kb.band);
  }

  if (s.dept === "hoyd" && s.personality) {
    if (s.personality === "Model Citizen" || s.personality === "Model Professional") {
      params.set("pers", "model_citizen");
    } else if (
      s.personality === "Resolute" ||
      s.personality === "Professional" ||
      s.personality === "Fairly Professional"
    ) {
      params.set("pers", "professional");
    } else if (s.personality === "Perfectionist") {
      params.set("pers", "perfectionist");
    } else {
      params.set("pers", "balanced");
    }
  }

  return `/fm27-staff-calculator#${params.toString()}`;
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
  const [coachSavedCount, setCoachSavedCount] = useState<number>(0);
  const [savedOnly, setSavedOnly] = useState(false);
  const [q, setQ] = useState("");
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  // Free Agents state — defaults to "free_now" (42 verified unattached Day-1 & U23 free agents so Benzema & Eriksen lead Row #1)
  const [faWindow, setFaWindow] = useState<FaWindowFilter>("free_now");
  const [faPos, setFaPos] = useState<"ALL" | PlayerPosSlot>("ALL");
  const [faUnder27, setFaUnder27] = useState(false);
  const [faLowWage, setFaLowWage] = useState(false);
  const [faHideRet, setFaHideRet] = useState(false);
  const [faSort, setFaSort] = useState<"ca_desc" | "pa_desc" | "wage_asc" | "age_asc">("ca_desc");
  const [activeFa, setActiveFa] = useState<Fm27FreeAgentRecord | null>(null);

  // Wonderkids state
  const [wkTier, setWkTier] = useState<"all" | WonderkidBudgetTier>("all");
  const [wkPos, setWkPos] = useState<"ALL" | PlayerPosSlot>("ALL");
  const [wkSub5M, setWkSub5M] = useState(false);
  const [wkNoGiants, setWkNoGiants] = useState(false);
  const [wkU17, setWkU17] = useState(false);
  const [wk180, setWk180] = useState(false);
  const [wkReady, setWkReady] = useState(false);
  const [wkSort, setWkSort] = useState<"pa_desc" | "ask_asc" | "ca_desc" | "wage_asc" | "age_asc">("pa_desc");
  const [activeWk, setActiveWk] = useState<Fm27WonderkidRecord | null>(null);

  // Backroom state
  const [brDept, setBrDept] = useState<"all" | BackroomDept>("all");
  const [brFreeOnly, setBrFreeOnly] = useState(false);
  const [brMidRepOk, setBrMidRepOk] = useState(false);
  const [brElitePers, setBrElitePers] = useState(false);
  const [brRoamingOnly, setBrRoamingOnly] = useState(false);
  const [brMedSub, setBrMedSub] = useState<"all" | "physio" | "scientist">("all");
  const [brSort, setBrSort] = useState<"rank_asc" | "free_first" | "age_asc">("rank_asc");
  const [activeBr, setActiveBr] = useState<Fm27BackroomRecord | null>(null);
  const [benchmarkDiv, setBenchmarkDiv] = useState<"off" | Fm27DivisionId>("epl");
  const [beatsMedianOnly, setBeatsMedianOnly] = useState<boolean>(false);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState<boolean>(false);
  const hashReadyRef = useRef<boolean>(false);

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
    const syncSaved = () => {
      setSavedIds(safeReadRecSaved());
      setCoachSavedCount(safeReadShortlist().length);
    };

    syncPrefs();
    syncSaved();

    const applyHashQuery = (rawInput?: string) => {
      try {
        const raw = typeof rawInput === "string" ? rawInput : window.location.hash || "";
        const h = raw.includes("#") ? raw.split("#")[1] || "" : raw.replace(/^#/, "");
        if (!h) return;
        const hp = new URLSearchParams(h);
        const qp = hp.get("q");
        if (qp) {
          setQ(qp);
          setSavedOnly(false);
          setFaWindow("all");
          setFaPos("ALL");
          setFaUnder27(false);
          setFaLowWage(false);
          setFaHideRet(false);
          setWkTier("all");
          setWkPos("ALL");
          setWkSub5M(false);
          setWkNoGiants(false);
          setWkU17(false);
          setWk180(false);
          setWkReady(false);
          setBrDept("all");
          setBrFreeOnly(false);
          setBrMidRepOk(false);
          setBrElitePers(false);
          setBrRoamingOnly(false);
          setBrMedSub("all");
        }
        const winParam = hp.get("win") as FaWindowFilter | null;
        if (
          winParam &&
          ["free_now", "young_free", "dec_2026", "jun_2027", "all"].includes(winParam)
        ) {
          setFaWindow(winParam);
        }
        const tierParam = hp.get("tier") as "all" | WonderkidBudgetTier | null;
        if (tierParam && ["all", "free", "bargain", "mid", "elite"].includes(tierParam)) {
          setWkTier(tierParam);
        }
        const deptParam = hp.get("dept") as "all" | BackroomDept | null;
        if (deptParam && ["all", "hoyd", "scout", "medical"].includes(deptParam)) {
          setBrDept(deptParam);
        }
        const posParam = hp.get("pos") as "ALL" | PlayerPosSlot | null;
        if (posParam && ["ALL", "GK", "CB", "FB", "DM_CM", "AM_W", "ST"].includes(posParam)) {
          setFaPos(posParam);
          setWkPos(posParam);
        }
      } catch {
        // ignore
      }
    };

    const onHashChange = () => applyHashQuery();
    const onCmdkJump = (ev: Event) => {
      const detail = (ev as CustomEvent).detail;
      if (typeof detail === "string") applyHashQuery(detail);
      else if (detail?.hash) applyHashQuery(detail.hash);
    };

    applyHashQuery();
    const rafReady = window.requestAnimationFrame(() => {
      applyHashQuery();
      hashReadyRef.current = true;
    });
    window.addEventListener("hashchange", onHashChange);
    window.addEventListener("fmwb-cmdk-jump", onCmdkJump as EventListener);
    window.addEventListener("fmwb-prefs-sync", syncPrefs);
    window.addEventListener("fmwb-shortlist-sync", syncSaved);
    return () => {
      window.cancelAnimationFrame(rafReady);
      window.removeEventListener("hashchange", onHashChange);
      window.removeEventListener("fmwb-cmdk-jump", onCmdkJump as EventListener);
      window.removeEventListener("fmwb-prefs-sync", syncPrefs);
      window.removeEventListener("fmwb-shortlist-sync", syncSaved);
    };
  }, []);

  useEffect(() => {
    setCompareIds([]);
    setCompareOpen(false);
  }, [mode]);

  useEffect(() => {
    if (!hashReadyRef.current) return;
    const params = new URLSearchParams();
    if (mode === "freeagents") {
      if (faWindow !== "free_now") params.set("win", faWindow);
      if (faPos !== "ALL") params.set("pos", faPos);
    } else if (mode === "wonderkids") {
      if (wkTier !== "all") params.set("tier", wkTier);
      if (wkPos !== "ALL") params.set("pos", wkPos);
    } else {
      if (brDept !== "all") params.set("dept", brDept);
    }
    if (q.trim()) params.set("q", q.trim());
    const qs = params.toString();
    if (!qs && !window.location.hash) return;
    try {
      const cleanPath = window.location.pathname + window.location.search;
      window.history.replaceState(null, "", qs ? `#${qs}` : cleanPath);
    } catch {
      // ignore sandbox errors
    }
  }, [mode, faWindow, faPos, wkTier, wkPos, brDept, q]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveFa(null);
        setActiveWk(null);
        setActiveBr(null);
        setCompareOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const toggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      const next = prev.length >= 2 ? [prev[1], id] : [...prev, id];
      if (next.length === 2) setCompareOpen(true);
      return next;
    });
  };

  const toggleSaved = (id: string, name: string) => {
    const exists = savedIds.includes(id);
    const next = exists ? savedIds.filter((x) => x !== id) : [...savedIds, id];
    setSavedIds(next);
    safeWriteRecSaved(next);
    showToast(exists ? `Removed "${name}" from Saved Shortlist` : `Saved "${name}" to Shortlist`);
  };

  const sym = curr === "EUR" ? "€" : "£";
  const rate = curr === "EUR" ? 1.17 : 1;

  const fmtSingleWageText = (wageK: number): string => {
    if (period === "yr") {
      const y = wageK * 52 * rate;
      return y >= 1000 ? `${sym}${(y / 1000).toFixed(2)}M/yr` : `${sym}${Math.round(y)}k/yr`;
    }
    const w = wageK * rate;
    if (w < 1) return `${sym}${Math.round(w * 1000)}/wk`;
    const numStr = w >= 20 ? w.toFixed(1).replace(/\.0$/, "") : w.toFixed(2).replace(/\.00$/, "");
    return `${sym}${numStr}k/wk`;
  };

  const fmtFreeAgentWageText = (p: Fm27FreeAgentRecord): string => {
    if (p.club === "Free Agent") {
      if (p.estWageMinK && p.estWageMaxK) {
        if (period === "yr") {
          const y1 = (p.estWageMinK * 52 * rate) / 1000;
          const y2 = (p.estWageMaxK * 52 * rate) / 1000;
          if (y2 >= 1) return `~${sym}${y1.toFixed(1)}M–${sym}${y2.toFixed(1)}M/yr`;
          return `~${sym}${Math.round(y1 * 1000)}k–${sym}${Math.round(y2 * 1000)}k/yr`;
        }
        const w1 = Math.round(p.estWageMinK * rate * 10) / 10;
        const w2 = Math.round(p.estWageMaxK * rate * 10) / 10;
        return `~${sym}${w1}k–${w2}k/wk`;
      }
      return "Negotiable";
    }
    if (!p.wageK || p.wageK <= 0) return "Unlisted";
    return fmtSingleWageText(p.wageK);
  };

  const fmtAskingFeeText = (p: Fm27WonderkidRecord): string => {
    if (p.club === "Free Agent" || p.askMaxM <= 0) return `${sym}0 Free`;
    const lo = p.askMinM * rate;
    const hi = p.askMaxM * rate;
    const fmtM = (v: number) => (v < 1 ? `${sym}${Math.round(v * 100) * 10}k` : v >= 15 ? `${sym}${Math.round(v)}M` : `${sym}${v.toFixed(1).replace(/\.0$/, "")}M`);
    return `${fmtM(lo)}–${fmtM(hi)}`;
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
      if (!matchesPosSlot(p.pos, p.posSlot, faPos)) return false;
      if (faUnder27 && p.age >= 27) return false;
      if (faLowWage && !matchesLowWageFilter(p, curr, period)) return false;
      if (beatsMedianOnly && benchmarkDiv !== "off") {
        const b = evaluateRecruitmentBenchmark({
          ca: p.ca,
          posStr: p.pos,
          posSlot: p.posSlot,
          wageK: p.wageK,
          estWageMinK: p.estWageMinK,
          estWageMaxK: p.estWageMaxK,
          isFreeClub: p.club === "Free Agent",
          divisionId: benchmarkDiv
        });
        if (!b.beatsMedianCa) return false;
      }
      if (faHideRet && p.statusTag?.includes("Ret")) return false;
      if (qNorm) {
        const hay = stripAccents(
          `${p.name} ${p.club} ${p.clubAlias || ""} ${p.nat} ${p.pos} ${p.roleFit} ${p.foot} ${p.statusTag || ""}`
        );
        if (!hay.includes(qNorm)) return false;
      }
      return true;
    }).sort((a, b) => {
      if (faSort === "ca_desc") return b.ca - a.ca || b.paSort - a.paSort;
      if (faSort === "pa_desc") return b.paCeiling - a.paCeiling || b.paSort - a.paSort || b.ca - a.ca;
      if (faSort === "wage_asc") {
        const wa = a.club === "Free Agent" ? a.estWageMinK ?? 5 : a.wageK > 0 ? a.wageK : 9999;
        const wb = b.club === "Free Agent" ? b.estWageMinK ?? 5 : b.wageK > 0 ? b.wageK : 9999;
        return wa - wb || b.ca - a.ca;
      }
      return a.age - b.age || b.paCeiling - a.paCeiling;
    });
  }, [savedOnly, savedIds, faWindow, faPos, faUnder27, faLowWage, faHideRet, qNorm, faSort, curr, period, beatsMedianOnly, benchmarkDiv]);

  const filteredWk = useMemo(() => {
    return FM27_WONDERKIDS.filter((p) => {
      if (savedOnly && !savedIds.includes(p.id)) return false;
      if (wkTier !== "all" && p.tier !== wkTier) return false;
      if (!matchesPosSlot(p.pos, p.posSlot, wkPos)) return false;
      if (wkSub5M && p.askMinM > (curr === "EUR" ? 6 / 1.17 : 5)) return false;
      if (wkNoGiants && p.isGiantClub) return false;
      if (wkU17 && p.age > 17) return false;
      if (wk180 && p.paCeiling < 175) return false;
      if (wkReady && p.ca < 140) return false;
      if (beatsMedianOnly && benchmarkDiv !== "off") {
        const b = evaluateRecruitmentBenchmark({
          ca: p.ca,
          posStr: p.pos,
          posSlot: p.posSlot,
          wageK: p.wageK,
          isFreeClub: p.club === "Free Agent",
          divisionId: benchmarkDiv
        });
        if (!b.beatsMedianCa) return false;
      }
      if (qNorm) {
        const hay = stripAccents(
          `${p.name} ${p.club} ${p.clubAlias || ""} ${p.nat} ${p.pos} ${p.roleFit} ${p.foot} ${p.noteTag || ""}`
        );
        if (!hay.includes(qNorm)) return false;
      }
      return true;
    }).sort((a, b) => {
      if (wkSort === "pa_desc") return b.paSort - a.paSort || b.paCeiling - a.paCeiling || b.ca - a.ca;
      if (wkSort === "ask_asc") return a.askMinM - b.askMinM || a.askMaxM - b.askMaxM || b.paSort - a.paSort;
      if (wkSort === "ca_desc") return b.ca - a.ca || b.paSort - a.paSort;
      if (wkSort === "wage_asc") {
        const wa = a.club === "Free Agent" ? -1 : a.wageK > 0 ? a.wageK : 9999;
        const wb = b.club === "Free Agent" ? -1 : b.wageK > 0 ? b.wageK : 9999;
        return wa - wb || b.paSort - a.paSort;
      }
      return a.age - b.age || b.paSort - a.paSort;
    });
  }, [savedOnly, savedIds, wkTier, wkPos, wkSub5M, wkNoGiants, wkU17, wk180, wkReady, qNorm, wkSort, curr, beatsMedianOnly, benchmarkDiv]);

  const filteredBr = useMemo(() => {
    return FM27_BACKROOM_STAFF.filter((s) => {
      if (savedOnly && !savedIds.includes(s.id)) return false;
      if (brDept !== "all" && s.dept !== brDept) return false;
      if (brFreeOnly && !s.isFree) return false;
      if (brMidRepOk && s.repAccess !== "Lower / Mid-Table OK") return false;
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
          `${s.name} ${s.club} ${s.clubAlias || ""} ${s.nat} ${s.roleLabel} ${s.personality || ""} ${s.prefFormation || ""} ${s.knownRegions || ""} ${s.specialtyTag}`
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
  }, [savedOnly, savedIds, brDept, brFreeOnly, brMidRepOk, brElitePers, brRoamingOnly, brMedSub, qNorm, brSort]);

  const activeNav: Fm27ActiveNav =
    mode === "freeagents" ? "freeagents" : mode === "wonderkids" ? "wonderkids" : "backroomdb";

  const currentModeIds = useMemo(() => {
    if (mode === "freeagents") return new Set(FM27_FREE_AGENTS.map((x) => x.id));
    if (mode === "wonderkids") return new Set(FM27_WONDERKIDS.map((x) => x.id));
    return new Set(FM27_BACKROOM_STAFF.map((x) => x.id));
  }, [mode]);

  const savedInCurrentMode = savedIds.filter((id) => currentModeIds.has(id));
  const totalGlobalSaved = new Set([...savedIds]).size + coachSavedCount;

  const copySavedList = () => {
    if (savedInCurrentMode.length === 0) {
      showToast("No saved targets on this page yet — click a bookmark icon first");
      return;
    }
    const lines: string[] = [];
    if (mode === "freeagents") {
      for (const id of savedInCurrentMode) {
        const p = FM27_FREE_AGENTS.find((x) => x.id === id);
        if (p) {
          lines.push(
            `${p.name} (${p.pos}, ${p.age}, ${p.foot}) — CA ${p.ca} / PA ${p.pa} — ${p.club} (${p.expiryLabel} · ${fmtFreeAgentWageText(p)})`
          );
        }
      }
    } else if (mode === "wonderkids") {
      for (const id of savedInCurrentMode) {
        const p = FM27_WONDERKIDS.find((x) => x.id === id);
        if (p) {
          lines.push(
            `${p.name} (${p.pos}, ${p.age}, ${p.foot}) — CA ${p.ca} → PA ${p.pa} — ${p.club} (Est. ${fmtAskingFeeText(p)})`
          );
        }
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

  const lowWageChipLabel =
    period === "yr"
      ? curr === "EUR"
        ? "Wage ≤ €1.5M/yr"
        : "Wage ≤ £1.3M/yr"
      : curr === "EUR"
        ? "Wage ≤ €30k/wk"
        : "Wage ≤ £25k/wk";
  const sub5MChipLabel = curr === "EUR" ? "Asking ≤ €6M" : "Asking ≤ £5M";
  const bargainSubLabel = curr === "EUR" ? "Est. ≤ €9.5M fee" : "Est. ≤ £8M fee";
  const midSubLabel = curr === "EUR" ? "Academy loans / €9.5M–€65M" : "Academy loans / £8M–£55M";

  const countLabel =
    mode === "freeagents"
      ? faWindow === "free_now" && !qNorm && faPos === "ALL" && !faUnder27 && !faLowWage && !faHideRet && !savedOnly
        ? `${filteredFa.length} unattached Day-1 free agents (${FM27_FREE_AGENTS.length} total incl. 2026/27 Bosman · Data: 27.1 · 27.1.0 Launch DB, est. wages)`
        : `${filteredFa.length} FM27 ${filteredFa.length === 1 ? "free agent / expiring contract" : "free agents & expiring contracts"} · Data: 27.1 (July 2026 DB · est. wages)`
      : mode === "wonderkids"
        ? `${filteredWk.length} U21 ${filteredWk.length === 1 ? "wonderkid" : "wonderkids"} · Data: 27.1 (27.1.0 Launch DB · est. market fee & wage tiers)`
        : `${filteredBr.length} FM27 ${filteredBr.length === 1 ? "HoYD, Scout or Medical specialist" : "HoYDs, Scouts & Medical specialists"} · Data: 27.1 (27.1.0 word-band attributes)`;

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
            title={
              totalGlobalSaved > savedInCurrentMode.length
                ? `${savedInCurrentMode.length} saved on this page (${totalGlobalSaved} total in sidebar Saved Shortlist)`
                : "Filter targets saved on this page"
            }
            onClick={() => setSavedOnly(!savedOnly)}
          >
            <span>Saved Here</span>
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
                sub: `${sym}0 fee · Instant join`,
                cnt: FM27_FREE_AGENTS.filter(
                  (x) => x.window === "day1_free" || x.window === "young_free"
                ).length
              },
              {
                id: "young_free" as const,
                name: "U23 Free Prospects",
                sub: "Uncontracted U23 gems",
                cnt: FM27_FREE_AGENTS.filter((x) => x.window === "young_free").length
              },
              {
                id: "dec_2026" as const,
                name: "Expiring Dec '26",
                sub: "Final 6 months active",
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
                name: `All ${FM27_FREE_AGENTS.length} Targets`,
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
                sub: `${sym}0 unattached U21s`,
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
                name: "Loans & Mid-Tier",
                sub: midSubLabel,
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
                sub: "Youth Work · Potential · Formation",
                cnt: FM27_BACKROOM_STAFF.filter((x) => x.dept === "hoyd").length
              },
              {
                id: "scout" as const,
                name: "Scouts & Chief Scouts",
                sub: "Ability · Potential · Regions",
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
            <select
              value={faPos}
              onChange={(e) => setFaPos(e.target.value as "ALL" | PlayerPosSlot)}
              className="iw-sort-pill"
              aria-label="Filter free agent position"
            >
              <option value="ALL">All Positions</option>
              <option value="GK">Goalkeepers (GK)</option>
              <option value="CB">Centre-Backs (CB)</option>
              <option value="FB">Full-Backs &amp; Wing-Backs</option>
              <option value="DM_CM">DM &amp; Central Midfield</option>
              <option value="AM_W">AM &amp; Wingers</option>
              <option value="ST">Strikers (ST)</option>
            </select>
            <button
              type="button"
              aria-pressed={faLowWage}
              className={`iw-chip ${faLowWage ? "is-active" : ""}`}
              onClick={() => setFaLowWage(!faLowWage)}
              title="Filters Day-1 free agents by estimated wage demand and contracted players by current wage"
            >
              {lowWageChipLabel}
            </button>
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
              aria-pressed={faHideRet}
              className={`iw-chip ${faHideRet ? "is-active" : ""}`}
              onClick={() => setFaHideRet(!faHideRet)}
            >
              Hide Retiring (Ret)
            </button>
            <select
              value={benchmarkDiv}
              onChange={(e) => setBenchmarkDiv(e.target.value as "off" | Fm27DivisionId)}
              className="iw-sort-pill"
              aria-label="Benchmark league division"
            >
              <option value="off">No League Benchmark</option>
              {FM27_DIVISION_BENCHMARKS.map((d) => (
                <option key={d.id} value={d.id}>
                  Benchmark: {d.shortName}
                </option>
              ))}
            </select>
            {benchmarkDiv !== "off" && (
              <button
                type="button"
                aria-pressed={beatsMedianOnly}
                className={`iw-chip ${beatsMedianOnly ? "is-active" : ""}`}
                onClick={() => setBeatsMedianOnly(!beatsMedianOnly)}
              >
                Beats Div Median CA
              </button>
            )}
          </div>
        )}

        {mode === "wonderkids" && (
          <div className="iw-chips">
            <select
              value={wkPos}
              onChange={(e) => setWkPos(e.target.value as "ALL" | PlayerPosSlot)}
              className="iw-sort-pill"
              aria-label="Filter wonderkid position"
            >
              <option value="ALL">All Positions</option>
              <option value="GK">Goalkeepers (GK)</option>
              <option value="CB">Centre-Backs (CB)</option>
              <option value="FB">Full-Backs &amp; Wing-Backs</option>
              <option value="DM_CM">DM &amp; Central Midfield</option>
              <option value="AM_W">AM &amp; Wingers</option>
              <option value="ST">Strikers (ST)</option>
            </select>
            <button
              type="button"
              aria-pressed={wkSub5M}
              className={`iw-chip ${wkSub5M ? "is-active" : ""}`}
              onClick={() => setWkSub5M(!wkSub5M)}
            >
              {sub5MChipLabel}
            </button>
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
              title="Includes fixed 175+ PA and dynamic ranges whose ceiling reaches 180–200"
            >
              175+ Max PA
            </button>
            <button
              type="button"
              aria-pressed={wkReady}
              className={`iw-chip ${wkReady ? "is-active" : ""}`}
              onClick={() => setWkReady(!wkReady)}
            >
              Ready Now (CA 140+)
            </button>
            <select
              value={benchmarkDiv}
              onChange={(e) => setBenchmarkDiv(e.target.value as "off" | Fm27DivisionId)}
              className="iw-sort-pill"
              aria-label="Benchmark league division"
            >
              <option value="off">No League Benchmark</option>
              {FM27_DIVISION_BENCHMARKS.map((d) => (
                <option key={d.id} value={d.id}>
                  Benchmark: {d.shortName}
                </option>
              ))}
            </select>
            {benchmarkDiv !== "off" && (
              <button
                type="button"
                aria-pressed={beatsMedianOnly}
                className={`iw-chip ${beatsMedianOnly ? "is-active" : ""}`}
                onClick={() => setBeatsMedianOnly(!beatsMedianOnly)}
              >
                Beats Div Median CA
              </button>
            )}
          </div>
        )}

        {mode === "backroom" && (
          <div className="iw-chips">
            <button
              type="button"
              aria-pressed={!brFreeOnly && !brMidRepOk && !brElitePers && !brRoamingOnly && brMedSub === "all"}
              className={`iw-chip ${!brFreeOnly && !brMidRepOk && !brElitePers && !brRoamingOnly && brMedSub === "all" ? "is-active" : ""}`}
              onClick={() => {
                setBrFreeOnly(false);
                setBrMidRepOk(false);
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
            <button
              type="button"
              aria-pressed={brMidRepOk}
              className={`iw-chip ${brMidRepOk ? "is-active" : ""}`}
              onClick={() => setBrMidRepOk(!brMidRepOk)}
              title="Staff who typically enter contract talks with mid-table or strong second-division clubs"
            >
              Mid-Table / 2nd-Tier OK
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
                  ? "Search staff, club, region..."
                  : "Search player, club, role..."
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
              <option value="wage_asc">Lowest Est. / Club Wage</option>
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
              <option value="ask_asc">Lowest Asking Fee First</option>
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

      {/* ── Whisper-Quiet 1-Line Legend + Season 2+ Regen Tool Pivot ── */}
      {mode === "freeagents" && (
        <div style={{ fontSize: 11.5, color: "var(--ink-3)", margin: "-6px 0 8px", lineHeight: 1.5 }}>
          CA = Current Ability (140+ top-flight starter) · Est. Wage = typical FM27 signed demand · In Season 2+ with regens? Score any free agent in{" "}
          <Link href="/fm27-role-calculator" style={{ color: "var(--accent-ink)" }}>
            Player Role Fit
          </Link>
          .
        </div>
      )}
      {mode === "wonderkids" && (
        <div style={{ fontSize: 11.5, color: "var(--ink-3)", margin: "-6px 0 8px", lineHeight: 1.5 }}>
          CA → PA (ranges like 150–180 roll each new save) · Est. Fee = starting club valuation · Scouting regens in Season 2+? Check hidden growth in{" "}
          <Link href="/fm27-personality-calculator" style={{ color: "var(--accent-ink)" }}>
            Personality Decoder
          </Link>
          .
        </div>
      )}
      {mode === "backroom" && (
        <div style={{ fontSize: 11.5, color: "var(--ink-3)", margin: "-6px 0 8px", lineHeight: 1.5 }}>
          Non-coaching staff have no star formula in FM27 — click any row for Preferred Formation, Known Regions &amp; a prefilled{" "}
          <Link href="/fm27-staff-calculator" style={{ color: "var(--accent-ink)" }}>
            Hiring Checker
          </Link>{" "}
          test.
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
                      (click name to copy · row for scout note)
                    </span>
                  </th>
                  <th className="iw-col-club">Club &amp; Window</th>
                  <th className="iw-col-roles">Best FM27 Role</th>
                  <th className="iw-col-rec-wage" style={{ textAlign: "right" }}>
                    {faWindow === "free_now" || faWindow === "day1_free" || faWindow === "young_free"
                      ? `Est. ${period === "yr" ? "Annual" : "Weekly"} Ask`
                      : `Est. / Club ${period === "yr" ? "Annual" : "Wage"}`}
                  </th>
                  <th className="iw-col-rec-act" style={{ textAlign: "right" }}>
                    Act
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredFa.map((p) => {
                  const saved = savedIds.includes(p.id);
                  const inCmp = compareIds.includes(p.id);
                  const isFree = p.club === "Free Agent";
                  const isWarn = Boolean(p.isWarnTag);
                  const wageLabel = fmtFreeAgentWageText(p);
                  const bench =
                    benchmarkDiv !== "off"
                      ? evaluateRecruitmentBenchmark({
                          ca: p.ca,
                          posStr: p.pos,
                          posSlot: p.posSlot,
                          wageK: p.wageK,
                          estWageMinK: p.estWageMinK,
                          estWageMaxK: p.estWageMaxK,
                          isFreeClub: isFree,
                          divisionId: benchmarkDiv
                        })
                      : null;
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
                        {bench && (
                          <div style={{ marginTop: 2 }}>
                            <span
                              className={`iw-role-pill ${bench.beatsMedianCa ? "is-best" : ""}`}
                              style={{ fontSize: 9.5, minHeight: "1.15rem", padding: "0 5px" }}
                              title={bench.caTierLabel}
                            >
                              {bench.shortBadge}
                            </span>
                          </div>
                        )}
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
                                {p.natCode} · {p.age} yrs · {p.pos} · {p.foot}
                                <span className="iw-mobile-club-inline">
                                  {" "}· {isFree ? `${sym}0 Free` : `${p.club} (${p.expiryLabel})`}
                                </span>
                              </span>
                            </div>
                            <div className="iw-mobile-roles-inline">
                              <span className="iw-role-pill is-best" style={{ fontSize: 11 }}>
                                {p.roleFit}
                              </span>
                              <span className="iw-role-pill iw-mobile-wage-inline tabular" style={{ fontSize: 10.5 }}>
                                {wageLabel}
                              </span>
                              {p.engDomestic && (
                                <span className="iw-role-pill" style={{ fontSize: 10.5 }}>
                                  Eng: May 31
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="iw-col-club">
                        {isFree ? (
                          <div>
                            <div style={{ color: "var(--accent-ink)", fontWeight: 600, fontSize: 12.5 }}>
                              Free Agent ({sym}0 Fee)
                            </div>
                            <div style={{ color: "var(--ink-3)", fontSize: 11 }}>Instant Day-1 join</div>
                          </div>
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
                            <span
                              className="iw-role-pill"
                              style={{ fontSize: 11 }}
                              title="English domestic clubs can offer pre-contracts 1 month before expiry (May 31, 2027); non-English clubs on Jan 1, 2027"
                            >
                              Eng Domestic: May 31
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="iw-col-rec-wage tabular" style={{ textAlign: "right", whiteSpace: "nowrap" }}>
                        <div style={{ fontWeight: 600, fontSize: 12.5, color: "var(--ink-1)" }}>{wageLabel}</div>
                        <div style={{ fontSize: 10.5, color: "var(--ink-3)" }}>
                          {isFree ? "Est. wage ask" : "Current club wage"}
                        </div>
                      </td>
                      <td className="iw-col-rec-act" style={{ textAlign: "right", whiteSpace: "nowrap" }}>
                        <button
                          type="button"
                          className={`iw-icon-act ${inCmp ? "is-cmp" : ""}`}
                          data-fm-track="skip"
                          aria-pressed={inCmp}
                          aria-label={inCmp ? `Remove ${p.name} from comparison` : `Compare ${p.name} side-by-side`}
                          title={inCmp ? `Remove ${p.name} from comparison` : `Compare ${p.name} side-by-side`}
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleCompare(p.id);
                          }}
                        >
                          <ScaleIcon />
                        </button>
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
                      (click name to copy · row for scout note)
                    </span>
                  </th>
                  <th className="iw-col-club">FM27 Club</th>
                  <th className="iw-col-roles">Best FM27 Role</th>
                  <th className="iw-col-rec-wage" style={{ textAlign: "right" }}>
                    Est. Fee &amp; {period === "yr" ? "Annual" : "Wage"}
                  </th>
                  <th className="iw-col-rec-act" style={{ textAlign: "right" }}>
                    Act
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredWk.map((p) => {
                  const saved = savedIds.includes(p.id);
                  const inCmp = compareIds.includes(p.id);
                  const isFree = p.club === "Free Agent";
                  const feeText = fmtAskingFeeText(p);
                  const linkedFa = isFree ? FM27_FREE_AGENTS.find((f) => f.id === p.id) : undefined;
                  const wageText = isFree
                    ? linkedFa
                      ? fmtFreeAgentWageText(linkedFa)
                      : fmtSingleWageText(2.5)
                    : p.wageK > 0
                      ? fmtSingleWageText(p.wageK)
                      : "Youth deal";
                  const bench =
                    benchmarkDiv !== "off"
                      ? evaluateRecruitmentBenchmark({
                          ca: p.ca,
                          posStr: p.pos,
                          posSlot: p.posSlot,
                          wageK: p.wageK,
                          isFreeClub: isFree,
                          divisionId: benchmarkDiv
                        })
                      : null;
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
                        {bench && (
                          <div style={{ marginTop: 2 }}>
                            <span
                              className={`iw-role-pill ${bench.beatsMedianCa ? "is-best" : ""}`}
                              style={{ fontSize: 9.5, minHeight: "1.15rem", padding: "0 5px" }}
                              title={bench.caTierLabel}
                            >
                              {bench.shortBadge}
                            </span>
                          </div>
                        )}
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
                                {p.natCode} · {p.age} yrs · {p.pos} · {p.foot}
                                <span className="iw-mobile-club-inline">
                                  {" "}· {isFree ? "Free Agent" : p.club}
                                </span>
                              </span>
                            </div>
                            <div className="iw-mobile-roles-inline">
                              <span className="iw-role-pill is-best" style={{ fontSize: 11 }}>
                                {p.roleFit}
                              </span>
                              <span className="iw-role-pill iw-mobile-wage-inline tabular" style={{ fontSize: 10.5 }}>
                                {feeText}
                                {!isFree && p.wageK > 0 ? ` · ${wageText}` : ""}
                              </span>
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="iw-col-club">
                        {isFree ? (
                          <span style={{ color: "var(--accent-ink)", fontWeight: 600, fontSize: 12.5 }}>
                            Free Agent ({sym}0)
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
                      <td className="iw-col-rec-wage tabular" style={{ textAlign: "right", whiteSpace: "nowrap" }}>
                        <div
                          style={{
                            fontWeight: 600,
                            fontSize: 12.5,
                            color: isFree || p.askMaxM <= 5 ? "var(--accent-ink)" : "var(--ink-1)"
                          }}
                        >
                          {feeText}
                        </div>
                        <div style={{ fontSize: 11, color: "var(--ink-3)" }}>{wageText}</div>
                      </td>
                      <td className="iw-col-rec-act" style={{ textAlign: "right", whiteSpace: "nowrap" }}>
                        <button
                          type="button"
                          className={`iw-icon-act ${inCmp ? "is-cmp" : ""}`}
                          data-fm-track="skip"
                          aria-pressed={inCmp}
                          aria-label={inCmp ? `Remove ${p.name} from comparison` : `Compare ${p.name} side-by-side`}
                          title={inCmp ? `Remove ${p.name} from comparison` : `Compare ${p.name} side-by-side`}
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleCompare(p.id);
                          }}
                        >
                          <ScaleIcon />
                        </button>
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
              setWkSub5M(false);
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
            <table className="iw-clean-table iw-rec-table iw-backroom-table">
              <thead>
                <tr>
                  <th className="iw-col-rec-role">Role</th>
                  <th className="iw-col-coach">
                    Staff Member{" "}
                    <span className="iw-th-hint" style={{ fontWeight: 400, color: "var(--ink-3)" }}>
                      (click name to copy · row for profile)
                    </span>
                  </th>
                  <th className="iw-col-club">FM27 Club</th>
                  <th className="iw-col-roles">Key &amp; Secondary Bands</th>
                  <th className="iw-col-rec-wage" style={{ textAlign: "right" }}>
                    Personality / Stature
                  </th>
                  <th className="iw-col-rec-act" style={{ textAlign: "right" }}>
                    Act
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredBr.map((s) => {
                  const saved = savedIds.includes(s.id);
                  const inCmp = compareIds.includes(s.id);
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
                                {s.prefFormation ? ` · ${s.prefFormation}` : ""}
                                {s.knownRegions ? ` · ${s.knownRegions}` : ""}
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
                              {s.personality && (
                                <span className="iw-role-pill iw-mobile-wage-inline" style={{ fontSize: 10.5 }}>
                                  {s.personality}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="iw-col-club">
                        {s.isFree ? (
                          <div>
                            <div style={{ color: "var(--accent-ink)", fontWeight: 600, fontSize: 12.5 }}>
                              Free Agent
                            </div>
                            <div style={{ color: "var(--ink-3)", fontSize: 11 }}>{sym}0 Compensation</div>
                          </div>
                        ) : (
                          <div>
                            <div style={{ color: "var(--ink-2)", fontSize: 13 }}>
                              {s.club}
                              {s.clubAlias && (
                                <span style={{ color: "var(--ink-4)", fontSize: 11, marginLeft: 4 }}>
                                  ({s.clubAlias})
                                </span>
                              )}
                            </div>
                            <div style={{ color: "var(--ink-3)", fontSize: 11 }}>{s.repAccess}</div>
                          </div>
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
                          <div>
                            <div
                              style={{
                                fontSize: 12,
                                fontWeight: 600,
                                color:
                                  s.personality === "Model Citizen" || s.personality === "Model Professional"
                                    ? "var(--accent-ink)"
                                    : "var(--ink-1)"
                              }}
                            >
                              {s.personality}
                            </div>
                            <div style={{ fontSize: 10.5, color: "var(--ink-3)" }}>{s.repAccess}</div>
                          </div>
                        ) : (
                          <div>
                            <div style={{ fontSize: 12, fontWeight: 500, color: "var(--ink-2)" }}>{s.specialtyTag}</div>
                            <div style={{ fontSize: 10.5, color: "var(--ink-3)" }}>{s.repAccess}</div>
                          </div>
                        )}
                      </td>
                      <td className="iw-col-rec-act" style={{ textAlign: "right", whiteSpace: "nowrap" }}>
                        <button
                          type="button"
                          className={`iw-icon-act ${inCmp ? "is-cmp" : ""}`}
                          data-fm-track="skip"
                          aria-pressed={inCmp}
                          aria-label={inCmp ? `Remove ${s.name} from comparison` : `Compare ${s.name} side-by-side`}
                          title={inCmp ? `Remove ${s.name} from comparison` : `Compare ${s.name} side-by-side`}
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleCompare(s.id);
                          }}
                        >
                          <ScaleIcon />
                        </button>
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
              setBrMidRepOk(false);
              setBrElitePers(false);
              setBrRoamingOnly(false);
              setBrMedSub("all");
              setQ("");
            }}
          />
        ))}

      {/* ── Enriched Scouting Detail Modal on Row Click ── */}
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
          aria-label="Target scouting report"
        >
          <div
            className="iw-mobile-sheet"
            style={{ maxWidth: 492, margin: "auto" }}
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
                        {activeFa.nat} · {activeFa.age} yrs · {activeFa.pos} · {activeFa.foot} Foot
                      </span>
                    </div>
                  </div>
                  <button type="button" className="iw-reset-btn" onClick={() => setActiveFa(null)}>
                    Close ✕
                  </button>
                </div>

                <div className="iw-result-kpi-pair" style={{ marginTop: 10 }}>
                  <div>
                    <div style={{ fontSize: 11, color: "var(--ink-3)" }}>FM27 Ability (Data: 27.1)</div>
                    <div className="tabular" style={{ fontSize: 16, fontWeight: 700, color: "var(--ink-1)" }}>
                      CA {activeFa.ca}{" "}
                      <span style={{ fontSize: 12.5, color: "var(--ink-3)", fontWeight: 500 }}>
                        / PA {activeFa.pa}
                      </span>
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: 11, color: "var(--ink-3)" }}>
                      {activeFa.club === "Free Agent" ? "Est. Wage Demand" : "Current Wage & Expiry"}
                    </div>
                    <div className="tabular" style={{ fontSize: 13.5, fontWeight: 600, color: "var(--accent-ink)" }}>
                      {fmtFreeAgentWageText(activeFa)}
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    padding: "10px 12px",
                    borderRadius: 10,
                    background: "var(--bg-elevated)",
                    border: "1px solid var(--line)",
                    fontSize: 12.5,
                    lineHeight: 1.55,
                    color: "var(--ink-2)"
                  }}
                >
                  <strong style={{ color: "var(--ink-1)" }}>FM27 Scout Report:</strong> {activeFa.scoutNote}
                </div>

                <div style={{ fontSize: 12.5, color: "var(--ink-2)", display: "flex", flexDirection: "column", gap: 5, marginTop: 8 }}>
                  <div>
                    <strong>Contract Status:</strong>{" "}
                    {activeFa.club === "Free Agent"
                      ? `Unattached Free Agent (${sym}0 Transfer Fee)`
                      : `${activeFa.club}${activeFa.clubAlias ? ` (FM27 search: ${activeFa.clubAlias})` : ""} · Ends ${activeFa.expiryLabel}`}
                  </div>
                  <div>
                    <strong>Best FM27 Tactical Role:</strong> {activeFa.roleFit}
                  </div>
                  {activeFa.engDomestic && (
                    <div>
                      <strong>Bosman Window:</strong> Foreign clubs can offer Jan 1, 2027; English clubs wait until May 31, 2027.
                    </div>
                  )}
                </div>

                <div style={{ display: "flex", flexWrap: "wrap", gap: 7, marginTop: 12 }}>
                  <button
                    type="button"
                    className="iw-chip is-active"
                    onClick={() => {
                      copyPlainText(activeFa.name);
                      showToast(`Copied "${activeFa.name}" — paste into FM27 search`);
                    }}
                  >
                    Copy Name for FM Search
                  </button>
                  <button
                    type="button"
                    className="iw-chip"
                    aria-pressed={savedIds.includes(activeFa.id)}
                    onClick={() => toggleSaved(activeFa.id, activeFa.name)}
                  >
                    {savedIds.includes(activeFa.id) ? "✓ Saved" : "Save to Shortlist"}
                  </button>
                  <button
                    type="button"
                    className="iw-chip"
                    onClick={() => {
                      const id = activeFa.id;
                      setActiveFa(null);
                      toggleCompare(id);
                    }}
                  >
                    Compare Side-by-Side
                  </button>
                  <Link
                    href={buildRecruitmentCaHandoffHref(activeFa, benchmarkDiv)}
                    className="iw-chip"
                    style={{ textDecoration: "none" }}
                    title="Open CA & Meta Score Calculator with position, foot, league benchmark & wage demand"
                  >
                    Test Stats in CA &amp; Meta Calc →
                  </Link>
                  <Link
                    href={inferRoleCalcHref(activeFa.pos, activeFa.roleFit, activeFa.name)}
                    className="iw-chip"
                    style={{ textDecoration: "none" }}
                    title="Opens Player Role Fit pre-selected on this role's Key & Preferable template"
                  >
                    {activeFa.roleFit} Role Template →
                  </Link>
                  <Link
                    href="/fm27-personality-calculator"
                    className="iw-chip"
                    style={{ textDecoration: "none" }}
                    title="Open Personality Decoder to check your player's in-game Personality & Media Handling"
                  >
                    Open Personality Decoder →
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
                        {activeWk.nat} · {activeWk.age} yrs · {activeWk.pos} · {activeWk.foot} Foot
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
                    <div style={{ fontSize: 11, color: "var(--ink-3)" }}>Est. Asking Fee &amp; Wage</div>
                    <div className="tabular" style={{ fontSize: 13.5, fontWeight: 600, color: "var(--ink-1)" }}>
                      {fmtAskingFeeText(activeWk)}
                      {activeWk.club !== "Free Agent" && activeWk.wageK > 0
                        ? ` · ${fmtSingleWageText(activeWk.wageK)}`
                        : ""}
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    padding: "10px 12px",
                    borderRadius: 10,
                    background: "var(--bg-elevated)",
                    border: "1px solid var(--line)",
                    fontSize: 12.5,
                    lineHeight: 1.55,
                    color: "var(--ink-2)"
                  }}
                >
                  <strong style={{ color: "var(--ink-1)" }}>FM27 Scout Report:</strong> {activeWk.scoutNote}
                </div>

                <div style={{ fontSize: 12.5, color: "var(--ink-2)", display: "flex", flexDirection: "column", gap: 5, marginTop: 8 }}>
                  <div>
                    <strong>FM27 Start Club:</strong> {activeWk.club}
                    {activeWk.clubAlias ? ` (FM27 search name: ${activeWk.clubAlias})` : ""}
                  </div>
                  <div>
                    <strong>Best FM27 Tactical Role:</strong> {activeWk.roleFit}
                  </div>
                  {activeWk.noteTag && (
                    <div>
                      <strong>Deal Tag:</strong> {activeWk.noteTag}
                    </div>
                  )}
                </div>

                <div style={{ display: "flex", flexWrap: "wrap", gap: 7, marginTop: 12 }}>
                  <button
                    type="button"
                    className="iw-chip is-active"
                    onClick={() => {
                      copyPlainText(activeWk.name);
                      showToast(`Copied "${activeWk.name}" — paste into FM27 search`);
                    }}
                  >
                    Copy Name for FM Search
                  </button>
                  <button
                    type="button"
                    className="iw-chip"
                    aria-pressed={savedIds.includes(activeWk.id)}
                    onClick={() => toggleSaved(activeWk.id, activeWk.name)}
                  >
                    {savedIds.includes(activeWk.id) ? "✓ Saved" : "Save to Shortlist"}
                  </button>
                  <button
                    type="button"
                    className="iw-chip"
                    onClick={() => {
                      const id = activeWk.id;
                      setActiveWk(null);
                      toggleCompare(id);
                    }}
                  >
                    Compare Side-by-Side
                  </button>
                  <Link
                    href={buildRecruitmentCaHandoffHref(activeWk, benchmarkDiv)}
                    className="iw-chip"
                    style={{ textDecoration: "none" }}
                    title="Open CA & Meta Score Calculator with position, foot, league benchmark & wage"
                  >
                    Test Stats in CA &amp; Meta Calc →
                  </Link>
                  <Link
                    href={inferRoleCalcHref(activeWk.pos, activeWk.roleFit, activeWk.name)}
                    className="iw-chip"
                    style={{ textDecoration: "none" }}
                    title="Opens Player Role Fit pre-selected on this role's Key & Preferable template"
                  >
                    {activeWk.roleFit} Role Template →
                  </Link>
                  <Link
                    href="/fm27-personality-calculator"
                    className="iw-chip"
                    style={{ textDecoration: "none" }}
                    title="Open Personality Decoder to check your player's in-game Personality & Media Handling"
                  >
                    Open Personality Decoder →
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

                <div
                  style={{
                    marginTop: 10,
                    padding: "10px 12px",
                    borderRadius: 10,
                    background: "var(--bg-elevated)",
                    border: "1px solid var(--line)",
                    fontSize: 12.5,
                    lineHeight: 1.55,
                    color: "var(--ink-2)"
                  }}
                >
                  <strong style={{ color: "var(--ink-1)" }}>FM27 Deployment Note:</strong> {activeBr.scoutNote}
                </div>

                <div style={{ fontSize: 12.5, color: "var(--ink-2)", display: "flex", flexDirection: "column", gap: 5, marginTop: 8 }}>
                  <div>
                    <strong>FM27 Start Club:</strong>{" "}
                    {activeBr.isFree
                      ? `Free Agent (${sym}0 Compensation)`
                      : `${activeBr.club}${activeBr.clubAlias ? ` (${activeBr.clubAlias})` : ""}`}
                  </div>
                  <div>
                    <strong>Club Stature Fit:</strong> {activeBr.repAccess}
                  </div>
                  {activeBr.personality && (
                    <div>
                      <strong>Academy Intake Personality:</strong> {activeBr.personality}
                    </div>
                  )}
                  {activeBr.prefFormation && (
                    <div>
                      <strong>Preferred Formation:</strong> {activeBr.prefFormation}
                    </div>
                  )}
                  {activeBr.knownRegions && (
                    <div>
                      <strong>Starting Scouting Knowledge:</strong> {activeBr.knownRegions}
                    </div>
                  )}
                </div>

                <div style={{ display: "flex", flexWrap: "wrap", gap: 7, marginTop: 12 }}>
                  <button
                    type="button"
                    className="iw-chip is-active"
                    onClick={() => {
                      copyPlainText(activeBr.name);
                      showToast(`Copied "${activeBr.name}" — paste into FM27 Staff Search`);
                    }}
                  >
                    Copy Name for FM Search
                  </button>
                  <button
                    type="button"
                    className="iw-chip"
                    aria-pressed={savedIds.includes(activeBr.id)}
                    onClick={() => toggleSaved(activeBr.id, activeBr.name)}
                  >
                    {savedIds.includes(activeBr.id) ? "✓ Saved" : "Save to Shortlist"}
                  </button>
                  <Link
                    href={buildBackroomCheckerHref(activeBr)}
                    className="iw-chip"
                    style={{ textDecoration: "none" }}
                  >
                    Evaluate in Hiring Checker →
                  </Link>
                  {activeBr.personalitySlug && (
                    <Link
                      href={`/fm27-personality-calculator#pers=${activeBr.personalitySlug}&age=23plus&real=1`}
                      className="iw-chip"
                      style={{ textDecoration: "none" }}
                    >
                      Decode {activeBr.personality} →
                    </Link>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {compareIds.length > 0 && !compareOpen && (() => {
        const lookupName = (id: string) =>
          mode === "wonderkids"
            ? FM27_WONDERKIDS.find((x) => x.id === id)?.name
            : mode === "freeagents"
              ? FM27_FREE_AGENTS.find((x) => x.id === id)?.name
              : FM27_BACKROOM_STAFF.find((x) => x.id === id)?.name;
        const nameA = lookupName(compareIds[0]);
        const nameB = compareIds[1] ? lookupName(compareIds[1]) : undefined;
        return (
          <div className="iw-compare-dock">
            <span style={{ fontSize: 12.5, color: "var(--ink-2)", display: "inline-flex", alignItems: "center", gap: 7 }}>
              <ScaleIcon />
              {compareIds.length === 1 && nameA ? (
                <span>
                  Selected <strong style={{ color: "var(--ink-1)" }}>{nameA}</strong> — pick one more target to compare
                </span>
              ) : (
                nameA && nameB && (
                  <span>
                    <strong style={{ color: "var(--ink-1)" }}>{nameA}</strong> vs{" "}
                    <strong style={{ color: "var(--ink-1)" }}>{nameB}</strong>
                  </span>
                )
              )}
            </span>
            {compareIds.length === 2 && (
              <button
                type="button"
                className="iw-chip is-active"
                style={{ minHeight: "1.75rem", padding: "0 12px", fontSize: "0.75rem" }}
                onClick={() => setCompareOpen(true)}
              >
                Compare Side-by-Side →
              </button>
            )}
            <button
              type="button"
              className="iw-icon-act"
              style={{ width: 26, height: 26 }}
              aria-label="Clear comparison"
              title="Clear comparison"
              onClick={() => {
                setCompareIds([]);
                setCompareOpen(false);
              }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>
          </div>
        );
      })()}

      {compareOpen && compareIds.length === 2 && (() => {
        const divForCmp: Fm27DivisionId = benchmarkDiv === "off" ? "epl" : benchmarkDiv;
        let titleA = "";
        let titleB = "";
        let subA = "";
        let subB = "";
        let rows: { label: string; valA: string; valB: string; winner: "a" | "b" | "tie" | "none" }[] = [];
        if (mode === "wonderkids") {
          const a = FM27_WONDERKIDS.find((x) => x.id === compareIds[0]);
          const b = FM27_WONDERKIDS.find((x) => x.id === compareIds[1]);
          if (!a || !b) return null;
          titleA = a.name;
          titleB = b.name;
          subA = a.club;
          subB = b.club;
          rows = compareWonderkids(a, b, divForCmp);
        } else if (mode === "freeagents") {
          const a = FM27_FREE_AGENTS.find((x) => x.id === compareIds[0]);
          const b = FM27_FREE_AGENTS.find((x) => x.id === compareIds[1]);
          if (!a || !b) return null;
          titleA = a.name;
          titleB = b.name;
          subA = a.club;
          subB = b.club;
          rows = compareFreeAgents(a, b, divForCmp);
        } else {
          const a = FM27_BACKROOM_STAFF.find((x) => x.id === compareIds[0]);
          const b = FM27_BACKROOM_STAFF.find((x) => x.id === compareIds[1]);
          if (!a || !b) return null;
          titleA = a.name;
          titleB = b.name;
          subA = a.isFree ? "Free Agent" : a.club;
          subB = b.isFree ? "Free Agent" : b.club;
          rows = compareBackroomStaff(a, b);
        }
        return (
          <div
            className="iw-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label="Side-by-side recruitment comparison"
            onClick={() => setCompareOpen(false)}
          >
            <div className="iw-sheet" style={{ maxWidth: 680 }} onClick={(e) => e.stopPropagation()}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, marginBottom: 12 }}>
                <div style={{ fontSize: 16, fontWeight: 600 }}>Side-by-Side Comparison</div>
                <button
                  type="button"
                  className="iw-icon-act"
                  aria-label="Close comparison"
                  title="Close comparison"
                  onClick={() => setCompareOpen(false)}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M18 6 6 18M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <div className="iw-table-wrap">
                <table className="iw-clean-table">
                  <thead>
                    <tr>
                      <th style={{ width: 150 }}>Metric</th>
                      <th>
                        <div style={{ fontSize: 14, fontWeight: 600, color: "var(--ink-1)" }}>{titleA}</div>
                        <div style={{ fontSize: 11.5, color: "var(--ink-3)", fontWeight: 400 }}>{subA}</div>
                      </th>
                      <th>
                        <div style={{ fontSize: 14, fontWeight: 600, color: "var(--ink-1)" }}>{titleB}</div>
                        <div style={{ fontSize: 11.5, color: "var(--ink-3)", fontWeight: 400 }}>{subB}</div>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((row) => (
                      <tr key={row.label}>
                        <td style={{ color: "var(--ink-2)", fontWeight: 500 }}>{row.label}</td>
                        <td>
                          <span
                            className="tabular"
                            style={{
                              fontWeight: row.winner === "a" ? 700 : 500,
                              color: row.winner === "a" ? "var(--accent-ink)" : "var(--ink-1)"
                            }}
                          >
                            {row.valA}
                          </span>
                        </td>
                        <td>
                          <span
                            className="tabular"
                            style={{
                              fontWeight: row.winner === "b" ? 700 : 500,
                              color: row.winner === "b" ? "var(--accent-ink)" : "var(--ink-1)"
                            }}
                          >
                            {row.valB}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );
      })()}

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
