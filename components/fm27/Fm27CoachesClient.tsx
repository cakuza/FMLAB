"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { FM27_RAW_PAYLOAD, type RawRoleKey } from "@/lib/fm27StaffData";
import {
  FM27_BACKROOM_STAFF,
  FM27_FREE_AGENTS,
  FM27_WONDERKIDS
} from "@/lib/fm27RecruitmentData";
import { FM27_SAVE_CLUBS } from "@/lib/fm27ClubPlannerData";
import {
  buildShortlistCsv,
  computeShortlistBudgetSummary,
  encodeShortlistShareHash,
  parseShortlistShareHash
} from "@/lib/fm27ShortlistPlan";
import { Fm27Flag, Fm27Stars } from "./Fm27Flag";
import {
  copyPlainText,
  Fm27Shell,
  safeReadPrefs,
  safeReadRecSaved,
  safeReadShortlist,
  safeWritePrefs,
  safeWriteRecSaved,
  safeWriteShortlist
} from "./Fm27Shell";

const NATIONAL_TEAMS = new Set([
  "Brazil",
  "England",
  "U.S.A.",
  "Argentina",
  "Morocco",
  "Paraguay",
  "Algeria",
  "Mexico",
  "Venezuela",
  "Norway",
  "Slovenia",
  "Portugal"
]);
const CAT_ORDER: RawRoleKey[] = [
  "def_tac",
  "def_tech",
  "poss_tac",
  "poss_tech",
  "att_tac",
  "att_tech",
  "gk",
  "fitness",
  "set_pieces"
];

const CAT_LABELS: Record<RawRoleKey, string> = {
  def_tac: "Def · Tactical",
  def_tech: "Def · Technical",
  poss_tac: "Poss · Tactical",
  poss_tech: "Poss · Technical",
  att_tac: "Att · Tactical",
  att_tech: "Att · Technical",
  gk: "Goalkeeping",
  fitness: "Fitness",
  set_pieces: "Set Pieces"
};

const CALC_MAP: Record<RawRoleKey, string> = {
  att_tac: "attackingTactical",
  att_tech: "attackingTechnical",
  def_tac: "defendingTactical",
  def_tech: "defendingTechnical",
  poss_tac: "possessionTactical",
  poss_tech: "possessionTechnical",
  gk: "goalkeeping",
  fitness: "fitness",
  set_pieces: "setPieces"
};

const ATTR_NAMES = [
  "Attacking",
  "Defending",
  "Fitness",
  "Goalkeeping",
  "Possession",
  "Set Pieces",
  "Tactical",
  "Technical",
  "Authority",
  "Determination",
  "Motivating",
  "Tactical Knowledge"
];

type ZoneFilterId = "all" | "def" | "poss" | "att" | "fitness" | "gk" | "set_pieces";

const ZONES: {
  id: ZoneFilterId;
  name: string;
  sub: string;
  cats: RawRoleKey[] | null;
}[] = [
  { id: "all", name: "All Roles", sub: "Best area", cats: null },
  { id: "def", name: "Defending", sub: "Shape & marking", cats: ["def_tac", "def_tech"] },
  { id: "poss", name: "Possession", sub: "Press & control", cats: ["poss_tac", "poss_tech"] },
  { id: "att", name: "Attacking", sub: "Final third & finishing", cats: ["att_tac", "att_tech"] },
  { id: "fitness", name: "Fitness", sub: "Speed & stamina", cats: ["fitness"] },
  { id: "gk", name: "Goalkeeping", sub: "Shot stopping", cats: ["gk"] },
  { id: "set_pieces", name: "Set Pieces", sub: "Corners & free kicks", cats: ["set_pieces"] }
];

interface StaffRecord {
  id: string;
  name: string;
  age: number;
  club: string;
  isFree: boolean;
  wageK: number;
  natCode: string;
  nat: string;
  roles: Partial<Record<RawRoleKey, number>>;
  r9: Record<RawRoleKey, number> | null;
  a12: number[] | null;
  roleCount: number;
  maxStars: number;
  bestCat: RawRoleKey;
  bestCatLabel: string;
  job: string;
  signable: boolean;
  isLegend: boolean;
  tier: string;
  eraClubs: string;
  honours: string;
}

const COACHES: StaffRecord[] = FM27_RAW_PAYLOAD.coaches.map((c) => {
  const entries = Object.entries(c.r) as [RawRoleKey, number][];
  const bestEntry = [...entries].sort((a, b) => b[1] - a[1])[0];
  const keys = entries.map(([k]) => k);
  let job = "Coach";
  if (keys.length === 1 && keys[0] === "gk") job = "GK Coach";
  else if (keys.length === 1 && keys[0] === "fitness") job = "Fitness Coach";
  else if (keys.length === 1 && keys[0] === "set_pieces") job = "Set Piece Coach";

  return {
    id: c.id,
    name: c.n,
    age: c.a,
    club: c.c,
    isFree: c.c === "Free Agent",
    wageK: c.w,
    natCode: c.nc,
    nat: c.na,
    roles: c.r,
    r9: c.r9 || null,
    a12: c.a12 || null,
    roleCount: keys.length,
    maxStars: bestEntry[1],
    bestCat: bestEntry[0],
    bestCatLabel: CAT_LABELS[bestEntry[0]],
    job,
    signable: true,
    isLegend: Boolean(c.st),
    tier: c.st || "",
    eraClubs: c.er || "",
    honours: c.ho || ""
  };
});

const LEGENDS: StaffRecord[] = [
  ...COACHES.filter((c) => c.isLegend),
  ...FM27_RAW_PAYLOAD.extraIcons.map((x) => ({
    id: x.id,
    name: x.n,
    age: x.a,
    club: x.c,
    isFree: x.c === "Free Agent",
    wageK: x.w,
    natCode: x.nc,
    nat: x.na,
    roles: Object.fromEntries(
      (Object.entries(x.r9) as [RawRoleKey, number][]).filter(([, v]) => v >= 3.5)
    ),
    r9: x.r9,
    a12: x.a12,
    roleCount: Object.values(x.r9).filter((v) => v >= 4.0).length,
    maxStars: x.ms,
    bestCat: x.bc,
    bestCatLabel: CAT_LABELS[x.bc] || "Attacking",
    job: x.job,
    signable: Boolean(x.sig),
    isLegend: true,
    tier: x.st || "star",
    eraClubs: x.er || "",
    honours: x.ho || ""
  }))
];

const BY_ID = new Map<string, StaffRecord>();
COACHES.forEach((c) => BY_ID.set(c.id, c));
LEGENDS.forEach((l) => {
  if (!BY_ID.has(l.id)) BY_ID.set(l.id, l);
});

function wordBand(n: number): string {
  if (n >= 20) return "Elite";
  if (n >= 18) return "Outstanding";
  if (n >= 15) return "Very Good";
  if (n >= 12) return "Good";
  if (n >= 10) return "Average";
  if (n >= 7) return "Competent";
  if (n >= 4) return "Reasonable";
  return "Unsuited";
}

function initials(name: string): string {
  const p = name.trim().split(/\s+/);
  return (p.length === 1 ? p[0].slice(0, 2) : p[0][0] + p[p.length - 1][0]).toUpperCase();
}

function ZoneSvg({ id }: { id: ZoneFilterId }) {
  if (id === "all")
    return (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
        <rect x="3" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="3" y="14" width="7" height="7" rx="1" />
        <rect x="14" y="14" width="7" height="7" rx="1" />
      </svg>
    );
  if (id === "def")
    return (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      </svg>
    );
  if (id === "poss")
    return (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
        <circle cx="12" cy="12" r="9" />
        <circle cx="12" cy="12" r="3" />
      </svg>
    );
  if (id === "att")
    return (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
        <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
      </svg>
    );
  if (id === "fitness")
    return (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
        <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
      </svg>
    );
  if (id === "gk")
    return (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="M7 19v-6h10v6" />
      </svg>
    );
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
      <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" />
      <line x1="4" y1="22" x2="4" y2="15" />
    </svg>
  );
}

const ScaleIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
    <path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z" />
    <path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z" />
    <path d="M7 21h10" />
    <path d="M12 3v18" />
    <path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2" />
  </svg>
);

const INITIAL_VISIBLE_COACHES = 60;

export function Fm27CoachesClient({
  initialMode,
  h1Title,
  seoFooter
}: {
  initialMode: "coaches" | "legends";
  h1Title: string;
  seoFooter: React.ReactNode;
}) {
  const [viewTab, setViewTab] = useState<"coaches" | "legends" | "shortlist">(initialMode);
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [period, setPeriod] = useState<"wk" | "yr">("wk");
  const [curr, setCurr] = useState<"GBP" | "EUR">("GBP");
  const [zone, setZone] = useState<ZoneFilterId>("all");
  const [subStyle, setSubStyle] = useState<"both" | "tac" | "tech">("both");
  const [freeOnly, setFreeOnly] = useState(false);
  const [multiOnly, setMultiOnly] = useState(false);
  const [safe55, setSafe55] = useState(false);
  const [minStars, setMinStars] = useState<number>(0);
  const [lsub, setLsub] = useState<"pitch" | "free" | "icons" | "all">("pitch");
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<"stars_desc" | "wage_asc" | "wage_desc" | "age_asc">("stars_desc");
  const [shortlist, setShortlist] = useState<string[]>([]);
  const [recSavedIds, setRecSavedIds] = useState<string[]>([]);
  const [planClubId, setPlanClubId] = useState<string>("");
  const [sharedPlan, setSharedPlan] = useState<{ coachIds: string[]; recIds: string[] } | null>(null);
  const [expandedRows, setExpandedRows] = useState<Record<string, boolean>>({});
  const [showAllRows, setShowAllRows] = useState<boolean>(false);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);
  const [modalId, setModalId] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = (msg: string) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToastMsg(msg);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMsg(null);
      toastTimerRef.current = null;
    }, 2000);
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
      setShortlist(safeReadShortlist().filter((id) => BY_ID.has(id)));
      setRecSavedIds(safeReadRecSaved());
    };
    const applyHash = (rawHash?: string) => {
      try {
        const h = (typeof rawHash === "string" ? rawHash : window.location.hash || "").replace(/^#/, "");
        if (h === "shortlist") {
          setViewTab("shortlist");
          setSharedPlan(null);
        } else if (h.startsWith("shortlist&")) {
          const parsed = parseShortlistShareHash(h);
          setViewTab("shortlist");
          if (parsed.clubId) setPlanClubId(parsed.clubId);
          setSharedPlan(
            parsed.isSharedPlan
              ? { coachIds: parsed.coachIds, recIds: parsed.recIds }
              : null
          );
        } else if (h === "") {
          setViewTab(initialMode);
        } else if (h.includes("zone=") || h.includes("q=")) {
          setViewTab(initialMode);
          const hp = new URLSearchParams(h);
          const zp = hp.get("zone") as ZoneFilterId | null;
          const sp = hp.get("style");
          const qp = hp.get("q");
          if (zp && ZONES.some((z) => z.id === zp)) setZone(zp);
          if (sp === "tac" || sp === "tech") setSubStyle(sp);
          if (qp) setQ(qp);
        }
      } catch {
        // ignore
      }
    };
    const onCmdk = (ev: Event) => {
      const d = (ev as CustomEvent).detail;
      const hashStr = typeof d === "string" ? d.split("#")[1] || "" : d?.hash || "";
      applyHash(hashStr);
    };
    const onHashChange = () => applyHash();

    syncPrefs();
    syncSaved();
    applyHash();
    window.addEventListener("hashchange", onHashChange);
    window.addEventListener("fmwb-cmdk-jump", onCmdk as EventListener);
    window.addEventListener("fmwb-prefs-sync", syncPrefs);
    window.addEventListener("fmwb-shortlist-sync", syncSaved);
    return () => {
      window.removeEventListener("hashchange", onHashChange);
      window.removeEventListener("fmwb-cmdk-jump", onCmdk as EventListener);
      window.removeEventListener("fmwb-prefs-sync", syncPrefs);
      window.removeEventListener("fmwb-shortlist-sync", syncSaved);
    };
  }, [initialMode]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setModalId(null);
        setCompareOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const fmtWage = (wageK: number, isFree: boolean, club?: string) => {
    if (isFree) {
      return <span style={{ color: "var(--accent-ink)", fontWeight: 600, fontSize: 12.5 }}>Free</span>;
    }
    if (!wageK || wageK <= 0) {
      if (club && NATIONAL_TEAMS.has(club)) {
        return <span style={{ color: "var(--ink-3)", fontSize: 11.5 }}>Nat. Team</span>;
      }
      return <span style={{ color: "var(--ink-4)" }}>—</span>;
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
      const exact = Math.round(w * 100) * 10;
      return (
        <span className="tabular" style={{ fontWeight: 600 }}>
          {sym}
          {exact}
          <span style={{ color: "var(--ink-3)", fontSize: 11, fontWeight: 400 }}>/wk</span>
        </span>
      );
    }
    const numStr =
      w >= 20 ? w.toFixed(1).replace(/\.0$/, "") : w.toFixed(2).replace(/\.00$/, "");
    return (
      <span className="tabular" style={{ fontWeight: 600 }}>
        {sym}
        {numStr}k
        <span style={{ color: "var(--ink-3)", fontSize: 11, fontWeight: 400 }}>/wk</span>
      </span>
    );
  };

  const activeCatsForZone = (): RawRoleKey[] | null => {
    if (zone === "all") return null;
    const z = ZONES.find((x) => x.id === zone);
    if (!z || !z.cats) return null;
    if (["def", "poss", "att"].includes(zone) && subStyle !== "both") {
      return [subStyle === "tac" ? z.cats[0] : z.cats[1]];
    }
    return z.cats;
  };

  const scoreForItem = (item: StaffRecord): number => {
    if (viewTab === "shortlist") return item.maxStars;
    const cats = activeCatsForZone();
    if (!cats) return item.maxStars;
    const m = item.r9 || item.roles || {};
    return Math.max(...cats.map((k) => m[k] || 0));
  };

  const isSharedPreview = viewTab === "shortlist" && sharedPlan !== null;

  const toggleShortlist = (id: string) => {
    const item = BY_ID.get(id);
    if (isSharedPreview && sharedPlan) {
      const nextCoachIds = sharedPlan.coachIds.filter((x) => x !== id);
      if (nextCoachIds.length === 0 && sharedPlan.recIds.length === 0) {
        setSharedPlan(null);
        try {
          window.history.replaceState(null, "", "#shortlist");
        } catch {
          // ignore
        }
      } else {
        setSharedPlan({ ...sharedPlan, coachIds: nextCoachIds });
      }
      showToast(`Removed ${item?.name ?? "coach"} from shared preview`);
      return;
    }
    const exists = shortlist.includes(id);
    const next = exists ? shortlist.filter((x) => x !== id) : [...shortlist, id];
    setShortlist(next);
    safeWriteShortlist(next);
    if (item) {
      showToast(exists ? `Removed ${item.name} from Shortlist` : `Saved ${item.name} to Shortlist`);
    }
  };

  const toggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      const next = prev.length >= 2 ? [prev[1], id] : [...prev, id];
      if (next.length === 2) setCompareOpen(true);
      return next;
    });
  };

  const isLegends = viewTab === "legends";

  const activeShortlistCoaches =
    viewTab === "shortlist" && sharedPlan ? sharedPlan.coachIds : shortlist;
  const activeShortlistRecIds =
    viewTab === "shortlist" && sharedPlan ? sharedPlan.recIds : recSavedIds;

  const filteredCoaches = useMemo(() => {
    const isShortlistView = viewTab === "shortlist";
    const pool = isShortlistView
      ? activeShortlistCoaches.map((id) => BY_ID.get(id)).filter((x): x is StaffRecord => Boolean(x))
      : COACHES;
    const cats = isShortlistView ? null : activeCatsForZone();
    const qLow = q.trim().toLowerCase();

    return pool
      .filter((c) => {
        if (!isShortlistView) {
          if (cats && Math.max(...cats.map((k) => (c.roles && c.roles[k]) || 0)) < 4.0) return false;
          if (freeOnly && !c.isFree) return false;
          if (multiOnly && c.roleCount < 3) return false;
          if (safe55 && c.age >= 55) return false;
          if (minStars > 0 && scoreForItem(c) < minStars) return false;
        }
        if (qLow) {
          const hay = `${c.name} ${c.club} ${c.nat} ${c.natCode} ${c.eraClubs || ""}`.toLowerCase();
          if (!hay.includes(qLow)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sort === "stars_desc") {
          const d = scoreForItem(b) - scoreForItem(a);
          if (d !== 0) return d;
          if (b.roleCount !== a.roleCount) return b.roleCount - a.roleCount;
          return (a.wageK || 0) - (b.wageK || 0);
        }
        if (sort === "wage_asc") {
          const wa = a.isFree ? -1 : a.wageK > 0 ? a.wageK : 9999;
          const wb = b.isFree ? -1 : b.wageK > 0 ? b.wageK : 9999;
          return wa !== wb ? wa - wb : scoreForItem(b) - scoreForItem(a);
        }
        if (sort === "wage_desc") {
          return (b.isFree ? 0 : b.wageK) - (a.isFree ? 0 : a.wageK);
        }
        return a.age - b.age;
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewTab, activeShortlistCoaches, zone, subStyle, freeOnly, multiOnly, safe55, minStars, q, sort]);

  const filteredLegends = useMemo(() => {
    const cats = activeCatsForZone();
    const qLow = q.trim().toLowerCase();
    return LEGENDS.filter((l) => {
      if (lsub === "pitch" && !l.signable) return false;
      if (lsub === "free" && !(l.signable && l.isFree)) return false;
      if (lsub === "icons" && l.signable) return false;
      if (cats) {
        const m = l.r9 || l.roles || {};
        if (Math.max(...cats.map((k) => m[k] || 0)) < 3.0) return false;
      }
      if (qLow) {
        const hay = `${l.name} ${l.club} ${l.nat} ${l.job} ${l.eraClubs} ${l.honours}`.toLowerCase();
        if (!hay.includes(qLow)) return false;
      }
      return true;
    }).sort((a, b) => {
      if (sort === "stars_desc") {
        if (a.signable !== b.signable) return a.signable ? -1 : 1;
        const d = scoreForItem(b) - scoreForItem(a);
        if (d !== 0) return d;
        if ((a.tier === "legend") !== (b.tier === "legend")) return a.tier === "legend" ? -1 : 1;
        return (b.roleCount || 0) - (a.roleCount || 0);
      }
      if (sort === "wage_asc") {
        const wa = a.isFree ? -1 : a.wageK > 0 ? a.wageK : 9999;
        const wb = b.isFree ? -1 : b.wageK > 0 ? b.wageK : 9999;
        return wa !== wb ? wa - wb : scoreForItem(b) - scoreForItem(a);
      }
      if (sort === "wage_desc") {
        return (b.isFree ? 0 : b.wageK) - (a.isFree ? 0 : a.wageK);
      }
      return a.age - b.age;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lsub, zone, subStyle, q, sort]);

  const modalCoach = modalId ? BY_ID.get(modalId) ?? null : null;
  const cmpA = compareIds[0] ? BY_ID.get(compareIds[0]) ?? null : null;
  const cmpB = compareIds[1] ? BY_ID.get(compareIds[1]) ?? null : null;

  const displayedHeading =
    viewTab === "shortlist"
      ? "FM27 Saved Shortlist"
      : viewTab === "legends"
        ? "FM27 Football Legends"
        : h1Title;

  const baseForCounts = isLegends
    ? lsub === "pitch"
      ? LEGENDS.filter((l) => l.signable)
      : lsub === "free"
        ? LEGENDS.filter((l) => l.signable && l.isFree)
        : lsub === "icons"
          ? LEGENDS.filter((l) => !l.signable)
          : LEGENDS
    : viewTab === "shortlist"
      ? activeShortlistCoaches.map((id) => BY_ID.get(id)).filter((x): x is StaffRecord => Boolean(x))
      : COACHES;

  const savedRecItems = useMemo(() => {
    const seen = new Set<string>();
    const out: {
      id: string;
      kind: "Free Agent / Bosman" | "Wonderkid" | "Backroom Staff";
      name: string;
      natCode: string;
      sub: string;
      club: string;
      badge: string;
      href: string;
    }[] = [];
    const symShort = curr === "EUR" ? "€" : "£";
    const rateShort = curr === "EUR" ? 1.17 : 1;
    const fmtFeeCompact = (minM: number, maxM: number) => {
      if (maxM <= 0) return `${symShort}0`;
      const lo = Math.round(minM * rateShort * 10) / 10;
      const hi = Math.round(maxM * rateShort * 10) / 10;
      return lo === hi ? `~${symShort}${hi}M` : `${symShort}${lo}–${hi}M`;
    };
    const fmtWageCompact = (k: number) => {
      if (k <= 0) return "";
      if (period === "yr") {
        const y = k * 52 * rateShort;
        return y >= 1000 ? `${symShort}${(y / 1000).toFixed(1)}M/yr` : `${symShort}${Math.round(y)}k/yr`;
      }
      const w = k * rateShort;
      return w < 1 ? `${symShort}${Math.round(w * 1000)}/wk` : `${symShort}${Math.round(w * 10) / 10}k/wk`;
    };

    for (const id of activeShortlistRecIds) {
      if (seen.has(id)) continue;
      const wk = FM27_WONDERKIDS.find((x) => x.id === id);
      if (wk) {
        seen.add(id);
        const feeTag = wk.club === "Free Agent" ? `${symShort}0 Free` : `Est. ${fmtFeeCompact(wk.askMinM, wk.askMaxM)}`;
        out.push({
          id,
          kind: "Wonderkid",
          name: wk.name,
          natCode: wk.natCode,
          sub: `${wk.age} yrs · ${wk.pos} · ${wk.roleFit} · ${feeTag}`,
          club: wk.club,
          badge: `CA ${wk.ca} → PA ${wk.pa}`,
          href: `/fm27-wonderkids#q=${encodeURIComponent(wk.name)}`
        });
        continue;
      }
      const fa = FM27_FREE_AGENTS.find((x) => x.id === id);
      if (fa) {
        seen.add(id);
        const wTag =
          fa.club === "Free Agent" && fa.estWageMinK && fa.estWageMaxK
            ? `~${fmtWageCompact(fa.estWageMinK)}–${fmtWageCompact(fa.estWageMaxK)}`
            : fa.wageK > 0
              ? fmtWageCompact(fa.wageK)
              : "";
        out.push({
          id,
          kind: "Free Agent / Bosman",
          name: fa.name,
          natCode: fa.natCode,
          sub: `${fa.age} yrs · ${fa.pos} · ${fa.roleFit}${wTag ? ` · ${wTag}` : ""}`,
          club: fa.club === "Free Agent" ? "Free Agent" : `${fa.club} (${fa.expiryLabel})`,
          badge: `CA ${fa.ca} / PA ${fa.pa}`,
          href: `/fm27-best-free-agents#q=${encodeURIComponent(fa.name)}`
        });
        continue;
      }
      const br = FM27_BACKROOM_STAFF.find((x) => x.id === id);
      if (br) {
        seen.add(id);
        out.push({
          id,
          kind: "Backroom Staff",
          name: br.name,
          natCode: br.natCode,
          sub: `${br.roleLabel} · ${br.keyBands.map((b) => `${b.shortLabel}: ${b.band}`).join(" · ")}`,
          club: br.isFree ? "Free Agent" : br.club,
          badge: br.personality || br.roleLabel,
          href: `/fm27-best-hoyd-scouts-physios#q=${encodeURIComponent(br.name)}`
        });
      }
    }
    return out;
  }, [activeShortlistRecIds, curr, period]);

  const budgetSummary = useMemo(
    () =>
      computeShortlistBudgetSummary({
        coachIds: activeShortlistCoaches,
        recIds: activeShortlistRecIds,
        clubId: planClubId || null
      }),
    [activeShortlistCoaches, activeShortlistRecIds, planClubId]
  );

  const mergeSharedPlan = () => {
    if (!sharedPlan) return;
    const nextCoaches = Array.from(new Set([...shortlist, ...sharedPlan.coachIds]));
    const nextRecs = Array.from(new Set([...recSavedIds, ...sharedPlan.recIds]));
    setShortlist(nextCoaches);
    setRecSavedIds(nextRecs);
    safeWriteShortlist(nextCoaches);
    safeWriteRecSaved(nextRecs);
    setSharedPlan(null);
    try {
      window.history.replaceState(null, "", "#shortlist");
    } catch {
      // ignore
    }
    showToast("Merged shared shortlist into your saved list");
  };

  const shareShortlistLink = () => {
    const hash = encodeShortlistShareHash({
      coachIds: activeShortlistCoaches,
      recIds: activeShortlistRecIds,
      clubId: planClubId || null
    });
    const url = `https://www.fmworkbench.com/fm27-best-coaches#${hash}`;
    copyPlainText(url);
    showToast("Copied shareable shortlist link");
  };

  const downloadShortlistCsv = () => {
    const csv = buildShortlistCsv({
      coachIds: activeShortlistCoaches,
      recIds: activeShortlistRecIds,
      curr,
      period
    });
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "fm27-shortlist-plan.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast(`Exported ${budgetSummary.totalTargets} shortlisted targets as CSV`);
  };

  const removeRecSavedItem = (id: string, name: string) => {
    if (isSharedPreview && sharedPlan) {
      const nextRecIds = sharedPlan.recIds.filter((x) => x !== id);
      if (sharedPlan.coachIds.length === 0 && nextRecIds.length === 0) {
        setSharedPlan(null);
        try {
          window.history.replaceState(null, "", "#shortlist");
        } catch {
          // ignore
        }
      } else {
        setSharedPlan({ ...sharedPlan, recIds: nextRecIds });
      }
      showToast(`Removed "${name}" from shared preview`);
      return;
    }
    const next = recSavedIds.filter((x) => x !== id);
    setRecSavedIds(next);
    safeWriteRecSaved(next);
    showToast(`Removed "${name}" from Saved Shortlist`);
  };

  const filteredSavedRecItems = useMemo(() => {
    const qLow = q.trim().toLowerCase();
    if (!qLow) return savedRecItems;
    return savedRecItems.filter((it) =>
      `${it.name} ${it.club} ${it.sub} ${it.kind} ${it.badge}`.toLowerCase().includes(qLow)
    );
  }, [savedRecItems, q]);

  const ownValidRecCount = useMemo(() => {
    const seen = new Set<string>();
    let n = 0;
    for (const id of recSavedIds) {
      if (seen.has(id)) continue;
      if (
        FM27_WONDERKIDS.some((x) => x.id === id) ||
        FM27_FREE_AGENTS.some((x) => x.id === id) ||
        FM27_BACKROOM_STAFF.some((x) => x.id === id)
      ) {
        seen.add(id);
        n += 1;
      }
    }
    return n;
  }, [recSavedIds]);

  const ownTotalSavedCount = shortlist.length + ownValidRecCount;
  const displayedShortlistCount = activeShortlistCoaches.length + savedRecItems.length;
  const copyCount = isSharedPreview ? displayedShortlistCount : ownTotalSavedCount;

  const hasActiveCoachFilter =
    viewTab === "shortlist" ||
    q.trim().length > 0 ||
    zone !== "all" ||
    freeOnly ||
    multiOnly ||
    safe55 ||
    minStars > 0;
  const visibleCoaches =
    showAllRows || hasActiveCoachFilter
      ? filteredCoaches
      : filteredCoaches.slice(0, INITIAL_VISIBLE_COACHES);

  return (
    <Fm27Shell
      activeNav={viewTab}
      shortlistCountOverride={ownTotalSavedCount}
      onSelectShortlistTab={() => {
        const nextTab = viewTab === "shortlist" ? initialMode : "shortlist";
        if (nextTab === "shortlist") setQ("");
        setSharedPlan(null);
        setViewTab(nextTab);
        try {
          window.history.replaceState(
            null,
            "",
            nextTab === "shortlist" ? `${window.location.pathname}#shortlist` : window.location.pathname
          );
        } catch {
          // ignore
        }
      }}
      onSelectPrimaryNav={(target) => {
        if (target === initialMode && viewTab === "shortlist") {
          setSharedPlan(null);
          setViewTab(initialMode);
          try {
            window.history.replaceState(null, "", window.location.pathname);
          } catch {
            // ignore
          }
        }
      }}
      theme={theme}
      seoFooter={viewTab === "shortlist" ? null : seoFooter}
    >
      <header className="iw-top-bar">
        <div className="iw-h1-wrap">
          <h1 className="iw-h1">{displayedHeading}</h1>
          <span className="iw-h1-sub tabular">
            {viewTab === "shortlist"
              ? isSharedPreview
                ? `${displayedShortlistCount} shared ${displayedShortlistCount === 1 ? "target" : "targets"} (${activeShortlistCoaches.length} ${activeShortlistCoaches.length === 1 ? "coach" : "coaches"} · ${savedRecItems.length} ${savedRecItems.length === 1 ? "player / staff" : "players & backroom staff"} · preview only — your saved list is untouched)`
                : `${ownTotalSavedCount} saved ${ownTotalSavedCount === 1 ? "target" : "targets"} (${shortlist.length} ${shortlist.length === 1 ? "coach" : "coaches"} · ${savedRecItems.length} ${savedRecItems.length === 1 ? "player / staff" : "players & backroom staff"} · stored in this browser)`
              : isLegends
                ? `${filteredLegends.length} ${lsub === "pitch" ? (filteredLegends.length === 1 ? "signable legend coach" : "signable legend coaches") : (filteredLegends.length === 1 ? "football legend" : "football legends")} · Data: 27.1`
                : `${filteredCoaches.length} ${filteredCoaches.length === 1 ? "specialist" : "specialists"} · Data: 27.1`}
          </span>
        </div>

        <div className="iw-pill-toggles">
          <button
            type="button"
            className="iw-chip"
            onClick={() => {
              if (copyCount === 0) {
                showToast("Shortlist is empty — bookmark any coach, player, or staff target first");
                return;
              }
              const sourceCoaches = isSharedPreview ? activeShortlistCoaches : shortlist;
              const coachLines = sourceCoaches
                .map((id) => {
                  const it = BY_ID.get(id);
                  return it
                    ? `[Coach] ${it.name} (${it.natCode}, ${it.age}) — ${it.maxStars.toFixed(1)}★ ${it.bestCatLabel} — ${it.club}`
                    : "";
                })
                .filter(Boolean);
              const recLines = savedRecItems.map(
                (r) => `[${r.kind}] ${r.name} — ${r.badge} — ${r.club} (${r.sub})`
              );
              const allLines = [...coachLines, ...recLines];
              copyPlainText(allLines.join("\n"));
              showToast(`Copied ${allLines.length} shortlisted FM27 targets`);
            }}
          >
            <span>Copy Shortlist</span>
            <strong className="tabular" style={{ color: "var(--accent-ink)" }}>
              {copyCount}
            </strong>
          </button>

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

      {viewTab !== "shortlist" && (
        <section aria-label="Training area filters">
          <div className="iw-zones-7">
            {ZONES.map((z) => {
              const minTh = isLegends ? 3.0 : 4.0;
              const cnt =
                z.id === "all"
                  ? baseForCounts.length
                  : baseForCounts.filter((c) => {
                      const m = c.r9 || c.roles || {};
                      return z.cats!.some((k) => (m[k] || 0) >= minTh);
                    }).length;
              return (
                <button
                  key={z.id}
                  type="button"
                  className={`iw-zone-tile ${zone === z.id ? "is-active" : ""}`}
                  onClick={() => {
                    setZone(z.id);
                    setSubStyle("both");
                  }}
                >
                  <div className="iw-zone-top">
                    <span className="iw-zone-icon">
                      <ZoneSvg id={z.id} />
                    </span>
                    <span className="iw-zone-cnt tabular">{cnt}</span>
                  </div>
                  <div>
                    <div className="iw-zone-name">{z.name}</div>
                    <div className="iw-zone-sub">{z.sub}</div>
                  </div>
                </button>
              );
            })}
          </div>

          {["def", "poss", "att"].includes(zone) && (
            <div className="iw-style-subbar">
              <span className="iw-style-subbar-lbl">
                {ZONES.find((x) => x.id === zone)?.name} focus:
              </span>
              <button
                type="button"
                className={`iw-style-pill ${subStyle === "both" ? "is-active" : ""}`}
                onClick={() => setSubStyle("both")}
              >
                Both (Tactical &amp; Technical)
              </button>
              <button
                type="button"
                className={`iw-style-pill ${subStyle === "tac" ? "is-active" : ""}`}
                onClick={() => setSubStyle("tac")}
              >
                Tactical only
              </button>
              <button
                type="button"
                className={`iw-style-pill ${subStyle === "tech" ? "is-active" : ""}`}
                onClick={() => setSubStyle("tech")}
              >
                Technical only
              </button>
            </div>
          )}
        </section>
      )}

      <section className="iw-smart-bar">
        {viewTab === "shortlist" ? (
          <div className="iw-chips">
            <span className="iw-chip is-active">
              <span>{isSharedPreview ? "Shared Preview Targets" : "All Saved Targets"}</span>
              <span className="tabular">{copyCount}</span>
            </span>
            {initialMode === "coaches" ? (
              <button
                type="button"
                className="iw-chip"
                onClick={() => {
                  setSharedPlan(null);
                  setViewTab("coaches");
                  try {
                    window.history.replaceState(null, "", window.location.pathname);
                  } catch {
                    // ignore
                  }
                }}
              >
                <span>Browse 321 Coaches →</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  className="iw-chip"
                  onClick={() => {
                    setViewTab("legends");
                    try {
                      window.history.replaceState(null, "", window.location.pathname);
                    } catch {
                      // ignore
                    }
                  }}
                >
                  <span>← Back to 32 Legends</span>
                </button>
                <Link href="/fm27-best-coaches" className="iw-chip" style={{ textDecoration: "none" }}>
                  <span>Browse 321 Coaches →</span>
                </Link>
              </>
            )}
            {!isSharedPreview && shortlist.length > 0 && (
              <Link href="/fm27-staff-optimizer" className="iw-chip is-active" style={{ textDecoration: "none" }}>
                <span>Auto-Assign {shortlist.length} Saved {shortlist.length === 1 ? "Coach" : "Coaches"} →</span>
              </Link>
            )}
            <Link href="/fm27-wonderkids" className="iw-chip" style={{ textDecoration: "none" }}>
              <span>Wonderkids (91) →</span>
            </Link>
            <Link href="/fm27-best-free-agents" className="iw-chip" style={{ textDecoration: "none" }}>
              <span>Free Agents ({FM27_FREE_AGENTS.length}) →</span>
            </Link>
            {!isSharedPreview && ownTotalSavedCount > 0 && (
              <button
                type="button"
                className="iw-reset-btn"
                onClick={() => {
                  setShortlist([]);
                  setRecSavedIds([]);
                  safeWriteShortlist([]);
                  safeWriteRecSaved([]);
                  showToast("Cleared all saved shortlist targets");
                }}
              >
                Clear All Saved ✕
              </button>
            )}
          </div>
        ) : !isLegends ? (
          <div className="iw-chips">
            <button
              type="button"
              className={`iw-chip ${!freeOnly && !multiOnly && !safe55 && minStars === 0 ? "is-active" : ""}`}
              onClick={() => {
                setFreeOnly(false);
                setMultiOnly(false);
                setSafe55(false);
                setMinStars(0);
              }}
            >
              All Specialists
            </button>
            <button
              type="button"
              className={`iw-chip ${freeOnly ? "is-active" : ""}`}
              onClick={() => setFreeOnly(!freeOnly)}
            >
              <span>Free Agents</span>
              <span className="tabular" style={{ opacity: 0.65 }}>
                {COACHES.filter((c) => c.isFree).length}
              </span>
            </button>
            <button
              type="button"
              className={`iw-chip ${multiOnly ? "is-active" : ""}`}
              onClick={() => setMultiOnly(!multiOnly)}
            >
              <span>Covers 3+ Roles</span>
              <span className="tabular" style={{ opacity: 0.65 }}>
                {COACHES.filter((c) => c.roleCount >= 3).length}
              </span>
            </button>
            <button
              type="button"
              className={`iw-chip ${safe55 ? "is-active" : ""}`}
              onClick={() => setSafe55(!safe55)}
            >
              Under 55 yrs
            </button>
            <button
              type="button"
              className={`iw-chip ${minStars === 4.5 ? "is-active" : ""}`}
              onClick={() => setMinStars(minStars === 4.5 ? 0 : 4.5)}
            >
              4.5★+
            </button>
            <button
              type="button"
              className={`iw-chip ${minStars === 5.0 ? "is-active" : ""}`}
              onClick={() => setMinStars(minStars === 5.0 ? 0 : 5.0)}
            >
              5.0★ Only
            </button>
          </div>
        ) : (
          <div className="iw-chips">
            <button
              type="button"
              className={`iw-chip ${lsub === "pitch" || lsub === "all" ? "is-active" : ""}`}
              onClick={() => setLsub("pitch")}
            >
              <span>Signable Legend Coaches</span>
              <span className="tabular" style={{ opacity: 0.7 }}>
                {LEGENDS.filter((l) => l.signable).length}
              </span>
            </button>
            <button
              type="button"
              className={`iw-chip ${lsub === "free" ? "is-active" : ""}`}
              onClick={() => setLsub("free")}
            >
              <span>Free Agent Legends</span>
              <span className="tabular" style={{ opacity: 0.7 }}>
                {LEGENDS.filter((l) => l.signable && l.isFree).length}
              </span>
            </button>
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
              placeholder="Search name, club..."
              aria-label="Search coaches by name or club"
            />
          </div>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as typeof sort)}
            className="iw-sort-pill"
            aria-label="Sort coaches"
          >
            <option value="stars_desc">Best Rating</option>
            <option value="wage_asc">Lowest Salary</option>
            <option value="wage_desc">Highest Salary</option>
            <option value="age_asc">Youngest</option>
          </select>
        </div>
      </section>

      {viewTab === "shortlist" && sharedPlan && (
        <section
          aria-label="Shared shortlist preview banner"
          style={{
            background: "var(--info-soft)",
            border: "1px solid var(--info-line)",
            borderRadius: 12,
            padding: "10px 12px",
            marginBottom: 12,
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 8
          }}
        >
          <span style={{ fontSize: 12.5, color: "var(--ink-1)" }}>
            Viewing shared shortlist preview (<strong>{budgetSummary.totalTargets}</strong> targets) — your saved list is untouched.
          </span>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            <button
              type="button"
              className="iw-chip is-active"
              onClick={mergeSharedPlan}
            >
              Merge into My Shortlist
            </button>
            <button
              type="button"
              className="iw-chip"
              onClick={() => {
                setSharedPlan(null);
                try {
                  window.history.replaceState(null, "", "#shortlist");
                } catch {
                  // ignore
                }
              }}
            >
              Back to My Shortlist
            </button>
          </div>
        </section>
      )}

      {viewTab === "shortlist" && (budgetSummary.totalTargets > 0 || Boolean(planClubId)) && (() => {
        const symB = curr === "EUR" ? "€" : "£";
        const rateB = curr === "EUR" ? 1.17 : 1;
        const fmtM = (m: number) => `${symB}${(Math.abs(m) * rateB).toFixed(1).replace(/\.0$/, "")}M`;
        const fmtW = (k: number) => {
          if (period === "yr") {
            const y = k * 52 * rateB;
            return y >= 1000 ? `${symB}${(y / 1000).toFixed(2)}M/yr` : `${symB}${Math.round(y)}k/yr`;
          }
          const w = k * rateB;
          return `${symB}${Math.round(w * 10) / 10}k/wk`;
        };
        const feeText =
          budgetSummary.feeMaxM <= 0
            ? `${symB}0`
            : budgetSummary.feeMinM === budgetSummary.feeMaxM
              ? `~${fmtM(budgetSummary.feeMaxM)}`
              : `${fmtM(budgetSummary.feeMinM)}–${fmtM(budgetSummary.feeMaxM)}`;
        const wageText =
          budgetSummary.wageMaxK <= 0
            ? "Unlisted / Free"
            : budgetSummary.wageMinK === budgetSummary.wageMaxK
              ? fmtW(budgetSummary.wageMaxK)
              : `${fmtW(budgetSummary.wageMinK)}–${fmtW(budgetSummary.wageMaxK)}`;

        return (
          <section
            aria-label="Shortlist budget and club cap planner"
            style={{
              background: "var(--bg-elevated)",
              border: "1px solid var(--line)",
              borderRadius: 12,
              padding: "10px 12px",
              marginBottom: 12,
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "10px 16px"
            }}
          >
            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "8px 16px", minWidth: 0 }}>
              <select
                value={planClubId}
                onChange={(e) => setPlanClubId(e.target.value)}
                className="iw-sort-pill"
                aria-label="Compare shortlist against club starting transfer budget"
              >
                <option value="">No Club Budget Cap</option>
                {FM27_SAVE_CLUBS.map((cl) => (
                  <option key={cl.id} value={cl.id}>
                    {cl.name} ({fmtM(cl.budgetM)})
                  </option>
                ))}
              </select>

              <div className="tabular" style={{ fontSize: 12 }}>
                <span style={{ color: "var(--ink-3)" }}>Est. Transfer Fees: </span>
                <strong style={{ color: "var(--ink-1)" }}>{feeText}</strong>
              </div>

              <div className="tabular" style={{ fontSize: 12 }}>
                <span style={{ color: "var(--ink-3)" }}>Known Wages: </span>
                <strong style={{ color: "var(--ink-1)" }}>{wageText}</strong>
                {budgetSummary.unlistedWageCount > 0 && (
                  <span style={{ color: "var(--ink-3)", fontSize: 11 }}>
                    {" "}({budgetSummary.unlistedWageCount} free/unlisted)
                  </span>
                )}
              </div>

              {budgetSummary.clubBudgetM !== null && (
                <span
                  className={`iw-role-pill ${budgetSummary.withinTransferBudget ? "is-best" : ""}`}
                  style={
                    budgetSummary.withinTransferBudget
                      ? undefined
                      : { background: "var(--danger-soft)", color: "var(--danger-ink)", border: "1px solid var(--danger-line)" }
                  }
                >
                  {budgetSummary.withinTransferBudget
                    ? `Fits ${fmtM(budgetSummary.clubBudgetM)} Budget`
                    : `Over by ${fmtM(budgetSummary.feeMinM - budgetSummary.clubBudgetM)}`}
                </span>
              )}
            </div>

            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              <button
                type="button"
                className="iw-chip"
                onClick={shareShortlistLink}
              >
                Share Shortlist Link
              </button>
              <button
                type="button"
                className="iw-chip is-active"
                disabled={budgetSummary.totalTargets === 0}
                onClick={downloadShortlistCsv}
              >
                Export CSV
              </button>
            </div>
          </section>
        );
      })()}

      {!isLegends ? (
        filteredCoaches.length > 0 ? (
          <section className="iw-table-wrap">
            <table className="iw-clean-table">
              <thead>
                <tr>
                  <th className="iw-col-rating">Rating</th>
                  <th className="iw-col-coach">
                    Coach <span className="iw-th-hint" style={{ fontWeight: 400, color: "var(--ink-3)" }}>(click name to copy)</span>
                  </th>
                  <th className="iw-col-club">
                    Club
                  </th>
                  <th className="iw-col-roles">Top Training Areas</th>
                  <th className="iw-col-wage" style={{ textAlign: "right" }}>
                    {period === "yr" ? "Annual" : "Weekly"}
                  </th>
                  <th className="iw-col-act" style={{ textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {visibleCoaches.map((c) => {
                  const sc = scoreForItem(c);
                  const saved = isSharedPreview
                    ? activeShortlistCoaches.includes(c.id)
                    : shortlist.includes(c.id);
                  const inCmp = compareIds.includes(c.id);
                  const entries = (Object.entries(c.roles) as [RawRoleKey, number][]).sort(
                    (a, b) => b[1] - a[1]
                  );
                  const isExp = Boolean(expandedRows[c.id]);
                  const shown = isExp ? entries : entries.slice(0, 2);

                  return (
                    <tr
                      key={c.id}
                      tabIndex={0}
                      onClick={() => setModalId(c.id)}
                      onKeyDown={(e) => {
                        if (e.target !== e.currentTarget) return;
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setModalId(c.id);
                        }
                      }}
                    >
                      <td className="iw-col-rating">
                        <span className="iw-rating-desktop">
                          <Fm27Stars value={sc} />
                        </span>
                        <span className="iw-rating-compact tabular">
                          {sc.toFixed(1)}★
                        </span>
                      </td>
                      <td className="iw-col-coach">
                        <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
                          <div className={`iw-avatar ${c.isLegend ? "is-legend" : ""}`}>
                            {initials(c.name)}
                          </div>
                          <div style={{ minWidth: 0 }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                              <button
                                type="button"
                                className="iw-name-copy"
                                title="Click to copy name"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  copyPlainText(c.name);
                                  showToast(`Copied "${c.name}" — paste into FM search`);
                                }}
                              >
                                <span>{c.name}</span>
                                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                                  <rect x="9" y="9" width="13" height="13" rx="2" />
                                  <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                                </svg>
                              </button>
                              {c.isLegend && <span className="iw-legend-tag">LEGEND</span>}
                            </div>
                            <div
                              className="iw-meta-flag"
                              style={{ fontSize: 12, color: "var(--ink-3)", marginTop: 1 }}
                            >
                              <Fm27Flag code={c.natCode} />
                              <span>
                                {c.nat} · {c.age} yrs
                                <span className="iw-mobile-club-inline">
                                  {" "}· {c.isFree ? "Free Agent" : NATIONAL_TEAMS.has(c.club) ? `${c.club} (Nat. Team)` : c.club}
                                </span>
                              </span>
                            </div>
                            <div className="iw-mobile-roles-inline">
                              {shown.slice(0, 2).map(([k, v], i) => (
                                <span key={k} className={`iw-role-pill ${i === 0 ? "is-best" : ""}`} style={{ fontSize: 11 }}>
                                  {CAT_LABELS[k]} <strong className="tabular">{v.toFixed(1)}★</strong>
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="iw-col-club">
                        {c.isFree ? (
                          <span style={{ color: "var(--accent-ink)", fontWeight: 500, fontSize: 12.5 }}>
                            Free Agent
                          </span>
                        ) : (
                          <span style={{ color: "var(--ink-2)", fontSize: 13 }}>
                            {c.club}
                            {NATIONAL_TEAMS.has(c.club) && (
                              <span style={{ color: "var(--ink-4)", fontSize: 11, marginLeft: 4 }}>
                                (Nat. Team)
                              </span>
                            )}
                          </span>
                        )}
                      </td>
                      <td className="iw-col-roles">
                        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 4 }}>
                          {shown.map(([k, v], i) => (
                            <span key={k} className={`iw-role-pill ${i === 0 ? "is-best" : ""}`}>
                              {CAT_LABELS[k]} <strong className="tabular">{v.toFixed(1)}★</strong>
                            </span>
                          ))}
                          {entries.length > 2 && (
                            <button
                              type="button"
                              className="iw-role-pill"
                              style={{ border: "1px dashed var(--line-strong)", cursor: "pointer" }}
                              onClick={(e) => {
                                e.stopPropagation();
                                setExpandedRows((p) => ({ ...p, [c.id]: !p[c.id] }));
                              }}
                            >
                              {isExp ? "Show less" : `+${entries.length - 2} more`}
                            </button>
                          )}
                        </div>
                      </td>
                      <td className="iw-col-wage" style={{ textAlign: "right", whiteSpace: "nowrap" }}>{fmtWage(c.wageK, c.isFree, c.club)}</td>
                      <td className="iw-col-act" style={{ textAlign: "right", whiteSpace: "nowrap" }}>
                        <button
                          type="button"
                          className={`iw-icon-act ${inCmp ? "is-cmp" : ""}`}
                          data-fm-track="skip"
                          aria-pressed={inCmp}
                          aria-label={inCmp ? `Remove ${c.name} from comparison` : `Compare ${c.name} side-by-side`}
                          title={inCmp ? `Remove ${c.name} from comparison` : `Compare ${c.name} side-by-side`}
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleCompare(c.id);
                          }}
                        >
                          <ScaleIcon />
                        </button>
                        <button
                          type="button"
                          className={`iw-icon-act ${saved ? "is-saved" : ""}`}
                          aria-pressed={saved}
                          aria-label={saved ? `Remove ${c.name} from shortlist` : `Save ${c.name} to shortlist`}
                          title={saved ? `Remove ${c.name} from shortlist` : `Save ${c.name} to shortlist`}
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleShortlist(c.id);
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
            {visibleCoaches.length < filteredCoaches.length && (
              <div style={{ padding: "14px 16px", textAlign: "center", borderTop: "1px solid var(--line)" }}>
                <button
                  type="button"
                  className="iw-chip is-active"
                  onClick={() => setShowAllRows(true)}
                >
                  <span>
                    Show All {filteredCoaches.length} Coaches (+{filteredCoaches.length - visibleCoaches.length} more)
                  </span>
                </button>
              </div>
            )}
          </section>
        ) : viewTab === "shortlist" && savedRecItems.length > 0 ? null : (
          <div style={{ padding: "48px 16px", textAlign: "center", color: "var(--ink-3)" }}>
            <div style={{ fontSize: 15, fontWeight: 600, color: "var(--ink-1)", marginBottom: 4 }}>
              {viewTab === "shortlist" ? "Your Shortlist is empty" : "No coaches match these filters"}
            </div>
            <div style={{ fontSize: 13, marginBottom: 14 }}>
              {viewTab === "shortlist"
                ? "Click the bookmark icon on any coach, wonderkid, free agent, or backroom specialist to save targets here."
                : "Try clearing an active filter pill or search query."}
            </div>
            <button
              type="button"
              className="iw-chip is-active"
              onClick={() => {
                setZone("all");
                setSubStyle("both");
                setFreeOnly(false);
                setMultiOnly(false);
                setSafe55(false);
                setMinStars(0);
                setQ("");
                if (viewTab === "shortlist") setViewTab(initialMode);
              }}
            >
              {viewTab === "shortlist" ? "Browse Best Coaches" : "Reset all filters"}
            </button>
          </div>
        )
      ) : (
        <section className="iw-legends-grid">
          {filteredLegends.map((l) => {
            const sc = scoreForItem(l);
            const saved = shortlist.includes(l.id);
            const inCmp = compareIds.includes(l.id);
            const m = l.r9 || l.roles || {};
            const top2 = (Object.entries(m) as [RawRoleKey, number][])
              .sort((a, b) => b[1] - a[1])
              .slice(0, 2);

            return (
              <article
                key={l.id}
                tabIndex={0}
                className="iw-leg-card"
                onClick={() => setModalId(l.id)}
                onKeyDown={(e) => {
                  if (e.target !== e.currentTarget) return;
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setModalId(l.id);
                  }
                }}
              >
                <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 8 }}>
                  <div style={{ display: "flex", alignItems: "flex-start", gap: 10, minWidth: 0, flex: 1 }}>
                    <div className="iw-avatar is-legend">{initials(l.name)}</div>
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <button
                        type="button"
                        className="iw-name-copy"
                        onClick={(e) => {
                          e.stopPropagation();
                          copyPlainText(l.name);
                          showToast(`Copied "${l.name}" — paste into FM search`);
                        }}
                      >
                        <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          {l.name}
                        </span>
                      </button>
                      <div
                        className="iw-meta-flag tabular"
                        style={{ fontSize: "0.75rem", color: "var(--ink-3)", marginTop: 3 }}
                      >
                        <span className="iw-legend-tag">
                          {l.tier === "legend" ? "LEGEND" : "EX-PRO"}
                        </span>
                        <Fm27Flag code={l.natCode} />
                        <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          {l.natCode} · {l.age}
                          {l.eraClubs ? ` · ${l.eraClubs}` : ""}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div style={{ display: "flex", flexShrink: 0 }}>
                    <button
                      type="button"
                      className={`iw-icon-act ${inCmp ? "is-cmp" : ""}`}
                      data-fm-track="skip"
                      aria-pressed={inCmp}
                      aria-label={inCmp ? `Remove ${l.name} from comparison` : `Compare ${l.name} side-by-side`}
                      title={inCmp ? `Remove ${l.name} from comparison` : `Compare ${l.name} side-by-side`}
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleCompare(l.id);
                      }}
                    >
                      <ScaleIcon />
                    </button>
                    <button
                      type="button"
                      className={`iw-icon-act ${saved ? "is-saved" : ""}`}
                      aria-pressed={saved}
                      aria-label={saved ? `Remove ${l.name} from shortlist` : `Save ${l.name} to shortlist`}
                      title={saved ? `Remove ${l.name} from shortlist` : `Save ${l.name} to shortlist`}
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleShortlist(l.id);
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
                  </div>
                </div>

                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 8,
                    paddingTop: 8,
                    borderTop: "1px solid var(--line)"
                  }}
                >
                  <div>
                    <div style={{ fontSize: 11, color: "var(--ink-3)", marginBottom: 2 }}>
                      {l.bestCatLabel}
                    </div>
                    <Fm27Stars value={sc} showNum />
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div
                      style={{
                        fontSize: 11.5,
                        fontWeight: 600,
                        color: l.signable ? "var(--accent-ink)" : "var(--ink-2)"
                      }}
                    >
                      {l.job}
                    </div>
                    <div style={{ fontSize: 11.5, color: "var(--ink-3)" }}>
                      {l.isFree ? (
                        <span style={{ color: "var(--accent-ink)", fontWeight: 500 }}>Free Agent</span>
                      ) : l.wageK > 0 ? (
                        <>
                          {l.club} · {fmtWage(l.wageK, false)}
                        </>
                      ) : (
                        l.club
                      )}
                    </div>
                  </div>
                </div>

                <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                  {top2.map(([k, v], i) => (
                    <span key={k} className={`iw-role-pill ${i === 0 ? "is-best" : ""}`}>
                      {CAT_LABELS[k]} <strong className="tabular">{v.toFixed(1)}★</strong>
                    </span>
                  ))}
                  <span style={{ marginLeft: "auto", fontSize: "0.75rem", color: "var(--ink-3)", alignSelf: "center" }}>
                    {l.r9 ? "9 Ratings →" : "Profile →"}
                  </span>
                </div>
              </article>
            );
          })}
        </section>
      )}

      {viewTab === "shortlist" && filteredSavedRecItems.length > 0 && (
        <section className="iw-table-wrap" style={{ marginTop: filteredCoaches.length > 0 ? 18 : 0 }}>
          <div style={{ fontSize: 12.5, fontWeight: 600, color: "var(--ink-2)", marginBottom: 8 }}>
            Saved Players, Wonderkids &amp; Backroom Specialists ({filteredSavedRecItems.length})
          </div>
          <table className="iw-clean-table iw-rec-table">
            <thead>
              <tr>
                <th className="iw-col-rec-role">Category</th>
                <th className="iw-col-coach">Target (click name to copy)</th>
                <th className="iw-col-club">FM27 Club</th>
                <th className="iw-col-roles">Ability / Key Bands</th>
                <th className="iw-col-rec-act" style={{ textAlign: "right" }}>Remove</th>
              </tr>
            </thead>
            <tbody>
              {filteredSavedRecItems.map((item) => (
                <tr key={item.id}>
                  <td className="iw-col-rec-role">
                    <Link href={item.href} className="iw-role-pill" style={{ textDecoration: "none", fontWeight: 600 }}>
                      {item.kind}
                    </Link>
                  </td>
                  <td className="iw-col-coach">
                    <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                      <button
                        type="button"
                        className="iw-name-copy"
                        onClick={() => {
                          copyPlainText(item.name);
                          showToast(`Copied "${item.name}" — paste into FM27 search (Ctrl+F)`);
                        }}
                      >
                        <span>{item.name}</span>
                      </button>
                      <div className="iw-meta-flag" style={{ fontSize: 12, color: "var(--ink-3)" }}>
                        <Fm27Flag code={item.natCode} />
                        <span>
                          {item.sub}
                          <span className="iw-mobile-club-inline"> · {item.club}</span>
                        </span>
                      </div>
                      <div className="iw-mobile-roles-inline">
                        <span className="iw-role-pill is-best" style={{ fontSize: 11 }}>
                          {item.badge}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td className="iw-col-club">
                    <span style={{ fontSize: 12.5, color: item.club === "Free Agent" ? "var(--accent-ink)" : "var(--ink-2)", fontWeight: item.club === "Free Agent" ? 600 : 400 }}>
                      {item.club}
                    </span>
                  </td>
                  <td className="iw-col-roles">
                    <span className="iw-role-pill is-best">{item.badge}</span>
                  </td>
                  <td className="iw-col-rec-act" style={{ textAlign: "right" }}>
                    <button
                      type="button"
                      className="iw-icon-act is-saved"
                      aria-label={`Remove ${item.name} from shortlist`}
                      title={`Remove ${item.name} from shortlist`}
                      onClick={() => removeRecSavedItem(item.id, item.name)}
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="2">
                        <path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z" />
                      </svg>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {/* Profile Modal */}
      {modalCoach && (
        <div
          className="iw-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={`${modalCoach.name} profile`}
          onClick={() => setModalId(null)}
        >
          <div className="iw-sheet" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div
                  className={`iw-avatar ${modalCoach.isLegend ? "is-legend" : ""}`}
                  style={{ width: 42, height: 42, fontSize: 13 }}
                >
                  {initials(modalCoach.name)}
                </div>
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                    <button
                      type="button"
                      className="iw-name-copy"
                      style={{ fontSize: 18 }}
                      onClick={() => {
                        copyPlainText(modalCoach.name);
                        showToast(`Copied "${modalCoach.name}" — paste into FM search`);
                      }}
                    >
                      <span>{modalCoach.name}</span>
                    </button>
                    {modalCoach.isLegend && <span className="iw-legend-tag">LEGEND PLAYER</span>}
                  </div>
                  <div
                    className="iw-meta-flag"
                    style={{ fontSize: 12.5, color: "var(--ink-3)", marginTop: 3 }}
                  >
                    <Fm27Flag code={modalCoach.natCode} />
                    <span>
                      {modalCoach.nat} · {modalCoach.age} yrs · {modalCoach.job} ({modalCoach.club})
                    </span>
                  </div>
                </div>
              </div>
              <button
                type="button"
                className="iw-icon-act"
                aria-label="Close"
                onClick={() => setModalId(null)}
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </div>

            {modalCoach.eraClubs && (
              <div
                style={{
                  marginTop: 12,
                  padding: "10px 13px",
                  borderRadius: 10,
                  background: "var(--bg-elevated)",
                  fontSize: 12.5,
                  color: "var(--ink-2)"
                }}
              >
                <div>
                  <strong style={{ color: "var(--ink-1)" }}>Playing career:</strong>{" "}
                  {modalCoach.eraClubs}
                </div>
                {modalCoach.honours && (
                  <div style={{ color: "var(--gold-ink)", marginTop: 2, fontSize: 12 }}>
                    {modalCoach.honours}
                  </div>
                )}
              </div>
            )}

            <div style={{ marginTop: 16 }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: "var(--ink-2)", display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                <span>
                  {modalCoach.r9 ? "All 9 Training Areas" : "4.0★ – 5.0★ Specialist Areas"}
                </span>
                <span>{fmtWage(modalCoach.wageK, modalCoach.isFree, modalCoach.club)}</span>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                {(modalCoach.r9
                  ? CAT_ORDER
                  : (Object.keys(modalCoach.roles) as RawRoleKey[]).sort(
                      (a, b) => (modalCoach.roles[b] || 0) - (modalCoach.roles[a] || 0)
                    )
                ).map((k) => {
                  const v = (modalCoach.r9 || modalCoach.roles)[k] || 0;
                  return (
                    <div
                      key={k}
                      style={{
                        display: "grid",
                        gridTemplateColumns: "130px 1fr 44px",
                        alignItems: "center",
                        gap: 10,
                        fontSize: 12.5
                      }}
                    >
                      <span style={{ color: "var(--ink-2)" }}>{CAT_LABELS[k]}</span>
                      <div className="iw-bar-track">
                        <div
                          className={`iw-bar-fill ${v >= 4.0 ? "" : "is-muted"}`}
                          style={{ width: `${Math.round((v / 5) * 100)}%` }}
                        />
                      </div>
                      <span className="tabular" style={{ fontWeight: 600, textAlign: "right" }}>
                        {v.toFixed(1)}★
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {modalCoach.a12 && (
              <div style={{ marginTop: 18, paddingTop: 14, borderTop: "1px solid var(--line)" }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: "var(--ink-2)", marginBottom: 8 }}>
                  In-Game Staff Attributes
                </div>
                <div className="iw-modal-attr-grid">
                  {modalCoach.a12.map((v, i) => (
                    <div
                      key={ATTR_NAMES[i]}
                      style={{
                        padding: "6px 9px",
                        borderRadius: 8,
                        background: "var(--bg-elevated)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 8,
                        fontSize: 11.5
                      }}
                    >
                      <span style={{ color: "var(--ink-2)", whiteSpace: "nowrap" }}>
                        {ATTR_NAMES[i]}
                      </span>
                      <span
                        className="tabular"
                        style={{
                          color:
                            v >= 15
                              ? "var(--accent-ink)"
                              : v >= 10
                                ? "var(--ink-1)"
                                : "var(--ink-4)",
                          fontWeight: v >= 10 ? 600 : 500,
                          whiteSpace: "nowrap"
                        }}
                      >
                        {wordBand(v)} ({v})
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div
              style={{
                marginTop: 18,
                paddingTop: 14,
                borderTop: "1px solid var(--line)",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 10,
                flexWrap: "wrap"
              }}
            >
              <div style={{ display: "flex", gap: 8 }}>
                <button
                  type="button"
                  className="iw-chip"
                  onClick={() => toggleShortlist(modalCoach.id)}
                >
                  {shortlist.includes(modalCoach.id) ? "✓ Saved" : "Save to Shortlist"}
                </button>
                <button
                  type="button"
                  className="iw-chip"
                  onClick={() => {
                    const id = modalCoach.id;
                    setModalId(null);
                    toggleCompare(id);
                  }}
                >
                  Compare Side-by-Side
                </button>
              </div>
              {modalCoach.a12 ? (
                <Link
                  href={`/#attrs=${modalCoach.a12.join(",")}&role=${CALC_MAP[modalCoach.bestCat] || "attackingTechnical"}&scale=nums&name=${encodeURIComponent(modalCoach.name)}`}
                  className="iw-chip is-active"
                >
                  <span>Open in Calculator →</span>
                </Link>
              ) : (
                <button
                  type="button"
                  className="iw-chip is-active"
                  onClick={() => {
                    copyPlainText(modalCoach.name);
                    showToast(`Copied "${modalCoach.name}" — paste into FM search`);
                  }}
                >
                  <span>Copy Name for FM Search</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Floating Compare Dock */}
      {compareIds.length > 0 && !compareOpen && (
        <div className="iw-compare-dock">
          <span style={{ fontSize: 12.5, color: "var(--ink-2)", display: "inline-flex", alignItems: "center", gap: 7 }}>
            <ScaleIcon />
            {compareIds.length === 1 && cmpA ? (
              <span>
                Selected <strong style={{ color: "var(--ink-1)" }}>{cmpA.name}</strong> — click compare on one more coach
              </span>
            ) : (
              cmpA &&
              cmpB && (
                <span>
                  <strong style={{ color: "var(--ink-1)" }}>{cmpA.name}</strong> vs{" "}
                  <strong style={{ color: "var(--ink-1)" }}>{cmpB.name}</strong>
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
      )}

      {/* Side-by-Side Comparison Modal */}
      {compareOpen && cmpA && cmpB && (
        <div
          className="iw-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Side-by-side staff comparison"
          onClick={() => setCompareOpen(false)}
        >
          <div className="iw-sheet" style={{ maxWidth: 700 }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, marginBottom: 12 }}>
              <div style={{ fontSize: 16, fontWeight: 600 }}>Side-by-Side Staff Comparison</div>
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
                  <th style={{ width: 132 }}>Training Area</th>
                  <th>
                    <div style={{ fontSize: 14, fontWeight: 600, color: "var(--ink-1)" }}>{cmpA.name}</div>
                    <div className="iw-meta-flag" style={{ fontSize: 11.5, color: "var(--ink-3)", marginTop: 2 }}>
                      <Fm27Flag code={cmpA.natCode} />
                      <span>{cmpA.club}</span>
                    </div>
                  </th>
                  <th>
                    <div style={{ fontSize: 14, fontWeight: 600, color: "var(--ink-1)" }}>{cmpB.name}</div>
                    <div className="iw-meta-flag" style={{ fontSize: 11.5, color: "var(--ink-3)", marginTop: 2 }}>
                      <Fm27Flag code={cmpB.natCode} />
                      <span>{cmpB.club}</span>
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td style={{ color: "var(--ink-2)", fontWeight: 500 }}>Contract / Salary</td>
                  <td>{fmtWage(cmpA.wageK, cmpA.isFree, cmpA.club)}</td>
                  <td>{fmtWage(cmpB.wageK, cmpB.isFree, cmpB.club)}</td>
                </tr>
                {(cmpA.r9 || cmpB.r9
                  ? CAT_ORDER
                  : CAT_ORDER.filter((k) => cmpA.roles[k] || cmpB.roles[k])
                ).map((k) => {
                  const va = (cmpA.r9 || cmpA.roles)[k] || 0;
                  const vb = (cmpB.r9 || cmpB.roles)[k] || 0;
                  return (
                    <tr key={k}>
                      <td style={{ color: "var(--ink-2)", fontWeight: 500 }}>{CAT_LABELS[k]}</td>
                      <td>
                        <strong
                          className="tabular"
                          style={{ color: va > vb ? "var(--accent-ink)" : "var(--ink-1)" }}
                        >
                          {va > 0 ? `${va.toFixed(1)}★` : "—"}
                        </strong>
                      </td>
                      <td>
                        <strong
                          className="tabular"
                          style={{ color: vb > va ? "var(--accent-ink)" : "var(--ink-1)" }}
                        >
                          {vb > 0 ? `${vb.toFixed(1)}★` : "—"}
                        </strong>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            </div>
          </div>
        </div>
      )}

      {toastMsg && <div className="iw-toast">{toastMsg}</div>}
    </Fm27Shell>
  );
}
