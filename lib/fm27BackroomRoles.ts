// FM27 & FM26 Backroom Staff Specialist Evaluator
// Covers Scout, Head of Youth Development (HoYD), Physio, Sports Scientist, Performance/Recruitment Analyst, and Loan Manager

import { attributeLevels } from "./attributeLevels";
import { levenshtein, matchFuzzyWordBand } from "./fm27StaffOptimizer";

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
  summary: string;
  inGameTruth: string;
  weights: Partial<Record<BackroomAttrKey, number>>;
  primaryKeys: BackroomAttrKey[];
  relevantKeys: BackroomAttrKey[];
}

export const BACKROOM_ROLES: BackroomRoleDef[] = [
  {
    id: "scout",
    shortName: "Scout",
    fullName: "Scout / Chief Scout",
    summary: "Evaluates transfer targets, wonderkid ceilings, and foreign region settling speed.",
    inGameTruth:
      "FM highlights Judging Player Ability & Judging Player Potential. Adaptability only matters when scouting foreign regions.",
    primaryKeys: ["jpa", "jpp"],
    relevantKeys: ["jpa", "jpp", "adaptability", "tacticalKnowledge", "determination"],
    weights: {
      jpa: 0.38,
      jpp: 0.40,
      adaptability: 0.16,
      determination: 0.06
    }
  },
  {
    id: "hoyd",
    shortName: "HoYD",
    fullName: "Head of Youth Development",
    summary: "Shapes annual youth intake quality, newgen personalities, and academy potential assessment.",
    inGameTruth:
      "FM checks Working With Youngsters, Judging Potential & Judging Ability — plus Personality & Preferred Formation pass directly to your youth intake.",
    primaryKeys: ["wwy", "jpp", "jpa"],
    relevantKeys: ["wwy", "jpp", "jpa", "determination"],
    weights: {
      wwy: 0.36,
      jpp: 0.32,
      jpa: 0.22,
      determination: 0.10
    }
  },
  {
    id: "physio",
    shortName: "Physio",
    fullName: "Physio / Head Physio",
    summary: "Treats injured players and shortens injury recovery layoffs.",
    inGameTruth:
      "In FM, Physiotherapy is the sole core attribute governing rehab speed (90%). Sports Science, Determination & Motivating are minor Head Physio tie-breakers only.",
    primaryKeys: ["physiotherapy"],
    relevantKeys: ["physiotherapy", "sportsScience", "determination", "motivating"],
    weights: {
      physiotherapy: 0.90,
      sportsScience: 0.04,
      determination: 0.03,
      motivating: 0.03
    }
  },
  {
    id: "scientist",
    shortName: "Sports Scientist",
    fullName: "Sports Scientist",
    summary: "Prevents fatigue and muscular injuries across congested fixture schedules.",
    inGameTruth:
      "In FM, Sports Science is the primary attribute preventing muscular/fatigue injuries (86%), with Fitness & Physiotherapy as minor department tie-breakers.",
    primaryKeys: ["sportsScience"],
    relevantKeys: ["sportsScience", "fitness", "physiotherapy", "determination"],
    weights: {
      sportsScience: 0.86,
      fitness: 0.06,
      physiotherapy: 0.04,
      determination: 0.04
    }
  },
  {
    id: "analyst",
    shortName: "Analyst",
    fullName: "Performance / Recruitment Analyst",
    summary: "Powers Next Match Information (15% of FM27 Tactical Effectiveness) and data scouting.",
    inGameTruth:
      "FM highlights Analyzing Data as primary, supported by Tactical Knowledge (for match opposition reports) and Judging Ability.",
    primaryKeys: ["analyzingData", "tacticalKnowledge"],
    relevantKeys: ["analyzingData", "tacticalKnowledge", "jpa", "determination"],
    weights: {
      analyzingData: 0.72,
      tacticalKnowledge: 0.16,
      jpa: 0.08,
      determination: 0.04
    }
  },
  {
    id: "loan_manager",
    shortName: "Loan Manager",
    fullName: "Loan Manager",
    summary: "Selects development clubs and playing-time pathways for loaned academy prospects.",
    inGameTruth:
      "FM highlights Judging Potential, Judging Ability, Working With Youngsters & People Management to match prospects with the right loan club.",
    primaryKeys: ["jpp", "jpa", "wwy"],
    relevantKeys: ["jpp", "jpa", "wwy", "peopleManagement", "analyzingData"],
    weights: {
      jpp: 0.30,
      jpa: 0.28,
      wwy: 0.20,
      peopleManagement: 0.14,
      analyzingData: 0.08
    }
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
  bonusScore: number;
  note: string;
}[] = [
  {
    id: "model_citizen",
    label: "Model Citizen / Model Pro",
    bonusScore: 8,
    note: "Passes elite 15–20 Professionalism & Temperament directly into incoming youth intakes."
  },
  {
    id: "professional",
    label: "Resolute / Professional",
    bonusScore: 5,
    note: "Strong 15+ Professionalism bleed — consistently produces fast-developing academy prospects."
  },
  {
    id: "perfectionist",
    label: "Perfectionist / Driven",
    bonusScore: 4,
    note: "High Ambition & Determination bleed, though Temperament on some newgens may be low."
  },
  {
    id: "balanced",
    label: "Balanced / Fairly Pro",
    bonusScore: 0,
    note: "Neutral personality transfer — youth intake relies on random club/nation rolls."
  },
  {
    id: "poor",
    label: "Unambitious / Casual / Mercenary",
    bonusScore: -12,
    note: "Warning: Even with Elite attributes, a poor HoYD personality contaminates newgen hidden stats!"
  }
];

export interface BackroomEvalResult {
  role: BackroomRoleDef;
  stars: number;
  score: number;
  tierLabel: string;
  nextTip: string;
}

export type ScoutAssignmentMode = "foreign" | "domestic";

export function evaluateBackroomRole(
  role: BackroomRoleDef,
  nums: Record<BackroomAttrKey, number>,
  hoydPers: HoydPersonalityTier,
  scoutMode: ScoutAssignmentMode = "foreign",
  hoydFormationMatch = true
): { stars: number; score: number; tierLabel: string } {
  const effectiveWeights: Partial<Record<BackroomAttrKey, number>> =
    role.id === "scout" && scoutMode === "domestic"
      ? {
          jpa: 0.43,
          jpp: 0.41,
          tacticalKnowledge: 0.07,
          determination: 0.06,
          motivating: 0.03
        }
      : role.weights;

  const entries = Object.entries(effectiveWeights) as [BackroomAttrKey, number][];
  const totW = entries.reduce((s, [, w]) => s + w, 0);
  let weighted = entries.reduce((s, [k, w]) => s + nums[k] * (w / totW), 0);

  if (role.id === "hoyd") {
    const pBonus = HOYD_PERSONALITIES.find((p) => p.id === hoydPers)?.bonusScore ?? 0;
    const formDelta = hoydFormationMatch ? 0 : -4;
    weighted = Math.min(20, Math.max(1, weighted + (pBonus + formDelta) * 0.22));
  }

  const norm = 0.5 + ((weighted - 1) / 19) * 4.5;
  const stars = Math.min(5.0, Math.max(0.5, Math.round((norm + 1e-9) / 0.5) * 0.5));
  const score = Math.round(Math.min(100, Math.max(5, ((weighted - 1) / 19) * 100)));

  const tierLabel =
    stars >= 5.0
      ? "World-Class"
      : stars >= 4.5
      ? "Elite"
      : stars >= 4.0
      ? "Very Good"
      : stars >= 3.5
      ? "Good"
      : stars >= 2.5
      ? "Average"
      : "Below Standard";

  return { stars, score, tierLabel };
}

export function evaluateAllBackroomRoles(
  nums: Record<BackroomAttrKey, number>,
  scale: "words" | "nums",
  levels: Record<BackroomAttrKey, number>,
  hoydPers: HoydPersonalityTier,
  scoutMode: ScoutAssignmentMode = "foreign",
  hoydFormationMatch = true
): BackroomEvalResult[] {
  const effectiveNums = {} as Record<BackroomAttrKey, number>;
  (Object.keys(BACKROOM_ATTR_LABELS) as BackroomAttrKey[]).forEach((k) => {
    effectiveNums[k] =
      scale === "nums"
        ? nums[k]
        : Math.round(attributeLevels[levels[k]]?.estimatedValue ?? 10.5);
  });

  return BACKROOM_ROLES.map((role) => {
    const base = evaluateBackroomRole(role, effectiveNums, hoydPers, scoutMode, hoydFormationMatch);
    let nextTip = `Elite 95+/100 specialist benchmark reached for ${role.shortName}.`;

    const activeWeights =
      role.id === "scout" && scoutMode === "domestic"
        ? { jpa: 0.43, jpp: 0.41, tacticalKnowledge: 0.07, determination: 0.06, motivating: 0.03 }
        : role.weights;

    if (base.stars < 5.0) {
      const target = Math.min(5.0, base.stars + 0.5);
      let best: { delta: number; w: number; text: string } | null = null;
      for (const [k, w] of Object.entries(activeWeights) as [BackroomAttrKey, number][]) {
        if (scale === "nums") {
          const orig = effectiveNums[k];
          for (let v = orig + 1; v <= 20; v++) {
            const probe = { ...effectiveNums, [k]: v };
            if (evaluateBackroomRole(role, probe, hoydPers, scoutMode, hoydFormationMatch).stars >= target) {
              const delta = v - orig;
              if (!best || delta < best.delta || (delta === best.delta && w > best.w)) {
                best = {
                  delta,
                  w,
                  text: `+${delta} ${BACKROOM_ATTR_LABELS[k]} (${orig} → ${v}) lifts ${role.shortName} to the next tier.`
                };
              }
              break;
            }
          }
        } else {
          const origIdx = levels[k];
          for (let idx = origIdx + 1; idx < attributeLevels.length; idx++) {
            const probe = {
              ...effectiveNums,
              [k]: Math.round(attributeLevels[idx].estimatedValue)
            };
            if (evaluateBackroomRole(role, probe, hoydPers, scoutMode, hoydFormationMatch).stars >= target) {
              const delta = idx - origIdx;
              if (!best || delta < best.delta || (delta === best.delta && w > best.w)) {
                best = {
                  delta,
                  w,
                  text: `${BACKROOM_ATTR_LABELS[k]} → ${attributeLevels[idx].label} lifts ${role.shortName} to the next tier.`
                };
              }
              break;
            }
          }
        }
      }
      if (best) nextTip = best.text;
      else if (role.id === "hoyd" && hoydPers === "poor") {
        nextTip = "Prioritize hiring a Model Citizen, Model Professional, or Resolute HoYD to unlock 5.0★ intake quality.";
      } else {
        const topKey = role.primaryKeys[0];
        nextTip = `Prioritize ${BACKROOM_ATTR_LABELS[topKey]} alongside Determination to push ${role.shortName} higher.`;
      }
    }

    return {
      role,
      ...base,
      nextTip
    };
  });
}

const BACKROOM_OCR_ALIASES: { key: BackroomAttrKey; aliases: string[] }[] = [
  { key: "jpp", aliases: ["judging player potential", "player potential"] },
  { key: "jpa", aliases: ["judging player ability", "player ability"] },
  { key: "wwy", aliases: ["working with youngsters", "youngsters"] },
  { key: "peopleManagement", aliases: ["people management", "man management"] },
  { key: "tacticalKnowledge", aliases: ["tactical knowledge"] },
  { key: "sportsScience", aliases: ["sports science"] },
  { key: "analyzingData", aliases: ["analyzing data", "analysing data", "data analysis"] },
  { key: "physiotherapy", aliases: ["physiotherapy"] },
  { key: "adaptability", aliases: ["adaptability"] },
  { key: "authority", aliases: ["authority", "level of discipline", "discipline"] },
  { key: "determination", aliases: ["determination"] },
  { key: "motivating", aliases: ["motivating"] },
  { key: "fitness", aliases: ["fitness coaching", "fitness"] }
];

export function parseBackroomOcrText(rawText: string): {
  matchedCount: number;
  nums: Partial<Record<BackroomAttrKey, number>>;
  levels: Partial<Record<BackroomAttrKey, number>>;
} {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length >= 3);

  const nums: Partial<Record<BackroomAttrKey, number>> = {};
  const levels: Partial<Record<BackroomAttrKey, number>> = {};
  let matchedCount = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const low = line.toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
    let foundKey: BackroomAttrKey | null = null;
    let aliasUsed = "";

    for (const entry of BACKROOM_OCR_ALIASES) {
      for (const al of entry.aliases) {
        if (low.startsWith(al) || low.includes(`${al} `)) {
          foundKey = entry.key;
          aliasUsed = al;
          break;
        }
        const firstTokens = low.split(" ").slice(0, al.split(" ").length).join(" ");
        if (firstTokens.length >= 6) {
          const sim = 1 - levenshtein(firstTokens, al) / Math.max(firstTokens.length, al.length);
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
    const idxPos = low.indexOf(aliasUsed);
    const remainder = idxPos >= 0 ? low.slice(idxPos + aliasUsed.length).trim() : low;
    const wb = matchFuzzyWordBand(remainder) || (lines[i + 1] ? matchFuzzyWordBand(lines[i + 1]) : null);
    if (wb) {
      nums[foundKey] = wb.mid;
      levels[foundKey] = wb.idx;
      matchedCount++;
    }
  }

  return { matchedCount, nums, levels };
}
