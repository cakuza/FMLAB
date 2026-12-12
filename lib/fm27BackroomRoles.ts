// Authentic FM27 & FM26 Backroom Staff Hiring Checker
// Verified against Football Manager 27's in-game "Highlight key attributes for role" system:
// Non-coaching staff (Scouts, Physios, Sports Scientists, Analysts, HoYD, Loan Managers) DO NOT have star ratings
// or percentage formulas in FM's code. FM evaluates them strictly by highlighted Key Attributes (+ Personality/Formation for HoYD).

import { attributeLevels } from "./attributeLevels";
import { matchFuzzyWordBand } from "./fm27StaffOptimizer";

export type BackroomAttrKey =
  | "jpa"
  | "jpp"
  | "adaptability"
  | "wwy"
  | "physiotherapy"
  | "sportsScience"
  | "analyzingData"
  | "peopleManagement"
  | "tacticalKnowledge"
  | "determination"
  | "motivating";

export type BackroomRoleId =
  | "scout"
  | "hoyd"
  | "physio"
  | "scientist"
  | "analyst"
  | "loan_manager";

export const BACKROOM_ATTR_LABELS: Record<BackroomAttrKey, string> = {
  jpa: "Judging Player Ability",
  jpp: "Judging Player Potential",
  adaptability: "Adaptability",
  wwy: "Working With Youngsters",
  physiotherapy: "Physiotherapy",
  sportsScience: "Sports Science",
  analyzingData: "Analysing Data",
  peopleManagement: "People Management",
  tacticalKnowledge: "Tactical Knowledge",
  determination: "Determination",
  motivating: "Motivating"
};

export interface BackroomRoleDef {
  id: BackroomRoleId;
  shortName: string;
  fullName: string;
  inGameTruth: string;
  keyKeys: BackroomAttrKey[];
  tieBreakerKeys: BackroomAttrKey[];
}

export const BACKROOM_ROLES: BackroomRoleDef[] = [
  {
    id: "scout",
    shortName: "Scout",
    fullName: "Scout / Chief Scout",
    inGameTruth:
      "FM27 highlights Judging Player Ability, Judging Player Potential & Adaptability for foreign scouting and Chief Scouts. Adaptability is not needed if scouting your domestic league only.",
    keyKeys: ["jpa", "jpp", "adaptability"],
    tieBreakerKeys: ["tacticalKnowledge", "determination"]
  },
  {
    id: "hoyd",
    shortName: "HoYD",
    fullName: "Head of Youth Development",
    inGameTruth:
      "FM27 highlights Working With Youngsters, Judging Potential & Judging Ability — AND his Personality & Preferred Formation directly shape your annual Youth Intake.",
    keyKeys: ["wwy", "jpp", "jpa"],
    tieBreakerKeys: ["determination"]
  },
  {
    id: "physio",
    shortName: "Physio",
    fullName: "Physio / Head Physio",
    inGameTruth:
      "FM27 highlights ONLY Physiotherapy for injury rehabilitation speed. People Management, Determination & Motivating act only as minor tie-breakers if appointing a Head Physio.",
    keyKeys: ["physiotherapy"],
    tieBreakerKeys: ["peopleManagement", "determination", "motivating"]
  },
  {
    id: "scientist",
    shortName: "Sports Scientist",
    fullName: "Sports Scientist",
    inGameTruth:
      "FM27 highlights ONLY Sports Science to manage training load, fatigue & muscular injury risk (Medical staff do not have a Fitness Coaching attribute).",
    keyKeys: ["sportsScience"],
    tieBreakerKeys: ["determination"]
  },
  {
    id: "analyst",
    shortName: "Analyst",
    fullName: "Performance / Recruitment Analyst",
    inGameTruth:
      "FM27 separates Performance Analysts (Analysing Data + Tactical Knowledge for Next Match Info) from Recruitment Analysts (Analysing Data + Judging Player Ability).",
    keyKeys: ["analyzingData", "tacticalKnowledge"],
    tieBreakerKeys: ["determination"]
  },
  {
    id: "loan_manager",
    shortName: "Loan Manager",
    fullName: "Loan Manager",
    inGameTruth:
      "FM27 highlights 4 Key attributes on Loan Managers: Judging Player Ability, Judging Player Potential, People Management & Analysing Data.",
    keyKeys: ["jpa", "jpp", "peopleManagement", "analyzingData"],
    tieBreakerKeys: ["wwy", "determination"]
  }
];

export type HoydPersonalityTier =
  | "model_citizen"
  | "professional"
  | "perfectionist"
  | "balanced"
  | "poor";

export const HOYD_PERSONALITIES: {
  id: HoydPersonalityTier;
  label: string;
  note: string;
}[] = [
  {
    id: "model_citizen",
    label: "Model Citizen / Model Pro",
    note: "Best in FM: passes 15–20 hidden Professionalism (and 10–20 Temperament) to academy intakes."
  },
  {
    id: "professional",
    label: "Resolute / Professional / Fairly Pro",
    note: "Great choice: all three guarantee 15–20 hidden Professionalism passed toward incoming youth players."
  },
  {
    id: "perfectionist",
    label: "Perfectionist",
    note: "Passes 14–20 Professionalism, Ambition & Determination, though Temperament (1–9) on some regens can be low."
  },
  {
    id: "balanced",
    label: "Balanced",
    note: "Neutral baseline (hidden Professionalism ≤14). Caution: Driven or Ambitious without Evasive/Reserved media style can hide low Professionalism!"
  },
  {
    id: "poor",
    label: "Unambitious / Low Det. / Easily Discouraged",
    note: "TRAP: Even with Elite stats, a low-Professionalism HoYD personality drags down newgens' hidden work ethic & Determination!"
  }
];

export type HiringVerdict =
  | "World-Class Hire"
  | "Strong First-Team Staff"
  | "Solid Lower-League / Backup"
  | "Avoid — Weak Key Stats"
  | "Avoid — HoYD Personality Trap";

export interface BackroomEvalResult {
  role: BackroomRoleDef;
  verdict: HiringVerdict;
  tone: "elite" | "good" | "warn" | "bad";
  activeKeyKeys: BackroomAttrKey[];
  activeTieKeys: BackroomAttrKey[];
  summaryLine: string;
  actionTip: string;
}

export type ScoutAssignmentMode = "foreign" | "domestic";
export type AnalystAssignmentMode = "performance" | "recruitment";

function valToLevelIdx(n: number): number {
  const idx = attributeLevels.findIndex((l) => n <= l.maxValue);
  return idx >= 0 ? idx : 7;
}

export function evaluateAllBackroomRoles(
  nums: Record<BackroomAttrKey, number>,
  scale: "nums" | "words",
  levelIdxMap: Record<BackroomAttrKey, number>,
  hoydPers: HoydPersonalityTier,
  scoutMode: ScoutAssignmentMode = "foreign",
  hoydFormationMatch = true,
  analystMode: AnalystAssignmentMode = "performance"
): BackroomEvalResult[] {
  const effectiveLevels = {} as Record<BackroomAttrKey, number>;
  const effectiveNums = {} as Record<BackroomAttrKey, number>;

  (Object.keys(BACKROOM_ATTR_LABELS) as BackroomAttrKey[]).forEach((k) => {
    if (scale === "nums") {
      const n = nums[k] ?? 13;
      effectiveNums[k] = n;
      effectiveLevels[k] = valToLevelIdx(n);
    } else {
      const lIdx = levelIdxMap[k] ?? 4;
      effectiveLevels[k] = lIdx;
      effectiveNums[k] = Math.round(attributeLevels[lIdx]?.estimatedValue ?? 13);
    }
  });

  return BACKROOM_ROLES.map((role) => {
    let activeKeyKeys = role.keyKeys;
    let activeTieKeys = role.tieBreakerKeys;

    if (role.id === "scout" && scoutMode === "domestic") {
      activeKeyKeys = ["jpa", "jpp"];
    } else if (role.id === "analyst") {
      if (analystMode === "recruitment") {
        activeKeyKeys = ["analyzingData", "jpa"];
        activeTieKeys = ["jpp", "determination"];
      } else {
        activeKeyKeys = ["analyzingData", "tacticalKnowledge"];
        activeTieKeys = ["determination"];
      }
    }

    // Transparent FM27 Word-Band Floor Rule (Zero invented weights or arbitrary decimal cutoffs):
    // - Level 6+ (Outstanding 18–19 / Elite 20) on EVERY Key attribute -> World-Class Hire
    // - Level 5+ (Very Good 15–17+) on EVERY Key attribute -> Strong First-Team Staff
    // - Level 4+ (Good 12–14+) on EVERY Key attribute -> Solid Lower-League / Backup
    // - Level 3 or lower (Average 10–11 or worse) on ANY Key attribute -> Avoid — Weak Key Stats
    const minLevelIdx = Math.min(...activeKeyKeys.map((k) => effectiveLevels[k] ?? 3));

    let verdict: HiringVerdict;
    let tone: "elite" | "good" | "warn" | "bad";

    if (role.id === "hoyd" && hoydPers === "poor") {
      verdict = "Avoid — HoYD Personality Trap";
      tone = "bad";
    } else if (minLevelIdx >= 6) {
      verdict = "World-Class Hire";
      tone = "elite";
    } else if (minLevelIdx >= 5) {
      verdict = "Strong First-Team Staff";
      tone = "good";
    } else if (minLevelIdx >= 4) {
      verdict = "Solid Lower-League / Backup";
      tone = "warn";
    } else {
      verdict = "Avoid — Weak Key Stats";
      tone = "bad";
    }

    if (role.id === "hoyd" && (!hoydFormationMatch || hoydPers === "balanced") && tone === "elite") {
      verdict = "Strong First-Team Staff";
      tone = "good";
    }

    let weakestKey = activeKeyKeys[0];
    for (const k of activeKeyKeys) {
      if ((effectiveNums[k] ?? 13) < (effectiveNums[weakestKey] ?? 13)) {
        weakestKey = k;
      }
    }
    const weakestWord = attributeLevels[effectiveLevels[weakestKey] ?? 3]?.label ?? "Average";

    let summaryLine = "";
    let actionTip = "";

    if (role.id === "hoyd" && hoydPers === "poor") {
      summaryLine = "Do NOT hire as HoYD — negative personality contaminates youth intakes.";
      actionTip = "Pick a Model Citizen, Model Professional, Resolute, or Professional HoYD instead, even with slightly lower stats.";
    } else if (role.id === "hoyd" && !hoydFormationMatch && (tone === "elite" || tone === "good")) {
      summaryLine = "Strong attributes, but Preferred Formation differs from your first-team shape.";
      actionTip = "A HoYD favors spawning academy positions from his own Preferred Formation (e.g., 4-4-2 favors wide midfielders over AMCs).";
    } else if (role.id === "hoyd" && hoydPers === "balanced" && minLevelIdx >= 6) {
      summaryLine = "Outstanding attributes, but a Balanced personality caps hidden Professionalism at 14.";
      actionTip = "A Model Citizen, Model Professional, Resolute, or Professional HoYD transfers stronger training habits to youth intakes.";
    } else if (tone === "elite") {
      summaryLine =
        activeKeyKeys.length === 1
          ? `${BACKROOM_ATTR_LABELS[activeKeyKeys[0]]} is Outstanding / Elite (18–20) — hire immediately.`
          : `Every FM27 Key attribute (${activeKeyKeys.length}/${activeKeyKeys.length}) is Outstanding or Elite (18–20).`;
      actionTip =
        activeTieKeys.length > 0
          ? `Only compare ${BACKROOM_ATTR_LABELS[activeTieKeys[0]]} if choosing between two identical candidates.`
          : "No other attributes are required for this role.";
    } else if (tone === "good") {
      summaryLine =
        activeKeyKeys.length === 1
          ? `${BACKROOM_ATTR_LABELS[activeKeyKeys[0]]} is Very Good (15–17) — reliable top-division hire.`
          : `All ${activeKeyKeys.length} Key attributes are at least Very Good (15+) — weakest is ${BACKROOM_ATTR_LABELS[weakestKey]} (${weakestWord}).`;
      actionTip = `Upgrading ${BACKROOM_ATTR_LABELS[weakestKey]} to Outstanding (18–19) or Elite (20) reaches World-Class tier.`;
    } else {
      summaryLine = `${BACKROOM_ATTR_LABELS[weakestKey]} (${weakestWord}) is holding this candidate back.`;
      actionTip = `Look for a candidate with Very Good (15–17), Outstanding (18–19), or Elite (20) ${BACKROOM_ATTR_LABELS[weakestKey]}.`;
    }

    return {
      role,
      verdict,
      tone,
      activeKeyKeys,
      activeTieKeys,
      summaryLine,
      actionTip
    };
  });
}

const BACKROOM_OCR_ALIASES: { key: BackroomAttrKey; phrases: string[] }[] = [
  { key: "jpa", phrases: ["judging player ability", "player ability"] },
  { key: "jpp", phrases: ["judging player potential", "player potential"] },
  { key: "adaptability", phrases: ["adaptability"] },
  { key: "wwy", phrases: ["working with youngsters", "youngsters"] },
  { key: "physiotherapy", phrases: ["physiotherapy"] },
  { key: "sportsScience", phrases: ["sports science"] },
  { key: "analyzingData", phrases: ["analysing data", "analyzing data", "data analysis"] },
  { key: "peopleManagement", phrases: ["people management", "man management"] },
  { key: "tacticalKnowledge", phrases: ["tactical knowledge"] },
  { key: "determination", phrases: ["determination"] },
  { key: "motivating", phrases: ["motivating"] }
];

export function parseBackroomOcrText(raw: string): {
  levels: Partial<Record<BackroomAttrKey, number>>;
  nums: Partial<Record<BackroomAttrKey, number>>;
  matchedCount: number;
} {
  const levels: Partial<Record<BackroomAttrKey, number>> = {};
  const nums: Partial<Record<BackroomAttrKey, number>> = {};
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.replace(/[^a-zA-Z0-9\s]/g, " ").replace(/\s+/g, " ").trim())
    .filter((l) => l.length >= 3);

  const sortedPhrases: { key: BackroomAttrKey; phrase: string }[] = [];
  for (const item of BACKROOM_OCR_ALIASES) {
    for (const phrase of item.phrases) {
      sortedPhrases.push({ key: item.key, phrase });
    }
  }
  sortedPhrases.sort((a, b) => b.phrase.length - a.phrase.length);

  let matchedCount = 0;
  for (let i = 0; i < lines.length; i++) {
    const low = lines[i].toLowerCase();
    let working = low;
    const hits: { key: BackroomAttrKey; start: number; end: number }[] = [];

    for (const { key, phrase } of sortedPhrases) {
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
        if (levels[cur.key] !== undefined) continue;
        const nextStart = h + 1 < hits.length ? hits[h + 1].start : low.length;
        const after = low.slice(cur.end, nextStart).trim();

        const numMatch = after.match(/\b(20|1[0-9]|[1-9])\b/);
        if (numMatch && after.replace(/[^a-z]/g, "").length <= 3) {
          const n = parseInt(numMatch[1], 10);
          nums[cur.key] = n;
          const lIdx = attributeLevels.findIndex((l) => n <= l.maxValue);
          levels[cur.key] = lIdx >= 0 ? lIdx : 7;
          matchedCount++;
          continue;
        }

        const wb =
          matchFuzzyWordBand(after) ||
          (hits.length === 1 && !after && i + 1 < lines.length ? matchFuzzyWordBand(lines[i + 1]) : null);
        if (wb) {
          levels[cur.key] = wb.idx;
          nums[cur.key] = wb.mid;
          matchedCount++;
        }
      }
    }
  }
  return { levels, nums, matchedCount };
}
