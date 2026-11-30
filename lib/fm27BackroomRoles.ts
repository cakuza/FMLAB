// Authentic FM27 & FM26 Backroom Staff Hiring Checker
// Verified against Football Manager's in-game "Highlight key attributes for role" system:
// Non-coaching staff (Scouts, Physios, Sports Scientists, Analysts, HoYD, Loan Managers) DO NOT have star ratings
// or percentage formulas in FM's code. FM evaluates them strictly by Key Attributes + Tie-Breakers (+ Personality/Formation for HoYD).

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
  | "negotiating"
  | "tacticalKnowledge"
  | "fitness"
  | "authority"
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
  analyzingData: "Analyzing Data",
  peopleManagement: "People Management",
  negotiating: "Negotiating",
  tacticalKnowledge: "Tactical Knowledge",
  fitness: "Fitness Coaching",
  authority: "Authority",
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
      "FM highlights Judging Player Ability & Judging Player Potential. Adaptability is only highlighted when sending a scout to unfamiliar foreign countries.",
    keyKeys: ["jpa", "jpp", "adaptability"],
    tieBreakerKeys: ["tacticalKnowledge", "determination"]
  },
  {
    id: "hoyd",
    shortName: "HoYD",
    fullName: "Head of Youth Development",
    inGameTruth:
      "FM highlights Working With Youngsters, Judging Potential & Judging Ability — AND his Personality & Preferred Formation directly shape your annual Youth Intake.",
    keyKeys: ["wwy", "jpp", "jpa"],
    tieBreakerKeys: ["determination"]
  },
  {
    id: "physio",
    shortName: "Physio",
    fullName: "Physio / Head Physio",
    inGameTruth:
      "FM highlights ONLY Physiotherapy for rehab speed. People Management, Determination & Motivating are minor tie-breakers only if appointing a Head Physio.",
    keyKeys: ["physiotherapy"],
    tieBreakerKeys: ["peopleManagement", "determination", "motivating"]
  },
  {
    id: "scientist",
    shortName: "Sports Scientist",
    fullName: "Sports Scientist",
    inGameTruth:
      "FM highlights Sports Science to reduce fatigue and muscular injury risk. Fitness & Determination act only as minor tie-breakers.",
    keyKeys: ["sportsScience"],
    tieBreakerKeys: ["fitness", "determination"]
  },
  {
    id: "analyst",
    shortName: "Analyst",
    fullName: "Performance / Recruitment Analyst",
    inGameTruth:
      "FM highlights Analyzing Data alongside Tactical Knowledge (for Match/Performance Analysts) and Judging Player Ability (for Recruitment Analysts).",
    keyKeys: ["analyzingData", "tacticalKnowledge", "jpa"],
    tieBreakerKeys: ["determination"]
  },
  {
    id: "loan_manager",
    shortName: "Loan Manager",
    fullName: "Loan Manager",
    inGameTruth:
      "FM highlights Working With Youngsters, People Management, Judging Potential, Judging Ability & Negotiating to arrange loan clubs and playing time.",
    keyKeys: ["wwy", "peopleManagement", "jpp", "jpa", "negotiating"],
    tieBreakerKeys: ["determination"]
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
    note: "Best in FM: passes elite 15–20 hidden Professionalism (and 10–20 Temperament) to academy intakes."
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
    label: "Balanced / Driven",
    note: "Neutral professionalism: won't contaminate intakes, though hidden Professionalism isn't guaranteed 15+."
  },
  {
    id: "poor",
    label: "Unambitious / Casual / Mercenary",
    note: "TRAP: Even with Elite stats, a poor HoYD personality drags down newgens' hidden Professionalism & Loyalty!"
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
  keyAvg: number; // internal sort helper (1-20), NOT shown as a fake % or star!
  summaryLine: string;
  actionTip: string;
}

export type ScoutAssignmentMode = "foreign" | "domestic";

export function evaluateAllBackroomRoles(
  nums: Record<BackroomAttrKey, number>,
  scale: "nums" | "words",
  levelIdxMap: Record<BackroomAttrKey, number>,
  hoydPers: HoydPersonalityTier,
  scoutMode: ScoutAssignmentMode = "foreign",
  hoydFormationMatch = true
): BackroomEvalResult[] {
  const effectiveNums = {} as Record<BackroomAttrKey, number>;
  (Object.keys(BACKROOM_ATTR_LABELS) as BackroomAttrKey[]).forEach((k) => {
    effectiveNums[k] =
      scale === "nums"
        ? nums[k]
        : Math.round(attributeLevels[levelIdxMap[k]]?.estimatedValue ?? 10);
  });

  return BACKROOM_ROLES.map((role) => {
    const activeKeyKeys =
      role.id === "scout" && scoutMode === "domestic"
        ? role.keyKeys.filter((k) => k !== "adaptability")
        : role.keyKeys;

    const keyVals = activeKeyKeys.map((k) => effectiveNums[k] ?? 10);
    const minKey = Math.min(...keyVals);
    const avgKey = keyVals.reduce((s, v) => s + v, 0) / keyVals.length;
    const tieVals = role.tieBreakerKeys.map((k) => effectiveNums[k] ?? 10);
    const avgTie = tieVals.length ? tieVals.reduce((s, v) => s + v, 0) / tieVals.length : 10;

    let verdict: HiringVerdict;
    let tone: "elite" | "good" | "warn" | "bad";

    if (role.id === "hoyd" && hoydPers === "poor") {
      verdict = "Avoid — HoYD Personality Trap";
      tone = "bad";
    } else if (avgKey >= 17.5 && minKey >= 15) {
      verdict = "World-Class Hire";
      tone = "elite";
    } else if (avgKey >= 14.5 && minKey >= 12) {
      verdict = "Strong First-Team Staff";
      tone = "good";
    } else if (avgKey >= 11.5) {
      verdict = "Solid Lower-League / Backup";
      tone = "warn";
    } else {
      verdict = "Avoid — Weak Key Stats";
      tone = "bad";
    }

    if (role.id === "hoyd" && !hoydFormationMatch && tone === "elite") {
      verdict = "Strong First-Team Staff";
      tone = "good";
    }

    // Weakest key attribute check for plain-English advice
    let weakestKey = activeKeyKeys[0];
    for (const k of activeKeyKeys) {
      if ((effectiveNums[k] ?? 10) < (effectiveNums[weakestKey] ?? 10)) {
        weakestKey = k;
      }
    }

    let summaryLine = "";
    let actionTip = "";

    if (role.id === "hoyd" && hoydPers === "poor") {
      summaryLine = "Do NOT hire as HoYD — negative personality contaminates youth intakes.";
      actionTip = "Pick a Model Citizen, Model Professional, Resolute, or Professional HoYD instead, even with slightly lower stats.";
    } else if (role.id === "hoyd" && !hoydFormationMatch) {
      summaryLine = "Good attributes, but Preferred Formation differs from your first-team shape.";
      actionTip = "A HoYD heavily favors spawning academy positions from his own Preferred Formation (e.g., 4-4-2 favors wide midfielders over AMCs).";
    } else if (tone === "elite") {
      summaryLine =
        activeKeyKeys.length === 1
          ? `${BACKROOM_ATTR_LABELS[activeKeyKeys[0]]} is top-tier — hire immediately.`
          : `All ${activeKeyKeys.length} FM key attributes for ${role.shortName} are top-tier.`;
      actionTip =
        role.tieBreakerKeys.length > 0
          ? `Only check ${BACKROOM_ATTR_LABELS[role.tieBreakerKeys[0]]} if choosing between two identical candidates.`
          : "No other attributes needed for this role.";
    } else {
      summaryLine = `${BACKROOM_ATTR_LABELS[weakestKey]} is holding this ${role.shortName} back.`;
      actionTip = `Look for a candidate with Very Good (15+) or Elite (18–20) ${BACKROOM_ATTR_LABELS[weakestKey]}.`;
    }

    const sortScore =
      role.id === "hoyd" && hoydPers === "poor"
        ? avgKey - 8
        : avgKey + avgTie * 0.05 - (role.id === "hoyd" && !hoydFormationMatch ? 1.5 : 0);

    return {
      role,
      verdict,
      tone,
      activeKeyKeys,
      keyAvg: Math.round(sortScore * 10) / 10,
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
  { key: "analyzingData", phrases: ["analyzing data", "analysing data", "data analysis"] },
  { key: "peopleManagement", phrases: ["people management", "man management"] },
  { key: "negotiating", phrases: ["negotiating"] },
  { key: "tacticalKnowledge", phrases: ["tactical knowledge"] },
  { key: "fitness", phrases: ["fitness"] },
  { key: "authority", phrases: ["authority", "level of discipline"] },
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
    .map((l) => l.replace(/[|•·—–\-:]/g, " ").replace(/\s+/g, " ").trim())
    .filter((l) => l.length >= 3);

  let matchedCount = 0;
  for (let i = 0; i < lines.length; i++) {
    const low = lines[i].toLowerCase();
    for (const item of BACKROOM_OCR_ALIASES) {
      if (levels[item.key] !== undefined) continue;
      const phrase = item.phrases.find((p) => low.includes(p));
      if (!phrase) continue;
      const idx = low.indexOf(phrase);
      const after = low.slice(idx + phrase.length).trim();

      const numMatch = after.match(/\b(20|1[0-9]|[1-9])\b/);
      if (numMatch && after.replace(/[^a-z]/g, "").length <= 3) {
        const n = parseInt(numMatch[1], 10);
        nums[item.key] = n;
        const lIdx = attributeLevels.findIndex((l) => n <= l.maxValue);
        levels[item.key] = lIdx >= 0 ? lIdx : 7;
        matchedCount++;
        break;
      }

      const wb = matchFuzzyWordBand(after) || (i + 1 < lines.length ? matchFuzzyWordBand(lines[i + 1]) : null);
      if (wb) {
        levels[item.key] = wb.idx;
        nums[item.key] = wb.mid;
        matchedCount++;
        break;
      }
    }
  }
  return { levels, nums, matchedCount };
}
