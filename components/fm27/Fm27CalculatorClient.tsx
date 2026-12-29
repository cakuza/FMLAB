"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  type AttributeKey,
  type AttributeLevelId,
  attributeLabels,
  attributeLevels,
  coachingAttributes
} from "@/lib/attributeLevels";
import { calculateRating } from "@/lib/ratingFormula";
import {
  type TrainingCategory,
  type TrainingCategoryId,
  trainingCategories,
  trainingCategoryById
} from "@/lib/trainingCategories";
import { Fm27Flag, Fm27Stars } from "./Fm27Flag";
import {
  buildCoachCalculatorHash,
  buildImportedStaffMember,
  buildStaffMemberFromDbCoach,
  calcExactNumericCategory,
  CALCULATOR_COACH_INDEX,
  compareTwoCoachProfiles,
  type ImportedStaffMember,
  parseCoachCalculatorHash,
  parseCoachOcrText,
  QUICK_COACH_INDEX,
  type QuickCoachEntry,
  runDualPassBrowserOcr,
  SAMPLE_CLUB_HTML_TSV,
  stripAccents
} from "@/lib/fm27StaffOptimizer";
import {
  copyPlainText,
  Fm27QuickStart,
  Fm27Shell,
  safeReadPrefs,
  safeReadShortlist,
  safeWritePrefs,
  safeWriteShortlist
} from "./Fm27Shell";

const HASH_KEYS_12: AttributeKey[] = [
  "attacking",
  "defending",
  "fitness",
  "goalkeeping",
  "possession",
  "setPieces",
  "tactical",
  "technical",
  "discipline",
  "determination",
  "motivating",
  "tacticalKnowledge"
];

const MENTAL_KNOW_ATTRS: { key: AttributeKey; label: string }[] = [
  { key: "discipline", label: "Authority" },
  { key: "determination", label: "Determination" },
  { key: "motivating", label: "Motivating" },
  { key: "tacticalKnowledge", label: "Tactical Knowledge" }
];

const SHORT_ROLE_LABELS: Record<TrainingCategoryId, string> = {
  defendingTactical: "Def · Tactical",
  defendingTechnical: "Def · Technical",
  possessionTactical: "Poss · Tactical",
  possessionTechnical: "Poss · Technical",
  attackingTactical: "Att · Tactical",
  attackingTechnical: "Att · Technical",
  fitness: "Fitness",
  goalkeeping: "Goalkeeping",
  setPieces: "Set Pieces"
};

const DISPLAY_ROLE_LABELS: Record<TrainingCategoryId, string> = {
  defendingTactical: "Defending · Tactical",
  defendingTechnical: "Defending · Technical",
  possessionTactical: "Possession · Tactical",
  possessionTechnical: "Possession · Technical",
  attackingTactical: "Attacking · Tactical",
  attackingTechnical: "Attacking · Technical",
  fitness: "Fitness",
  goalkeeping: "Goalkeeping",
  setPieces: "Set Pieces"
};

type ZoneId = "def" | "poss" | "att" | "fitness" | "gk" | "set_pieces";

const ZONES_6: {
  id: ZoneId;
  name: string;
  cats: TrainingCategoryId[];
  styleMap?: Record<string, "tac" | "tech">;
}[] = [
  {
    id: "def",
    name: "Defending",
    cats: ["defendingTactical", "defendingTechnical"],
    styleMap: { defendingTactical: "tac", defendingTechnical: "tech" }
  },
  {
    id: "poss",
    name: "Possession",
    cats: ["possessionTactical", "possessionTechnical"],
    styleMap: { possessionTactical: "tac", possessionTechnical: "tech" }
  },
  {
    id: "att",
    name: "Attacking",
    cats: ["attackingTactical", "attackingTechnical"],
    styleMap: { attackingTactical: "tac", attackingTechnical: "tech" }
  },
  { id: "fitness", name: "Fitness", cats: ["fitness"] },
  { id: "gk", name: "Goalkeeping", cats: ["goalkeeping"] },
  { id: "set_pieces", name: "Set Pieces", cats: ["setPieces"] }
];

function ZoneIcon({ id }: { id: ZoneId }) {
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

// 100% Clean Verified FM27 Coach Presets (Zero clamped 0->1 attributes!)
const PRESETS: Record<
  string,
  { name: string; nc: string; role: TrainingCategoryId; a12: number[] }
> = {
  borrell: {
    name: "Rodolfo Borrell",
    nc: "ESP",
    role: "attackingTechnical",
    a12: [16, 13, 10, 5, 13, 10, 13, 19, 13, 16, 16, 13]
  },
  baresi: {
    name: "Giuseppe Baresi",
    nc: "ITA",
    role: "defendingTactical",
    a12: [12, 19, 7, 1, 14, 6, 18, 14, 18, 18, 19, 14]
  },
  pepe: {
    name: "Pepe",
    nc: "POR",
    role: "defendingTactical",
    a12: [5, 20, 11, 2, 16, 5, 19, 2, 20, 19, 16, 13]
  },
  hafelinger: {
    name: "Ulf Häfelinger",
    nc: "GER",
    role: "fitness",
    a12: [5, 5, 19, 2, 20, 5, 5, 5, 20, 20, 20, 5]
  },
  taffarel: {
    name: "Taffarel",
    nc: "BRA",
    role: "goalkeeping",
    a12: [4, 5, 4, 19, 10, 2, 7, 11, 16, 17, 16, 8]
  }
};

function numToLevelIdx(n: number): number {
  const idx = attributeLevels.findIndex((l) => n <= l.maxValue);
  return idx >= 0 ? idx : attributeLevels.length - 1;
}

function calcNumericCategory(
  cat: TrainingCategory,
  nums: Record<AttributeKey, number>
): { stars: number; score: number } {
  return calcExactNumericCategory(cat.id, nums);
}

function buildInitialNums(a12: number[]): Record<AttributeKey, number> {
  const out = {} as Record<AttributeKey, number>;
  HASH_KEYS_12.forEach((k, idx) => {
    out[k] = Math.min(20, Math.max(1, Number(a12[idx]) || 10));
  });
  return out;
}

const SHORT_BAND_LABELS: Record<AttributeLevelId, string> = {
  unsuited: "Unsuit.",
  reasonable: "Reas.",
  competent: "Comp.",
  average: "Avg.",
  good: "Good",
  "very-good": "V. Good",
  outstanding: "Outst.",
  elite: "Elite"
};

function buildLevelsFromNums(nums: Record<AttributeKey, number>): Record<AttributeKey, number> {
  const out = {} as Record<AttributeKey, number>;
  HASH_KEYS_12.forEach((k) => {
    out[k] = numToLevelIdx(nums[k]);
  });
  return out;
}

export function computeCategoryImprovementTip(
  cat: TrainingCategory,
  stars: number,
  scale: "words" | "nums",
  editNums: Record<AttributeKey, number>,
  editLevels: Record<AttributeKey, number>,
  wordSelections: Record<AttributeKey, AttributeLevelId>
): string {
  let tip = `Maximum 5.0★ training ceiling reached for ${SHORT_ROLE_LABELS[cat.id]}.`;
  if (stars < 5.0) {
    const target = Math.min(5.0, stars + 0.5);
    let bestStep: { delta: number; weight: number; text: string } | null = null;
    for (const [k, w] of Object.entries(cat.weights) as [AttributeKey, number][]) {
      if (scale === "nums" && cat.id === "setPieces" && (k === "tactical" || k === "technical")) {
        continue;
      }
      if (scale === "nums") {
        const orig = editNums[k];
        for (let v = orig + 1; v <= 20; v++) {
          const probe = { ...editNums, [k]: v };
          if (calcNumericCategory(cat, probe).stars >= target) {
            const delta = v - orig;
            if (!bestStep || delta < bestStep.delta || (delta === bestStep.delta && w > bestStep.weight)) {
              bestStep = {
                delta,
                weight: w,
                text: `+${delta} ${attributeLabels[k]} (${orig} → ${v}) reaches ${target.toFixed(1)}★ in ${SHORT_ROLE_LABELS[cat.id]}.`
              };
            }
            break;
          }
        }
      } else {
        const origIdx = editLevels[k];
        for (let idx = origIdx + 1; idx < attributeLevels.length; idx++) {
          const probeSel = { ...wordSelections, [k]: attributeLevels[idx].id };
          if (calculateRating(cat.id, probeSel).stars >= target) {
            const delta = idx - origIdx;
            if (!bestStep || delta < bestStep.delta || (delta === bestStep.delta && w > bestStep.weight)) {
              bestStep = {
                delta,
                weight: w,
                text: `${attributeLabels[k]} → ${attributeLevels[idx].label} reaches ${target.toFixed(1)}★ in ${SHORT_ROLE_LABELS[cat.id]}.`
              };
            }
            break;
          }
        }
      }
    }

    if (bestStep) {
      tip = bestStep.text;
    } else {
      const fallback = (Object.entries(cat.weights) as [AttributeKey, number][])
        .filter(([k]) => (scale === "nums" ? editNums[k] < 20 : editLevels[k] < 7))
        .sort((a, b) => b[1] - a[1])[0];
      tip = fallback
        ? `Improving ${attributeLabels[fallback[0]]} gives the biggest star boost for ${SHORT_ROLE_LABELS[cat.id]}.`
        : `This profile is maxed out for ${SHORT_ROLE_LABELS[cat.id]}.`;
    }
  }
  return tip;
}

export function Fm27CalculatorClient({
  seoFooter
}: {
  seoFooter: React.ReactNode;
}) {
  const pathname = usePathname();
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [scale, setScale] = useState<"words" | "nums">("words");
  const [selectedCat, setSelectedCat] = useState<TrainingCategoryId>("defendingTactical");
  const [activePreset, setActivePreset] = useState<string | null>("pepe");
  const [loadedName, setLoadedName] = useState<string | null>("Pepe");
  const [loadedDbId, setLoadedDbId] = useState<string | null>(() => {
    const found = CALCULATOR_COACH_INDEX.find((c) => c.normName === "pepe");
    return found?.id ?? null;
  });
  const [compareMode, setCompareMode] = useState<boolean>(false);
  const [editingSlot, setEditingSlot] = useState<"A" | "B">("A");
  const [activePresetB, setActivePresetB] = useState<string | null>("borrell");
  const [loadedNameB, setLoadedNameB] = useState<string | null>("Rodolfo Borrell");
  const [loadedDbIdB, setLoadedDbIdB] = useState<string | null>(() => {
    const found = CALCULATOR_COACH_INDEX.find((c) => c.normName === "rodolfo borrell");
    return found?.id ?? null;
  });
  const [numsB, setNumsB] = useState<Record<AttributeKey, number>>(() =>
    buildInitialNums(PRESETS.borrell.a12)
  );
  const [levelsB, setLevelsB] = useState<Record<AttributeKey, number>>(() =>
    buildLevelsFromNums(buildInitialNums(PRESETS.borrell.a12))
  );
  const [shortlistIds, setShortlistIds] = useState<string[]>([]);
  const [nums, setNums] = useState<Record<AttributeKey, number>>(() =>
    buildInitialNums(PRESETS.pepe.a12)
  );
  const [levels, setLevels] = useState<Record<AttributeKey, number>>(() =>
    buildLevelsFromNums(buildInitialNums(PRESETS.pepe.a12))
  );
  const [popover, setPopover] = useState<{
    key: AttributeKey;
    top: number;
    left: number;
  } | null>(null);
  const [coachQuery, setCoachQuery] = useState<string>("");
  const [searchFocused, setSearchFocused] = useState<boolean>(false);
  const [scanOpen, setScanOpen] = useState<boolean>(false);
  const [scanBusy, setScanBusy] = useState<boolean>(false);
  const [scanStatus, setScanStatus] = useState<string>("");
  const [scanRawText, setScanRawText] = useState<string>("");
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const resultPanelRef = useRef<HTMLElement | null>(null);
  const scanFileRef = useRef<HTMLInputElement | null>(null);
  const hasUserInteractedRef = useRef<boolean>(false);
  const isEditingBRef = useRef<boolean>(false);
  const compareModeRef = useRef<boolean>(false);

  const isEditingB = compareMode && editingSlot === "B";
  isEditingBRef.current = isEditingB;
  compareModeRef.current = compareMode;
  const editNums = isEditingB ? numsB : nums;
  const editLevels = isEditingB ? levelsB : levels;
  const editActivePreset = isEditingB ? activePresetB : activePreset;
  const editLoadedName = isEditingB ? loadedNameB : loadedName;
  const editLoadedDbId = isEditingB ? loadedDbIdB : loadedDbId;
  const labelA = loadedName || "Custom Coach A";
  const labelB = loadedNameB || "Custom Coach B";

  const loadedDbEntry = useMemo(
    () => (loadedDbId ? QUICK_COACH_INDEX.find((c) => c.id === loadedDbId) ?? null : null),
    [loadedDbId]
  );
  const loadedDbEntryB = useMemo(
    () => (loadedDbIdB ? QUICK_COACH_INDEX.find((c) => c.id === loadedDbIdB) ?? null : null),
    [loadedDbIdB]
  );
  const editLoadedDbEntry = isEditingB ? loadedDbEntryB : loadedDbEntry;

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg(null), 2000);
  };

  useEffect(() => {
    const prefs = safeReadPrefs();
    if (prefs.theme === "light") setTheme("light");
    if (prefs.calcScale === "nums") setScale("nums");
    const syncShort = () => setShortlistIds(safeReadShortlist());
    syncShort();

    const applyHash = (rawHash?: string) => {
      try {
        const h =
          typeof rawHash === "string"
            ? rawHash
            : window.location.hash && window.location.hash.length > 1
            ? window.location.hash
            : window.location.search || "";
        const parsed = parseCoachCalculatorHash(h.startsWith("?") ? `#${h.slice(1)}` : h);
        if (!parsed) return;
        const nextNums = buildInitialNums(parsed.attrsA);
        setNums(nextNums);
        setLevels(buildLevelsFromNums(nextNums));
        if (parsed.scale) setScale(parsed.scale);
        if (parsed.role) {
          setSelectedCat(parsed.role);
        } else {
          // Auto-select this coach's highest-rated training category when &role= is omitted
          let bestCat: TrainingCategoryId = "defendingTactical";
          let bestStars = -1;
          let bestScore = -1;
          for (const cat of trainingCategories) {
            const r = calcExactNumericCategory(cat.id, nextNums);
            if (r.stars > bestStars || (r.stars === bestStars && r.score > bestScore)) {
              bestStars = r.stars;
              bestScore = r.score;
              bestCat = cat.id;
            }
          }
          setSelectedCat(bestCat);
        }
        if (parsed.nameA) {
          const matchedPreset =
            Object.entries(PRESETS).find(
              ([, p]) => stripAccents(p.name) === stripAccents(parsed.nameA!)
            )?.[0] ?? null;
          setActivePreset(matchedPreset);
          setLoadedName(parsed.nameA);
          const dbMatch = CALCULATOR_COACH_INDEX.find(
            (c) => c.normName === stripAccents(parsed.nameA!)
          );
          setLoadedDbId(dbMatch?.id ?? null);
        } else {
          setActivePreset(null);
          setLoadedName("Shared Coach");
          setLoadedDbId(null);
        }
        if (parsed.compareMode && parsed.attrsB) {
          const nextNumsB = buildInitialNums(parsed.attrsB);
          setNumsB(nextNumsB);
          setLevelsB(buildLevelsFromNums(nextNumsB));
          setCompareMode(true);
          if (parsed.nameB) {
            const matchedPresetB =
              Object.entries(PRESETS).find(
                ([, p]) => stripAccents(p.name) === stripAccents(parsed.nameB!)
              )?.[0] ?? null;
            setActivePresetB(matchedPresetB);
            setLoadedNameB(parsed.nameB);
            const dbMatchB = CALCULATOR_COACH_INDEX.find(
              (c) => c.normName === stripAccents(parsed.nameB!)
            );
            setLoadedDbIdB(dbMatchB?.id ?? null);
          } else {
            setActivePresetB(null);
            setLoadedNameB("Shared Coach B");
            setLoadedDbIdB(null);
          }
        }
      } catch {
        // ignore hash errors
      }
    };

    const onCmdk = (ev: Event) => {
      const d = (ev as CustomEvent).detail;
      const hashStr = typeof d === "string" ? d.split("#")[1] || "" : d?.hash || "";
      if (hashStr) applyHash(hashStr);
    };
    const onHashChange = () => applyHash();

    applyHash();
    const raf = window.requestAnimationFrame(() => applyHash());
    const t60 = window.setTimeout(() => applyHash(), 60);
    window.addEventListener("hashchange", onHashChange);
    window.addEventListener("popstate", onHashChange);
    window.addEventListener("fmwb-cmdk-jump", onCmdk as EventListener);
    window.addEventListener("fmwb-shortlist-sync", syncShort);
    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(t60);
      window.removeEventListener("hashchange", onHashChange);
      window.removeEventListener("popstate", onHashChange);
      window.removeEventListener("fmwb-cmdk-jump", onCmdk as EventListener);
      window.removeEventListener("fmwb-shortlist-sync", syncShort);
    };
  }, [pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setPopover(null);
        setSearchFocused(false);
        setScanOpen(false);
      }
    };
    const onDocClick = () => {
      setPopover(null);
      setSearchFocused(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("click", onDocClick);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("click", onDocClick);
    };
  }, []);

  const quickSearchMatches = useMemo(() => {
    const nq = stripAccents(coachQuery);
    if (!nq) return [];
    return QUICK_COACH_INDEX.filter(
      (c) => c.normName.includes(nq) || stripAccents(c.club).includes(nq)
    )
      .sort((a, b) => {
        const aHas12 = a.a12 ? 0 : 1;
        const bHas12 = b.a12 ? 0 : 1;
        const aStarts = a.normName.startsWith(nq) ? 0 : 1;
        const bStarts = b.normName.startsWith(nq) ? 0 : 1;
        return aStarts - bStarts || aHas12 - bHas12 || b.maxStars - a.maxStars;
      })
      .slice(0, 8);
  }, [coachQuery]);

  const loadQuickCoach = (entry: QuickCoachEntry & { a12: number[] }) => {
    hasUserInteractedRef.current = true;
    const nextNums = buildInitialNums(entry.a12);
    const nextLvls = buildLevelsFromNums(nextNums);
    const nextWords = {} as Record<AttributeKey, AttributeLevelId>;
    HASH_KEYS_12.forEach((k) => {
      nextWords[k] = attributeLevels[nextLvls[k]]?.id ?? "average";
    });
    if (calculateRating(entry.bestRole, nextWords).stars !== entry.maxStars) {
      setScale("nums");
    }
    const matchedPreset =
      Object.entries(PRESETS).find(([, p]) => stripAccents(p.name) === entry.normName)?.[0] ?? null;
    if (isEditingB) {
      setNumsB(nextNums);
      setLevelsB(nextLvls);
      setActivePresetB(matchedPreset);
      setLoadedNameB(entry.name);
      setLoadedDbIdB(entry.id);
    } else {
      setNums(nextNums);
      setLevels(nextLvls);
      setActivePreset(matchedPreset);
      setLoadedName(entry.name);
      setLoadedDbId(entry.id);
    }
    if (!compareMode) {
      setSelectedCat(entry.bestRole);
    }
    setCoachQuery("");
    setSearchFocused(false);
    showToast(
      compareMode
        ? `Loaded ${entry.name} as Coach ${isEditingB ? "B" : "A"} (${entry.maxStars.toFixed(1)}★)`
        : `Loaded ${entry.name} (${entry.maxStars.toFixed(1)}★)`
    );
  };

  const toggleShortlistCurrent = () => {
    if (!editLoadedDbId) return;
    const exists = shortlistIds.includes(editLoadedDbId);
    const next = exists
      ? shortlistIds.filter((x) => x !== editLoadedDbId)
      : [...shortlistIds, editLoadedDbId];
    setShortlistIds(next);
    safeWriteShortlist(next);
    showToast(
      exists
        ? `Removed ${editLoadedName} from Shortlist`
        : `Saved ${editLoadedName} to Shortlist`
    );
  };

  const applyParsedOcrResult = (rawTxt: string, sourceLabel: string) => {
    const res = parseCoachOcrText(rawTxt);
    if (res.matchedCount === 0) {
      setScanStatus(
        "Could not detect FM attribute labels in that scan. Crop tightly around the Coaching & Mental attribute list and try again."
      );
      return false;
    }
    hasUserInteractedRef.current = true;
    const editingBNow = isEditingBRef.current;
    const compareNow = compareModeRef.current;
    if (editingBNow) {
      setNumsB((prev) => ({ ...prev, ...(res.nums as Record<AttributeKey, number>) }));
      setLevelsB((prev) => ({ ...prev, ...(res.levels as Record<AttributeKey, number>) }));
      setActivePresetB(null);
      setLoadedNameB(sourceLabel);
      setLoadedDbIdB(null);
    } else {
      setNums((prev) => ({ ...prev, ...(res.nums as Record<AttributeKey, number>) }));
      setLevels((prev) => ({ ...prev, ...(res.levels as Record<AttributeKey, number>) }));
      setActivePreset(null);
      setLoadedName(sourceLabel);
      setLoadedDbId(null);
    }
    setScanOpen(false);
    setScanStatus("");
    setScanRawText("");
    showToast(
      compareNow
        ? `Matched ${res.matchedCount}/12 attributes into Coach ${editingBNow ? "B" : "A"}`
        : `Matched ${res.matchedCount}/12 attributes from screenshot`
    );
    return true;
  };

  const runBrowserFuzzyOcr = async (file: File) => {
    setScanBusy(true);
    try {
      const { invertedText, rawText } = await runDualPassBrowserOcr(file, setScanStatus);
      let ok = applyParsedOcrResult(invertedText, "Scanned Coach");
      if (!ok) {
        ok = applyParsedOcrResult(rawText, "Scanned Coach");
      }
    } catch {
      setScanStatus(
        "Screenshot scanner could not load offline. You can paste attribute lines directly into the text box below."
      );
    } finally {
      setScanBusy(false);
    }
  };

  const wordSelections = useMemo(() => {
    const out = {} as Record<AttributeKey, AttributeLevelId>;
    HASH_KEYS_12.forEach((k) => {
      out[k] = attributeLevels[editLevels[k]]?.id ?? "average";
    });
    return out;
  }, [editLevels]);

  const evaluated = useMemo(() => {
    return trainingCategories.map((cat) => {
      let stars = 3.0;
      let minStars = 3.0;
      let maxStars = 3.0;
      let score = 50;

      if (scale === "words") {
        const r = calculateRating(cat.id, wordSelections);
        stars = r.stars;
        minStars = r.range.minStars;
        maxStars = r.range.maxStars;
        score = r.score;
      } else {
        const nr = calcNumericCategory(cat, editNums);
        const verified = editLoadedDbEntry?.verifiedRoles[cat.id];
        stars = typeof verified === "number" ? verified : nr.stars;
        minStars = stars;
        maxStars = stars;
        score = typeof verified === "number" ? Math.round(verified * 20) : nr.score;
      }

      return {
        ...cat,
        displayLabel: DISPLAY_ROLE_LABELS[cat.id],
        shortDisplay: SHORT_ROLE_LABELS[cat.id],
        stars,
        minStars,
        maxStars,
        score
      };
    });
  }, [scale, wordSelections, editNums, editLoadedDbEntry]);

  const comparison = useMemo(
    () =>
      compareMode
        ? compareTwoCoachProfiles(
            {
              name: labelA,
              scale,
              nums,
              levels,
              verifiedRoles: loadedDbEntry?.verifiedRoles
            },
            {
              name: labelB,
              scale,
              nums: numsB,
              levels: levelsB,
              verifiedRoles: loadedDbEntryB?.verifiedRoles
            }
          )
        : null,
    [compareMode, labelA, labelB, scale, nums, levels, loadedDbEntry, numsB, levelsB, loadedDbEntryB]
  );

  const byId = useMemo(
    () => Object.fromEntries(evaluated.map((e) => [e.id, e])) as Record<TrainingCategoryId, (typeof evaluated)[number]>,
    [evaluated]
  );
  const sorted = useMemo(
    () => [...evaluated].sort((a, b) => b.stars - a.stars || b.score - a.score),
    [evaluated]
  );
  const bestOverall = sorted[0];
  const maxStars = bestOverall.stars;
  const active = byId[selectedCat] ?? evaluated[0];
  const activeTip = useMemo(
    () =>
      computeCategoryImprovementTip(
        active,
        active.stars,
        scale,
        editNums,
        editLevels,
        wordSelections
      ),
    [active, scale, editNums, editLevels, wordSelections]
  );
  const isBestSelected = active.stars === maxStars;
  const activeZone = ZONES_6.find((z) => z.cats.includes(active.id)) ?? ZONES_6[0];

  const applyPreset = (key: string) => {
    const p = PRESETS[key];
    if (!p) return;
    hasUserInteractedRef.current = true;
    const nextNums = buildInitialNums(p.a12);
    const nextLvls = buildLevelsFromNums(nextNums);
    const nextWords = {} as Record<AttributeKey, AttributeLevelId>;
    HASH_KEYS_12.forEach((k) => {
      nextWords[k] = attributeLevels[nextLvls[k]]?.id ?? "average";
    });
    const numStars = calcExactNumericCategory(p.role, nextNums).stars;
    if (calculateRating(p.role, nextWords).stars !== numStars) {
      setScale("nums");
    }
    const dbMatch = CALCULATOR_COACH_INDEX.find((c) => c.normName === stripAccents(p.name));
    if (isEditingB) {
      setNumsB(nextNums);
      setLevelsB(nextLvls);
      setActivePresetB(key);
      setLoadedNameB(p.name);
      setLoadedDbIdB(dbMatch?.id ?? null);
    } else {
      setNums(nextNums);
      setLevels(nextLvls);
      setActivePreset(key);
      setLoadedName(p.name);
      setLoadedDbId(dbMatch?.id ?? null);
    }
    if (!compareMode) {
      setSelectedCat(p.role);
    }
  };

  const toggleCompareMode = () => {
    hasUserInteractedRef.current = true;
    if (!compareMode) {
      if (activePreset === "borrell" && activePresetB === "borrell") {
        const altNums = buildInitialNums(PRESETS.baresi.a12);
        setNumsB(altNums);
        setLevelsB(buildLevelsFromNums(altNums));
        setActivePresetB("baresi");
        setLoadedNameB(PRESETS.baresi.name);
        const dbMatch = CALCULATOR_COACH_INDEX.find(
          (c) => c.normName === stripAccents(PRESETS.baresi.name)
        );
        setLoadedDbIdB(dbMatch?.id ?? null);
      }
      setCompareMode(true);
      setEditingSlot("B");
    } else {
      setCompareMode(false);
      setEditingSlot("A");
    }
  };

  const swapComparedCoaches = () => {
    hasUserInteractedRef.current = true;
    setNums(numsB);
    setLevels(levelsB);
    setActivePreset(activePresetB);
    setLoadedName(loadedNameB);
    setLoadedDbId(loadedDbIdB);
    setNumsB(nums);
    setLevelsB(levels);
    setActivePresetB(activePreset);
    setLoadedNameB(loadedName);
    setLoadedDbIdB(loadedDbId);
    showToast("Swapped Coach A and Coach B");
  };

  const blankCoachB = () => {
    hasUserInteractedRef.current = true;
    const avgNums = {} as Record<AttributeKey, number>;
    const avgLvls = {} as Record<AttributeKey, number>;
    HASH_KEYS_12.forEach((k) => {
      avgNums[k] = 10;
      avgLvls[k] = 3;
    });
    setNumsB(avgNums);
    setLevelsB(avgLvls);
    setActivePresetB(null);
    setLoadedNameB(null);
    setLoadedDbIdB(null);
    setEditingSlot("B");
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
            runBrowserFuzzyOcr(f);
            break;
          }
        }
      }
    };
    window.addEventListener("paste", onGlobalPaste);
    return () => window.removeEventListener("paste", onGlobalPaste);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const stepAttr = (key: AttributeKey, dir: -1 | 1) => {
    hasUserInteractedRef.current = true;
    if (scale === "nums") {
      const next = Math.min(20, Math.max(1, editNums[key] + dir));
      if (isEditingB) {
        setNumsB((prev) => ({ ...prev, [key]: next }));
        setLevelsB((prev) => ({ ...prev, [key]: numToLevelIdx(next) }));
        setActivePresetB(null);
        setLoadedNameB(null);
        setLoadedDbIdB(null);
      } else {
        setNums((prev) => ({ ...prev, [key]: next }));
        setLevels((prev) => ({ ...prev, [key]: numToLevelIdx(next) }));
        setActivePreset(null);
        setLoadedName(null);
        setLoadedDbId(null);
      }
    } else {
      const next = Math.min(7, Math.max(0, editLevels[key] + dir));
      if (isEditingB) {
        setLevelsB((prev) => ({ ...prev, [key]: next }));
        setNumsB((prev) => ({
          ...prev,
          [key]: Math.round(attributeLevels[next].estimatedValue)
        }));
        setActivePresetB(null);
        setLoadedNameB(null);
        setLoadedDbIdB(null);
      } else {
        setLevels((prev) => ({ ...prev, [key]: next }));
        setNums((prev) => ({
          ...prev,
          [key]: Math.round(attributeLevels[next].estimatedValue)
        }));
        setActivePreset(null);
        setLoadedName(null);
        setLoadedDbId(null);
      }
    }
  };

  const resetToAverage = () => {
    hasUserInteractedRef.current = true;
    const avgNums = {} as Record<AttributeKey, number>;
    const avgLvls = {} as Record<AttributeKey, number>;
    HASH_KEYS_12.forEach((k) => {
      avgNums[k] = 10;
      avgLvls[k] = 3;
    });
    if (isEditingB) {
      setNumsB(avgNums);
      setLevelsB(avgLvls);
      setActivePresetB(null);
      setLoadedNameB(null);
      setLoadedDbIdB(null);
    } else {
      setNums(avgNums);
      setLevels(avgLvls);
      setActivePreset(null);
      setLoadedName(null);
      setLoadedDbId(null);
    }
  };

  const buildCurrentHash = () =>
    buildCoachCalculatorHash({
      scale,
      role: active.id,
      numsA: nums,
      levelsA: levels,
      nameA: loadedName,
      compareMode,
      numsB,
      levelsB,
      nameB: loadedNameB
    });

  useEffect(() => {
    if (!hasUserInteractedRef.current) return;
    const hash = buildCurrentHash();
    try {
      window.history.replaceState(null, "", hash);
    } catch {
      // ignore sandbox errors
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nums, levels, scale, active.id, loadedName, compareMode, numsB, levelsB, loadedNameB]);

  const copyShareProfile = () => {
    hasUserInteractedRef.current = true;
    const hash = buildCurrentHash();
    try {
      window.history.replaceState(null, "", hash);
    } catch {
      // ignore
    }
    const base = (window.location.href || "").split("#")[0];
    copyPlainText(`${base}${hash}`);
    showToast(
      compareMode
        ? "Copied Coach A vs Coach B comparison link"
        : "Copied shareable coach profile link"
    );
  };

  const sendCurrentToAutoAssign = () => {
    const OPT_KEY = "fmwb_fm27_opt_squad_v1";
    const built: ImportedStaffMember = editLoadedDbEntry
      ? buildStaffMemberFromDbCoach(editLoadedDbEntry)
      : buildImportedStaffMember(
          `calc_${Date.now()}`,
          editLoadedName || `Custom Calculator Coach${isEditingB ? " B" : ""}`,
          "Coach",
          scale === "nums"
            ? editNums
            : (Object.fromEntries(
                HASH_KEYS_12.map((k) => [k, attributeLevels[editLevels[k]].label])
              ) as Partial<Record<AttributeKey, string>>)
        );
    try {
      const savedRaw = localStorage.getItem(OPT_KEY);
      let nextRawText = "";
      let nextExtra: ImportedStaffMember[] = [];
      let nextLabel = "My Club Coaching Staff";
      if (savedRaw) {
        const parsed = JSON.parse(savedRaw);
        if (parsed && typeof parsed.rawText === "string" && parsed.rawText !== SAMPLE_CLUB_HTML_TSV) {
          nextRawText = parsed.rawText;
        }
        if (Array.isArray(parsed?.extraCoaches)) {
          nextExtra = parsed.extraCoaches.filter(
            (c: ImportedStaffMember) => stripAccents(c.name) !== stripAccents(built.name)
          );
        }
        if (typeof parsed?.sourceLabel === "string" && parsed.sourceLabel && !parsed.sourceLabel.startsWith("Sample")) {
          nextLabel = parsed.sourceLabel;
        }
      }
      nextExtra.push(built);
      localStorage.setItem(
        OPT_KEY,
        JSON.stringify({ rawText: nextRawText, extraCoaches: nextExtra, sourceLabel: nextLabel })
      );
      showToast(`Sent "${built.name}" (${built.bestStars.toFixed(1)}★) to Auto-Assign Staff`);
    } catch {
      showToast("Browser storage unavailable");
    }
  };

  const renderAttrCard = (item: { key: AttributeKey; label: string }) => {
    const rawW = active.weights[item.key] || 0;
    // In 1–20 integer mode, Set Pieces uses Set Pieces (6x) + Tactical Knowledge (3x) + DDM (2x each); Tactical/Technical have 0 weight
    const w =
      scale === "nums" &&
      active.id === "setPieces" &&
      (item.key === "tactical" || item.key === "technical")
        ? 0
        : rawW;
    const isPrim =
      active.id === "setPieces"
        ? item.key === "setPieces" || item.key === "tacticalKnowledge"
        : active.keyAttributes.includes(item.key);
    const isSupp = !isPrim && w > 0;
    const lvlIdx = scale === "nums" ? numToLevelIdx(editNums[item.key]) : editLevels[item.key];
    const lvlLabel = attributeLevels[lvlIdx].label;
    const valColor =
      lvlIdx >= 5 ? "var(--accent-ink)" : lvlIdx <= 1 ? "var(--ink-3)" : "var(--ink-1)";
    const otherTag = compareMode
      ? isEditingB
        ? scale === "nums"
          ? `A: ${nums[item.key]}`
          : `A: ${SHORT_BAND_LABELS[attributeLevels[levels[item.key]]?.id ?? "average"]}`
        : scale === "nums"
        ? `B: ${numsB[item.key]}`
        : `B: ${SHORT_BAND_LABELS[attributeLevels[levelsB[item.key]]?.id ?? "average"]}`
      : null;

    const openCardPopover = (cardEl: HTMLElement) => {
      const anchor = (cardEl.querySelector(".iw-step-val") as HTMLElement | null) ?? cardEl;
      const r = anchor.getBoundingClientRect();
      setPopover({
        key: item.key,
        top: Math.min(window.innerHeight - 250, r.bottom + 5),
        left: Math.min(window.innerWidth - 200, Math.max(10, r.left - 12))
      });
    };

    return (
      <div
        key={item.key}
        className={`iw-attr-card ${isPrim ? "is-primary" : isSupp ? "is-support" : ""}`}
        title={
          isPrim
            ? "Primary attribute — click card to pick value"
            : isSupp
            ? "Supporting attribute — click card to pick value"
            : "Click card to pick value"
        }
        onClick={(e) => {
          e.stopPropagation();
          openCardPopover(e.currentTarget);
        }}
      >
        <div className="iw-attr-lbl-wrap">
          <span className="iw-attr-lbl">{item.label}</span>
          {otherTag && (
            <span
              className="tabular"
              style={{
                fontSize: "0.625rem",
                fontWeight: 600,
                color: isEditingB ? "var(--accent-ink)" : "var(--info-ink)",
                padding: "0.0625rem 0.32rem",
                borderRadius: 5,
                background: isEditingB ? "var(--accent-soft)" : "var(--info-soft)",
                border: `1px solid ${isEditingB ? "var(--accent-line)" : "var(--info-line)"}`,
                whiteSpace: "nowrap"
              }}
            >
              {otherTag}
            </span>
          )}
        </div>
        <div className="iw-stepper">
          <button
            type="button"
            className="iw-step-btn"
            disabled={scale === "nums" ? editNums[item.key] <= 1 : editLevels[item.key] <= 0}
            aria-label={`Decrease ${item.label}`}
            onMouseDown={(e) => e.preventDefault()}
            onClick={(e) => {
              e.stopPropagation();
              stepAttr(item.key, -1);
            }}
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
              <path d="M5 12h14" />
            </svg>
          </button>
          <button
            type="button"
            className={`iw-step-val tabular ${scale === "nums" ? "is-nums-band" : ""}`}
            style={{ color: valColor }}
            onClick={(e) => {
              e.stopPropagation();
              openCardPopover(e.currentTarget);
            }}
          >
            <span>{scale === "nums" ? `${editNums[item.key]} · ${lvlLabel}` : lvlLabel}</span>
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" style={{ opacity: 0.45, flexShrink: 0 }}>
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>
          <button
            type="button"
            className="iw-step-btn"
            disabled={scale === "nums" ? editNums[item.key] >= 20 : editLevels[item.key] >= 7}
            aria-label={`Increase ${item.label}`}
            onMouseDown={(e) => e.preventDefault()}
            onClick={(e) => {
              e.stopPropagation();
              stepAttr(item.key, 1);
            }}
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
              <path d="M12 5v14M5 12h14" />
            </svg>
          </button>
        </div>
      </div>
    );
  };

  const browseStyleSuffix =
    activeZone.styleMap && activeZone.styleMap[active.id]
      ? `&style=${activeZone.styleMap[active.id]}`
      : "";

  return (
    <Fm27Shell
      activeNav="calculator"
      theme={theme}
      seoFooter={seoFooter}
    >
      <header className="iw-top-bar">
        <div className="iw-h1-wrap">
          <h1 className="iw-h1">FM27 Coach Calculator</h1>
          <span className="iw-h1-sub">
            {compareMode
              ? `Comparing Coach A (${labelA}) vs Coach B (${labelB}) across all 9 FM27 training roles`
              : loadedName
              ? `9 training categories · ${activePreset ? "Sample profile: " : "Viewing "}${loadedName}`
              : "Custom coach profile · 0.5★–5.0★ ratings across all 9 FM27 training categories"}
          </span>
        </div>

        <div className="iw-pill-toggles">
          <button
            type="button"
            onClick={toggleCompareMode}
            className={`iw-chip ${compareMode ? "is-active" : "is-compare-trigger"}`}
            aria-pressed={compareMode}
            title="Compare two FM27 coach candidates side by side across all 9 training roles"
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m16 3 4 4-4 4" />
              <path d="M20 7H4" />
              <path d="m8 21-4-4 4-4" />
              <path d="M4 17h16" />
            </svg>
            <span>Compare Coach</span>
          </button>
          {!compareMode && editLoadedName && (
            <button
              type="button"
              onClick={resetToAverage}
              className="iw-chip"
              title="Clear loaded coach and start a blank Average profile for your own coach"
            >
              <span>New Custom Coach</span>
            </button>
          )}
          {editLoadedDbId && (
            <button
              type="button"
              onClick={toggleShortlistCurrent}
              className={`iw-chip ${shortlistIds.includes(editLoadedDbId) ? "is-active" : ""}`}
              title="Save coach to your local FM27 Shortlist"
            >
              <span>{shortlistIds.includes(editLoadedDbId) ? "★ Saved" : "☆ Save Coach"}</span>
            </button>
          )}
          <button
            type="button"
            onClick={sendCurrentToAutoAssign}
            className="iw-chip"
            title="Add this coach profile directly to your Auto-Assign Staff squad"
          >
            <span>+ Auto-Assign</span>
          </button>
          <button
            type="button"
            onClick={copyShareProfile}
            className="iw-chip"
            title="Copy shareable link for these 12 attributes"
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
              <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
            </svg>
            <span>Share Profile</span>
          </button>

          <div className="iw-soft-seg" role="group" aria-label="Attribute input scale">
            <button
              type="button"
              className={scale === "words" ? "is-active" : ""}
              onClick={() => {
                hasUserInteractedRef.current = true;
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
                hasUserInteractedRef.current = true;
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
          "Open Staff → Coach Profile in FM27",
          "Match Words or 1–20 stats (FM27 27.2 Preferences toggle, or Ctrl+V screenshot)",
          "Check all 9 star ratings — or click ⇄ Compare Coach to test two candidates"
        ]}
        rightAction={
          <Link
            href="/fm27-best-coaches"
            style={{ fontSize: 12, fontWeight: 600, color: "var(--accent-ink)", textDecoration: "none" }}
          >
            Browse 321 Best Coaches →
          </Link>
        }
      />

      <section aria-labelledby="zonesHeading">
        <h2 id="zonesHeading" className="sr-only">
          FM27 Training Pitch Zones
        </h2>
        <div className="iw-zones-6">
          {ZONES_6.map((z) => {
            const zBest = z.cats
              .map((cid) => byId[cid])
              .sort((a, b) => b.stars - a.stars || b.score - a.score)[0];
            const isZoneActive = z.cats.includes(active.id);
            const isTopZone = zBest.stars === maxStars && maxStars >= 3.5;
            return (
              <button
                key={z.id}
                type="button"
                className={`iw-zone-tile ${isZoneActive ? "is-active" : ""}`}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  hasUserInteractedRef.current = true;
                  setSelectedCat(zBest.id);
                }}
              >
                <div className="iw-zone-top">
                  <span className="iw-zone-icon">
                    <ZoneIcon id={z.id} />
                  </span>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 6, paddingRight: 1 }}>
                    {isTopZone && <span className="iw-best-mini">BEST</span>}
                    <span
                      className="tabular"
                      style={{
                        fontSize: 11.5,
                        color: isTopZone ? "var(--accent-ink)" : "var(--ink-3)",
                        fontWeight: isTopZone ? 700 : 600
                      }}
                    >
                      {zBest.stars.toFixed(1)}★
                    </span>
                  </span>
                </div>
                <div>
                  <div className="iw-zone-name" style={{ marginBottom: 3 }}>
                    {z.name}
                  </div>
                  <Fm27Stars value={zBest.stars} size={12} showNum={false} />
                </div>
              </button>
            );
          })}
        </div>

        <div
          className={`iw-style-subbar ${activeZone.cats.length === 2 ? "" : "is-specialist"}`}
        >
          {activeZone.cats.length === 2 ? (
            <>
              <span className="iw-style-subbar-lbl">{activeZone.name} style:</span>
              <button
                type="button"
                className={`iw-style-pill ${active.id === activeZone.cats[0] ? "is-active" : ""}`}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  hasUserInteractedRef.current = true;
                  setSelectedCat(activeZone.cats[0]);
                }}
              >
                <span>Tactical</span>
                <span className="tabular" style={{ opacity: 0.85 }}>
                  {byId[activeZone.cats[0]].stars.toFixed(1)}★
                </span>
              </button>
              <button
                type="button"
                className={`iw-style-pill ${active.id === activeZone.cats[1] ? "is-active" : ""}`}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  hasUserInteractedRef.current = true;
                  setSelectedCat(activeZone.cats[1]);
                }}
              >
                <span>Technical</span>
                <span className="tabular" style={{ opacity: 0.85 }}>
                  {byId[activeZone.cats[1]].stars.toFixed(1)}★
                </span>
              </button>
            </>
          ) : (
            <>
              <span className="iw-style-subbar-lbl">{active.displayLabel} specialist:</span>
              <span style={{ color: "var(--ink-3)", fontSize: 11.5 }}>
                {active.id === "setPieces"
                  ? scale === "nums"
                    ? "Key: Set Pieces & Tactical Knowledge · Support: Authority, Determination & Motivating"
                    : "Key: Set Pieces & Tactical Knowledge · Support: Authority, Determination, Motivating, Tactical & Technical"
                  : `Key: ${active.displayLabel} · Support: Authority, Determination & Motivating`}
              </span>
            </>
          )}
        </div>
      </section>

      <section className="iw-smart-bar" aria-label="Sample FM27 coach profiles">
        <div className="iw-chips">
          <span style={{ fontSize: 12, color: "var(--ink-3)", marginRight: 2 }}>
            Try real FM27 profile:
          </span>
          {Object.entries(PRESETS).map(([k, p]) => (
            <button
              key={k}
              type="button"
              className={`iw-chip ${editActivePreset === k ? (isEditingB ? "is-info-active" : "is-active") : ""}`}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => applyPreset(k)}
            >
              <Fm27Flag code={p.nc} />
              <span>{p.name}</span>
            </button>
          ))}
        </div>

        <div className="iw-search-sort" onClick={(e) => e.stopPropagation()}>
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
              value={coachQuery}
              onFocus={() => setSearchFocused(true)}
              onChange={(e) => {
                setCoachQuery(e.target.value);
                setSearchFocused(true);
              }}
              placeholder={`Search ${QUICK_COACH_INDEX.length} coaches...`}
              aria-label="Quick search all 330 verified coaches and legends"
              className="iw-search-pill"
              style={{ width: 216 }}
            />
            {searchFocused && coachQuery.trim().length > 0 && (
              <div className="iw-quick-dropdown" role="listbox">
                {quickSearchMatches.length > 0 ? (
                  quickSearchMatches.map((entry) =>
                    entry.a12 ? (
                      <button
                        key={entry.id}
                        type="button"
                        role="option"
                        aria-selected={false}
                        className="iw-quick-opt"
                        onClick={() => loadQuickCoach(entry as QuickCoachEntry & { a12: number[] })}
                      >
                        <span style={{ display: "inline-flex", alignItems: "center", gap: 7, minWidth: 0 }}>
                          <Fm27Flag code={entry.natCode} />
                          <strong style={{ fontSize: 12.5, color: "var(--ink-1)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                            {entry.name}
                          </strong>
                        </span>
                        <span className="tabular" style={{ fontSize: 11.5, color: "var(--accent-ink)", fontWeight: 600, flexShrink: 0 }}>
                          Load {entry.maxStars.toFixed(1)}★
                        </span>
                      </button>
                    ) : (
                      <Link
                        key={entry.id}
                        href={`/fm27-best-coaches#q=${encodeURIComponent(entry.name)}`}
                        role="option"
                        aria-selected={false}
                        className="iw-quick-opt"
                        style={{ textDecoration: "none" }}
                        onClick={() => {
                          setCoachQuery("");
                          setSearchFocused(false);
                        }}
                      >
                        <span style={{ display: "inline-flex", alignItems: "center", gap: 7, minWidth: 0 }}>
                          <Fm27Flag code={entry.natCode} />
                          <strong style={{ fontSize: 12.5, color: "var(--ink-1)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                            {entry.name}
                          </strong>
                        </span>
                        <span className="tabular" style={{ fontSize: 11, color: "var(--ink-3)", fontWeight: 600, flexShrink: 0 }}>
                          {entry.maxStars.toFixed(1)}★ in Best Coaches →
                        </span>
                      </Link>
                    )
                  )
                ) : (
                  <div style={{ padding: "8px 10px", fontSize: 12, color: "var(--ink-3)", lineHeight: 1.45 }}>
                    No match in 330-specialist index for &ldquo;{coachQuery.trim()}&rdquo;. Click{" "}
                    <strong style={{ color: "var(--ink-1)" }}>
                      {compareMode ? "Blank B" : "New Custom Coach"}
                    </strong>{" "}
                    or <strong style={{ color: "var(--ink-1)" }}>Scan Screenshot</strong> to rate any coach.
                  </div>
                )}
              </div>
            )}
          </div>

          <button
            type="button"
            className="iw-chip"
            onClick={() => {
              setScanOpen(true);
              setScanStatus("");
            }}
            title="Paste (Ctrl+V) or upload an FM27 coach screenshot"
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
              <circle cx="12" cy="13" r="4" />
            </svg>
            <span>Scan Screenshot</span>
          </button>
        </div>
      </section>

      <div className="iw-calc-split">
        <div>
          {compareMode && (
            <div
              role="region"
              aria-label="Head-to-head candidate selector"
              style={{
                borderRadius: 12,
                padding: "8px 10px",
                background: "var(--bg-elevated)",
                border: "1px solid var(--accent-line)",
                marginBottom: 10,
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 8
              }}
            >
              <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 6, minWidth: 0 }}>
                <span style={{ fontSize: 11.5, color: "var(--ink-3)", fontWeight: 600 }}>
                  Editing candidate:
                </span>
                <button
                  type="button"
                  className={`iw-chip ${editingSlot === "A" ? "is-active" : ""}`}
                  style={{ maxWidth: 196 }}
                  onClick={() => setEditingSlot("A")}
                >
                  <span className="iw-cmp-dot" style={{ background: "var(--accent-ink)" }} aria-hidden="true" />
                  <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    Coach A: {labelA}
                  </span>
                </button>
                <button
                  type="button"
                  className={`iw-chip ${editingSlot === "B" ? "is-info-active" : ""}`}
                  style={{ maxWidth: 196 }}
                  onClick={() => setEditingSlot("B")}
                >
                  <span className="iw-cmp-dot" style={{ background: "var(--info-ink)" }} aria-hidden="true" />
                  <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    Coach B: {labelB}
                  </span>
                </button>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                <button type="button" className="iw-chip" style={{ minHeight: "1.625rem", fontSize: "0.71875rem" }} onClick={swapComparedCoaches}>
                  <span>Swap A↔B</span>
                </button>
                <button type="button" className="iw-chip" style={{ minHeight: "1.625rem", fontSize: "0.71875rem" }} onClick={blankCoachB}>
                  <span>Blank B</span>
                </button>
                <button type="button" className="iw-chip" style={{ minHeight: "1.625rem", fontSize: "0.71875rem" }} onClick={() => { setCompareMode(false); setEditingSlot("A"); }}>
                  <span>Exit ✕</span>
                </button>
              </div>
            </div>
          )}

          <div className="iw-sec-head">
            <h2 className="iw-sec-title">
              {compareMode ? `Coaching Attributes (8) · Coach ${isEditingB ? "B" : "A"}` : "Coaching Attributes (8)"}
            </h2>
            <span className="iw-sec-sub">
              <span>
                <span style={{ color: "var(--accent-ink)", fontWeight: 600 }}>Green</span> = primary ·{" "}
                <span style={{ color: "var(--supp-ink)", fontWeight: 500 }}>Slate</span> = support
              </span>
              <button type="button" onClick={resetToAverage} className="iw-reset-btn">
                Reset to Average
              </button>
            </span>
          </div>
          <div className="iw-attr-grid">
            {coachingAttributes.map((a) => renderAttrCard(a))}
          </div>

          <div className="iw-sec-head">
            <h2 className="iw-sec-title">Mental &amp; Tactical Knowledge (4)</h2>
            <span className="iw-sec-sub">
              Mental attributes support all 9 categories
            </span>
          </div>
          <div className="iw-attr-grid" style={{ marginBottom: 0 }}>
            {MENTAL_KNOW_ATTRS.map((a) => renderAttrCard(a))}
          </div>

          <div
            className="iw-sticky-live"
            role="status"
            aria-live="polite"
            onClick={() =>
              resultPanelRef.current?.scrollIntoView({
                behavior: "smooth",
                block: "nearest"
              })
            }
          >
            <span style={{ display: "inline-flex", alignItems: "center", gap: 8, minWidth: 0 }}>
              <strong
                style={{
                  fontSize: 12.5,
                  color: "var(--ink-1)",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis"
                }}
              >
                {active.displayLabel}
              </strong>
              {!compareMode && isBestSelected && <span className="iw-best-mini">BEST</span>}
            </span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6, flexShrink: 0 }}>
              {compareMode && comparison ? (
                <strong className="tabular" style={{ fontSize: 12.5, whiteSpace: "nowrap" }}>
                  <span style={{ color: "var(--accent-ink)" }}>
                    A {comparison.byId[active.id].starsA.toFixed(1)}★
                  </span>
                  <span style={{ color: "var(--ink-4)", margin: "0 4px" }}>·</span>
                  <span style={{ color: "var(--info-ink)" }}>
                    B {comparison.byId[active.id].starsB.toFixed(1)}★
                  </span>
                </strong>
              ) : (
                <>
                  <span className="iw-sticky-stars"><Fm27Stars value={active.stars} size={13} /></span>
                  <strong className="tabular" style={{ fontSize: 14, color: "var(--ink-1)" }}>
                    {active.stars.toFixed(1)}★
                  </strong>
                </>
              )}
              <span style={{ fontSize: 11, color: "var(--accent-ink)", fontWeight: 600 }}>
                ↓ All 9
              </span>
            </span>
          </div>
        </div>

        <aside
          ref={resultPanelRef}
          className="iw-result-panel"
          aria-label={compareMode ? "Coach A vs Coach B training star comparison" : "Calculated training star ratings"}
        >
          {compareMode && comparison ? (
            (() => {
              const activeCmp = comparison.byId[active.id];
              const winnerLabel =
                activeCmp.winner === "A"
                  ? labelA
                  : activeCmp.winner === "B"
                  ? labelB
                  : null;
              const pair = comparison.bestSplitPair;
              return (
                <>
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
                        Head-to-Head Comparison
                      </span>
                      <span
                        className="tabular"
                        style={{
                          fontSize: 10.5,
                          fontWeight: 700,
                          padding: "1px 7px",
                          borderRadius: 999,
                          background:
                            activeCmp.winner === "A"
                              ? "var(--accent-soft)"
                              : activeCmp.winner === "B"
                              ? "var(--info-soft)"
                              : "var(--bg-pill)",
                          color:
                            activeCmp.winner === "A"
                              ? "var(--accent-ink)"
                              : activeCmp.winner === "B"
                              ? "var(--info-ink)"
                              : "var(--ink-3)",
                          border:
                            activeCmp.winner === "A"
                              ? "1px solid var(--accent-line)"
                              : activeCmp.winner === "B"
                              ? "1px solid var(--info-line)"
                              : "1px solid var(--line)"
                        }}
                      >
                        {winnerLabel
                          ? `+${Math.abs(activeCmp.deltaStars).toFixed(1)}★ ${activeCmp.winner}`
                          : `Tied at ${activeCmp.starsA.toFixed(1)}★`}
                      </span>
                    </div>
                    <div style={{ fontSize: 19, fontWeight: 600, letterSpacing: "-0.015em", marginTop: 3 }}>
                      {active.displayLabel}
                    </div>

                    <div className="iw-result-kpi-pair" style={{ marginTop: 8, marginBottom: 8 }}>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11, color: "var(--ink-3)", minWidth: 0 }}>
                          <span className="iw-cmp-dot" style={{ background: "var(--accent-ink)" }} aria-hidden="true" />
                          <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                            Coach A · {labelA}
                          </span>
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", gap: 4, marginTop: 4 }}>
                          <span
                            className="tabular"
                            style={{
                              fontSize: "1.375rem",
                              fontWeight: 700,
                              lineHeight: 1,
                              color: activeCmp.winner === "A" ? "var(--accent-ink)" : "var(--ink-1)"
                            }}
                          >
                            {activeCmp.starsA.toFixed(1)}★
                          </span>
                          <Fm27Stars value={activeCmp.starsA} size={12} />
                        </div>
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11, color: "var(--ink-3)", minWidth: 0 }}>
                          <span className="iw-cmp-dot" style={{ background: "var(--info-ink)" }} aria-hidden="true" />
                          <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                            Coach B · {labelB}
                          </span>
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", gap: 4, marginTop: 4 }}>
                          <span
                            className="tabular"
                            style={{
                              fontSize: "1.375rem",
                              fontWeight: 700,
                              lineHeight: 1,
                              color: activeCmp.winner === "B" ? "var(--info-ink)" : "var(--ink-1)"
                            }}
                          >
                            {activeCmp.starsB.toFixed(1)}★
                          </span>
                          <Fm27Stars value={activeCmp.starsB} size={12} />
                        </div>
                      </div>
                    </div>

                    <div style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 12, color: "var(--ink-2)" }}>
                      <div className="tabular">
                        <strong style={{ color: "var(--ink-1)" }}>9-role tally:</strong>{" "}
                        <span style={{ color: "var(--accent-ink)", fontWeight: 600 }}>{labelA}</span> leads {comparison.aWins} ·{" "}
                        <span style={{ color: "var(--info-ink)", fontWeight: 600 }}>{labelB}</span> leads {comparison.bWins} · {comparison.ties} tied
                      </div>
                      <div
                        style={{
                          padding: "7px 10px",
                          borderRadius: 9,
                          background: "var(--accent-soft)",
                          border: "1px solid var(--accent-line)",
                          fontSize: 11.5,
                          lineHeight: 1.4
                        }}
                      >
                        <strong style={{ color: "var(--accent-ink)" }}>Hiring both?</strong>{" "}
                        Best pair: <strong style={{ color: "var(--accent-ink)" }}>A</strong> on {SHORT_ROLE_LABELS[pair.roleA]} ({pair.starsA.toFixed(1)}★) +{" "}
                        <strong style={{ color: "var(--info-ink)" }}>B</strong> on {SHORT_ROLE_LABELS[pair.roleB]} ({pair.starsB.toFixed(1)}★)
                      </div>
                    </div>
                  </div>

                  <div style={{ paddingTop: 12, borderTop: "1px solid var(--line)" }}>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
                      <span style={{ fontSize: 12, fontWeight: 600, color: "var(--ink-2)" }}>
                        All 9 Training Areas (A vs B)
                      </span>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 10.5, color: "var(--ink-3)" }}>
                        <span style={{ display: "inline-flex", alignItems: "center", gap: 3 }}>
                          <span className="iw-cmp-dot" style={{ background: "var(--accent)" }} aria-hidden="true" /> A
                        </span>
                        <span style={{ display: "inline-flex", alignItems: "center", gap: 3 }}>
                          <span className="iw-cmp-dot" style={{ background: "var(--info-ink)" }} aria-hidden="true" /> B
                        </span>
                      </span>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                      {trainingCategories.map((cat) => {
                        const row = comparison.byId[cat.id];
                        const isSel = cat.id === active.id;
                        return (
                          <button
                            key={cat.id}
                            type="button"
                            className={`iw-all9-row ${isSel ? "is-selected" : ""}`}
                            style={{ gridTemplateColumns: "minmax(72px, 88px) minmax(0, 1fr) auto", gap: 6 }}
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => setSelectedCat(cat.id)}
                          >
                            <span
                              style={{
                                fontSize: 11.5,
                                fontWeight: isSel ? 600 : 500,
                                color: isSel ? "var(--ink-1)" : "var(--ink-2)",
                                whiteSpace: "nowrap",
                                overflow: "hidden",
                                textOverflow: "ellipsis"
                              }}
                            >
                              {SHORT_ROLE_LABELS[cat.id]}
                            </span>
                            <div style={{ display: "flex", alignItems: "center", gap: 6, minWidth: 0, overflow: "hidden" }}>
                              <div className="iw-cmp-dual-bars" aria-hidden="true">
                                <div className="iw-cmp-mini-track">
                                  <div
                                    className="iw-cmp-mini-fill-a"
                                    style={{ width: `${Math.round((row.starsA / 5) * 100)}%` }}
                                  />
                                </div>
                                <div className="iw-cmp-mini-track">
                                  <div
                                    className="iw-cmp-mini-fill-b"
                                    style={{ width: `${Math.round((row.starsB / 5) * 100)}%` }}
                                  />
                                </div>
                              </div>
                              <span
                                className="tabular"
                                style={{ fontSize: 11, color: "var(--ink-2)", whiteSpace: "nowrap", flexShrink: 0 }}
                              >
                                {row.starsA.toFixed(1)} · {row.starsB.toFixed(1)}
                              </span>
                            </div>
                            <span
                              className="tabular"
                              style={{
                                fontSize: 11,
                                fontWeight: 700,
                                whiteSpace: "nowrap",
                                padding: "1px 6px",
                                borderRadius: 999,
                                color:
                                  row.winner === "A"
                                    ? "var(--accent-ink)"
                                    : row.winner === "B"
                                    ? "var(--info-ink)"
                                    : "var(--ink-3)",
                                background:
                                  row.winner === "A"
                                    ? "var(--accent-soft)"
                                    : row.winner === "B"
                                    ? "var(--info-soft)"
                                    : "var(--bg-pill)",
                                border:
                                  row.winner === "A"
                                    ? "1px solid var(--accent-line)"
                                    : row.winner === "B"
                                    ? "1px solid var(--info-line)"
                                    : "1px solid var(--line)"
                              }}
                            >
                              {row.winner === "A"
                                ? `+${row.deltaStars.toFixed(1)}★ A`
                                : row.winner === "B"
                                ? `+${Math.abs(row.deltaStars).toFixed(1)}★ B`
                                : "Tie"}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div
                    style={{
                      paddingTop: 10,
                      borderTop: "1px solid var(--line)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 8
                    }}
                  >
                    <span style={{ fontSize: 11.5, color: "var(--ink-3)" }}>
                      Need a 4.5★–5.0★ specialist?
                    </span>
                    <Link
                      href={`/fm27-best-coaches#zone=${activeZone.id}${browseStyleSuffix}`}
                      className="iw-chip is-active"
                      style={{ minHeight: "1.75rem", fontSize: "0.75rem" }}
                    >
                      <span>Browse {activeZone.name} Coaches →</span>
                    </Link>
                  </div>
                </>
              );
            })()
          ) : (
            <>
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
                    Selected Assignment
                  </span>
                  {isBestSelected && <span className="iw-best-mini">BEST FIT</span>}
                </div>
                <div style={{ fontSize: 19, fontWeight: 600, letterSpacing: "-0.015em", marginTop: 3 }}>
                  {active.displayLabel}
                </div>

                <div className="iw-result-hero">
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <Fm27Stars value={active.stars} size={20} />
                    <span className="tabular" style={{ fontSize: "1.5rem", fontWeight: 700, lineHeight: 1 }}>
                      {active.stars.toFixed(1)}
                    </span>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div
                      style={{
                        fontSize: "0.78125rem",
                        fontWeight: 600,
                        color: active.stars >= 4.0 ? "var(--accent-ink)" : "var(--ink-1)"
                      }}
                    >
                      {active.stars.toFixed(1)} / 5.0 ★
                    </div>
                    <div className="tabular" style={{ fontSize: "0.75rem", color: "var(--ink-3)", marginTop: 2 }}>
                      {scale === "nums" ? (
                        editLoadedDbEntry?.verifiedRoles[active.id] !== undefined
                          ? "Recorded FM27 star · 300\u2011pt on edit"
                          : "300\u2011pt 1–20 star estimate"
                      ) : active.minStars === active.maxStars ? (
                        <>
                          Band range:{" "}
                          <span style={{ whiteSpace: "nowrap" }}>{active.minStars.toFixed(1)}★</span>
                        </>
                      ) : (
                        <>
                          Band range:{" "}
                          <span style={{ whiteSpace: "nowrap" }}>
                            {active.minStars.toFixed(1)}★–{active.maxStars.toFixed(1)}★
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {!isBestSelected && (
                  <div
                    onClick={() => setSelectedCat(bestOverall.id)}
                    style={{
                      marginTop: 8,
                      padding: "7px 11px",
                      borderRadius: 9,
                      background: "var(--accent-soft)",
                      border: "1px solid var(--accent-line)",
                      fontSize: 12,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 8,
                      cursor: "pointer"
                    }}
                  >
                    <span style={{ color: "var(--ink-2)" }}>
                      Strongest role:{" "}
                      <strong style={{ color: "var(--accent-ink)" }}>{bestOverall.displayLabel}</strong>
                    </span>
                    <span className="tabular" style={{ fontWeight: 600, color: "var(--accent-ink)" }}>
                      {bestOverall.stars.toFixed(1)}★ →
                    </span>
                  </div>
                )}

                <div
                  style={{
                    marginTop: 9,
                    fontSize: 12,
                    color: "var(--ink-2)",
                    display: "flex",
                    alignItems: "flex-start",
                    gap: 6
                  }}
                >
                  <span style={{ color: "var(--accent-ink)", fontWeight: 700 }}>›</span>
                  <span>{activeTip}</span>
                </div>
              </div>

              <div style={{ paddingTop: 12, borderTop: "1px solid var(--line)" }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
                  <span style={{ fontSize: 12, fontWeight: 600, color: "var(--ink-2)" }}>
                    All 9 Training Areas
                  </span>
                  <span style={{ fontSize: 11, color: "var(--ink-4)" }}>Sorted best first</span>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                  {sorted.map((r, idx) => {
                    const isSel = r.id === active.id;
                    return (
                      <button
                        key={r.id}
                        type="button"
                        className={`iw-all9-row ${isSel ? "is-selected" : ""}`}
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => setSelectedCat(r.id)}
                      >
                        <span
                          style={{
                            fontSize: 12,
                            fontWeight: isSel ? 600 : 500,
                            color: isSel ? "var(--ink-1)" : "var(--ink-2)",
                            whiteSpace: "nowrap"
                          }}
                        >
                          {r.shortDisplay}
                        </span>
                        <div className="iw-bar-track">
                          <div
                            className={`iw-bar-fill ${r.stars >= 4.0 || idx === 0 ? "" : "is-muted"}`}
                            style={{ width: `${Math.round((r.stars / 5) * 100)}%` }}
                          />
                        </div>
                        <span
                          className="tabular"
                          style={{
                            fontSize: 12,
                            fontWeight: 600,
                            textAlign: "right",
                            color: r.stars >= 4.0 ? "var(--accent-ink)" : "var(--ink-1)"
                          }}
                        >
                          {r.stars.toFixed(1)}★
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div
                style={{
                  paddingTop: 10,
                  borderTop: "1px solid var(--line)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 8
                }}
              >
                <span style={{ fontSize: 11.5, color: "var(--ink-3)" }}>
                  Need a 4.5★–5.0★ specialist?
                </span>
                <Link
                  href={`/fm27-best-coaches#zone=${activeZone.id}${browseStyleSuffix}`}
                  className="iw-chip is-active"
                  style={{ minHeight: "1.75rem", fontSize: "0.75rem" }}
                >
                  <span>Browse {activeZone.name} Coaches →</span>
                </Link>
              </div>
            </>
          )}
        </aside>
      </div>

      {popover && (
        <div
          className="iw-popover"
          style={{ top: popover.top, left: popover.left }}
          onClick={(e) => e.stopPropagation()}
        >
          {scale === "nums" ? (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 4 }}>
              {Array.from({ length: 20 }, (_, i) => i + 1).map((n) => {
                const on = editNums[popover.key] === n;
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
                      hasUserInteractedRef.current = true;
                      if (isEditingB) {
                        setNumsB((prev) => ({ ...prev, [popover.key]: n }));
                        setLevelsB((prev) => ({ ...prev, [popover.key]: numToLevelIdx(n) }));
                        setActivePresetB(null);
                        setLoadedNameB(null);
                        setLoadedDbIdB(null);
                      } else {
                        setNums((prev) => ({ ...prev, [popover.key]: n }));
                        setLevels((prev) => ({ ...prev, [popover.key]: numToLevelIdx(n) }));
                        setActivePreset(null);
                        setLoadedName(null);
                        setLoadedDbId(null);
                      }
                      setPopover(null);
                    }}
                  >
                    {n}
                  </button>
                );
              })}
            </div>
          ) : (
            attributeLevels.map((l, idx) => {
              const on = editLevels[popover.key] === idx;
              return (
                <button
                  key={l.id}
                  type="button"
                  style={{
                    width: "100%",
                    padding: "6px 9px",
                    borderRadius: 8,
                    border: "none",
                    cursor: "pointer",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    fontSize: 12,
                    fontWeight: on ? 600 : 500,
                    background: on ? "var(--accent-soft)" : "transparent",
                    color: on ? "var(--accent-ink)" : "var(--ink-1)"
                  }}
                  onClick={() => {
                    hasUserInteractedRef.current = true;
                    if (isEditingB) {
                      setLevelsB((prev) => ({ ...prev, [popover.key]: idx }));
                      setNumsB((prev) => ({
                        ...prev,
                        [popover.key]: Math.round(l.estimatedValue)
                      }));
                      setActivePresetB(null);
                      setLoadedNameB(null);
                      setLoadedDbIdB(null);
                    } else {
                      setLevels((prev) => ({ ...prev, [popover.key]: idx }));
                      setNums((prev) => ({
                        ...prev,
                        [popover.key]: Math.round(l.estimatedValue)
                      }));
                      setActivePreset(null);
                      setLoadedName(null);
                      setLoadedDbId(null);
                    }
                    setPopover(null);
                  }}
                >
                  <span>{l.label}</span>
                </button>
              );
            })
          )}
        </div>
      )}

      {scanOpen && (
        <div
          className="iw-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Scan FM27 coach screenshot"
          onClick={() => setScanOpen(false)}
        >
          <div className="iw-sheet" style={{ maxWidth: 520 }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
              <div>
                <div style={{ fontSize: "1rem", fontWeight: 600 }}>Scan Coach Screenshot</div>
                <div style={{ fontSize: "0.75rem", color: "var(--ink-3)", marginTop: 2 }}>
                  Press <strong>Ctrl+V</strong> anywhere with a snipped screenshot, upload an image, or paste attribute text.
                </div>
              </div>
              <button
                type="button"
                className="iw-icon-act"
                aria-label="Close scanner"
                onClick={() => setScanOpen(false)}
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div
              className="iw-dropzone"
              style={{ marginTop: 14 }}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const f = e.dataTransfer.files?.[0];
                if (f) runBrowserFuzzyOcr(f);
              }}
            >
              <div style={{ flex: "1 1 220px" }}>
                <div style={{ fontSize: "0.84375rem", fontWeight: 600 }}>Drop or Choose Coach Screenshot</div>
                <div style={{ fontSize: "0.75rem", color: "var(--ink-3)", marginTop: 2 }}>
                  Crop around the Coaching &amp; Mental columns for fastest accuracy (loads OCR engine on first scan; image stays in your browser).
                </div>
              </div>
              <input
                ref={scanFileRef}
                type="file"
                accept="image/*"
                aria-label="Upload coach screenshot for OCR"
                style={{ display: "none" }}
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) runBrowserFuzzyOcr(f);
                }}
              />
              <button
                type="button"
                className="iw-primary-btn"
                disabled={scanBusy}
                onClick={() => scanFileRef.current?.click()}
              >
                {scanBusy ? "Scanning..." : "Choose Image"}
              </button>
            </div>

            {scanStatus && (
              <div
                style={{
                  marginTop: 10,
                  padding: "9px 12px",
                  borderRadius: 9,
                  background: "var(--accent-soft)",
                  border: "1px solid var(--accent-line)",
                  fontSize: 12,
                  color: "var(--ink-1)"
                }}
              >
                {scanStatus}
              </div>
            )}

            <div style={{ marginTop: 14 }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: "var(--ink-2)", marginBottom: 6 }}>
                Or paste attribute lines directly (FM27 Words or 1–20):
              </div>
              <textarea
                value={scanRawText}
                onChange={(e) => setScanRawText(e.target.value)}
                rows={4}
                aria-label="Paste coach attribute lines"
                className="iw-paste-area"
                placeholder={"Attacking Very Good\nTechnical Elite\nAuthority Good\nDetermination Very Good\nMotivating Outstanding"}
              />
              <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 8 }}>
                <button
                  type="button"
                  className="iw-chip is-active"
                  onClick={() => applyParsedOcrResult(scanRawText, "Pasted Coach")}
                >
                  Apply Pasted Attributes →
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {toastMsg && <div className="iw-toast">{toastMsg}</div>}
    </Fm27Shell>
  );
}
