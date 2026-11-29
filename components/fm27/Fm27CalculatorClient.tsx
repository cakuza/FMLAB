"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  type AttributeKey,
  type AttributeLevelId,
  attributeLabels,
  attributeLevels,
  coachingAttributes
} from "@/lib/attributeLevels";
import { calculateRating } from "@/lib/ratingFormula";
import { getRatingLabel } from "@/lib/ratingLabels";
import {
  type TrainingCategory,
  type TrainingCategoryId,
  trainingCategories,
  trainingCategoryById
} from "@/lib/trainingCategories";
import { Fm27Flag, Fm27Stars } from "./Fm27Flag";
import {
  parseCoachOcrText,
  QUICK_COACH_INDEX,
  type QuickCoachEntry,
  stripAccents
} from "@/lib/fm27StaffOptimizer";
import {
  copyPlainText,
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

const PRESETS: Record<
  string,
  { name: string; nc: string; role: TrainingCategoryId; a12: number[] }
> = {
  bergkamp: {
    name: "Dennis Bergkamp",
    nc: "NED",
    role: "attackingTechnical",
    a12: [17, 5, 1, 1, 15, 1, 10, 20, 1, 19, 14, 1]
  },
  pepe: {
    name: "Pepe",
    nc: "POR",
    role: "defendingTactical",
    a12: [5, 20, 11, 2, 16, 5, 19, 2, 20, 19, 16, 13]
  },
  borrell: {
    name: "Rodolfo Borrell",
    nc: "ESP",
    role: "attackingTechnical",
    a12: [16, 13, 10, 5, 13, 10, 13, 19, 13, 16, 16, 13]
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
    a12: [4, 5, 4, 19, 10, 2, 7, 11, 16, 18, 16, 8]
  }
};

function numToLevelIdx(n: number): number {
  const idx = attributeLevels.findIndex((l) => n <= l.maxValue);
  return idx >= 0 ? idx : attributeLevels.length - 1;
}

function roundStar(avg: number): number {
  const norm = 0.5 + ((avg - 1) / 19) * 4.5;
  const stepped = Math.round((norm + 1e-9) / 0.5) * 0.5;
  return Math.min(5.0, Math.max(0.5, stepped));
}

function calcNumericCategory(
  cat: TrainingCategory,
  nums: Record<AttributeKey, number>
): { stars: number; score: number } {
  const entries = Object.entries(cat.weights) as [AttributeKey, number][];
  const totW = entries.reduce((s, [, w]) => s + w, 0);
  let avg = entries.reduce((s, [k, w]) => s + nums[k] * (w / totW), 0);

  const mAvg = (nums.discipline + nums.determination + nums.motivating) / 3;
  const primKey = cat.keyAttributes[0];
  const primVal = nums[primKey];

  if (mAvg >= 18) avg += 1;
  else if (mAvg <= 7 && cat.id !== "possessionTactical") {
    if (cat.id === "setPieces" || primVal < 16) avg -= 1;
  }

  const poss = nums.possession;
  const tac = nums.tactical;
  const tech = nums.technical;
  const det = nums.determination;
  const sp = nums.setPieces;
  const authUnsuited = nums.discipline <= 3;
  const allMentalElite =
    nums.discipline >= 20 && nums.determination >= 20 && nums.motivating >= 20;
  const avBase = 10.5;

  if (cat.id === "attackingTactical" && mAvg <= 7 && primVal > avBase && primVal < 20 && tac >= 16) avg -= 1.5;
  if ((cat.id === "attackingTactical" || cat.id === "defendingTactical") && mAvg >= 15 && Math.abs(primVal - avBase) < 0.6 && tac >= 13) avg += 0.3;
  if ((cat.id === "attackingTactical" || cat.id === "defendingTactical") && mAvg >= 8 && Math.abs(primVal - avBase) < 0.6 && tac <= 2) avg += 0.5;
  if (cat.id === "attackingTechnical" && mAvg >= 16 && primVal <= 5 && tech >= 20) avg += 0.3;
  if (cat.id === "defendingTactical" && mAvg >= 15 && Math.abs(primVal - avBase) < 0.6 && tac <= 8) avg += 1.0;
  if (cat.id === "defendingTactical" && mAvg >= 15 && Math.abs(primVal - avBase) < 0.6 && tac >= 16) avg -= 0.7;
  if (cat.id === "defendingTactical" && mAvg >= 8 && primVal >= 16 && tac <= 2) avg += 0.8;
  if (cat.id === "defendingTechnical" && mAvg <= 7 && primVal > avBase && primVal < 20) avg -= 0.3;
  if (cat.id === "defendingTechnical" && mAvg >= 16 && primVal <= 5 && tech >= 16) avg += 1.0;
  if (cat.id === "defendingTechnical" && mAvg >= 18 && primVal >= 13) avg += 0.6;
  if (cat.id === "defendingTechnical" && mAvg >= 15 && primVal >= 16 && tech >= 13) avg += 0.9;
  if (cat.id === "defendingTechnical" && mAvg >= 15 && primVal >= 16 && tech <= 8) avg += 1.1;
  if (cat.id === "possessionTactical" && poss >= 16 && tac >= 16 && det >= 16) avg += 1.4;
  if (cat.id === "possessionTactical" && mAvg <= 7 && poss <= 5 && tac >= 16) avg -= 0.8;
  if (cat.id === "possessionTactical" && mAvg >= 8 && mAvg < 15 && Math.abs(poss - avBase) < 0.6 && tac <= 2) avg += 0.5;
  if (cat.id === "possessionTechnical" && mAvg >= 18 && poss >= 13) avg += 0.6;
  if (cat.id === "possessionTechnical" && mAvg >= 15 && poss >= 16 && tech >= 16) avg += 0.9;
  if (cat.id === "possessionTechnical" && mAvg >= 15 && poss >= 16 && tech <= 8) avg += 1.1;
  if (cat.id === "goalkeeping" && mAvg <= 7 && primVal >= 16) avg -= 1.0;
  if (cat.id === "goalkeeping" && mAvg >= 15 && primVal <= 2) avg += 0.5;
  if ((cat.id === "goalkeeping" || cat.id === "fitness") && mAvg >= 18 && primVal <= 5) avg += 0.3;
  if ((cat.id === "goalkeeping" || cat.id === "fitness") && authUnsuited && primVal <= 5) avg -= 1.0;
  if (cat.id === "fitness" && mAvg <= 7 && primVal <= 5 && !authUnsuited) avg += 1.0;
  if (cat.id === "setPieces" && mAvg <= 7 && sp <= 13) avg -= 1.3;
  if (cat.id === "setPieces" && mAvg >= 8 && Math.abs(sp - avBase) < 0.6 && tac <= 8) avg += 0.9;
  if (cat.id === "setPieces" && mAvg >= 8 && Math.abs(sp - avBase) < 0.6 && tech <= 8) avg += 0.9;
  if (cat.id === "setPieces" && mAvg >= 18 && sp >= 13) avg += 0.8;
  if (cat.id === "setPieces" && allMentalElite && sp < 13) avg += 1.5;
  if (cat.id === "setPieces" && authUnsuited && sp <= 13) avg -= 1.3;

  const score = Math.round(Math.min(100, Math.max(0, (avg / 20) * 100)));
  return { stars: roundStar(avg), score };
}

function buildInitialNums(a12: number[]): Record<AttributeKey, number> {
  const out = {} as Record<AttributeKey, number>;
  HASH_KEYS_12.forEach((k, idx) => {
    out[k] = Math.min(20, Math.max(1, Number(a12[idx]) || 10));
  });
  return out;
}

function buildLevelsFromNums(nums: Record<AttributeKey, number>): Record<AttributeKey, number> {
  const out = {} as Record<AttributeKey, number>;
  HASH_KEYS_12.forEach((k) => {
    out[k] = numToLevelIdx(nums[k]);
  });
  return out;
}

export function Fm27CalculatorClient({
  seoFooter
}: {
  seoFooter: React.ReactNode;
}) {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [scale, setScale] = useState<"words" | "nums">("words");
  const [selectedCat, setSelectedCat] = useState<TrainingCategoryId>("attackingTechnical");
  const [activePreset, setActivePreset] = useState<string | null>("bergkamp");
  const [loadedName, setLoadedName] = useState<string | null>("Dennis Bergkamp");
  const [loadedDbId, setLoadedDbId] = useState<string | null>(() => {
    const found = QUICK_COACH_INDEX.find((c) => c.normName === "dennis bergkamp");
    return found?.id ?? null;
  });
  const [loadedIsEstimated, setLoadedIsEstimated] = useState<boolean>(false);
  const [shortlistIds, setShortlistIds] = useState<string[]>([]);
  const [nums, setNums] = useState<Record<AttributeKey, number>>(() =>
    buildInitialNums(PRESETS.bergkamp.a12)
  );
  const [levels, setLevels] = useState<Record<AttributeKey, number>>(() =>
    buildLevelsFromNums(buildInitialNums(PRESETS.bergkamp.a12))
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

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg(null), 2000);
  };

  useEffect(() => {
    const prefs = safeReadPrefs();
    if (prefs.theme === "light") setTheme("light");
    if (prefs.calcScale === "nums") setScale("nums");
    setShortlistIds(safeReadShortlist());

    try {
      const h = window.location.hash || "";
      if (h.includes("attrs=")) {
        const params = new URLSearchParams(h.slice(1));
        const raw = (params.get("attrs") || "").split(",").map(Number);
        if (raw.length === 12 && raw.every((n) => n >= 1 && n <= 20)) {
          const nextNums = buildInitialNums(raw);
          setNums(nextNums);
          setLevels(buildLevelsFromNums(nextNums));
          setScale("nums");
          const roleParam = params.get("role") as TrainingCategoryId | null;
          if (roleParam && trainingCategoryById[roleParam]) {
            setSelectedCat(roleParam);
          }
          setActivePreset(null);
          setLoadedName(params.get("name") || "Imported Coach");
        }
      }
    } catch {
      // ignore hash errors
    }
  }, []);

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
    ).slice(0, 7);
  }, [coachQuery]);

  const loadQuickCoach = (entry: QuickCoachEntry) => {
    const nextNums = buildInitialNums(entry.a12);
    setNums(nextNums);
    setLevels(buildLevelsFromNums(nextNums));
    setSelectedCat(entry.bestRole);
    setActivePreset(null);
    setLoadedName(entry.name);
    setLoadedDbId(entry.id);
    setLoadedIsEstimated(entry.isEstimatedA12);
    setCoachQuery("");
    setSearchFocused(false);
    showToast(`Loaded ${entry.name} (${entry.maxStars.toFixed(1)}★)`);
  };

  const toggleShortlistCurrent = () => {
    if (!loadedDbId) return;
    const exists = shortlistIds.includes(loadedDbId);
    const next = exists
      ? shortlistIds.filter((x) => x !== loadedDbId)
      : [...shortlistIds, loadedDbId];
    setShortlistIds(next);
    safeWriteShortlist(next);
    showToast(exists ? `Removed ${loadedName} from Shortlist` : `Saved ${loadedName} to Shortlist`);
  };

  const applyParsedOcrResult = (rawTxt: string, sourceLabel: string) => {
    const res = parseCoachOcrText(rawTxt);
    if (res.matchedCount === 0) {
      setScanStatus(
        "Could not detect FM attribute labels in that scan. Crop tightly around the Coaching & Mental attribute list and try again."
      );
      return false;
    }
    setNums((prev) => ({ ...prev, ...(res.nums as Record<AttributeKey, number>) }));
    setLevels((prev) => ({ ...prev, ...(res.levels as Record<AttributeKey, number>) }));
    setActivePreset(null);
    setLoadedName(sourceLabel);
    setLoadedDbId(null);
    setLoadedIsEstimated(false);
    setScanOpen(false);
    setScanStatus("");
    setScanRawText("");
    showToast(`Matched ${res.matchedCount}/12 attributes via Fuzzy FM Dictionary`);
    return true;
  };

  const runBrowserFuzzyOcr = async (file: File) => {
    setScanBusy(true);
    setScanStatus("Preparing screenshot contrast (100% local in browser)...");
    try {
      // Pre-process screenshot on an offscreen canvas (upscale small crops + stretch contrast)
      const bmpUrl = URL.createObjectURL(file);
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = reject;
        el.src = bmpUrl;
      });
      const scaleFactor = img.width < 1100 ? 2 : 1;
      const canvas = document.createElement("canvas");
      canvas.width = img.width * scaleFactor;
      canvas.height = img.height * scaleFactor;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const d = imgData.data;
        for (let i = 0; i < d.length; i += 4) {
          const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
          // Invert dark-theme screenshots to crisp dark-ink-on-white for maximum OCR precision
          const v = lum < 128 ? Math.max(0, 255 - lum * 1.35) : Math.max(0, 255 - lum);
          d[i] = v;
          d[i + 1] = v;
          d[i + 2] = v;
        }
        ctx.putImageData(imgData, 0, 0);
      }
      URL.revokeObjectURL(bmpUrl);

      // Lazy-load Tesseract.js WASM from jsDelivr CDN ONLY on demand (0 KB bundle overhead, $0 API cost)
      const w = window as unknown as {
        Tesseract?: {
          recognize: (
            image: HTMLCanvasElement | File,
            lang: string
          ) => Promise<{ data: { text: string } }>;
        };
      };
      if (!w.Tesseract) {
        setScanStatus("Loading free browser OCR engine (one-time)...");
        await new Promise<void>((resolve, reject) => {
          const sc = document.createElement("script");
          sc.src = "https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js";
          sc.async = true;
          sc.onload = () => resolve();
          sc.onerror = () => reject(new Error("OCR CDN blocked or offline"));
          document.head.appendChild(sc);
        });
      }
      setScanStatus("Reading FM27 attributes with 20-word Fuzzy Dictionary...");
      const firstPass = await w.Tesseract!.recognize(canvas, "eng");
      let ok = applyParsedOcrResult(firstPass.data.text || "", "Scanned Coach");
      if (!ok) {
        // Fallback pass on un-inverted original image (in case Light Skin was used!)
        const secondPass = await w.Tesseract!.recognize(file, "eng");
        ok = applyParsedOcrResult(secondPass.data.text || "", "Scanned Coach");
      }
    } catch {
      setScanStatus(
        "Browser OCR could not load (offline or blocked). You can paste attribute text below or use Ctrl+P (.html) in Auto-Assign Squad."
      );
    } finally {
      setScanBusy(false);
    }
  };

  const wordSelections = useMemo(() => {
    const out = {} as Record<AttributeKey, AttributeLevelId>;
    HASH_KEYS_12.forEach((k) => {
      out[k] = attributeLevels[levels[k]]?.id ?? "average";
    });
    return out;
  }, [levels]);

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
        const nr = calcNumericCategory(cat, nums);
        stars = nr.stars;
        minStars = nr.stars;
        maxStars = nr.stars;
        score = nr.score;
      }

      // Compute exact next +0.5★ breakpoint tip
      let tip = `Maximum 5.0★ training ceiling reached for ${SHORT_ROLE_LABELS[cat.id]}.`;
      if (stars < 5.0) {
        const target = Math.min(5.0, stars + 0.5);
        let bestStep: { delta: number; weight: number; text: string } | null = null;
        for (const [k, w] of Object.entries(cat.weights) as [AttributeKey, number][]) {
          if (scale === "nums") {
            const orig = nums[k];
            for (let v = orig + 1; v <= 20; v++) {
              const probe = { ...nums, [k]: v };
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
            const origIdx = levels[k];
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
            .filter(([k]) => (scale === "nums" ? nums[k] < 20 : levels[k] < 7))
            .sort((a, b) => b[1] - a[1])[0];
          tip = fallback
            ? `Improving ${attributeLabels[fallback[0]]} gives the biggest star boost for ${SHORT_ROLE_LABELS[cat.id]}.`
            : `This profile is maxed out for ${SHORT_ROLE_LABELS[cat.id]}.`;
        }
      }

      return {
        ...cat,
        displayLabel: DISPLAY_ROLE_LABELS[cat.id],
        shortDisplay: SHORT_ROLE_LABELS[cat.id],
        stars,
        minStars,
        maxStars,
        score,
        qualityLabel: getRatingLabel(score),
        tip
      };
    });
  }, [scale, wordSelections, nums, levels]);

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
  const isBestSelected = active.stars === maxStars;
  const activeZone = ZONES_6.find((z) => z.cats.includes(active.id)) ?? ZONES_6[0];

  const applyPreset = (key: string) => {
    const p = PRESETS[key];
    if (!p) return;
    const nextNums = buildInitialNums(p.a12);
    setNums(nextNums);
    setLevels(buildLevelsFromNums(nextNums));
    setSelectedCat(p.role);
    setActivePreset(key);
    setLoadedName(p.name);
    const dbMatch = QUICK_COACH_INDEX.find((c) => c.normName === stripAccents(p.name));
    setLoadedDbId(dbMatch?.id ?? null);
    setLoadedIsEstimated(false);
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
    if (scale === "nums") {
      const next = Math.min(20, Math.max(1, nums[key] + dir));
      setNums((prev) => ({ ...prev, [key]: next }));
      setLevels((prev) => ({ ...prev, [key]: numToLevelIdx(next) }));
    } else {
      const next = Math.min(7, Math.max(0, levels[key] + dir));
      setLevels((prev) => ({ ...prev, [key]: next }));
      setNums((prev) => ({
        ...prev,
        [key]: Math.round(attributeLevels[next].estimatedValue)
      }));
    }
    setActivePreset(null);
    setLoadedName(null);
    setLoadedDbId(null);
    setLoadedIsEstimated(false);
  };

  const resetToAverage = () => {
    const avgNums = {} as Record<AttributeKey, number>;
    const avgLvls = {} as Record<AttributeKey, number>;
    HASH_KEYS_12.forEach((k) => {
      avgNums[k] = 10;
      avgLvls[k] = 3;
    });
    setNums(avgNums);
    setLevels(avgLvls);
    setActivePreset(null);
    setLoadedName(null);
    setLoadedDbId(null);
    setLoadedIsEstimated(false);
  };

  const copyShareProfile = () => {
    const arr = HASH_KEYS_12.map((k) =>
      scale === "nums"
        ? nums[k]
        : Math.round(attributeLevels[levels[k]].estimatedValue)
    );
    const hash = `#attrs=${arr.join(",")}&role=${active.id}`;
    try {
      window.history.replaceState(null, "", hash);
    } catch {
      // ignore
    }
    const base = (window.location.href || "").split("#")[0];
    copyPlainText(`${base}${hash}`);
    showToast("Copied shareable coach profile link");
  };

  const renderAttrCard = (item: { key: AttributeKey; label: string }) => {
    const w = active.weights[item.key] || 0;
    const isPrim =
      active.id === "setPieces"
        ? item.key === "setPieces" || item.key === "tacticalKnowledge"
        : active.keyAttributes.includes(item.key);
    const isSupp = !isPrim && w > 0;
    const nVal = scale === "nums" ? nums[item.key] : attributeLevels[levels[item.key]].estimatedValue;
    const lvlIdx = scale === "nums" ? numToLevelIdx(nums[item.key]) : levels[item.key];
    const lvlLabel = attributeLevels[lvlIdx].label;
    const valColor =
      lvlIdx >= 5 ? "var(--accent-ink)" : lvlIdx <= 1 ? "var(--ink-3)" : "var(--ink-1)";

    return (
      <div
        key={item.key}
        className={`iw-attr-card ${isPrim ? "is-primary" : isSupp ? "is-support" : ""}`}
      >
        <div className="iw-attr-lbl-wrap">
          <span className="iw-attr-lbl">{item.label}</span>
          {w > 0 && (
            <span className={`iw-wgt-pill tabular ${isPrim ? "is-primary" : "is-support"}`}>
              {Math.round(w * 100)}%
            </span>
          )}
        </div>
        <div className="iw-stepper">
          <button
            type="button"
            className="iw-step-btn"
            disabled={scale === "nums" ? nums[item.key] <= 1 : levels[item.key] <= 0}
            aria-label={`Decrease ${item.label}`}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => stepAttr(item.key, -1)}
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
              <path d="M5 12h14" />
            </svg>
          </button>
          <button
            type="button"
            className="iw-step-val tabular"
            style={{ color: valColor }}
            onClick={(e) => {
              e.stopPropagation();
              const r = e.currentTarget.getBoundingClientRect();
              setPopover({
                key: item.key,
                top: Math.min(window.innerHeight - 250, r.bottom + 5),
                left: Math.min(window.innerWidth - 200, Math.max(10, r.left - 12))
              });
            }}
          >
            <span>{scale === "nums" ? `${nums[item.key]} · ${lvlLabel}` : lvlLabel}</span>
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" style={{ opacity: 0.45, flexShrink: 0 }}>
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>
          <button
            type="button"
            className="iw-step-btn"
            disabled={scale === "nums" ? nums[item.key] >= 20 : levels[item.key] >= 7}
            aria-label={`Increase ${item.label}`}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => stepAttr(item.key, 1)}
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
              <path d="M12 5v14M5 12h14" />
            </svg>
          </button>
        </div>
        <div
          className="iw-attr-mini-bar"
          style={{ width: `${Math.round((nVal / 20) * 100)}%` }}
        />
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
      shortlistCountOverride={shortlistIds.length}
      theme={theme}
      seoFooter={seoFooter}
    >
      <header className="iw-top-bar">
        <div className="iw-h1-wrap">
          <h1 className="iw-h1">FM27 Coach Calculator</h1>
          <span className="iw-h1-sub">
            {loadedName ? (
              <>
                Viewing {loadedName}
                {loadedIsEstimated && scale === "nums" ? " · Est. 1–20 from ★" : ""}
              </>
            ) : (
              "Instant 9-role star evaluator · Press Ctrl+V to scan any screenshot"
            )}
          </span>
        </div>

        <div className="iw-pill-toggles">
          {loadedDbId && (
            <button
              type="button"
              onClick={toggleShortlistCurrent}
              className={`iw-chip ${shortlistIds.includes(loadedDbId) ? "is-active" : ""}`}
              title="Save coach to your local FM27 Shortlist"
            >
              <span>{shortlistIds.includes(loadedDbId) ? "★ Saved" : "☆ Save Coach"}</span>
            </button>
          )}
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
                onClick={() => setSelectedCat(zBest.id)}
              >
                <div className="iw-zone-top">
                  <span className="iw-zone-icon">
                    <ZoneIcon id={z.id} />
                  </span>
                  {isTopZone ? (
                    <span className="iw-best-mini">BEST</span>
                  ) : (
                    <span
                      className="tabular"
                      style={{ fontSize: 11.5, color: "var(--ink-3)", fontWeight: 600 }}
                    >
                      {zBest.stars.toFixed(1)}★
                    </span>
                  )}
                </div>
                <div>
                  <div className="iw-zone-name" style={{ marginBottom: 3 }}>
                    {z.name}
                  </div>
                  <Fm27Stars value={zBest.stars} size={12} showNum={isTopZone} />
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
                onClick={() => setSelectedCat(activeZone.cats[0])}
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
                onClick={() => setSelectedCat(activeZone.cats[1])}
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
                  ? "Specialist Set Pieces & Tactical Knowledge + Tactical/Technical & Mental support"
                  : `Specialist ${active.displayLabel} attribute + Authority, Determination & Motivating`}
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
              className={`iw-chip ${activePreset === k ? "is-active" : ""}`}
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
              placeholder="Load from 413 coaches..."
              aria-label="Quick search 413 real FM27 coaches and legends"
              className="iw-search-pill"
              style={{ width: 196 }}
            />
            {searchFocused && quickSearchMatches.length > 0 && (
              <div className="iw-quick-dropdown" role="listbox">
                {quickSearchMatches.map((entry) => (
                  <button
                    key={entry.id}
                    type="button"
                    className="iw-quick-opt"
                    onClick={() => loadQuickCoach(entry)}
                  >
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 7, minWidth: 0 }}>
                      <Fm27Flag code={entry.natCode} />
                      <strong style={{ fontSize: 12.5, color: "var(--ink-1)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                        {entry.name}
                      </strong>
                    </span>
                    <span className="tabular" style={{ fontSize: 11.5, color: "var(--accent-ink)", fontWeight: 600, flexShrink: 0 }}>
                      {entry.maxStars.toFixed(1)}★
                    </span>
                  </button>
                ))}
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
            title="Paste (Ctrl+V) or upload an FM27 coach screenshot — 100% free local OCR"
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
          <div className="iw-sec-head">
            <h2 className="iw-sec-title">Coaching Attributes (8)</h2>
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
              Authority, Determination &amp; Motivating boost every role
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
              {isBestSelected && <span className="iw-best-mini">BEST</span>}
            </span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6, flexShrink: 0 }}>
              <Fm27Stars value={active.stars} size={13} />
              <strong className="tabular" style={{ fontSize: 14, color: "var(--ink-1)" }}>
                {active.stars.toFixed(1)}★
              </strong>
              <span style={{ fontSize: 11, color: "var(--accent-ink)", fontWeight: 600 }}>
                ↓ All 9
              </span>
            </span>
          </div>
        </div>

        <aside
          ref={resultPanelRef}
          className="iw-result-panel"
          aria-label="Calculated training star ratings"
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
                Selected Assignment
              </span>
              {isBestSelected && <span className="iw-best-mini">BEST FIT</span>}
            </div>
            <div style={{ fontSize: 19, fontWeight: 600, letterSpacing: "-0.015em", marginTop: 3 }}>
              {active.displayLabel}
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 12,
                marginTop: 10,
                padding: "12px 14px",
                borderRadius: 12,
                background: "var(--bg-canvas)",
                border: "1px solid var(--line)"
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <Fm27Stars value={active.stars} size={20} />
                <span className="tabular" style={{ fontSize: 24, fontWeight: 700, lineHeight: 1 }}>
                  {active.stars.toFixed(1)}
                </span>
              </div>
              <div style={{ textAlign: "right" }}>
                <div
                  style={{
                    fontSize: 13,
                    fontWeight: 600,
                    color: active.score >= 70 ? "var(--accent-ink)" : "var(--ink-1)"
                  }}
                >
                  {active.qualityLabel}
                </div>
                <div className="tabular" style={{ fontSize: 11.5, color: "var(--ink-3)", marginTop: 2 }}>
                  {scale === "nums"
                    ? `Formula Score: ${active.score} / 100`
                    : `Word-band range: ${active.minStars.toFixed(1)} – ${active.maxStars.toFixed(1)} ★`}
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
              <span>{active.tip}</span>
            </div>
          </div>

          <div style={{ paddingTop: 12, borderTop: "1px solid var(--line)" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
              <span style={{ fontSize: 12, fontWeight: 600, color: "var(--ink-2)" }}>
                All 9 Training Areas (click any row)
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
              style={{ height: 28, fontSize: 11.5 }}
            >
              <span>Browse {activeZone.name} Coaches →</span>
            </Link>
          </div>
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
                const on = nums[popover.key] === n;
                return (
                  <button
                    key={n}
                    type="button"
                    className="tabular"
                    style={{
                      height: 28,
                      width: 32,
                      borderRadius: 6,
                      border: "none",
                      cursor: "pointer",
                      fontSize: 12,
                      fontWeight: 600,
                      background: on ? "var(--accent)" : "transparent",
                      color: on ? "#fff" : "var(--ink-1)"
                    }}
                    onClick={() => {
                      setNums((prev) => ({ ...prev, [popover.key]: n }));
                      setLevels((prev) => ({ ...prev, [popover.key]: numToLevelIdx(n) }));
                      setActivePreset(null);
                      setLoadedName(null);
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
              const on = levels[popover.key] === idx;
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
                    setLevels((prev) => ({ ...prev, [popover.key]: idx }));
                    setNums((prev) => ({
                      ...prev,
                      [popover.key]: Math.round(l.estimatedValue)
                    }));
                    setActivePreset(null);
                    setLoadedName(null);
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
          onClick={() => !scanBusy && setScanOpen(false)}
          onPaste={(e) => {
            const items = e.clipboardData?.items;
            if (!items) return;
            for (let i = 0; i < items.length; i++) {
              if (items[i].type.startsWith("image/")) {
                const f = items[i].getAsFile();
                if (f) {
                  e.preventDefault();
                  runBrowserFuzzyOcr(f);
                  return;
                }
              }
            }
          }}
        >
          <div className="iw-sheet" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
              <h2 style={{ margin: 0, fontSize: 18, fontWeight: 600 }}>
                Scan FM27 Coach Screenshot (Free Local OCR)
              </h2>
              <button
                type="button"
                className="iw-chip"
                disabled={scanBusy}
                onClick={() => setScanOpen(false)}
              >
                Close
              </button>
            </div>
            <p style={{ fontSize: 13, color: "var(--ink-3)", margin: "8px 0 14px", lineHeight: 1.5 }}>
              Take a crisp screenshot (<strong>Win+Shift+S</strong> or <strong>Cmd+Shift+4</strong>) around the coach&apos;s{" "}
              <strong>Coaching &amp; Mental attributes</strong>, then press <strong>Ctrl+V</strong> right here or choose an image file. Runs 100% inside your browser using our 20-word FM Fuzzy Dictionary.
            </p>

            <div
              className="iw-dropzone"
              style={{ marginBottom: 12 }}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const f = e.dataTransfer.files?.[0];
                if (f && f.type.startsWith("image/")) runBrowserFuzzyOcr(f);
              }}
            >
              <div>
                <strong style={{ fontSize: 13.5, color: "var(--ink-1)" }}>
                  {scanBusy ? "Scanning screenshot..." : "Press Ctrl+V to paste screenshot, or drop image"}
                </strong>
                <div style={{ fontSize: 12, color: "var(--ink-3)", marginTop: 2 }}>
                  Supports both Words (Unsuited–Elite) and 1–20 Numbers
                </div>
              </div>
              <div>
                <input
                  ref={scanFileRef}
                  type="file"
                  accept="image/*"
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
                  {scanBusy ? "Scanning..." : "Select Screenshot"}
                </button>
              </div>
            </div>

            {scanStatus && (
              <div style={{ fontSize: 12.5, color: "var(--accent-ink)", marginBottom: 10 }}>
                {scanStatus}
              </div>
            )}

            <div style={{ borderTop: "1px solid var(--line)", paddingTop: 12, marginTop: 8 }}>
              <div style={{ fontSize: 12, color: "var(--ink-3)", marginBottom: 6 }}>
                Or paste copied attribute lines (e.g., <code>Attacking Very Good</code>) for instant 0ms parsing:
              </div>
              <textarea
                rows={4}
                value={scanRawText}
                onChange={(e) => setScanRawText(e.target.value)}
                className="iw-paste-area"
                placeholder={"Attacking Very Good\nTechnical Elite\nAuthority Good\nDetermination Outstanding\nMotivating Very Good"}
              />
              <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 8 }}>
                <button
                  type="button"
                  className="iw-chip"
                  disabled={!scanRawText.trim()}
                  onClick={() => applyParsedOcrResult(scanRawText, "Pasted Coach")}
                >
                  Parse Pasted Lines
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
