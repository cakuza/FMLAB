"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  buildCaCalculatorQuery,
  type CaMetaInputMode,
  compareTwoCaMetaProfiles,
  createDefaultCaAttrs,
  evaluateCaMetaProfile,
  FAST_KEYS_BY_POS,
  parseCaCalculatorDeepLink,
  WEAK_FOOT_PRESETS
} from "@/lib/fm27CaMeta";
import {
  GK_TECH_KEYS,
  type ImportedSquadPlayer,
  MENTAL_PLAYER_KEYS,
  OUTFIELD_TECH_KEYS,
  parsePastedPlayerAttributes,
  parseSquadHtmlPlayers,
  PHYSICAL_PLAYER_KEYS,
  PLAYER_ATTR_LABELS,
  type PlayerAttrKey,
  type PlayerPosGroup,
  POSITION_GROUPS
} from "@/lib/fm27PlayerRoles";
import {
  type BenchmarkCurrency,
  EUR_PER_GBP_RATE,
  evaluateDivisionBenchmark,
  FM27_DIVISION_BENCHMARKS,
  type Fm27DivisionId,
  formatBenchmarkWage,
  formatOrdinalPercentile
} from "@/lib/fm27LeagueBenchmarks";
import { runDualPassBrowserOcr } from "@/lib/fm27StaffOptimizer";
import { trackToolInteract } from "@/lib/fm27Analytics";
import {
  copyPlainText,
  Fm27QuickStart,
  Fm27Shell,
  safeReadPrefs,
  safeWritePrefs
} from "./Fm27Shell";
import { Fm27InfoTip } from "./Fm27Tooltip";

const SAMPLE_PRESETS: {
  id: string;
  label: string;
  pos: PlayerPosGroup;
  weakFoot: number;
  extraPositions: number;
  patch: Partial<Record<PlayerAttrKey, number>>;
  fallback: number;
}[] = [
  {
    id: "meta_monster_st",
    label: "Cheap Meta Beast ST",
    pos: "st",
    weakFoot: 4,
    extraPositions: 0,
    fallback: 10,
    patch: {
      pace: 18,
      acceleration: 18,
      jumpingReach: 17,
      stamina: 16,
      anticipation: 16,
      finishing: 15,
      balance: 16,
      strength: 16,
      concentration: 14,
      dribbling: 14,
      workRate: 13
    }
  },
  {
    id: "ca_trap_am",
    label: "Slow High-CA Trap AM",
    pos: "am",
    weakFoot: 19,
    extraPositions: 2,
    fallback: 12,
    patch: {
      pace: 9,
      acceleration: 9,
      jumpingReach: 8,
      stamina: 10,
      strength: 8,
      balance: 9,
      anticipation: 11,
      concentration: 10,
      workRate: 7,
      passing: 18,
      vision: 19,
      technique: 19,
      firstTouch: 18,
      flair: 19,
      decisions: 18,
      composure: 17,
      offTheBall: 17,
      finishing: 15
    }
  },
  {
    id: "aerial_tower_cb",
    label: "19-Jump Aerial CB",
    pos: "cb",
    weakFoot: 8,
    extraPositions: 0,
    fallback: 12,
    patch: {
      jumpingReach: 19,
      acceleration: 16,
      pace: 16,
      stamina: 15,
      anticipation: 16,
      concentration: 16,
      balance: 16,
      strength: 17,
      marking: 15,
      tackling: 15,
      positioning: 16,
      heading: 17
    }
  },
  {
    id: "twin_king_gk",
    label: "Shot-Stopper GK",
    pos: "gk",
    weakFoot: 6,
    extraPositions: 0,
    fallback: 12,
    patch: {
      agility: 18,
      reflexes: 19,
      aerialReach: 16,
      concentration: 16,
      acceleration: 15,
      anticipation: 16,
      commandOfArea: 15,
      handling: 16,
      oneOnOnes: 16
    }
  }
];

const TIER_BADGE_STYLE: Record<
  string,
  { bg: string; color: string; border: string }
> = {
  meta_monster: {
    bg: "var(--accent-soft)",
    color: "var(--accent-ink)",
    border: "var(--accent-line)"
  },
  high_efficiency: {
    bg: "var(--info-soft)",
    color: "var(--info-ink)",
    border: "var(--info-line)"
  },
  balanced: {
    bg: "var(--bg-pill)",
    color: "var(--ink-2)",
    border: "var(--line)"
  },
  technical_luxury: {
    bg: "var(--gold-soft)",
    color: "var(--gold-ink)",
    border: "var(--gold-line)"
  },
  ca_trap: {
    bg: "var(--danger-soft)",
    color: "var(--danger-ink)",
    border: "var(--danger-line)"
  }
};

export function Fm27CaCalculatorClient({ seoFooter }: { seoFooter: React.ReactNode }) {
  const pathname = usePathname();
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [curr, setCurr] = useState<BenchmarkCurrency>("GBP");
  const [benchmarkDiv, setBenchmarkDiv] = useState<Fm27DivisionId>("epl");
  const [wageInputK, setWageInputK] = useState<string>("");
  const [pos, setPos] = useState<PlayerPosGroup>("st");
  const [inputMode, setInputMode] = useState<CaMetaInputMode>("fast");

  // Player A state
  const [nameA, setNameA] = useState<string>("Cheap Meta Beast ST");
  const [customNamedA, setCustomNamedA] = useState<boolean>(false);
  const [hasFullStatsA, setHasFullStatsA] = useState<boolean>(true);
  const [attrsA, setAttrsA] = useState<Record<PlayerAttrKey, number>>(() =>
    createDefaultCaAttrs(SAMPLE_PRESETS[0].patch, SAMPLE_PRESETS[0].fallback)
  );
  const [weakFootA, setWeakFootA] = useState<number>(SAMPLE_PRESETS[0].weakFoot);
  const [extraPosA, setExtraPosA] = useState<number>(SAMPLE_PRESETS[0].extraPositions);
  const [scoutSpread, setScoutSpread] = useState<number>(0);
  const [activePreset, setActivePreset] = useState<string | null>("meta_monster_st");

  // Compare Player B state
  const [compareOpen, setCompareOpen] = useState<boolean>(false);
  const [editingSlot, setEditingSlot] = useState<"a" | "b">("a");
  const isEditingBRef = useRef<boolean>(false);
  const [nameB, setNameB] = useState<string>("Slow High-CA Trap");
  const [hasFullStatsB, setHasFullStatsB] = useState<boolean>(true);
  const [attrsB, setAttrsB] = useState<Record<PlayerAttrKey, number>>(() =>
    createDefaultCaAttrs(SAMPLE_PRESETS[1].patch, SAMPLE_PRESETS[1].fallback)
  );
  const [weakFootB, setWeakFootB] = useState<number>(19);
  const [extraPosB, setExtraPosB] = useState<number>(2);

  // Import / OCR / Popover / Toast state
  const [importOpen, setImportOpen] = useState<boolean>(false);
  const [pasteRaw, setPasteRaw] = useState<string>("");
  const [squadPlayers, setSquadPlayers] = useState<ImportedSquadPlayer[]>([]);
  const [selectedSquadId, setSelectedSquadId] = useState<string>("");
  const [scanBusy, setScanBusy] = useState<boolean>(false);
  const [scanStatus, setScanStatus] = useState<string>("");
  const [popover, setPopover] = useState<{
    key: PlayerAttrKey;
    top: number;
    left: number;
  } | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const hydratedUrlRef = useRef<boolean>(false);

  const resultPanelRef = useRef<HTMLElement | null>(null);
  const imgFileRef = useRef<HTMLInputElement | null>(null);
  const htmlFileRef = useRef<HTMLInputElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const currRef = useRef<BenchmarkCurrency>("GBP");

  const switchCurrency = (nextCurr: BenchmarkCurrency) => {
    if (nextCurr === currRef.current) return;
    currRef.current = nextCurr;
    setCurr(nextCurr);
    setWageInputK((prev) => {
      const num = parseFloat(prev.trim());
      if (!Number.isFinite(num) || num <= 0) return prev;
      const scaled =
        nextCurr === "EUR"
          ? Math.round(num * EUR_PER_GBP_RATE * 10) / 10
          : Math.round((num / EUR_PER_GBP_RATE) * 10) / 10;
      return String(scaled);
    });
  };

  useEffect(() => {
    isEditingBRef.current = compareOpen && editingSlot === "b";
  }, [compareOpen, editingSlot]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const onDocClick = () => setPopover(null);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPopover(null);
    };
    window.addEventListener("click", onDocClick);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("click", onDocClick);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  // Hydrate theme + URL query (?pos=st&pac=18...) or hash (#pos=st&pac=18...) for static export & AI deep links
  useEffect(() => {
    const initPrefs = safeReadPrefs();
    const initCurr: BenchmarkCurrency = initPrefs.currency === "EUR" ? "EUR" : "GBP";
    currRef.current = initCurr;
    setTheme(initPrefs.theme === "light" ? "light" : "dark");
    setCurr(initCurr);

    const syncPrefs = () => {
      const prefs = safeReadPrefs();
      setTheme(prefs.theme === "light" ? "light" : "dark");
      const nextCurr: BenchmarkCurrency = prefs.currency === "EUR" ? "EUR" : "GBP";
      if (nextCurr !== currRef.current) {
        currRef.current = nextCurr;
        setCurr(nextCurr);
        setWageInputK((prev) => {
          const num = parseFloat(prev.trim());
          if (!Number.isFinite(num) || num <= 0) return prev;
          const scaled =
            nextCurr === "EUR"
              ? Math.round(num * EUR_PER_GBP_RATE * 10) / 10
              : Math.round((num / EUR_PER_GBP_RATE) * 10) / 10;
          return String(scaled);
        });
      }
    };

    const applyUrlParams = (preferHash = false) => {
      try {
        const rawSource =
          preferHash && window.location.hash && window.location.hash.length > 1
            ? window.location.hash
            : window.location.search && window.location.search.length > 1
              ? window.location.search
              : window.location.hash || "";
        if (!rawSource) return;
        const parsed = parseCaCalculatorDeepLink(rawSource);
        if (!parsed.hasParams) return;
        if (parsed.div) setBenchmarkDiv(parsed.div);
        if (typeof parsed.wage === "number") {
          const displayWage =
            currRef.current === "EUR"
              ? Math.round(parsed.wage * EUR_PER_GBP_RATE * 10) / 10
              : parsed.wage;
          setWageInputK(String(displayWage));
        }
        const hasPlayerPayload =
          Boolean(parsed.pos) ||
          Boolean(parsed.mode) ||
          typeof parsed.weakFoot === "number" ||
          typeof parsed.extraPositions === "number" ||
          typeof parsed.scoutSpread === "number" ||
          Boolean(parsed.name) ||
          Object.keys(parsed.patch).length > 0;
        if (!hasPlayerPayload) return;
        const nextPos = parsed.pos ?? "st";
        if (parsed.pos) setPos(parsed.pos);
        if (parsed.mode) setInputMode(parsed.mode);
        setWeakFootA(typeof parsed.weakFoot === "number" ? parsed.weakFoot : 9);
        setExtraPosA(
          nextPos === "gk"
            ? 0
            : typeof parsed.extraPositions === "number"
            ? parsed.extraPositions
            : 0
        );
        setScoutSpread(typeof parsed.scoutSpread === "number" ? parsed.scoutSpread : 0);
        if (parsed.name) {
          setNameA(parsed.name);
          setCustomNamedA(true);
        } else {
          setNameA("Player A");
          setCustomNamedA(false);
        }
        const fastSetForPos = new Set<PlayerAttrKey>(FAST_KEYS_BY_POS[nextPos]);
        const urlHasOffFast = Object.keys(parsed.patch).some(
          (k) => !fastSetForPos.has(k as PlayerAttrKey)
        );
        setHasFullStatsA(parsed.mode === "full" || urlHasOffFast);
        setAttrsA(createDefaultCaAttrs(parsed.patch, 12));
        setActivePreset(null);
      } catch {
        // sandbox safe
      }
    };

    applyUrlParams(false);
    const rafHydrated = window.requestAnimationFrame(() => {
      hydratedUrlRef.current = true;
    });
    const onHashChange = () => applyUrlParams(true);
    const onPopState = () => applyUrlParams(false);
    window.addEventListener("hashchange", onHashChange);
    window.addEventListener("popstate", onPopState);
    window.addEventListener("fmwb-prefs-sync", syncPrefs);
    return () => {
      window.cancelAnimationFrame(rafHydrated);
      window.removeEventListener("hashchange", onHashChange);
      window.removeEventListener("popstate", onPopState);
      window.removeEventListener("fmwb-prefs-sync", syncPrefs);
    };
  }, [pathname]);

  const showToast = (msg: string) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToastMsg(msg);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMsg(null);
      toastTimerRef.current = null;
    }, 2300);
  };

  const activeAttrs = compareOpen && editingSlot === "b" ? attrsB : attrsA;
  const activeWeakFoot = compareOpen && editingSlot === "b" ? weakFootB : weakFootA;
  const activeExtraPos = compareOpen && editingSlot === "b" ? extraPosB : extraPosA;

  const updateActiveAttr = (k: PlayerAttrKey, nextVal: number) => {
    const clamped = Math.min(20, Math.max(1, Math.round(nextVal)));
    if (compareOpen && editingSlot === "b") {
      if (inputMode === "full") setHasFullStatsB(true);
      setAttrsB((prev) => ({ ...prev, [k]: clamped }));
    } else {
      if (activePreset !== null && inputMode === "fast") {
        // Detaching from a sample preset in Quick 11 mode: normalize unseen off-fast stats cleanly
        setHasFullStatsA(false);
      } else if (inputMode === "full") {
        setHasFullStatsA(true);
      }
      setActivePreset(null);
      setAttrsA((prev) => ({ ...prev, [k]: clamped }));
    }
  };

  const updateActiveWeakFoot = (wf: number) => {
    if (compareOpen && editingSlot === "b") {
      setWeakFootB(wf);
    } else {
      setActivePreset(null);
      setWeakFootA(wf);
    }
  };

  const updateActiveExtraPos = (mp: number) => {
    if (compareOpen && editingSlot === "b") {
      setExtraPosB(mp);
    } else {
      setActivePreset(null);
      setExtraPosA(mp);
    }
  };

  const applySquadPlayer = (sp: ImportedSquadPlayer, label: string) => {
    const targetIsB = isEditingBRef.current;
    if (targetIsB) {
      setAttrsB((prev) => ({ ...prev, ...(sp.patch as Record<PlayerAttrKey, number>) }));
      setNameB(sp.name);
      setHasFullStatsB(true);
    } else {
      setAttrsA((prev) => ({ ...prev, ...(sp.patch as Record<PlayerAttrKey, number>) }));
      setNameA(sp.name);
      setCustomNamedA(true);
      setHasFullStatsA(true);
      setActivePreset(null);
    }
    setInputMode("full");
    setSelectedSquadId(sp.id);
    showToast(`Loaded ${sp.name} into Player ${targetIsB ? "B" : "A"} (${sp.matched} stats · ${label})`);
  };

  const applyParsedAttributes = (raw: string, label: string) => {
    const multi = parseSquadHtmlPlayers(raw);
    if (multi.length > 1) {
      setSquadPlayers(multi);
      applySquadPlayer(multi[0], `${multi.length} players in ${label}`);
      setImportOpen(false);
      setPasteRaw("");
      setScanStatus("");
      return true;
    }
    const res = parsePastedPlayerAttributes(raw);
    if (res.matched === 0) {
      setScanStatus(
        "Could not match player attributes yet. Crop around Technical/Mental/Physical columns or paste 1–20 lines."
      );
      return false;
    }
    setSquadPlayers([]);
    const targetIsB = isEditingBRef.current;
    if (targetIsB) {
      setAttrsB((prev) => ({ ...prev, ...(res.patch as Record<PlayerAttrKey, number>) }));
      if (res.matched >= 12) setHasFullStatsB(true);
    } else {
      setAttrsA((prev) => ({ ...prev, ...(res.patch as Record<PlayerAttrKey, number>) }));
      if (res.matched >= 12) setHasFullStatsA(true);
      setActivePreset(null);
    }
    if (res.matched >= 14) setInputMode("full");
    setImportOpen(false);
    setPasteRaw("");
    setScanStatus("");
    showToast(`Imported ${res.matched} stats into Player ${targetIsB ? "B" : "A"} (${label})`);
    return true;
  };

  const runPlayerImageOcr = async (file: File) => {
    setScanBusy(true);
    setScanStatus("Scanning player screenshot locally in your browser...");
    try {
      const { invertedText, rawText } = await runDualPassBrowserOcr(file, (msg) =>
        setScanStatus(msg)
      );
      const invCnt = parsePastedPlayerAttributes(invertedText).matched;
      const rawCnt = parsePastedPlayerAttributes(rawText).matched;
      const bestText = rawCnt > invCnt ? rawText : invertedText;
      applyParsedAttributes(bestText, "Screenshot Scan");
    } catch {
      setScanStatus("Screenshot scanner unavailable offline — paste text or upload a table file below.");
    } finally {
      setScanBusy(false);
    }
  };

  const handleDroppedFile = (file: File) => {
    if (file.type.startsWith("image/")) {
      runPlayerImageOcr(file);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => applyParsedAttributes(String(reader.result || ""), file.name);
    reader.readAsText(file);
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
            setImportOpen(true);
            runPlayerImageOcr(f);
            break;
          }
        }
      }
    };
    window.addEventListener("paste", onGlobalPaste);
    return () => window.removeEventListener("paste", onGlobalPaste);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const scaleFastA = inputMode === "fast" && !hasFullStatsA;
  const scaleFastB = inputMode === "fast" && !hasFullStatsB;

  const resultA = useMemo(
    () =>
      evaluateCaMetaProfile({
        pos,
        attrs: attrsA,
        weakFoot: weakFootA,
        extraPositions: extraPosA,
        scoutSpread,
        name: nameA,
        scaleUnlistedFastStats: scaleFastA
      }),
    [pos, attrsA, weakFootA, extraPosA, scoutSpread, nameA, scaleFastA]
  );

  const comparison = useMemo(() => {
    if (!compareOpen) return null;
    return compareTwoCaMetaProfiles(
      {
        pos,
        attrs: attrsA,
        weakFoot: weakFootA,
        extraPositions: extraPosA,
        scoutSpread,
        name: nameA,
        scaleUnlistedFastStats: scaleFastA
      },
      {
        pos,
        attrs: attrsB,
        weakFoot: weakFootB,
        extraPositions: extraPosB,
        scoutSpread,
        name: nameB,
        scaleUnlistedFastStats: scaleFastB
      }
    );
  }, [
    compareOpen,
    pos,
    attrsA,
    weakFootA,
    extraPosA,
    nameA,
    scaleFastA,
    attrsB,
    weakFootB,
    extraPosB,
    nameB,
    scaleFastB,
    scoutSpread
  ]);

  const activeResult = compareOpen && editingSlot === "b" && comparison ? comparison.b : resultA;

  const parsedWeeklyWageGbp = useMemo(() => {
    const num = parseFloat(wageInputK.trim());
    if (!Number.isFinite(num) || num <= 0) return null;
    return curr === "EUR" ? (num * 1000) / EUR_PER_GBP_RATE : num * 1000;
  }, [wageInputK, curr]);

  const divisionBench = useMemo(
    () =>
      evaluateDivisionBenchmark({
        divisionId: benchmarkDiv,
        pos,
        metaScore100: activeResult.metaScore100,
        estimatedCa: activeResult.estimatedCa,
        weeklyWageGbp: parsedWeeklyWageGbp
      }),
    [benchmarkDiv, pos, activeResult.metaScore100, activeResult.estimatedCa, parsedWeeklyWageGbp]
  );

  const benchSignalStyle =
    divisionBench.moneyballSignal === "bargain_surplus"
      ? {
          bg: "var(--accent-soft)",
          color: "var(--accent-ink)",
          border: "var(--accent-line)"
        }
      : divisionBench.moneyballSignal === "wage_trap"
      ? {
          bg: "var(--danger-soft)",
          color: "var(--danger-ink)",
          border: "var(--danger-line)"
        }
      : {
          bg: "var(--bg-canvas)",
          color: "var(--ink-2)",
          border: "var(--line)"
        };

  const canonicalWageGbpK =
    parsedWeeklyWageGbp !== null ? Math.round((parsedWeeklyWageGbp / 1000) * 10) / 10 : undefined;

  // Keep URL query shareable when user edits
  const shareUrl = useMemo(() => {
    const shareName =
      compareOpen && editingSlot === "b"
        ? nameB
        : customNamedA || activePreset !== null
        ? nameA
        : undefined;
    const q = buildCaCalculatorQuery(
      {
        pos,
        attrs: activeAttrs,
        weakFoot: activeWeakFoot,
        extraPositions: activeExtraPos,
        scoutSpread,
        name: shareName
      },
      inputMode,
      { div: benchmarkDiv, wage: canonicalWageGbpK }
    );
    const origin =
      typeof window !== "undefined" && window.location.origin
        ? window.location.origin
        : "https://www.fmworkbench.com";
    return `${origin}/fm27-ca-calculator?${q}`;
  }, [
    pos,
    activeAttrs,
    activeWeakFoot,
    activeExtraPos,
    scoutSpread,
    compareOpen,
    editingSlot,
    customNamedA,
    activePreset,
    nameA,
    nameB,
    inputMode,
    benchmarkDiv,
    canonicalWageGbpK
  ]);

  useEffect(() => {
    if (!hydratedUrlRef.current) return;
    try {
      const isDefaultState =
        activePreset === "meta_monster_st" &&
        benchmarkDiv === "epl" &&
        !wageInputK.trim();
      if (isDefaultState) {
        if (window.location.search || window.location.hash) {
          window.history.replaceState(null, "", window.location.pathname);
        }
        return;
      }
      const q = buildCaCalculatorQuery(
        {
          pos,
          attrs: attrsA,
          weakFoot: weakFootA,
          extraPositions: extraPosA,
          scoutSpread,
          name: customNamedA ? nameA : undefined
        },
        inputMode,
        { div: benchmarkDiv, wage: canonicalWageGbpK }
      );
      window.history.replaceState(null, "", `${window.location.pathname}?${q}`);
    } catch {
      // ignore sandbox errors
    }
  }, [activePreset, pos, attrsA, weakFootA, extraPosA, scoutSpread, inputMode, customNamedA, nameA, benchmarkDiv, wageInputK, canonicalWageGbpK]);

  const applyPreset = (p: (typeof SAMPLE_PRESETS)[number]) => {
    setPos(p.pos);
    const built = createDefaultCaAttrs(p.patch, p.fallback);
    if (compareOpen && editingSlot === "b") {
      setAttrsB(built);
      setWeakFootB(p.weakFoot);
      setExtraPosB(p.pos === "gk" ? 0 : p.extraPositions);
      setNameB(p.label);
      setHasFullStatsB(true);
    } else {
      setAttrsA(built);
      setWeakFootA(p.weakFoot);
      setExtraPosA(p.pos === "gk" ? 0 : p.extraPositions);
      setNameA(p.label);
      setCustomNamedA(false);
      setHasFullStatsA(true);
      setActivePreset(p.id);
    }
  };

  const resetAll12 = () => {
    const flat = createDefaultCaAttrs(undefined, 12);
    if (compareOpen && editingSlot === "b") {
      setAttrsB(flat);
      setWeakFootB(9);
      setExtraPosB(0);
      setNameB("Player B");
      setHasFullStatsB(inputMode === "full");
    } else {
      setAttrsA(flat);
      setWeakFootA(9);
      setExtraPosA(0);
      setNameA("Player A");
      setCustomNamedA(false);
      setHasFullStatsA(inputMode === "full");
      setActivePreset(null);
    }
    setScoutSpread(0);
  };

  const fastKeys = FAST_KEYS_BY_POS[pos];
  const fastSet = useMemo(() => new Set<PlayerAttrKey>(fastKeys), [fastKeys]);
  const techKeys = pos === "gk" ? GK_TECH_KEYS : OUTFIELD_TECH_KEYS;

  const renderAttrCard = (k: PlayerAttrKey, indexRank?: number) => {
    const isMetaDriver = fastSet.has(k);
    const isTop3Driver =
      typeof indexRank === "number" ? indexRank < 3 : fastKeys.slice(0, 3).includes(k);
    const v = activeAttrs[k] ?? 12;

    const openCardPopover = (cardEl: HTMLElement) => {
      const anchor = (cardEl.querySelector(".iw-step-val") as HTMLElement | null) ?? cardEl;
      const r = anchor.getBoundingClientRect();
      setPopover({
        key: k,
        top: Math.min(window.innerHeight - 245, r.bottom + 5),
        left: Math.min(window.innerWidth - 210, Math.max(10, r.left - 56))
      });
    };

    return (
      <div
        key={k}
        className={`iw-attr-card iw-attr-compact ${
          isTop3Driver ? "is-primary" : isMetaDriver ? "is-support" : ""
        }`}
        title={
          isTop3Driver
            ? "Top match-engine meta driver — click card to pick 1–20 value"
            : isMetaDriver
            ? "Positive match-engine contributor — click card to pick 1–20 value"
            : "CA-cost attribute — click card to pick 1–20 value"
        }
        onClick={(e) => {
          e.stopPropagation();
          openCardPopover(e.currentTarget);
        }}
      >
        <div className="iw-attr-lbl-wrap">
          <span className="iw-attr-lbl">{PLAYER_ATTR_LABELS[k]}</span>
        </div>
        <div className="iw-stepper is-num">
          <button
            type="button"
            className="iw-step-btn"
            disabled={v <= 1}
            onClick={(e) => {
              e.stopPropagation();
              updateActiveAttr(k, v - 1);
            }}
            aria-label={`Decrease ${PLAYER_ATTR_LABELS[k]}`}
          >
            −
          </button>
          <button
            type="button"
            className="iw-step-val tabular"
            style={{
              color: v >= 16 ? "var(--accent-ink)" : v <= 7 ? "var(--ink-3)" : "var(--ink-1)"
            }}
            onClick={(e) => {
              e.stopPropagation();
              openCardPopover(e.currentTarget);
            }}
            aria-label={`Select 1 to 20 value for ${PLAYER_ATTR_LABELS[k]}`}
          >
            {v}
          </button>
          <button
            type="button"
            className="iw-step-btn"
            disabled={v >= 20}
            onClick={(e) => {
              e.stopPropagation();
              updateActiveAttr(k, v + 1);
            }}
            aria-label={`Increase ${PLAYER_ATTR_LABELS[k]}`}
          >
            +
          </button>
        </div>
      </div>
    );
  };

  const tierStyle = TIER_BADGE_STYLE[activeResult.efficiencyTier] ?? TIER_BADGE_STYLE.balanced;

  return (
    <Fm27Shell activeNav="cacalc" theme={theme} seoFooter={seoFooter}>
      <header className="iw-top-bar">
        <div className="iw-h1-wrap">
          <h1 className="iw-h1">FM27 CA &amp; Meta Score Calculator</h1>
          <span className="iw-h1-sub">
            {customNamedA && (!compareOpen || editingSlot === "a")
              ? `Loaded profile: ${nameA} (${activeResult.posShort}) — Estimated CA (1–200) vs 1–100 Match-Engine Meta Score`
              : "Compare Estimated Current Ability (1–200) against non-linear Match-Engine Meta Score (1–100) & Weak-Foot CA traps"}
          </span>
        </div>

        <div className="iw-pill-toggles">
          <button
            type="button"
            className={`iw-chip ${compareOpen ? "is-active" : ""}`}
            onClick={() => {
              trackToolInteract("cacalc", "toggle_compare", 1000);
              setCompareOpen((v) => !v);
            }}
          >
            <span>{compareOpen ? "Comparing A vs B" : "Compare Player"}</span>
          </button>

          <button
            type="button"
            className="iw-chip"
            onClick={() => {
              setImportOpen((v) => !v);
              setScanStatus("");
            }}
            title="Press Ctrl+V with a player screenshot, paste attributes, or import a squad table"
          >
            <span>Scan Screenshot / Import</span>
          </button>

          <Fm27InfoTip
            content="Unofficial fan-made estimator: compares positional CA consumption (including Weak Foot & extra natural roles) against published 200,000-match FM27 non-linear match-engine weights."
            label="How Estimated CA vs Meta Score works"
          />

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
          "Pick your player's Pitch Position (GK to ST)",
          "Enter Quick 11 Key Stats — or press Ctrl+V with a player screenshot for All 36 Stats",
          "Spot Weak-Foot CA traps, speed/jumping breakpoints & best Individual Training Focus"
        ]}
        rightAction={
          squadPlayers.length > 1 ? (
            <label
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                fontSize: 12,
                color: "var(--ink-2)"
              }}
            >
              <span>Imported Squad:</span>
              <select
                value={selectedSquadId}
                onChange={(e) => {
                  const sp = squadPlayers.find((p) => p.id === e.target.value);
                  if (sp) applySquadPlayer(sp, "Squad Table");
                }}
                style={{
                  minHeight: "1.625rem",
                  borderRadius: 7,
                  border: "1px solid var(--accent-line)",
                  background: "var(--bg-canvas)",
                  color: "var(--ink-1)",
                  padding: "2px 8px",
                  fontSize: "0.75rem"
                }}
              >
                {squadPlayers.map((sp) => (
                  <option key={sp.id} value={sp.id}>
                    {sp.name}
                  </option>
                ))}
              </select>
            </label>
          ) : undefined
        }
      />

      {importOpen && (
        <div
          className="iw-dropzone"
          style={{ marginBottom: 14 }}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const f = e.dataTransfer?.files?.[0];
            if (f) handleDroppedFile(f);
          }}
        >
          <div style={{ flex: "1 1 300px", minWidth: 0 }}>
            <div style={{ fontSize: 13.5, fontWeight: 600, color: "var(--ink-1)" }}>
              Import into {compareOpen && editingSlot === "b" ? "Player B" : "Player A"}: Screenshot (
              <code>Ctrl+V</code>), Text, or Squad Table (<code>.html</code> / <code>.csv</code>)
            </div>
            <p style={{ fontSize: "0.75rem", color: "var(--ink-3)", margin: "3px 0 0", lineHeight: 1.5 }}>
              Press <strong>Ctrl+V</strong> anywhere after snipping an FM27 player profile, drop an exported{" "}
              <code>.html</code> / <code>.csv</code> view, or paste <code>1–20</code> text lines below.
            </p>
            {scanStatus && (
              <div style={{ fontSize: 12, color: "var(--accent-ink)", marginTop: 4 }}>{scanStatus}</div>
            )}
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <input
              ref={imgFileRef}
              type="file"
              accept="image/*"
              style={{ display: "none" }}
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) runPlayerImageOcr(f);
                e.target.value = "";
              }}
            />
            <input
              ref={htmlFileRef}
              type="file"
              accept=".html,.htm,.txt,.tsv,.csv"
              style={{ display: "none" }}
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleDroppedFile(f);
                e.target.value = "";
              }}
            />
            <button
              type="button"
              className="iw-primary-btn"
              disabled={scanBusy}
              onClick={() => imgFileRef.current?.click()}
            >
              {scanBusy ? "Scanning..." : "Upload Screenshot"}
            </button>
            <button
              type="button"
              className="iw-chip"
              onClick={() => htmlFileRef.current?.click()}
            >
              <span>Import Table (.html / .csv)</span>
            </button>
          </div>
          <div style={{ width: "100%" }}>
            <textarea
              value={pasteRaw}
              onChange={(e) => setPasteRaw(e.target.value)}
              rows={2}
              className="iw-paste-area"
              placeholder="Or paste 1–20 attribute text (e.g. Pace 17, Acceleration 16, Jumping Reach 18, Vision 14)..."
            />
            {pasteRaw.trim() && (
              <button
                type="button"
                className="iw-chip"
                style={{ marginTop: 6 }}
                onClick={() => applyParsedAttributes(pasteRaw, "Pasted Text")}
              >
                <span>Apply Pasted Stats</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* 8 Pitch Position Slots */}
      <section aria-label="Pitch position groups">
        <div className="iw-zones-8">
          {POSITION_GROUPS.map((g) => {
            const isAct = g.id === pos;
            return (
              <button
                key={g.id}
                type="button"
                className={`iw-zone-tile ${isAct ? "is-active" : ""}`}
                title={`${g.name} — ${g.sub.replace("In", "In-Possession").replace("Out", "Out-of-Possession")} roles`}
                onClick={() => {
                  if (g.id === pos) return;
                  setPos(g.id);
                  if (g.id === "gk") {
                    setExtraPosA(0);
                    setExtraPosB(0);
                  }
                  if (activePreset !== null && !customNamedA) {
                    const clean12 = createDefaultCaAttrs(undefined, 12);
                    setAttrsA(clean12);
                    setWeakFootA(9);
                    setExtraPosA(0);
                    setNameA("Player A");
                    setHasFullStatsA(inputMode === "full");
                  }
                  setActivePreset(null);
                }}
              >
                <div className="iw-zone-top">
                  <strong className="iw-zone-name">{g.short}</strong>
                </div>
                <span className="iw-zone-sub">{g.name}</span>
                <span style={{ fontSize: 10.5, color: "var(--ink-4)" }}>
                  {g.sub.replace("In", "IP").replace("Out", "OOP")} roles
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Compare Slot Switcher when Compare Mode is open */}
      {compareOpen && (
        <section
          className="iw-smart-bar"
          aria-label="Active player slot for editing"
          style={{ marginTop: 10 }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", maxWidth: "100%", minWidth: 0 }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: "var(--ink-2)" }}>Editing Profile:</span>
            <div
              className="iw-soft-seg"
              role="group"
              aria-label="Select Player A or Player B"
              style={{ flexWrap: "wrap", maxWidth: "100%", borderRadius: 12 }}
            >
              <button
                type="button"
                className={`tabular ${editingSlot === "a" ? "is-active" : ""}`}
                style={{ flex: "1 1 auto", textAlign: "center" }}
                onClick={() => setEditingSlot("a")}
              >
                Player A ({resultA.metaScore100} Meta · ~{resultA.estimatedCa} CA)
              </button>
              <button
                type="button"
                className={`tabular ${editingSlot === "b" ? "is-active" : ""}`}
                style={{ flex: "1 1 auto", textAlign: "center" }}
                onClick={() => setEditingSlot("b")}
              >
                Player B ({comparison?.b.metaScore100} Meta · ~{comparison?.b.estimatedCa} CA)
              </button>
            </div>
            <input
              type="text"
              value={editingSlot === "b" ? nameB : nameA}
              onChange={(e) => {
                if (editingSlot === "b") {
                  setNameB(e.target.value);
                } else {
                  setNameA(e.target.value);
                  setCustomNamedA(Boolean(e.target.value.trim()));
                }
              }}
              aria-label="Player label"
              placeholder={editingSlot === "b" ? "Player B name..." : "Player A name..."}
              style={{
                minHeight: 28,
                borderRadius: 7,
                border: "1px solid var(--line)",
                background: "var(--bg-elevated)",
                color: "var(--ink-1)",
                padding: "3px 9px",
                fontSize: 12.5,
                width: 175
              }}
            />
          </div>
          <button
            type="button"
            className="iw-reset-btn"
            onClick={() => {
              setAttrsB({ ...attrsA });
              setWeakFootB(weakFootA);
              setExtraPosB(pos === "gk" ? 0 : extraPosA);
              setHasFullStatsB(hasFullStatsA);
              setNameB(`${nameA} (Copy)`);
              setEditingSlot("b");
              showToast("Cloned Player A into Player B for what-if testing");
            }}
          >
            Clone A → B
          </button>
        </section>
      )}

      {/* Sample Presets + Mode Toggle Bar */}
      <section className="iw-smart-bar" aria-label="Sample player archetypes and input depth">
        <div
          className="iw-chips"
          style={{
            flexWrap: "wrap",
            overflowX: "visible",
            WebkitMaskImage: "none",
            maskImage: "none",
            paddingRight: 0
          }}
        >
          <span style={{ fontSize: 12, color: "var(--ink-3)" }}>Archetypes:</span>
          {SAMPLE_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              className={`iw-chip ${activePreset === p.id && (!compareOpen || editingSlot === "a") ? "is-active" : ""}`}
              onClick={() => applyPreset(p)}
            >
              <span>{p.label}</span>
            </button>
          ))}
        </div>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <div className="iw-soft-seg" role="group" aria-label="Calculator input depth">
            <button
              type="button"
              className={inputMode === "fast" ? "is-active" : ""}
              onClick={() => setInputMode("fast")}
              title="Quick 11-attribute entry for fast mobile & console comparison"
            >
              Quick 11 Key Stats
            </button>
            <button
              type="button"
              className={inputMode === "full" ? "is-active" : ""}
              onClick={() => {
                if (activePreset === null && !hasFullStatsA) {
                  // Freeze the current proportional baseline into the 25 secondary slots cleanly when opening All 36
                  const base = resultA.assumedSecondaryBaseline ?? 12;
                  const fastSetCur = new Set<PlayerAttrKey>(FAST_KEYS_BY_POS[pos]);
                  setAttrsA((prev) => {
                    const next = { ...prev };
                    (Object.keys(next) as PlayerAttrKey[]).forEach((k) => {
                      if (!fastSetCur.has(k)) next[k] = base;
                    });
                    return next;
                  });
                }
                setHasFullStatsA(true);
                setHasFullStatsB(true);
                setInputMode("full");
              }}
              title="All 36 player attributes for exact Current Ability & technical bloat inspection"
            >
              All 36 Stats
            </button>
          </div>
          <button type="button" onClick={resetAll12} className="iw-reset-btn">
            Reset All to 12
          </button>
        </div>
      </section>

      {/* Weak Foot, Extra Natural Positions & Scouted Range Bar */}
      <section
        className="iw-smart-bar"
        aria-label="Hidden Current Ability modifiers and scouted range"
        style={{ marginTop: 8, gap: 12 }}
      >
        <div style={{ display: "inline-flex", alignItems: "center", gap: 6, flexWrap: "wrap", maxWidth: "100%" }}>
          <span style={{ fontSize: 12, fontWeight: 600, color: "var(--ink-2)" }}>Weak Foot:</span>
          <div
            className="iw-soft-seg"
            role="group"
            aria-label="Weak foot strength"
            style={{ flexWrap: "wrap", maxWidth: "100%" }}
          >
            {WEAK_FOOT_PRESETS.map((wf) => {
              const isSelected =
                wf.id === "one_footed"
                  ? activeWeakFoot <= 6
                  : wf.id === "reasonable"
                  ? activeWeakFoot >= 7 && activeWeakFoot <= 11
                  : wf.id === "strong"
                  ? activeWeakFoot >= 12 && activeWeakFoot <= 14
                  : activeWeakFoot >= 15;
              const compactLabel =
                wf.id === "one_footed"
                  ? "Weak"
                  : wf.id === "reasonable"
                  ? "Reasonable"
                  : wf.id === "strong"
                  ? "Strong"
                  : "Either";
              return (
                <button
                  key={wf.id}
                  type="button"
                  className={isSelected ? "is-active" : ""}
                  onClick={() => updateActiveWeakFoot(wf.value)}
                  title={wf.label}
                >
                  {compactLabel}
                </button>
              );
            })}
          </div>
        </div>

        {pos !== "gk" && (
          <div style={{ display: "inline-flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: "var(--ink-2)" }}>Extra Natural Pos:</span>
            <div className="iw-soft-seg" role="group" aria-label="Additional natural positions beyond primary slot">
              {[0, 1, 2, 3].map((cnt) => (
                <button
                  key={cnt}
                  type="button"
                  className={activeExtraPos === cnt ? "is-active" : ""}
                  onClick={() => updateActiveExtraPos(cnt)}
                  title={
                    cnt === 0
                      ? "1 natural position only (0 extra CA cost)"
                      : `+${cnt} extra natural pitch position${cnt > 1 ? "s" : ""} (~+${cnt * 4} CA cost)`
                  }
                >
                  {cnt === 0 ? "0 (Single)" : `+${cnt}`}
                </button>
              ))}
            </div>
          </div>
        )}

        <div style={{ display: "inline-flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
          <span style={{ fontSize: 12, fontWeight: 600, color: "var(--ink-2)" }}>Scouted Range:</span>
          <div className="iw-soft-seg" role="group" aria-label="Scouted attribute uncertainty range">
            {[
              { v: 0, lbl: "Exact" },
              { v: 1, lbl: "±1" },
              { v: 2, lbl: "±2" }
            ].map((sp) => (
              <button
                key={sp.v}
                type="button"
                className={scoutSpread === sp.v ? "is-active" : ""}
                onClick={() => setScoutSpread(sp.v)}
                title={
                  sp.v === 0
                    ? "Attributes are fully scouted exact numbers"
                    : `Show Min–Max CA & Meta band for partially scouted ±${sp.v} ranges`
                }
              >
                {sp.lbl}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="iw-calc-split">
        <div>
          {inputMode === "fast" ? (
            <>
              <div className="iw-sec-head">
                <h2 className="iw-sec-title">
                  Quick 11 Match-Engine Drivers ({POSITION_GROUPS.find((g) => g.id === pos)?.short})
                </h2>
                <span className="iw-sec-sub">
                  <span>
                    <span style={{ color: "var(--accent-ink)", fontWeight: 600 }}>Green</span> = top 3 weights
                  </span>
                  <button
                    type="button"
                    className="iw-reset-btn"
                    style={{ padding: "1px 8px" }}
                    onClick={() => {
                      setHasFullStatsA(true);
                      setHasFullStatsB(true);
                      setInputMode("full");
                    }}
                  >
                    Edit All 36 Stats →
                  </button>
                </span>
              </div>
              <div className="iw-attr-grid iw-attr-grid-3">
                {fastKeys.map((k, idx) => renderAttrCard(k, idx))}
              </div>
              <p
                style={{
                  fontSize: 12,
                  color: "var(--ink-3)",
                  marginTop: 10,
                  lineHeight: 1.55
                }}
              >
                {typeof activeResult.assumedSecondaryBaseline === "number" ? (
                  <>
                    Quick 11 mode scales unlisted secondary stats (~
                    <strong className="tabular">{activeResult.assumedSecondaryBaseline}/20</strong>) to match
                    your player&apos;s tier. Switch to <strong>All 36 Stats</strong> or press{" "}
                    <strong>Ctrl+V</strong> with an in-game screenshot to inspect exact technical CA bloat.
                  </>
                ) : (
                  <>
                    Full 36-attribute profile active underneath Quick 11 view. Switch to{" "}
                    <strong>All 36 Stats</strong> to inspect or edit secondary Technical and Mental stats.
                  </>
                )}
              </p>
            </>
          ) : (
            <>
              <div className="iw-sec-head">
                <h2 className="iw-sec-title">
                  {pos === "gk"
                    ? `Goalkeeping & Technical (${techKeys.length})`
                    : `Technical Attributes (${techKeys.length} · A–Z)`}
                </h2>
                <span className="iw-sec-sub">
                  <span style={{ color: "var(--accent-ink)", fontWeight: 600 }}>Green</span> = top meta king ·{" "}
                  <span style={{ color: "var(--supp-ink)", fontWeight: 500 }}>Slate</span> = secondary meta
                </span>
              </div>
              <div className="iw-attr-grid iw-attr-grid-3">
                {techKeys.map((k) => renderAttrCard(k))}
              </div>

              <div className="iw-sec-head">
                <h2 className="iw-sec-title">Mental Attributes ({MENTAL_PLAYER_KEYS.length} · A–Z)</h2>
                <span className="iw-sec-sub">Anticipation, Concentration &amp; Work Rate floor</span>
              </div>
              <div className="iw-attr-grid iw-attr-grid-3">
                {MENTAL_PLAYER_KEYS.map((k) => renderAttrCard(k))}
              </div>

              <div className="iw-sec-head">
                <h2 className="iw-sec-title">Physical Attributes ({PHYSICAL_PLAYER_KEYS.length} · A–Z)</h2>
                <span className="iw-sec-sub">Non-linear Pace, Acceleration &amp; convex Jumping Reach</span>
              </div>
              <div className="iw-attr-grid iw-attr-grid-3">
                {PHYSICAL_PLAYER_KEYS.map((k) => renderAttrCard(k))}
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
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6, minWidth: 0 }}>
              <strong
                style={{
                  fontSize: 12,
                  color: "var(--ink-1)",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis"
                }}
              >
                {activeResult.efficiencyLabel}
              </strong>
            </span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
              <strong className="tabular" style={{ fontSize: 13, color: "var(--accent-ink)" }}>
                Meta {activeResult.metaScore100}/100
              </strong>
              <span className="tabular" style={{ fontSize: 12, color: "var(--ink-2)" }}>
                ~{activeResult.estimatedCa} CA ↓
              </span>
            </span>
          </div>
        </div>

        {/* Right-Hand Sticky Evaluation Panel */}
        <aside
          ref={resultPanelRef}
          className="iw-result-panel"
          aria-label="Estimated Current Ability and Match-Engine Meta Score results"
        >
          <div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 8,
                flexWrap: "wrap"
              }}
            >
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 600,
                  color: "var(--ink-3)",
                  textTransform: "uppercase"
                }}
              >
                {compareOpen
                  ? `Editing Player ${editingSlot.toUpperCase()} (${activeResult.posShort})`
                  : customNamedA
                  ? `${nameA} · CA vs Meta (${activeResult.posShort})`
                  : `CA vs Meta Breakdown (${activeResult.posShort})`}
              </span>
              <div style={{ display: "inline-flex", gap: 6 }}>
                <button
                  type="button"
                  className="iw-reset-btn"
                  onClick={() => {
                    copyPlainText(shareUrl);
                    showToast("Copied pre-filled calculator URL");
                  }}
                  title="Copy pre-filled URL to share or bookmark this exact player profile"
                >
                  Copy Link
                </button>
                <button
                  type="button"
                  className="iw-reset-btn"
                  onClick={() => {
                    copyPlainText(
                      `FM27 ${activeResult.posShort} Summary: Meta ${activeResult.metaScore100}/100 (${activeResult.gdDeltaPer38 >= 0 ? "+" : ""}${activeResult.gdDeltaPer38} Goals/38 Games) vs Est. CA ~${activeResult.estimatedCa}/200 — ${activeResult.efficiencyLabel}. ${divisionBench.divisionShort}: ${formatOrdinalPercentile(divisionBench.metaPercentile)} %ile Meta (${divisionBench.metaTierLabel}) vs ${formatOrdinalPercentile(divisionBench.caPercentile)} %ile CA. Best Focus: ${activeResult.trainingFocuses[0]?.focusName ?? "Quickness"}.`
                    );
                    showToast("Copied text summary to clipboard");
                  }}
                  title="Copy a 1-line text summary of Meta Score, Estimated CA, and best Training Focus"
                >
                  Copy Summary
                </button>
              </div>
            </div>

            {/* Side-by-Side Compare Summary Card */}
            {compareOpen && comparison && (
              <div
                style={{
                  marginTop: 8,
                  marginBottom: 10,
                  padding: "10px 12px",
                  borderRadius: 11,
                  background: "var(--bg-elevated)",
                  border: "1px solid var(--accent-line)"
                }}
              >
                <div
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    color: "var(--accent-ink)",
                    textTransform: "uppercase",
                    marginBottom: 6
                  }}
                >
                  Head-to-Head A vs B ({activeResult.posShort})
                </div>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr auto 1fr",
                    gap: 6,
                    alignItems: "center",
                    fontSize: 12
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div
                      style={{
                        fontWeight: 600,
                        color: "var(--ink-1)",
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis"
                      }}
                    >
                      A: {nameA || "Player A"}
                    </div>
                    <div className="tabular" style={{ color: "var(--accent-ink)", fontWeight: 700 }}>
                      {comparison.a.metaScore100} Meta
                    </div>
                    <div className="tabular" style={{ fontSize: 11, color: "var(--ink-3)" }}>
                      ~{comparison.a.estimatedCa} CA ({comparison.a.gdDeltaPer38 >= 0 ? "+" : ""}
                      {comparison.a.gdDeltaPer38} Goals/38)
                    </div>
                  </div>
                  <div
                    className="tabular"
                    style={{
                      padding: "3px 7px",
                      borderRadius: 999,
                      fontSize: 11,
                      fontWeight: 700,
                      background: "var(--accent-soft)",
                      color: "var(--accent-ink)",
                      whiteSpace: "nowrap"
                    }}
                  >
                    {comparison.metaDiff === 0
                      ? "Even"
                      : comparison.metaDiff > 0
                      ? `+${comparison.metaDiff} B`
                      : `+${Math.abs(comparison.metaDiff)} A`}
                  </div>
                  <div style={{ minWidth: 0, textAlign: "right" }}>
                    <div
                      style={{
                        fontWeight: 600,
                        color: "var(--ink-1)",
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis"
                      }}
                    >
                      B: {nameB || "Player B"}
                    </div>
                    <div className="tabular" style={{ color: "var(--info-ink)", fontWeight: 700 }}>
                      {comparison.b.metaScore100} Meta
                    </div>
                    <div className="tabular" style={{ fontSize: 11, color: "var(--ink-3)" }}>
                      ~{comparison.b.estimatedCa} CA ({comparison.b.gdDeltaPer38 >= 0 ? "+" : ""}
                      {comparison.b.gdDeltaPer38} Goals/38)
                    </div>
                  </div>
                </div>
                <p
                  style={{
                    fontSize: 11.5,
                    color: "var(--ink-2)",
                    margin: "8px 0 0",
                    lineHeight: 1.45
                  }}
                >
                  {comparison.verdict}
                </p>
              </div>
            )}

            {/* Primary Dual Score Hero */}
            <div className="iw-result-hero" style={{ display: "block" }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "baseline",
                  gap: 8
                }}
              >
                <div>
                  <div
                    style={{
                      fontSize: "0.6875rem",
                      color: "var(--accent-ink)",
                      fontWeight: 700,
                      letterSpacing: "0.04em"
                    }}
                  >
                    MATCH-ENGINE META SCORE
                  </div>
                  <div style={{ fontSize: "0.8125rem", color: "var(--ink-2)", marginTop: 2 }}>
                    Est. Season Impact:{" "}
                    <strong
                      className="tabular"
                      title="Estimated goal-difference swing over a 38-game league season vs a baseline 12-attribute starter"
                      style={{
                        color:
                          activeResult.gdDeltaPer38 >= 0 ? "var(--accent-ink)" : "var(--ink-2)"
                      }}
                    >
                      {activeResult.gdDeltaPer38 >= 0 ? "+" : ""}
                      {activeResult.gdDeltaPer38} Goals / 38 Games
                    </strong>
                  </div>
                  {scoutSpread > 0 && (
                    <div className="tabular" style={{ fontSize: 11, color: "var(--ink-3)", marginTop: 2 }}>
                      Scouted ±{scoutSpread} Band: {activeResult.metaRange.minMeta}–
                      {activeResult.metaRange.maxMeta} Meta
                    </div>
                  )}
                </div>
                <div style={{ textAlign: "right", whiteSpace: "nowrap", flexShrink: 0 }}>
                  <strong
                    className="tabular"
                    style={{ fontSize: "1.5rem", color: "var(--accent-ink)", lineHeight: 1 }}
                  >
                    {activeResult.metaScore100}
                  </strong>
                  <span style={{ fontSize: "0.75rem", color: "var(--ink-3)", marginLeft: 3 }}>
                    / 100
                  </span>
                </div>
              </div>

              <div style={{ height: 1, background: "var(--line)", margin: "10px 0" }} />

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "baseline",
                  gap: 8
                }}
              >
                <div>
                  <div
                    style={{
                      fontSize: "0.6875rem",
                      color: "var(--info-ink)",
                      fontWeight: 700,
                      letterSpacing: "0.04em"
                    }}
                  >
                    ESTIMATED CURRENT ABILITY (CA)
                  </div>
                  <div style={{ fontSize: "0.75rem", color: "var(--ink-3)", marginTop: 2 }}>
                    Weak-Foot Tax:{" "}
                    <strong className="tabular" style={{ color: "var(--ink-2)" }}>
                      +{activeResult.weakFootCaTax} CA
                    </strong>
                    {activeResult.multiPosCaTax > 0 && (
                      <>
                        {" "}
                        · Extra Pos:{" "}
                        <strong className="tabular" style={{ color: "var(--ink-2)" }}>
                          +{activeResult.multiPosCaTax} CA
                        </strong>
                      </>
                    )}
                  </div>
                  {scoutSpread > 0 && (
                    <div className="tabular" style={{ fontSize: 11, color: "var(--ink-3)", marginTop: 2 }}>
                      Scouted ±{scoutSpread} Band: ~{activeResult.caRange.minCa}–
                      {activeResult.caRange.maxCa} CA
                    </div>
                  )}
                </div>
                <div style={{ textAlign: "right", whiteSpace: "nowrap", flexShrink: 0 }}>
                  <strong
                    className="tabular"
                    style={{ fontSize: "1.25rem", color: "var(--info-ink)", lineHeight: 1 }}
                  >
                    ~{activeResult.estimatedCa}
                  </strong>
                  <span style={{ fontSize: "0.75rem", color: "var(--ink-3)", marginLeft: 3 }}>
                    / 200
                  </span>
                </div>
              </div>

              {/* Efficiency Verdict Banner */}
              <div
                style={{
                  marginTop: 10,
                  padding: "8px 10px",
                  borderRadius: 9,
                  background: tierStyle.bg,
                  border: `1px solid ${tierStyle.border}`
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 6,
                    flexWrap: "wrap"
                  }}
                >
                  <strong style={{ fontSize: 12.5, color: tierStyle.color }}>
                    {activeResult.efficiencyLabel}
                  </strong>
                  <span
                    className="tabular"
                    title="Difference between this player's Meta Score and a balanced uniform player of the same Estimated CA"
                    style={{ fontSize: 11.5, fontWeight: 700, color: tierStyle.color }}
                  >
                    {activeResult.efficiencyDelta >= 0 ? "+" : ""}
                    {activeResult.efficiencyDelta} vs {activeResult.expectedMetaForCa} Expected Meta
                  </span>
                </div>
                <p
                  style={{
                    fontSize: 11.5,
                    color: "var(--ink-2)",
                    margin: "4px 0 0",
                    lineHeight: 1.45
                  }}
                >
                  {activeResult.efficiencySummary}
                </p>
              </div>
            </div>

            {/* Verified db\2700 8-Division Positional Benchmark Card */}
            <div style={{ marginTop: 12 }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 6,
                  flexWrap: "wrap",
                  marginBottom: 6
                }}
              >
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 600,
                    color: "var(--ink-3)",
                    textTransform: "uppercase",
                    letterSpacing: "0.04em"
                  }}
                >
                  Division Benchmark (Data: 27.1)
                </span>
                <div style={{ display: "inline-flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                  <select
                    value={benchmarkDiv}
                    onChange={(e) => {
                      const next = e.target.value as Fm27DivisionId;
                      setBenchmarkDiv(next);
                      trackToolInteract("cacalc", `bench_div_${next}`, 400);
                    }}
                    aria-label="Benchmark league division"
                    style={{
                      minHeight: 26,
                      borderRadius: 7,
                      border: "1px solid var(--line-strong)",
                      background: "var(--bg-elevated)",
                      color: "var(--ink-1)",
                      padding: "2px 7px",
                      fontSize: 11.5,
                      fontWeight: 600,
                      maxWidth: 148
                    }}
                  >
                    {FM27_DIVISION_BENCHMARKS.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.shortName}
                      </option>
                    ))}
                  </select>
                  <div className="iw-soft-seg" role="group" aria-label="Benchmark wage currency">
                    <button
                      type="button"
                      className={curr === "GBP" ? "is-active" : ""}
                      aria-label="Show benchmark wages in GBP"
                      onClick={() => {
                        switchCurrency("GBP");
                        safeWritePrefs({ currency: "GBP" });
                      }}
                    >
                      £
                    </button>
                    <button
                      type="button"
                      className={curr === "EUR" ? "is-active" : ""}
                      aria-label="Show benchmark wages in EUR"
                      onClick={() => {
                        switchCurrency("EUR");
                        safeWritePrefs({ currency: "EUR" });
                      }}
                    >
                      €
                    </button>
                  </div>
                </div>
              </div>

              <div
                style={{
                  borderRadius: 10,
                  padding: "9px 11px",
                  background: "var(--bg-elevated)",
                  border: "1px solid var(--line)"
                }}
              >
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: 8
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 10.5, fontWeight: 600, color: "var(--ink-3)" }}>
                      Pitch Meta Rank
                    </div>
                    <div
                      className="tabular"
                      style={{ fontSize: 15, fontWeight: 700, color: "var(--accent-ink)", lineHeight: 1.25 }}
                    >
                      {formatOrdinalPercentile(divisionBench.metaPercentile)} %ile
                    </div>
                    <div
                      style={{
                        fontSize: 10.5,
                        color: "var(--ink-2)",
                        marginTop: 1,
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis"
                      }}
                      title={`${divisionBench.metaTierLabel} · Median ${divisionBench.medianMeta} Meta (n=${divisionBench.sampleSize})`}
                    >
                      {divisionBench.metaTierLabel} (Med {divisionBench.medianMeta})
                    </div>
                    <div
                      style={{
                        marginTop: 5,
                        height: 4,
                        borderRadius: 999,
                        background: "var(--bg-canvas)",
                        overflow: "hidden"
                      }}
                    >
                      <div
                        style={{
                          width: `${divisionBench.metaPercentile}%`,
                          height: "100%",
                          background: "var(--accent)",
                          borderRadius: 999
                        }}
                      />
                    </div>
                  </div>

                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 10.5, fontWeight: 600, color: "var(--ink-3)" }}>
                      CA &amp; Wage Tier
                    </div>
                    <div
                      className="tabular"
                      style={{ fontSize: 15, fontWeight: 700, color: "var(--info-ink)", lineHeight: 1.25 }}
                    >
                      {formatOrdinalPercentile(divisionBench.caPercentile)} %ile
                    </div>
                    <div
                      style={{
                        fontSize: 10.5,
                        color: "var(--ink-2)",
                        marginTop: 1,
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis"
                      }}
                      title={`Median ${divisionBench.medianCa} CA · Median ${formatBenchmarkWage(divisionBench.medianWageGbp, curr)}`}
                    >
                      Med {divisionBench.medianCa} CA · {formatBenchmarkWage(divisionBench.medianWageGbp, curr)}
                    </div>
                    <div
                      style={{
                        marginTop: 5,
                        height: 4,
                        borderRadius: 999,
                        background: "var(--bg-canvas)",
                        overflow: "hidden"
                      }}
                    >
                      <div
                        style={{
                          width: `${divisionBench.caPercentile}%`,
                          height: "100%",
                          background: "var(--info-ink)",
                          borderRadius: 999
                        }}
                      />
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    marginTop: 9,
                    paddingTop: 8,
                    borderTop: "1px solid var(--line)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 8,
                    flexWrap: "wrap"
                  }}
                >
                  <div className="tabular" style={{ fontSize: 11, color: "var(--ink-2)", minWidth: 0, lineHeight: 1.4 }}>
                    <span>
                      Pitch-Value:{" "}
                      <strong style={{ color: "var(--ink-1)" }}>
                        {formatBenchmarkWage(divisionBench.fairWageForMetaGbp, curr)}
                      </strong>
                    </span>
                    <span style={{ color: "var(--ink-3)" }}> · </span>
                    <span>
                      CA Ask:{" "}
                      <strong style={{ color: "var(--ink-1)" }}>
                        ~{formatBenchmarkWage(divisionBench.expectedWageForCaGbp, curr)}
                      </strong>
                    </span>
                  </div>
                  <label
                    htmlFor="ca-bench-wage-input"
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 4,
                      fontSize: 10.5,
                      color: "var(--ink-3)",
                      flexShrink: 0
                    }}
                  >
                    <span>{curr === "EUR" ? "€k:" : "£k:"}</span>
                    <input
                      id="ca-bench-wage-input"
                      type="number"
                      inputMode="decimal"
                      min={0}
                      step="0.5"
                      value={wageInputK}
                      onChange={(e) => setWageInputK(e.target.value)}
                      placeholder="Wage k/wk"
                      aria-label="Optional player weekly wage in thousands per week"
                      style={{
                        width: 86,
                        height: 24,
                        borderRadius: 6,
                        border: "1px solid var(--line-strong)",
                        background: "var(--bg-canvas)",
                        color: "var(--ink-1)",
                        padding: "0 6px",
                        fontSize: 11,
                        outline: "none"
                      }}
                    />
                  </label>
                </div>

                <div
                  style={{
                    marginTop: 7,
                    padding: "6px 8px",
                    borderRadius: 7,
                    background: benchSignalStyle.bg,
                    border: `1px solid ${benchSignalStyle.border}`,
                    fontSize: 11,
                    color: "var(--ink-2)",
                    lineHeight: 1.4
                  }}
                >
                  <strong style={{ color: benchSignalStyle.color, marginRight: 5 }}>
                    {divisionBench.moneyballLabel}:
                  </strong>
                  <span>{divisionBench.verdictText}</span>
                </div>
                <div style={{ marginTop: 4, fontSize: 10, color: "var(--ink-3)" }}>
                  Benchmarked on {divisionBench.clubs} {divisionBench.divisionShort} clubs (20-man first-team squads, n={divisionBench.sampleSize} {activeResult.posShort} fits · Data: 27.1).
                </div>
              </div>
            </div>

            {/* Non-Linear Threshold & Cliff Flags */}
            {activeResult.cliffFlags.length > 0 && (
              <div style={{ marginTop: 12 }}>
                <div
                  style={{
                    fontSize: 11,
                    fontWeight: 600,
                    color: "var(--ink-3)",
                    textTransform: "uppercase",
                    letterSpacing: "0.04em",
                    marginBottom: 6
                  }}
                >
                  Key Attribute Breakpoints
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  {activeResult.cliffFlags.map((f, idx) => (
                    <div
                      key={idx}
                      style={{
                        padding: "7px 10px",
                        borderRadius: 9,
                        background:
                          f.severity === "positive" ? "var(--accent-soft)" : "var(--gold-soft)",
                        border: `1px solid ${
                          f.severity === "positive" ? "var(--accent-line)" : "var(--gold-line)"
                        }`
                      }}
                    >
                      <div
                        style={{
                          fontSize: 12,
                          fontWeight: 600,
                          color:
                            f.severity === "positive" ? "var(--accent-ink)" : "var(--gold-ink)"
                        }}
                      >
                        {f.title}
                      </div>
                      <div style={{ fontSize: 11.5, color: "var(--ink-2)", marginTop: 2 }}>
                        {f.detail}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* CA Drain / Bloat Breakdown */}
            <div style={{ marginTop: 12 }}>
              <div
                style={{
                  fontSize: 11,
                  fontWeight: 600,
                  color: "var(--ink-3)",
                  textTransform: "uppercase",
                  letterSpacing: "0.04em",
                  marginBottom: 6
                }}
              >
                CA Budget Overhead &amp; Low-Meta Drains
              </div>
              {activeResult.caDrains.length === 0 ? (
                <div
                  style={{
                    padding: "7px 10px",
                    borderRadius: 9,
                    background: "var(--bg-elevated)",
                    border: "1px solid var(--line)",
                    fontSize: 11.5,
                    color: "var(--ink-2)"
                  }}
                >
                  Lean CA distribution — minimal points wasted on Weak Foot or low-impact technical stats.
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                  {activeResult.caDrains.map((d, idx) => (
                    <div
                      key={idx}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 8,
                        padding: "6px 10px",
                        borderRadius: 8,
                        background: "var(--bg-elevated)",
                        border: "1px solid var(--line)"
                      }}
                    >
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: 12, fontWeight: 600, color: "var(--ink-1)" }}>
                          {d.label}
                        </div>
                        <div style={{ fontSize: 11, color: "var(--ink-3)" }}>{d.note}</div>
                      </div>
                      <strong
                        className="tabular"
                        style={{
                          fontSize: 12,
                          color: "var(--gold-ink)",
                          whiteSpace: "nowrap",
                          flexShrink: 0
                        }}
                      >
                        ~{d.estCaCost} CA
                      </strong>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Individual Training Focus Ranker */}
            <div style={{ marginTop: 12 }}>
              <div
                style={{
                  fontSize: 11,
                  fontWeight: 600,
                  color: "var(--ink-3)",
                  textTransform: "uppercase",
                  letterSpacing: "0.04em",
                  marginBottom: 6
                }}
              >
                Best Individual Training Focus
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                {activeResult.trainingFocuses.map((tf, idx) => (
                  <div
                    key={tf.id}
                    style={{
                      padding: "7px 10px",
                      borderRadius: 9,
                      background: idx === 0 ? "var(--accent-soft)" : "var(--bg-elevated)",
                      border: `1px solid ${idx === 0 ? "var(--accent-line)" : "var(--line)"}`
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 8
                      }}
                    >
                      <span style={{ fontSize: 12.5, fontWeight: 600, color: "var(--ink-1)" }}>
                        {idx + 1}. {tf.focusName}{" "}
                        <span style={{ fontSize: 11, fontWeight: 400, color: "var(--ink-3)" }}>
                          ({tf.targetStats})
                        </span>
                      </span>
                      <strong
                        className="tabular"
                        style={{
                          fontSize: 12,
                          color: idx === 0 ? "var(--accent-ink)" : "var(--ink-2)",
                          whiteSpace: "nowrap",
                          flexShrink: 0
                        }}
                      >
                        +{tf.metaGainPerStep.toFixed(1)} Meta / +1
                      </strong>
                    </div>
                    <div style={{ fontSize: 11, color: "var(--ink-3)", marginTop: 2 }}>
                      {tf.reason}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Best Dual-Phase Role Bridge */}
            <div
              style={{
                marginTop: 12,
                padding: "8px 10px",
                borderRadius: 9,
                background: "var(--bg-elevated)",
                border: "1px solid var(--line)",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 8,
                flexWrap: "wrap"
              }}
            >
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 10.5, fontWeight: 700, color: "var(--ink-3)" }}>
                  BEST IN &amp; OUT OF POSSESSION ROLES
                </div>
                <div className="tabular" style={{ fontSize: 11.5, fontWeight: 600, color: "var(--ink-1)", marginTop: 2, lineHeight: 1.4 }}>
                  In: {activeResult.bestIpRole.name} ({activeResult.bestIpRole.score20.toFixed(1)}/20) · Out:{" "}
                  {activeResult.bestOopRole.name} ({activeResult.bestOopRole.score20.toFixed(1)}/20)
                </div>
              </div>
              <Link
                href={`/fm27-role-calculator?${buildCaCalculatorQuery(
                  {
                    pos,
                    attrs: activeAttrs,
                    weakFoot: activeWeakFoot,
                    extraPositions: activeExtraPos,
                    name: compareOpen && editingSlot === "b" ? nameB : customNamedA ? nameA : undefined
                  },
                  "full"
                )}`}
                className="iw-reset-btn"
                style={{ textDecoration: "none", whiteSpace: "nowrap" }}
                title="Open these exact player attributes inside the 79 Dual-Phase Role Calculator"
              >
                All 79 Roles →
              </Link>
            </div>
          </div>
        </aside>
      </div>

      {popover && (
        <div
          className="iw-popover"
          style={{ top: popover.top, left: popover.left }}
          onClick={(e) => e.stopPropagation()}
        >
          <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 4 }}>
            {Array.from({ length: 20 }, (_, i) => i + 1).map((n) => {
              const on = (activeAttrs[popover.key] ?? 12) === n;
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
                    updateActiveAttr(popover.key, n);
                    setPopover(null);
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
