// FM27 Staff Auto-Optimizer (Exact 2^9 Bitmask DP Bipartite Solver),
// Staff Table Importer (.html / .csv / TSV), 20-Word Fuzzy Levenshtein OCR Parser, and 330-Specialist Index (321 Coaches + 32 Signable Legends, 23 shared).
// Zero fabricated 1–20 attributes ("calibrateA12FromRoles" deleted) and 300-point 1–20 star rating estimate.

import {
  type AttributeKey,
  type AttributeLevelId,
  attributeLevels
} from "./attributeLevels";
import { FM27_RAW_PAYLOAD, type RawRoleKey } from "./fm27StaffData";
import { calculateRating } from "./ratingFormula";
import {
  type TrainingCategoryId,
  trainingCategories,
  trainingCategoryById
} from "./trainingCategories";

export const ATTR_ORDER_12: AttributeKey[] = [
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

const RAW_TO_CAT_ID: Record<RawRoleKey, TrainingCategoryId> = {
  def_tac: "defendingTactical",
  def_tech: "defendingTechnical",
  poss_tac: "possessionTactical",
  poss_tech: "possessionTechnical",
  att_tac: "attackingTactical",
  att_tech: "attackingTechnical",
  gk: "goalkeeping",
  fitness: "fitness",
  set_pieces: "setPieces"
};

const CAT_ID_TO_RAW: Record<TrainingCategoryId, RawRoleKey> = {
  defendingTactical: "def_tac",
  defendingTechnical: "def_tech",
  possessionTactical: "poss_tac",
  possessionTechnical: "poss_tech",
  attackingTactical: "att_tac",
  attackingTechnical: "att_tech",
  goalkeeping: "gk",
  fitness: "fitness",
  setPieces: "set_pieces"
};

export const ROLE_DISPLAY_NAMES: Record<TrainingCategoryId, string> = {
  defendingTactical: "Defending · Tactical",
  defendingTechnical: "Defending · Technical",
  possessionTactical: "Possession · Tactical",
  possessionTechnical: "Possession · Technical",
  attackingTactical: "Attacking · Tactical",
  attackingTechnical: "Attacking · Technical",
  goalkeeping: "Goalkeeping",
  fitness: "Fitness",
  setPieces: "Set Pieces"
};

export interface QuickCoachEntry {
  id: string;
  name: string;
  normName: string;
  age: number;
  club: string;
  natCode: string;
  isFree: boolean;
  isLegend: boolean;
  maxStars: number;
  bestRole: TrainingCategoryId;
  a12: number[] | null; // ONLY non-null when real verified 1–20 attributes exist!
  verifiedRoles: Partial<Record<TrainingCategoryId, number>>;
}

export function stripAccents(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export const QUICK_COACH_INDEX: QuickCoachEntry[] = (() => {
  const seen = new Set<string>();
  const list: QuickCoachEntry[] = [];

  for (const c of FM27_RAW_PAYLOAD.coaches) {
    const key = stripAccents(c.n);
    if (seen.has(key)) continue;
    seen.add(key);
    const entries = Object.entries(c.r) as [RawRoleKey, number][];
    entries.sort((a, b) => b[1] - a[1]);
    const bestRaw = entries[0]?.[0] ?? "att_tac";
    const maxS = entries[0]?.[1] ?? 4.0;

    const verifiedRoles: Partial<Record<TrainingCategoryId, number>> = {};
    const srcRoles = c.r9 || c.r;
    for (const [rk, rv] of Object.entries(srcRoles) as [RawRoleKey, number][]) {
      const cid = RAW_TO_CAT_ID[rk];
      if (cid && typeof rv === "number") verifiedRoles[cid] = rv;
    }

    list.push({
      id: c.id,
      name: c.n,
      normName: key,
      age: c.a,
      club: c.c,
      natCode: c.nc,
      isFree: c.c === "Free Agent",
      isLegend: Boolean(c.st),
      maxStars: maxS,
      bestRole: RAW_TO_CAT_ID[bestRaw],
      a12: Array.isArray(c.a12) && c.a12.length === 12 ? c.a12 : null,
      verifiedRoles
    });
  }

  for (const ic of FM27_RAW_PAYLOAD.extraIcons) {
    if (!ic.sig) continue;
    const key = stripAccents(ic.n);
    if (seen.has(key)) continue;
    seen.add(key);

    const verifiedRoles: Partial<Record<TrainingCategoryId, number>> = {};
    for (const [rk, rv] of Object.entries(ic.r9) as [RawRoleKey, number][]) {
      const cid = RAW_TO_CAT_ID[rk];
      if (cid && typeof rv === "number") verifiedRoles[cid] = rv;
    }

    list.push({
      id: ic.id,
      name: ic.n,
      normName: key,
      age: ic.a,
      club: ic.c,
      natCode: ic.nc,
      isFree: ic.c === "Free Agent",
      isLegend: true,
      maxStars: ic.ms,
      bestRole: RAW_TO_CAT_ID[ic.bc] ?? "attackingTactical",
      a12: Array.isArray(ic.a12) && ic.a12.length === 12 ? ic.a12 : null,
      verifiedRoles
    });
  }

  return list.sort((a, b) => b.maxStars - a.maxStars || a.name.localeCompare(b.name));
})();

// Coaches with 100% real, verified 1–20 attribute arrays (safe to load into 1–20 / Word Calculator)
export const CALCULATOR_COACH_INDEX: (QuickCoachEntry & { a12: number[] })[] =
  QUICK_COACH_INDEX.filter(
    (c): c is QuickCoachEntry & { a12: number[] } => Array.isArray(c.a12) && c.a12.length === 12
  );

// ── Levenshtein Distance & 20-Word Restricted Fuzzy OCR Matcher ──

export function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  const dp = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const temp = dp[j];
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + cost);
      prev = temp;
    }
  }
  return dp[b.length];
}

function normOcrToken(s: string): string {
  return s
    .toLowerCase()
    .replace(/0/g, "o")
    .replace(/1/g, "i")
    .replace(/3/g, "e")
    .replace(/4/g, "a")
    .replace(/5/g, "s")
    .replace(/[^a-z\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const WORD_BAND_TARGETS: { id: AttributeLevelId; idx: number; norm: string; mid: number }[] =
  attributeLevels.map((lvl, idx) => ({
    id: lvl.id,
    idx,
    norm: lvl.label.toLowerCase(),
    mid: Math.round(lvl.estimatedValue)
  }));

export function matchFuzzyWordBand(raw: string): { idx: number; id: AttributeLevelId; mid: number } | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  const numMatch = trimmed.match(/\b(20|1[0-9]|[1-9])\b/);
  if (numMatch && trimmed.replace(/[^a-zA-Z]/g, "").length <= 2) {
    const n = Number(numMatch[1]);
    const idx = attributeLevels.findIndex((l) => n <= l.maxValue);
    const safeIdx = idx >= 0 ? idx : 7;
    return { idx: safeIdx, id: attributeLevels[safeIdx].id, mid: n };
  }

  const cleaned = normOcrToken(trimmed);
  if (!cleaned) return null;

  if (cleaned.includes("very good") || cleaned.includes("v good")) {
    return { idx: 5, id: "very-good", mid: 16 };
  }
  const words = cleaned.split(" ").filter(Boolean);
  if (words.length >= 2) {
    const twoWord = words.slice(-2).join(" ");
    const vgSim = 1 - levenshtein(twoWord, "very good") / Math.max(twoWord.length, 9);
    if (vgSim >= 0.72) {
      return { idx: 5, id: "very-good", mid: 16 };
    }
  }
  for (const wb of WORD_BAND_TARGETS) {
    if (cleaned === wb.norm || cleaned.endsWith(` ${wb.norm}`)) {
      return { idx: wb.idx, id: wb.id, mid: wb.mid };
    }
  }

  const lastWord = words[words.length - 1] || "";
  let best: { wb: (typeof WORD_BAND_TARGETS)[number]; sim: number } | null = null;
  for (const wb of WORD_BAND_TARGETS) {
    if (wb.id === "very-good") continue;
    const maxLen = Math.max(lastWord.length, wb.norm.length);
    if (maxLen < 4) continue;
    const sim = 1 - levenshtein(lastWord, wb.norm) / maxLen;
    if (sim >= 0.66 && (!best || sim > best.sim)) {
      best = { wb, sim };
    }
  }
  return best ? { idx: best.wb.idx, id: best.wb.id, mid: best.wb.mid } : null;
}

const ATTR_ALIASES: { key: AttributeKey; aliases: string[] }[] = [
  { key: "tacticalKnowledge", aliases: ["tactical knowledge", "tac knw", "tacknw", "tactical know"] },
  { key: "setPieces", aliases: ["set pieces", "set piece", "sp"] },
  { key: "goalkeeping", aliases: ["goalkeeping", "gk", "goalkeepers"] },
  { key: "discipline", aliases: ["authority", "level of discipline", "discipline", "aut", "dis"] },
  { key: "determination", aliases: ["determination", "det"] },
  { key: "motivating", aliases: ["motivating", "mot"] },
  { key: "attacking", aliases: ["attacking", "att"] },
  { key: "defending", aliases: ["defending", "def"] },
  { key: "possession", aliases: ["possession", "pos", "poss"] },
  { key: "fitness", aliases: ["fitness", "fit"] },
  { key: "tactical", aliases: ["tactical", "tac"] },
  { key: "technical", aliases: ["technical", "tech", "tec"] }
];

export interface OcrParseResult {
  matchedCount: number;
  nums: Partial<Record<AttributeKey, number>>;
  levels: Partial<Record<AttributeKey, number>>;
  matchedLabels: string[];
}

export function parseCoachOcrText(rawText: string): OcrParseResult {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length >= 3);

  const nums: Partial<Record<AttributeKey, number>> = {};
  const levels: Partial<Record<AttributeKey, number>> = {};
  const matchedLabels: string[] = [];

  const longPhrases: { key: AttributeKey; phrase: string }[] = [];
  for (const entry of ATTR_ALIASES) {
    for (const al of entry.aliases) {
      if (al.length >= 5) longPhrases.push({ key: entry.key, phrase: al });
    }
  }
  longPhrases.sort((a, b) => b.phrase.length - a.phrase.length);

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const lowerClean = line
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .replace(/\s+/g, " ")
      .trim();

    let working = lowerClean;
    const hits: { key: AttributeKey; start: number; end: number }[] = [];
    for (const { key, phrase } of longPhrases) {
      const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const m = new RegExp(`\\b${escaped}\\b`).exec(working);
      if (m && m.index !== undefined) {
        const start = m.index;
        const end = start + m[0].length;
        hits.push({ key, start, end });
        working = working.slice(0, start) + "#".repeat(m[0].length) + working.slice(end);
      }
    }

    if (hits.length > 0) {
      hits.sort((a, b) => a.start - b.start);
      for (let h = 0; h < hits.length; h++) {
        const cur = hits[h];
        if (nums[cur.key] !== undefined) continue;
        const nextStart = h + 1 < hits.length ? hits[h + 1].start : lowerClean.length;
        const segTail = lowerClean.slice(cur.end, nextStart).trim();

        const numTail = segTail.match(/\b(20|1[0-9]|[1-9])\b/);
        if (numTail && segTail.replace(/[^a-z]/g, "").length <= 3) {
          const v = Number(numTail[1]);
          const lIdx = attributeLevels.findIndex((l) => v <= l.maxValue);
          nums[cur.key] = v;
          levels[cur.key] = lIdx >= 0 ? lIdx : 7;
          matchedLabels.push(cur.key);
          continue;
        }

        const wb =
          matchFuzzyWordBand(segTail) ||
          (hits.length === 1 && !segTail && lines[i + 1] ? matchFuzzyWordBand(lines[i + 1]) : null);
        if (wb) {
          nums[cur.key] = wb.mid;
          levels[cur.key] = wb.idx;
          matchedLabels.push(cur.key);
        }
      }
      continue;
    }

    let foundKey: AttributeKey | null = null;
    let aliasUsed = "";

    for (const entry of ATTR_ALIASES) {
      for (const al of entry.aliases) {
        if (al.length < 3) continue;
        if (al.length === 3) {
          if (new RegExp(`^${al}\\b`).test(lowerClean)) {
            foundKey = entry.key;
            aliasUsed = al;
            break;
          }
          continue;
        }
        if (lowerClean.startsWith(al) || lowerClean.includes(`${al} `)) {
          foundKey = entry.key;
          aliasUsed = al;
          break;
        }
        const firstTokens = lowerClean.split(" ").slice(0, al.split(" ").length).join(" ");
        const normFirst = normOcrToken(firstTokens);
        if (normFirst.length >= 5) {
          const sim = 1 - levenshtein(normFirst, al) / Math.max(normFirst.length, al.length);
          if (sim >= 0.74) {
            foundKey = entry.key;
            aliasUsed = firstTokens;
            break;
          }
        }
      }
      if (foundKey) break;
    }

    if (!foundKey || nums[foundKey] !== undefined) continue;

    const idxPos = lowerClean.indexOf(aliasUsed);
    const remainder = idxPos >= 0 ? lowerClean.slice(idxPos + aliasUsed.length).trim() : lowerClean;

    const numTail = remainder.match(/\b(20|1[0-9]|[1-9])\b/);
    if (numTail && remainder.replace(/[^a-z]/g, "").length <= 3) {
      const v = Number(numTail[1]);
      const lIdx = attributeLevels.findIndex((l) => v <= l.maxValue);
      nums[foundKey] = v;
      levels[foundKey] = lIdx >= 0 ? lIdx : 7;
      matchedLabels.push(foundKey);
      continue;
    }

    const wb = matchFuzzyWordBand(remainder) || (lines[i + 1] ? matchFuzzyWordBand(lines[i + 1]) : null);
    if (wb) {
      nums[foundKey] = wb.mid;
      levels[foundKey] = wb.idx;
      matchedLabels.push(foundKey);
    }
  }

  return {
    matchedCount: matchedLabels.length,
    nums,
    levels,
    matchedLabels
  };
}

// ── Staff Table Importer (.html / .csv / TSV) & Verified DB Coach Builder ──

export interface ImportedStaffMember {
  id: string;
  name: string;
  job: string;
  nums: Record<AttributeKey, number> | null;
  levels: Record<AttributeKey, number> | null;
  ratings: Record<TrainingCategoryId, { stars: number; score: number }>;
  bestRole: TrainingCategoryId;
  bestStars: number;
  isYouthOrNonCoach: boolean;
  isManagerOrAssMan: boolean;
  allowedCategories: TrainingCategoryId[];
  contractLockLabel?: string;
}

const ALL_9_CATEGORIES: TrainingCategoryId[] = trainingCategories.map((c) => c.id);

export function classifyStaffJobEligibility(jobRaw: string): {
  isYouthOrNonCoach: boolean;
  isManagerOrAssMan: boolean;
  allowedCategories: TrainingCategoryId[];
  contractLockLabel?: string;
} {
  const j = jobRaw.toLowerCase().trim();
  const isYouthOrNonCoach =
    /\b(u23|u21|u20|u19|u18|youth|academy|under\s*\d+|reserve|b\s*team|hoyd|head of youth|loan manager|scout\w*|physio\w*|sports scientist\w*|analyst\w*|doctor\w*|director\w*)\b/i.test(
      j
    );
  const isManagerOrAssMan = /\b(manager|head coach|assistant|ass\s*man)\b/i.test(j) && !j.includes("loan manager");

  if (/\b(gk|goalkeeping|goalkeeper)\b/i.test(j)) {
    return {
      isYouthOrNonCoach,
      isManagerOrAssMan,
      allowedCategories: ["goalkeeping"],
      contractLockLabel: "GK Only"
    };
  }
  if (/\bfitness\b/i.test(j)) {
    return {
      isYouthOrNonCoach,
      isManagerOrAssMan,
      allowedCategories: ["fitness"],
      contractLockLabel: "Fitness Only"
    };
  }
  if (/\bset\s*piece/i.test(j)) {
    return {
      isYouthOrNonCoach,
      isManagerOrAssMan,
      allowedCategories: ["setPieces"],
      contractLockLabel: "Set Pieces Only"
    };
  }
  return {
    isYouthOrNonCoach,
    isManagerOrAssMan,
    allowedCategories: ALL_9_CATEGORIES
  };
}

// Monotonic 300-point DDM 1–20 integer star formula:
// - Outfield Tactical/Technical: Primary*6 + Style*3 + (Discipline+Determination+Motivating)*2 (max 300)
// - Goalkeeping / Fitness: Specialist*9 + (Discipline+Determination+Motivating)*2 (max 300)
// - Set Pieces: SetPieces*6 + TacticalKnowledge*3 + (Discipline+Determination+Motivating)*2 (max 300)
// - Every 30 points steps +0.5★ (270+ = 5.0★, 240–269 = 4.5★, 210–239 = 4.0★ ... 0–29 = 0.5★).
export function calcExactNumericCategory(
  categoryId: TrainingCategoryId,
  nums: Record<AttributeKey, number>
): { stars: number; score: number } {
  const ddm = (nums.discipline ?? 10) + (nums.determination ?? 10) + (nums.motivating ?? 10);
  let pts = 0;

  switch (categoryId) {
    case "defendingTactical":
      pts = (nums.defending ?? 10) * 6 + (nums.tactical ?? 10) * 3 + ddm * 2;
      break;
    case "defendingTechnical":
      pts = (nums.defending ?? 10) * 6 + (nums.technical ?? 10) * 3 + ddm * 2;
      break;
    case "possessionTactical":
      pts = (nums.possession ?? 10) * 6 + (nums.tactical ?? 10) * 3 + ddm * 2;
      break;
    case "possessionTechnical":
      pts = (nums.possession ?? 10) * 6 + (nums.technical ?? 10) * 3 + ddm * 2;
      break;
    case "attackingTactical":
      pts = (nums.attacking ?? 10) * 6 + (nums.tactical ?? 10) * 3 + ddm * 2;
      break;
    case "attackingTechnical":
      pts = (nums.attacking ?? 10) * 6 + (nums.technical ?? 10) * 3 + ddm * 2;
      break;
    case "goalkeeping":
      pts = (nums.goalkeeping ?? 10) * 9 + ddm * 2;
      break;
    case "fitness":
      pts = (nums.fitness ?? 10) * 9 + ddm * 2;
      break;
    case "setPieces":
      pts = (nums.setPieces ?? 10) * 6 + (nums.tacticalKnowledge ?? 10) * 3 + ddm * 2;
      break;
  }

  const stars = Math.min(5.0, Math.max(0.5, (Math.floor(pts / 30) + 1) * 0.5));
  return { stars, score: pts };
}

export async function runDualPassBrowserOcr(
  file: File,
  onStatus?: (s: string) => void
): Promise<{ invertedText: string; rawText: string }> {
  onStatus?.("Preparing high-contrast screenshot canvas in your browser...");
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
      const v = lum < 128 ? Math.max(0, 255 - lum * 1.35) : Math.max(0, 255 - lum);
      d[i] = v;
      d[i + 1] = v;
      d[i + 2] = v;
    }
    ctx.putImageData(imgData, 0, 0);
  }
  URL.revokeObjectURL(bmpUrl);

  const w = window as unknown as {
    Tesseract?: {
      recognize: (image: HTMLCanvasElement | File, lang: string) => Promise<{ data: { text: string } }>;
    };
  };
  if (!w.Tesseract) {
    onStatus?.("Loading screenshot scanner...");
    await new Promise<void>((resolve, reject) => {
      const sc = document.createElement("script");
      sc.src = "https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js";
      sc.async = true;
      sc.onload = () => resolve();
      sc.onerror = () => reject(new Error("Scanner offline"));
      document.head.appendChild(sc);
    });
  }
  onStatus?.("Reading FM27 attributes from screenshot...");
  const firstPass = await w.Tesseract!.recognize(canvas, "eng");
  const invertedText = firstPass.data.text || "";
  const secondPass = await w.Tesseract!.recognize(file, "eng");
  const rawText = secondPass.data.text || "";
  return { invertedText, rawText };
}

function mapHeaderToAttr(header: string): AttributeKey | "name" | "job" | null {
  const h = header.toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
  if (!h) return null;
  if (h === "name" || h === "staff" || h === "person" || h === "coach") return "name";
  if (h === "role" || h === "job" || h === "position" || h === "contracted role") return "job";
  for (const entry of ATTR_ALIASES) {
    if (entry.aliases.includes(h)) return entry.key;
  }
  if (h.includes("tactical know") || h.includes("tac knw")) return "tacticalKnowledge";
  if (h.includes("set piece")) return "setPieces";
  if (h.includes("disciplin") || h.includes("authorit")) return "discipline";
  if (h.startsWith("attack")) return "attacking";
  if (h.startsWith("defend")) return "defending";
  if (h.startsWith("possess")) return "possession";
  if (h.startsWith("goalkeep")) return "goalkeeping";
  if (h.startsWith("fitnes")) return "fitness";
  if (h.startsWith("determin")) return "determination";
  if (h.startsWith("motivat")) return "motivating";
  if (h === "tactical" || h === "tac coaching") return "tactical";
  if (h === "technical" || h === "tech coaching") return "technical";
  return null;
}

export function buildImportedStaffMember(
  id: string,
  name: string,
  job: string,
  rawAttrs: Partial<Record<AttributeKey, string | number>>
): ImportedStaffMember {
  const nums = {} as Record<AttributeKey, number>;
  const levels = {} as Record<AttributeKey, number>;
  const wordSel = {} as Record<AttributeKey, AttributeLevelId>;

  let numericAttrCount = 0;

  for (const k of ATTR_ORDER_12) {
    const v = rawAttrs[k];
    if (typeof v === "number" && v >= 1 && v <= 20) {
      const idx = attributeLevels.findIndex((l) => v <= l.maxValue);
      const safeIdx = idx >= 0 ? idx : 7;
      nums[k] = v;
      levels[k] = safeIdx;
      wordSel[k] = attributeLevels[safeIdx].id;
      numericAttrCount++;
    } else if (typeof v === "string" && v.trim()) {
      if (/^\s*(20|1[0-9]|[1-9])\s*$/.test(v)) numericAttrCount++;
      const parsed = matchFuzzyWordBand(v);
      if (parsed) {
        nums[k] = parsed.mid;
        levels[k] = parsed.idx;
        wordSel[k] = parsed.id;
      } else {
        nums[k] = 10;
        levels[k] = 3;
        wordSel[k] = "average";
      }
    } else {
      nums[k] = 10;
      levels[k] = 3;
      wordSel[k] = "average";
    }
  }

  const useExactNums = numericAttrCount >= 3;
  const elig = classifyStaffJobEligibility(job);
  const allowedSet = new Set(elig.allowedCategories);

  const ratings = {} as Record<TrainingCategoryId, { stars: number; score: number }>;
  let bestRole: TrainingCategoryId = elig.allowedCategories[0] ?? "attackingTactical";
  let bestStars = -1;
  let bestScore = -1;

  for (const cat of trainingCategories) {
    const r = useExactNums
      ? calcExactNumericCategory(cat.id, nums)
      : calculateRating(cat.id, wordSel);
    // Normalize tie-break score onto 0–100 scale across both word and 1–20 paths
    const normScore = useExactNums ? Math.round(r.score / 3) : r.score;
    ratings[cat.id] = { stars: r.stars, score: normScore };
    if (
      allowedSet.has(cat.id) &&
      (r.stars > bestStars || (r.stars === bestStars && normScore > bestScore))
    ) {
      bestStars = r.stars;
      bestScore = normScore;
      bestRole = cat.id;
    }
  }

  return {
    id,
    name: name.trim() || "Coach",
    job: job.trim() || "Coach",
    nums,
    levels,
    ratings,
    bestRole,
    bestStars,
    ...elig
  };
}

// Builds an Optimizer staff entry directly from a QuickCoachEntry WITHOUT fabricating fake 1–20 numbers!
export function buildStaffMemberFromDbCoach(entry: QuickCoachEntry): ImportedStaffMember {
  const verifiedKeys = Object.keys(entry.verifiedRoles) as TrainingCategoryId[];
  let jobGuess = "Coach";
  if (verifiedKeys.length === 1 && verifiedKeys[0] === "goalkeeping") jobGuess = "GK Coach";
  else if (verifiedKeys.length === 1 && verifiedKeys[0] === "fitness") jobGuess = "Fitness Coach";
  else if (verifiedKeys.length === 1 && verifiedKeys[0] === "setPieces") jobGuess = "Set Piece Coach";

  if (entry.a12 && entry.a12.length === 12) {
    const rawMap: Partial<Record<AttributeKey, number>> = {};
    ATTR_ORDER_12.forEach((k, idx) => {
      rawMap[k] = entry.a12![idx] ?? 10;
    });
    const built = buildImportedStaffMember(`db_${entry.id}_${Date.now()}`, entry.name, jobGuess, rawMap);
    // Override with recorded FM27 role stars where present in FM27_RAW_PAYLOAD (0–100 tie-break scale)
    for (const [cid, st] of Object.entries(entry.verifiedRoles) as [TrainingCategoryId, number][]) {
      if (typeof st === "number") {
        built.ratings[cid] = { stars: st, score: Math.round(st * 20) };
      }
    }
    let bestRole = built.bestRole;
    let bestStars = 0;
    for (const cid of built.allowedCategories) {
      const r = built.ratings[cid];
      if (r && r.stars > bestStars) {
        bestStars = r.stars;
        bestRole = cid;
      }
    }
    built.bestRole = bestRole;
    built.bestStars = bestStars || built.bestStars;
    return built;
  }

  // Star-only DB coach: use recorded 4.0★–5.0★ specialty ratings and conservative 2.5★ baseline on unlisted off-specialty categories
  const elig = classifyStaffJobEligibility(jobGuess);
  const ratings = {} as Record<TrainingCategoryId, { stars: number; score: number }>;
  for (const cat of trainingCategories) {
    const st = entry.verifiedRoles[cat.id] ?? 2.5;
    ratings[cat.id] = { stars: st, score: Math.round(st * 20) };
  }

  return {
    id: `db_${entry.id}_${Date.now()}`,
    name: entry.name,
    job: jobGuess,
    nums: null,
    levels: null,
    ratings,
    bestRole: entry.bestRole,
    bestStars: entry.maxStars,
    ...elig
  };
}

export function parseFmStaffHtmlOrTsv(input: string): {
  coaches: ImportedStaffMember[];
  detectedAttrs: number;
  error?: string;
} {
  const trimmed = input.trim();
  if (!trimmed) {
    return { coaches: [], detectedAttrs: 0 };
  }

  let rows: string[][] = [];

  if (trimmed.includes("<table") || trimmed.includes("<tr")) {
    const trMatches = trimmed.match(/<tr\b[^>]*>[\s\S]*?<\/tr>/gi) || [];
    for (const tr of trMatches) {
      const cells = tr.match(/<t[hd]\b[^>]*>[\s\S]*?<\/t[hd]>/gi) || [];
      const parsedRow = cells.map((cell) =>
        cell
          .replace(/<[^>]+>/g, " ")
          .replace(/&nbsp;/gi, " ")
          .replace(/&amp;/gi, "&")
          .replace(/\s+/g, " ")
          .trim()
      );
      if (parsedRow.some(Boolean)) rows.push(parsedRow);
    }
  } else {
    const splitCsvLine = (line: string): string[] => {
      if (line.includes("\t")) return line.split("\t").map((c) => c.trim());
      const cells: string[] = [];
      let cur = "";
      let inQuotes = false;
      for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        if (ch === '"') inQuotes = !inQuotes;
        else if (ch === "," && !inQuotes) {
          cells.push(cur.trim());
          cur = "";
        } else cur += ch;
      }
      cells.push(cur.trim());
      return cells;
    };
    rows = trimmed
      .split(/\r?\n/)
      .map(splitCsvLine)
      .filter((r) => r.some(Boolean));
  }

  if (rows.length < 2) {
    return {
      coaches: [],
      detectedAttrs: 0,
      error: "Include a header row plus at least one coach row (or search & add coaches from the database box above)."
    };
  }

  let headerIdx = 0;
  let colMap: (AttributeKey | "name" | "job" | null)[] = [];
  let attrColCount = 0;

  for (let r = 0; r < Math.min(5, rows.length); r++) {
    const mapped = rows[r].map(mapHeaderToAttr);
    const aCnt = mapped.filter((m) => m && m !== "name" && m !== "job").length;
    if (aCnt > attrColCount) {
      attrColCount = aCnt;
      headerIdx = r;
      colMap = mapped;
    }
  }

  if (attrColCount < 2) {
    return {
      coaches: [],
      detectedAttrs: attrColCount,
      error: "Found table rows, but fewer than 2 coaching attribute columns matched (include columns like Attacking, Defending, Tactical, Technical, Authority, Determination, Motivating)."
    };
  }

  const coaches: ImportedStaffMember[] = [];
  for (let r = headerIdx + 1; r < rows.length; r++) {
    const row = rows[r];
    if (row.length < 2) continue;
    let name = "";
    let job = "Coach";
    const rawAttrs: Partial<Record<AttributeKey, string>> = {};

    row.forEach((val, idx) => {
      const m = colMap[idx];
      if (m === "name") name = val;
      else if (m === "job") job = val;
      else if (m) rawAttrs[m] = val;
    });

    if (!name) name = row[0] || `Coach ${r}`;
    if (name.toLowerCase() === "name") continue;

    coaches.push(buildImportedStaffMember(`imp_${r}`, name, job, rawAttrs));
  }

  return { coaches, detectedAttrs: attrColCount };
}

// ── Exact 2^9 Bitmask Dynamic Programming Optimal Assignment Solver ──

export interface RoleSlotAssignment {
  categoryId: TrainingCategoryId;
  categoryName: string;
  assignedCoach: ImportedStaffMember | null;
  stars: number;
  score: number;
  isWeakSlot: boolean;
  recommendedFreeAgents: {
    id: string;
    name: string;
    natCode: string;
    age: number;
    stars: number;
  }[];
}

export interface OptimizerRulesConfig {
  seniorOnly?: boolean;
  includeAssMan?: boolean;
  enforceJobLocks?: boolean;
}

export interface SquadOptimizationResult {
  slots: RoleSlotAssignment[];
  averageStars: number;
  weakSlotCount: number;
  unassignedCoaches: ImportedStaffMember[];
  excludedYouthOrNonCoaches: ImportedStaffMember[];
}

export function solveOptimalStaffAssignments(
  allCoaches: ImportedStaffMember[],
  rules?: OptimizerRulesConfig
): SquadOptimizationResult {
  const seniorOnly = rules?.seniorOnly ?? true;
  const includeAssMan = rules?.includeAssMan ?? true;
  const enforceJobLocks = rules?.enforceJobLocks ?? true;

  const excludedYouthOrNonCoaches = allCoaches.filter(
    (c) => (seniorOnly && c.isYouthOrNonCoach) || (!includeAssMan && c.isManagerOrAssMan)
  );
  const coaches = allCoaches.filter(
    (c) => !(seniorOnly && c.isYouthOrNonCoach) && (includeAssMan || !c.isManagerOrAssMan)
  );
  const ownedNormNames = new Set(allCoaches.map((c) => stripAccents(c.name)));

  const roles = trainingCategories.map((c) => c.id);
  const R = roles.length;
  const N = coaches.length;
  const FULL_MASK = (1 << R) - 1;

  const NEG_INF = -1e15;
  let dp = new Float64Array(1 << R).fill(NEG_INF);
  dp[0] = 0;

  const parentCoach: Int16Array[] = [];
  const parentRole: Int8Array[] = [];

  for (let i = 0; i < N; i++) {
    const nextDp = new Float64Array(dp);
    const pCoach = new Int16Array(1 << R).fill(-1);
    const pRole = new Int8Array(1 << R).fill(-1);

    const c = coaches[i];
    const allowedSet = enforceJobLocks ? new Set(c.allowedCategories) : null;

    for (let mask = 0; mask <= FULL_MASK; mask++) {
      const base = dp[mask];
      if (base <= NEG_INF / 2) continue;

      for (let r = 0; r < R; r++) {
        if ((mask & (1 << r)) !== 0) continue;
        if (allowedSet && !allowedSet.has(roles[r])) continue;

        const nMask = mask | (1 << r);
        const rt = c.ratings[roles[r]];
        const gain =
          1_000_000 +
          rt.stars * 10_000 +
          rt.score * 5 +
          (rt.stars >= 4.0 ? 800 : rt.stars <= 2.5 ? -1500 : 0);

        const cand = base + gain;
        if (cand > nextDp[nMask]) {
          nextDp[nMask] = cand;
          pCoach[nMask] = i;
          pRole[nMask] = r;
        }
      }
    }
    dp = nextDp;
    parentCoach.push(pCoach);
    parentRole.push(pRole);
  }

  let bestMask = 0;
  let bestVal = NEG_INF;
  for (let m = 0; m <= FULL_MASK; m++) {
    if (dp[m] > bestVal) {
      bestVal = dp[m];
      bestMask = m;
    }
  }

  const roleToCoach = new Map<number, ImportedStaffMember>();
  const usedCoachIds = new Set<string>();
  let curMask = bestMask;

  for (let i = N - 1; i >= 0; i--) {
    const chosenRole = parentRole[i][curMask];
    const chosenCoachIdx = parentCoach[i][curMask];
    if (chosenRole >= 0 && chosenCoachIdx === i) {
      roleToCoach.set(chosenRole, coaches[i]);
      usedCoachIds.add(coaches[i].id);
      curMask ^= 1 << chosenRole;
    }
  }

  const slots: RoleSlotAssignment[] = roles.map((catId, rIdx) => {
    const assigned = roleToCoach.get(rIdx) ?? null;
    const stars = assigned ? assigned.ratings[catId].stars : 0;
    const score = assigned ? assigned.ratings[catId].score : 0;
    const isWeak = !assigned || stars < 4.0;
    const rawKey = CAT_ID_TO_RAW[catId];

    const recs = FM27_RAW_PAYLOAD.coaches
      .filter(
        (c) =>
          c.c === "Free Agent" &&
          !ownedNormNames.has(stripAccents(c.n)) &&
          (c.r[rawKey] || 0) > stars &&
          (c.r[rawKey] || 0) >= 4.0
      )
      .sort((a, b) => (b.r[rawKey] || 0) - (a.r[rawKey] || 0))
      .slice(0, 3)
      .map((c) => ({
        id: c.id,
        name: c.n,
        natCode: c.nc,
        age: c.a,
        stars: c.r[rawKey] || 4.0
      }));

    return {
      categoryId: catId,
      categoryName: ROLE_DISPLAY_NAMES[catId],
      assignedCoach: assigned,
      stars,
      score,
      isWeakSlot: isWeak,
      recommendedFreeAgents: recs
    };
  });

  const avgStars =
    slots.reduce((s, x) => s + x.stars, 0) / Math.max(1, slots.length);

  return {
    slots,
    averageStars: Math.round(avgStars * 100) / 100,
    weakSlotCount: slots.filter((s) => s.isWeakSlot).length,
    unassignedCoaches: coaches.filter((c) => !usedCoachIds.has(c.id)),
    excludedYouthOrNonCoaches
  };
}

// Verified 9-Row Sample Club Lineup (8 Senior Coaches + 1 U21 Coach auto-filtered; synced to real FM27 word bands)
export const SAMPLE_CLUB_HTML_TSV = [
  "Name\tRole\tAttacking\tDefending\tFitness\tGoalkeeping\tPossession\tSet Pieces\tTactical\tTechnical\tAuthority\tDetermination\tMotivating\tTactical Knowledge",
  "Rodolfo Borrell\tAssistant Manager\tVery Good\tGood\tAverage\tReasonable\tGood\tAverage\tGood\tOutstanding\tGood\tVery Good\tVery Good\tGood",
  "Giuseppe Baresi\tCoach\tGood\tOutstanding\tCompetent\tUnsuited\tGood\tReasonable\tOutstanding\tGood\tOutstanding\tOutstanding\tOutstanding\tGood",
  "Kolo Touré\tFirst Team Coach\tGood\tVery Good\tReasonable\tUnsuited\tGood\tReasonable\tGood\tGood\tAverage\tOutstanding\tGood\tAverage",
  "Simon Bitcon\tFitness Coach\tReasonable\tReasonable\tOutstanding\tUnsuited\tAverage\tReasonable\tAverage\tAverage\tVery Good\tVery Good\tOutstanding\tAverage",
  "Iñaki Caña\tGK Coach\tUnsuited\tReasonable\tReasonable\tOutstanding\tAverage\tReasonable\tAverage\tGood\tVery Good\tVery Good\tVery Good\tGood",
  "Steve Round\tCoach\tGood\tGood\tCompetent\tUnsuited\tGood\tCompetent\tVery Good\tAverage\tVery Good\tVery Good\tGood\tVery Good",
  "Mark Dempsey\tCoach\tGood\tGood\tCompetent\tUnsuited\tGood\tAverage\tAverage\tVery Good\tGood\tGood\tVery Good\tAverage",
  "Kevin Ball\tCoach\tCompetent\tGood\tAverage\tUnsuited\tVery Good\tAverage\tGood\tGood\tVery Good\tVery Good\tGood\tGood",
  "Academy Coach\tU21 Coach\tCompetent\tCompetent\tAverage\tUnsuited\tAverage\tCompetent\tCompetent\tAverage\tAverage\tAverage\tAverage\tCompetent"
].join("\n");

// ── Coach A vs Coach B Head-to-Head Comparison & Share Hash Helpers ──

export interface CoachComparisonProfileInput {
  name: string;
  scale: "words" | "nums";
  nums: Record<AttributeKey, number>;
  levels: Record<AttributeKey, number>;
  verifiedRoles?: Partial<Record<TrainingCategoryId, number>>;
}

export interface CoachRoleComparisonRow {
  categoryId: TrainingCategoryId;
  starsA: number;
  scoreA: number;
  minStarsA: number;
  maxStarsA: number;
  starsB: number;
  scoreB: number;
  minStarsB: number;
  maxStarsB: number;
  deltaStars: number;
  winner: "A" | "B" | "tie";
}

export interface CoachComparisonResult {
  rows: CoachRoleComparisonRow[];
  byId: Record<TrainingCategoryId, CoachRoleComparisonRow>;
  aWins: number;
  bWins: number;
  ties: number;
  bestRoleA: { categoryId: TrainingCategoryId; stars: number };
  bestRoleB: { categoryId: TrainingCategoryId; stars: number };
  bestSplitPair: {
    roleA: TrainingCategoryId;
    starsA: number;
    roleB: TrainingCategoryId;
    starsB: number;
    combinedStars: number;
  };
}

function evaluateCoachProfileRole(
  profile: CoachComparisonProfileInput,
  catId: TrainingCategoryId
): { stars: number; score: number; minStars: number; maxStars: number } {
  if (profile.scale === "words") {
    const wordSelections = {} as Record<AttributeKey, AttributeLevelId>;
    for (const k of ATTR_ORDER_12) {
      wordSelections[k] = attributeLevels[profile.levels[k]]?.id ?? "average";
    }
    const r = calculateRating(catId, wordSelections);
    return {
      stars: r.stars,
      score: r.score,
      minStars: r.range.minStars,
      maxStars: r.range.maxStars
    };
  }
  const nr = calcExactNumericCategory(catId, profile.nums);
  const verified = profile.verifiedRoles?.[catId];
  const stars = typeof verified === "number" ? verified : nr.stars;
  const score = typeof verified === "number" ? Math.round(verified * 20) : nr.score;
  return { stars, score, minStars: stars, maxStars: stars };
}

export function compareTwoCoachProfiles(
  coachA: CoachComparisonProfileInput,
  coachB: CoachComparisonProfileInput
): CoachComparisonResult {
  const rows: CoachRoleComparisonRow[] = trainingCategories.map((cat) => {
    const a = evaluateCoachProfileRole(coachA, cat.id);
    const b = evaluateCoachProfileRole(coachB, cat.id);
    const rawDelta = Math.round((a.stars - b.stars) * 10) / 10;
    const deltaStars = Object.is(rawDelta, -0) ? 0 : rawDelta;
    const winner: "A" | "B" | "tie" =
      a.stars > b.stars ? "A" : b.stars > a.stars ? "B" : "tie";

    return {
      categoryId: cat.id,
      starsA: a.stars,
      scoreA: a.score,
      minStarsA: a.minStars,
      maxStarsA: a.maxStars,
      starsB: b.stars,
      scoreB: b.score,
      minStarsB: b.minStars,
      maxStarsB: b.maxStars,
      deltaStars,
      winner
    };
  });

  const byId = Object.fromEntries(
    rows.map((row) => [row.categoryId, row])
  ) as Record<TrainingCategoryId, CoachRoleComparisonRow>;

  let aWins = 0;
  let bWins = 0;
  let ties = 0;
  let bestRowA = rows[0];
  let bestRowB = rows[0];

  for (const row of rows) {
    if (row.winner === "A") aWins += 1;
    else if (row.winner === "B") bWins += 1;
    else ties += 1;

    if (
      row.starsA > bestRowA.starsA ||
      (row.starsA === bestRowA.starsA && row.scoreA > bestRowA.scoreA)
    ) {
      bestRowA = row;
    }
    if (
      row.starsB > bestRowB.starsB ||
      (row.starsB === bestRowB.starsB && row.scoreB > bestRowB.scoreB)
    ) {
      bestRowB = row;
    }
  }

  let bestSplitPair = {
    roleA: rows[0].categoryId,
    starsA: rows[0].starsA,
    roleB: rows[1].categoryId,
    starsB: rows[1].starsB,
    combinedStars: Math.round((rows[0].starsA + rows[1].starsB) * 10) / 10
  };
  let bestCombinedScore = rows[0].scoreA + rows[1].scoreB;

  for (const rowA of rows) {
    for (const rowB of rows) {
      if (rowA.categoryId === rowB.categoryId) continue;
      const combinedStars = Math.round((rowA.starsA + rowB.starsB) * 10) / 10;
      const combinedScore = rowA.scoreA + rowB.scoreB;
      if (
        combinedStars > bestSplitPair.combinedStars ||
        (combinedStars === bestSplitPair.combinedStars &&
          combinedScore > bestCombinedScore)
      ) {
        bestSplitPair = {
          roleA: rowA.categoryId,
          starsA: rowA.starsA,
          roleB: rowB.categoryId,
          starsB: rowB.starsB,
          combinedStars
        };
        bestCombinedScore = combinedScore;
      }
    }
  }

  return {
    rows,
    byId,
    aWins,
    bWins,
    ties,
    bestRoleA: { categoryId: bestRowA.categoryId, stars: bestRowA.starsA },
    bestRoleB: { categoryId: bestRowB.categoryId, stars: bestRowB.starsB },
    bestSplitPair
  };
}

export interface BuildCoachCalculatorHashInput {
  scale: "words" | "nums";
  role: TrainingCategoryId;
  numsA: Record<AttributeKey, number>;
  levelsA: Record<AttributeKey, number>;
  nameA: string | null;
  compareMode?: boolean;
  numsB?: Record<AttributeKey, number>;
  levelsB?: Record<AttributeKey, number>;
  nameB?: string | null;
}

export interface ParsedCoachCalculatorHash {
  attrsA: number[];
  role: TrainingCategoryId | null;
  scale: "words" | "nums" | null;
  nameA: string | null;
  compareMode: boolean;
  attrsB: number[] | null;
  nameB: string | null;
}

const isValidAttrTuple12 = (raw: number[]): boolean =>
  raw.length === 12 && raw.every((n) => Number.isFinite(n) && n >= 1 && n <= 20);

export function buildCoachCalculatorHash(
  input: BuildCoachCalculatorHashInput
): string {
  const serialize = (
    nums: Record<AttributeKey, number>,
    levels: Record<AttributeKey, number>
  ) =>
    ATTR_ORDER_12.map((k) =>
      input.scale === "nums"
        ? Math.min(20, Math.max(1, Math.round(nums[k] || 10)))
        : Math.round(attributeLevels[levels[k]]?.estimatedValue ?? 10.5)
    ).join(",");

  const parts: string[] = [
    `attrs=${serialize(input.numsA, input.levelsA)}`,
    `role=${input.role}`,
    `scale=${input.scale === "nums" ? "nums" : "words"}`
  ];

  if (input.nameA && input.nameA !== "Shared Coach") {
    parts.push(`name=${encodeURIComponent(input.nameA)}`);
  }

  if (input.compareMode && input.numsB && input.levelsB) {
    parts.push(`b_attrs=${serialize(input.numsB, input.levelsB)}`);
    if (input.nameB && input.nameB !== "Shared Coach B") {
      parts.push(`b_name=${encodeURIComponent(input.nameB)}`);
    }
  }

  return `#${parts.join("&")}`;
}

export function parseCoachCalculatorHash(
  rawHash: string
): ParsedCoachCalculatorHash | null {
  try {
    const clean = rawHash.startsWith("#") ? rawHash.slice(1) : rawHash;
    if (!clean || !clean.includes("attrs=")) return null;

    const params = new URLSearchParams(clean);
    const rawA = (params.get("attrs") || "").split(",").map(Number);
    if (!isValidAttrTuple12(rawA)) return null;

    const roleParam = params.get("role") as TrainingCategoryId | null;
    const role = roleParam && trainingCategoryById[roleParam] ? roleParam : null;

    let scale: "words" | "nums" | null = null;
    if (params.get("scale") === "words") {
      scale = "words";
    } else if (params.get("scale") === "nums" || params.has("name")) {
      scale = "nums";
    }

    const nameA = params.get("name");
    const rawBParam = params.get("b_attrs");
    let attrsB: number[] | null = null;
    let compareMode = false;
    let nameB: string | null = null;

    if (rawBParam) {
      const parsedB = rawBParam.split(",").map(Number);
      if (isValidAttrTuple12(parsedB)) {
        attrsB = parsedB;
        compareMode = true;
        nameB = params.get("b_name");
      }
    }

    return {
      attrsA: rawA.map((n) => Math.min(20, Math.max(1, Math.round(n)))),
      role,
      scale,
      nameA,
      compareMode,
      attrsB: attrsB
        ? attrsB.map((n) => Math.min(20, Math.max(1, Math.round(n))))
        : null,
      nameB
    };
  } catch {
    return null;
  }
}
