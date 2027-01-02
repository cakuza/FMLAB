// Unofficial FM27 Current Ability (CA) Estimator & Match-Engine Meta Score (1–100) Engine
// Pure deterministic module isolated from React UI components.
// Combines positional CA attribute cost estimation (including Weak Foot & extra natural positions)
// with published controlled FM27 match-engine position regressions and non-linear threshold curves
// (Purity 200k-match regression, Fm-Match-Lab Studies 01/12/13b 103.7k+ matches, harvestgreen22 51k matches).

import {
  GK_TECH_KEYS,
  MENTAL_PLAYER_KEYS,
  OUTFIELD_TECH_KEYS,
  PHYSICAL_PLAYER_KEYS,
  PLAYER_ATTR_LABELS,
  type PlayerAttrKey,
  type PlayerPosGroup,
  POSITION_GROUPS,
  scorePlayerRoles
} from "./fm27PlayerRoles";
import { FM27_DIVISION_BENCHMARKS, type Fm27DivisionId } from "./fm27LeagueBenchmarks";
import { FM27_TACTICS } from "./fm27TacticsData";

const VALID_DIVISION_IDS = new Set<string>(FM27_DIVISION_BENCHMARKS.map((d) => d.id));
const VALID_TACTIC_IDS = new Set<string>(FM27_TACTICS.map((t) => t.id));

/**
 * Deterministically maps a role's shapeLock tag (e.g. "Back-3", "2 DMs", "2 STs")
 * to an existing tactic blueprint ID inside FM27_TACTICS.
 */
export function getTacticIdForShapeLock(shapeLock?: string): string {
  const s = (shapeLock || "").trim();
  const fallback = FM27_TACTICS[0]?.id ?? "tac_4231_gegenpress";
  if (!s) return fallback;
  let candidate = fallback;
  if (/3\s*CB|Back-3|Wide\s*CB/i.test(s)) candidate = "tac_3421_box";
  else if (/2\s*AM/i.test(s)) candidate = "tac_3421_box";
  else if (/2\s*ST|Two\s*Striker|Front\s*Two/i.test(s)) candidate = "tac_424_overload";
  else if (/2\s*DM|Double\s*Pivot/i.test(s)) candidate = "tac_4231_gegenpress";
  else if (/1\s*DM|Single\s*DM|Lone\s*DM|4-3-3/i.test(s)) candidate = "tac_433_control";
  return VALID_TACTIC_IDS.has(candidate) ? candidate : fallback;
}

export type CaMetaInputMode = "fast" | "full";

export interface CaMetaProfileInput {
  pos: PlayerPosGroup;
  attrs: Record<PlayerAttrKey, number>;
  /** Weak-foot rating on 1–20 scale (1–6 Weak, 7–11 Reasonable, 12–14 Fairly Strong, 15–20 Very Strong / Either) */
  weakFoot: number;
  /** Number of additional accomplished/natural positions beyond primary slot (0 to 3; ignored on GK) */
  extraPositions: number;
  /** Optional scouted attribute uncertainty half-width (0 = exact, 1..3 = ±N scouted range) */
  scoutSpread?: number;
  /** Optional player display label */
  name?: string;
  /** When true (Quick 11 manual entry), scales unlisted non-fast attributes proportionally to the 11-stat tier */
  scaleUnlistedFastStats?: boolean;
}

export interface CaDrainItem {
  label: string;
  estCaCost: number;
  note: string;
}

export interface MetaCliffFlag {
  severity: "positive" | "warning";
  title: string;
  detail: string;
}

export interface TrainingFocusRecommendation {
  id: string;
  focusName: string;
  targetStats: string;
  metaGainPerStep: number;
  reason: string;
}

export type EfficiencyTierId =
  | "meta_monster"
  | "high_efficiency"
  | "balanced"
  | "technical_luxury"
  | "ca_trap";

export interface CaMetaResult {
  pos: PlayerPosGroup;
  posShort: string;
  estimatedCa: number;
  caRange: { minCa: number; maxCa: number };
  metaScore100: number;
  metaRange: { minMeta: number; maxMeta: number };
  /** Estimated seasonal goal-difference contribution relative to an all-12 top-flight starter */
  gdDeltaPer38: number;
  /** Expected Meta Score for a typical balanced player at this Estimated CA */
  expectedMetaForCa: number;
  /** Positive = outperforms CA cost on pitch; Negative = burns CA on low-engine-impact stats */
  efficiencyDelta: number;
  efficiencyTier: EfficiencyTierId;
  efficiencyLabel: string;
  efficiencySummary: string;
  weakFootCaTax: number;
  multiPosCaTax: number;
  lowImpactTechCaTax: number;
  caDrains: CaDrainItem[];
  cliffFlags: MetaCliffFlag[];
  trainingFocuses: TrainingFocusRecommendation[];
  bestIpRole: { id: string; name: string; score20: number };
  bestOopRole: { id: string; name: string; score20: number };
  assumedSecondaryBaseline?: number;
}

export interface CaMetaComparison {
  a: CaMetaResult;
  b: CaMetaResult;
  metaDiff: number; // b.metaScore100 - a.metaScore100
  caDiff: number; // b.estimatedCa - a.estimatedCa
  efficiencyDiff: number; // b.efficiencyDelta - a.efficiencyDelta
  gdDiffPer38: number; // b.gdDeltaPer38 - a.gdDeltaPer38
  verdict: string;
}

export const WEAK_FOOT_PRESETS: { id: string; label: string; short: string; value: number }[] = [
  { id: "one_footed", label: "One-Footed (1–6)", short: "Weak (4)", value: 4 },
  { id: "reasonable", label: "Reasonable (7–11)", short: "Reasonable (9)", value: 9 },
  { id: "strong", label: "Fairly Strong (12–14)", short: "Strong (13)", value: 13 },
  { id: "either", label: "Either Foot (15–20)", short: "Either (18)", value: 18 }
];

// Fast-mode core attributes per position (11 high-leverage match-engine keys so mobile/console entry takes ~10 seconds)
export const FAST_KEYS_BY_POS: Record<PlayerPosGroup, PlayerAttrKey[]> = {
  st: [
    "pace", "acceleration", "jumpingReach", "stamina", "anticipation",
    "finishing", "balance", "strength", "concentration", "dribbling", "workRate"
  ],
  w: [
    "pace", "acceleration", "stamina", "dribbling", "anticipation",
    "balance", "strength", "finishing", "jumpingReach", "concentration", "workRate"
  ],
  am: [
    "pace", "acceleration", "strength", "stamina", "anticipation",
    "finishing", "dribbling", "balance", "concentration", "jumpingReach", "workRate"
  ],
  cm: [
    "acceleration", "pace", "stamina", "anticipation", "jumpingReach",
    "strength", "dribbling", "balance", "concentration", "firstTouch", "workRate"
  ],
  dm: [
    "acceleration", "pace", "jumpingReach", "stamina", "strength",
    "dribbling", "firstTouch", "composure", "concentration", "anticipation", "workRate"
  ],
  fb: [
    "pace", "acceleration", "stamina", "anticipation", "strength",
    "dribbling", "jumpingReach", "balance", "concentration", "crossing", "workRate"
  ],
  cb: [
    "jumpingReach", "acceleration", "pace", "stamina", "anticipation",
    "concentration", "balance", "strength", "determination", "vision", "workRate"
  ],
  gk: [
    "agility", "reflexes", "aerialReach", "concentration", "acceleration",
    "anticipation", "commandOfArea", "handling", "oneOnOnes", "kicking", "workRate"
  ]
};

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

export function createDefaultCaAttrs(
  patch?: Partial<Record<PlayerAttrKey, number>>,
  fallback = 12
): Record<PlayerAttrKey, number> {
  const out = {} as Record<PlayerAttrKey, number>;
  (Object.keys(PLAYER_ATTR_LABELS) as PlayerAttrKey[]).forEach((k) => {
    const raw = patch?.[k];
    out[k] = typeof raw === "number" && Number.isFinite(raw) ? clamp(Math.round(raw), 1, 20) : fallback;
  });
  return out;
}

// ---------------------------------------------------------------------------
// 1. NON-LINEAR MATCH-ENGINE CURVES & POSITIONAL GD/38M WEIGHTS
//    Derived from published FM27 controlled match-engine regressions:
//    - Pace steeper below 13; Acceleration steeper below 11
//    - Jumping Reach convex surge from 16 to 20
//    - Work Rate cliff penalty <= 6, near-flat ceiling > 9
//    - Stamina cliff below 8, steady late-match preservation above
// ---------------------------------------------------------------------------

export function nonLinearMetaUnit(key: PlayerAttrKey, rawVal: number): number {
  const v = clamp(rawVal, 1, 20);
  switch (key) {
    case "pace": {
      // Steeper below 13 (1.28 per pt for 1..13 -> 15.36), 0.663 per pt for 13..20 -> 20.0 at 20
      if (v <= 13) return 1 + (v - 1) * 1.1967;
      return 15.36 + (v - 13) * 0.6629;
    }
    case "acceleration": {
      // Steeper below 11 (1.34 per pt for 1..11 -> 14.4), 0.622 per pt for 11..20 -> 20.0 at 20
      if (v <= 11) return 1 + (v - 1) * 1.34;
      return 14.4 + (v - 11) * 0.6222;
    }
    case "jumpingReach": {
      // Convex aerial curve: flat 1..9 (0.42/pt -> 4.36), mid 9..15 (0.98/pt -> 10.24), steep 15..20 (1.952/pt -> 20.0)
      if (v <= 9) return 1 + (v - 1) * 0.42;
      if (v <= 15) return 4.36 + (v - 9) * 0.98;
      return 10.24 + (v - 15) * 1.952;
    }
    case "workRate": {
      // Threshold floor: heavy penalty <= 6 (1..6 -> 1..11), moderate 6..9 (11..16.5), near-flat 9..20 (16.5..20)
      if (v <= 6) return 1 + (v - 1) * 2.0;
      if (v <= 9) return 11 + (v - 6) * 1.8333;
      return 16.5 + (v - 9) * 0.3182;
    }
    case "stamina": {
      // Steep below 8 (1..8 -> 1..10.1), steady 8..20 (10.1..20.0)
      if (v <= 8) return 1 + (v - 1) * 1.3;
      return 10.1 + (v - 8) * 0.825;
    }
    case "anticipation":
    case "strength": {
      // Penalty below 7 (1..7 -> 1..8.5), solid return 7..20 (8.5..20.0)
      if (v <= 7) return 1 + (v - 1) * 1.25;
      return 8.5 + (v - 7) * 0.8846;
    }
    default:
      return v;
  }
}

// Per-position Goal-Difference / 38-match coefficients per +1 effective unit
const META_GD_WEIGHTS: Record<PlayerPosGroup, Partial<Record<PlayerAttrKey, number>>> = {
  st: {
    pace: 0.22,
    jumpingReach: 0.19,
    acceleration: 0.19,
    anticipation: 0.10,
    stamina: 0.08,
    finishing: 0.075,
    concentration: 0.065,
    balance: 0.065,
    strength: 0.06,
    heading: 0.04,
    dribbling: 0.045,
    firstTouch: 0.03,
    workRate: 0.035,
    determination: 0.025
  },
  w: {
    pace: 0.21,
    acceleration: 0.18,
    stamina: 0.11,
    dribbling: 0.08,
    anticipation: 0.075,
    strength: 0.07,
    balance: 0.065,
    finishing: 0.055,
    jumpingReach: 0.05,
    concentration: 0.045,
    crossing: 0.03,
    firstTouch: 0.03,
    workRate: 0.035,
    agility: 0.035
  },
  am: {
    pace: 0.19,
    acceleration: 0.16,
    strength: 0.11,
    stamina: 0.10,
    anticipation: 0.08,
    finishing: 0.07,
    dribbling: 0.075,
    balance: 0.06,
    concentration: 0.045,
    longShots: 0.04,
    jumpingReach: 0.05,
    composure: 0.035,
    firstTouch: 0.035,
    passing: 0.03,
    workRate: 0.035
  },
  cm: {
    acceleration: 0.16,
    pace: 0.14,
    stamina: 0.10,
    anticipation: 0.08,
    jumpingReach: 0.075,
    strength: 0.075,
    dribbling: 0.065,
    firstTouch: 0.05,
    concentration: 0.05,
    balance: 0.05,
    composure: 0.04,
    workRate: 0.045,
    passing: 0.035,
    agility: 0.035,
    finishing: 0.03
  },
  dm: {
    acceleration: 0.17,
    pace: 0.11,
    jumpingReach: 0.085,
    stamina: 0.095,
    strength: 0.08,
    anticipation: 0.075,
    dribbling: 0.06,
    firstTouch: 0.06,
    composure: 0.05,
    concentration: 0.055,
    balance: 0.045,
    workRate: 0.045,
    agility: 0.04,
    determination: 0.035
  },
  fb: {
    pace: 0.20,
    acceleration: 0.17,
    stamina: 0.13,
    anticipation: 0.075,
    strength: 0.07,
    dribbling: 0.075,
    jumpingReach: 0.065,
    balance: 0.055,
    concentration: 0.05,
    workRate: 0.04,
    crossing: 0.03,
    firstTouch: 0.025,
    agility: 0.035
  },
  cb: {
    jumpingReach: 0.28,
    acceleration: 0.20,
    pace: 0.14,
    stamina: 0.085,
    anticipation: 0.095,
    concentration: 0.065,
    balance: 0.065,
    strength: 0.06,
    determination: 0.035,
    workRate: 0.035,
    vision: 0.03,
    dribbling: 0.025
  },
  gk: {
    agility: 0.34,
    reflexes: 0.31,
    aerialReach: 0.13,
    concentration: 0.095,
    acceleration: 0.055,
    anticipation: 0.055,
    commandOfArea: 0.05,
    handling: 0.04,
    oneOnOnes: 0.035,
    kicking: 0.02,
    workRate: 0.025
  }
};

// ---------------------------------------------------------------------------
// 2. POSITIONAL CURRENT ABILITY (CA 1–200) COST MODEL (UNOFFICIAL ESTIMATE)
//    Reflects Football Manager's positional attribute unit weights + Weak Foot
//    multiplier + extra natural position overhead.
// ---------------------------------------------------------------------------

const POS_CA_WEIGHTS: Record<PlayerPosGroup, Partial<Record<PlayerAttrKey, number>>> = {
  st: {
    acceleration: 3.2, pace: 3.1, finishing: 2.8, offTheBall: 2.5, composure: 2.3,
    firstTouch: 2.3, dribbling: 2.2, technique: 2.0, anticipation: 2.2, decisions: 2.3,
    strength: 2.1, agility: 2.0, balance: 1.8, stamina: 1.8, heading: 1.8, jumpingReach: 1.8,
    passing: 1.4, vision: 1.4, workRate: 1.3, teamwork: 1.0, concentration: 1.1,
    bravery: 0.9, flair: 0.8, longShots: 1.1, crossing: 0.7, penaltyTaking: 0.4,
    naturalFitness: 0.8, marking: 0.2, tackling: 0.2, positioning: 0.3
  },
  w: {
    acceleration: 3.4, pace: 3.3, agility: 2.4, dribbling: 2.7, crossing: 2.3,
    technique: 2.2, firstTouch: 2.2, offTheBall: 2.2, flair: 1.2, passing: 1.8,
    vision: 1.7, decisions: 2.1, anticipation: 1.9, composure: 1.8, finishing: 1.8,
    stamina: 2.0, balance: 1.8, workRate: 1.5, strength: 1.2, teamwork: 1.1,
    concentration: 1.1, longShots: 1.1, jumpingReach: 0.9, heading: 0.7,
    tackling: 0.6, marking: 0.5, positioning: 0.6, naturalFitness: 0.8
  },
  am: {
    passing: 2.7, vision: 2.7, technique: 2.6, firstTouch: 2.6, decisions: 2.6,
    dribbling: 2.3, offTheBall: 2.3, composure: 2.2, anticipation: 2.1, flair: 1.4,
    acceleration: 2.7, pace: 2.4, agility: 2.3, balance: 1.8, stamina: 1.8,
    finishing: 1.9, longShots: 1.6, crossing: 1.3, workRate: 1.4, teamwork: 1.3,
    concentration: 1.2, strength: 1.3, jumpingReach: 0.9, heading: 0.7,
    tackling: 0.7, marking: 0.5, positioning: 0.7, naturalFitness: 0.8
  },
  cm: {
    passing: 2.7, decisions: 2.7, firstTouch: 2.4, technique: 2.3, vision: 2.3,
    stamina: 2.4, workRate: 2.0, teamwork: 1.8, anticipation: 2.1, composure: 2.1,
    concentration: 1.7, positioning: 1.8, tackling: 1.9, marking: 1.4,
    acceleration: 2.4, pace: 2.2, agility: 1.9, balance: 1.8, strength: 1.8,
    dribbling: 1.7, offTheBall: 1.7, longShots: 1.4, finishing: 1.1,
    jumpingReach: 1.2, heading: 1.0, bravery: 1.1, aggression: 0.9, naturalFitness: 0.9
  },
  dm: {
    decisions: 2.7, positioning: 2.6, tackling: 2.5, anticipation: 2.3, concentration: 2.1,
    stamina: 2.3, workRate: 2.1, teamwork: 1.9, strength: 2.1, passing: 2.2,
    firstTouch: 2.0, composure: 2.0, marking: 2.1, acceleration: 2.3, pace: 2.1,
    jumpingReach: 1.6, balance: 1.7, agility: 1.6, technique: 1.7, vision: 1.6,
    bravery: 1.4, aggression: 1.1, heading: 1.3, dribbling: 1.1, longShots: 0.9,
    naturalFitness: 0.9
  },
  fb: {
    acceleration: 3.2, pace: 3.1, stamina: 2.6, tackling: 2.2, positioning: 2.1,
    marking: 1.9, crossing: 2.2, anticipation: 2.0, decisions: 2.2, concentration: 1.8,
    workRate: 2.0, agility: 2.0, dribbling: 1.8, firstTouch: 1.8, passing: 1.8,
    technique: 1.7, teamwork: 1.6, offTheBall: 1.5, balance: 1.6, strength: 1.6,
    jumpingReach: 1.3, bravery: 1.2, composure: 1.4, heading: 1.1, vision: 1.1,
    naturalFitness: 0.9
  },
  cb: {
    marking: 2.7, tackling: 2.6, positioning: 2.7, jumpingReach: 2.6, strength: 2.5,
    heading: 2.3, anticipation: 2.3, concentration: 2.2, decisions: 2.4, bravery: 1.9,
    composure: 1.9, acceleration: 2.7, pace: 2.6, balance: 1.7, agility: 1.6,
    stamina: 1.7, passing: 1.5, firstTouch: 1.4, technique: 1.2, teamwork: 1.2,
    workRate: 1.2, aggression: 1.1, vision: 0.9, dribbling: 0.8, naturalFitness: 0.8
  },
  gk: {
    reflexes: 3.3, agility: 3.0, handling: 2.8, oneOnOnes: 2.5, aerialReach: 2.6,
    commandOfArea: 2.5, positioning: 2.6, concentration: 2.3, decisions: 2.4,
    anticipation: 2.2, communication: 2.0, kicking: 1.9, composure: 1.7,
    rushingOut: 1.4, throwing: 1.3, passing: 1.1, firstTouch: 1.0, acceleration: 1.5,
    pace: 1.1, strength: 1.2, bravery: 1.3, naturalFitness: 0.7
  }
};

function computeRawMetaGd(pos: PlayerPosGroup, attrs: Record<PlayerAttrKey, number>): number {
  const weights = META_GD_WEIGHTS[pos];
  let sum = 0;
  for (const [k, w] of Object.entries(weights) as [PlayerAttrKey, number][]) {
    sum += nonLinearMetaUnit(k, attrs[k] ?? 12) * w;
  }
  return sum;
}

function computeMetaBounds(pos: PlayerPosGroup): { minGd: number; base12Gd: number; maxGd: number } {
  const all1 = createDefaultCaAttrs(undefined, 1);
  const all12 = createDefaultCaAttrs(undefined, 12);
  const all20 = createDefaultCaAttrs(undefined, 20);
  return {
    minGd: computeRawMetaGd(pos, all1),
    base12Gd: computeRawMetaGd(pos, all12),
    maxGd: computeRawMetaGd(pos, all20)
  };
}

const NON_DRAIN_CORE_ATTRS = new Set<PlayerAttrKey>([
  "pace",
  "acceleration",
  "jumpingReach",
  "stamina",
  "strength",
  "balance",
  "agility",
  "anticipation",
  "concentration",
  "workRate",
  "marking",
  "tackling",
  "positioning",
  "heading",
  "reflexes",
  "aerialReach",
  "commandOfArea",
  "handling",
  "oneOnOnes"
]);

function caAttrUnit(rawVal: number, posWeight: number): number {
  const v = clamp(rawVal, 1, 20);
  let base: number;
  if (v <= 10) {
    base = (v - 1) * 0.8; // v=7 -> 4.80, v=10 -> 7.20
  } else if (v <= 14) {
    base = 7.2 + (v - 10) * 1.15; // v=12 -> 9.50, v=14 -> 11.80
  } else if (v <= 17) {
    base = 11.8 + (v - 14) * 1.55; // v=16 -> 14.90, v=17 -> 16.45
  } else {
    base = 16.45 + (v - 17) * 2.35; // v=18 -> 18.80, v=19 -> 21.15, v=20 -> 23.50
  }
  // Role-specialized world-class spikes (16–20 on high-weight core positional attributes)
  // carry extra marginal CA weight in Football Manager, matching Haaland/Kane/Van Dijk/Alisson 175–193 CA.
  if (posWeight >= 2.1 && v >= 16) {
    base += (v - 15) * 0.18;
  }
  return base;
}

function applyProportionalFastAttrs(
  pos: PlayerPosGroup,
  attrs: Record<PlayerAttrKey, number>
): { resolvedAttrs: Record<PlayerAttrKey, number>; assumedBaseline: number } {
  const fastKeys = FAST_KEYS_BY_POS[pos];
  const fastSet = new Set<PlayerAttrKey>(fastKeys);
  const fastAvg =
    fastKeys.reduce((acc, k) => acc + clamp(attrs[k] ?? 12, 1, 20), 0) /
    Math.max(1, fastKeys.length);
  const assumedBaseline = clamp(Math.round(0.64 * fastAvg + 0.36 * 12), 5, 16);
  const resolvedAttrs = { ...attrs };
  (Object.keys(resolvedAttrs) as PlayerAttrKey[]).forEach((k) => {
    if (!fastSet.has(k)) {
      resolvedAttrs[k] = assumedBaseline;
    }
  });
  return { resolvedAttrs, assumedBaseline };
}

export function estimateCaAndTaxes(input: CaMetaProfileInput): {
  estimatedCa: number;
  weakFootCaTax: number;
  multiPosCaTax: number;
  lowImpactTechCaTax: number;
  caDrains: CaDrainItem[];
} {
  const { pos } = input;
  const attrs = input.scaleUnlistedFastStats
    ? applyProportionalFastAttrs(pos, input.attrs).resolvedAttrs
    : input.attrs;
  const wf = clamp(Math.round(input.weakFoot ?? 9), 1, 20);
  const extraPos = pos === "gk" ? 0 : clamp(Math.round(input.extraPositions ?? 0), 0, 3);
  const caWeights = POS_CA_WEIGHTS[pos];
  const metaWeights = META_GD_WEIGHTS[pos];

  let totalWeight = 0;
  let weightedUnits = 0;
  let lowImpactRawUnits = 0;
  const attrDrains: { key: PlayerAttrKey; unitCost: number }[] = [];

  for (const [k, w] of Object.entries(caWeights) as [PlayerAttrKey, number][]) {
    totalWeight += w;
    const v = clamp(attrs[k] ?? 12, 1, 20);
    const unit = caAttrUnit(v, w);
    weightedUnits += unit * w;

    const metaW = metaWeights[k] ?? 0;
    if (v >= 15 && w >= 1.1 && metaW <= 0.035 && !NON_DRAIN_CORE_ATTRS.has(k)) {
      const excessUnits = Math.max(0, unit - caAttrUnit(12, w)) * w;
      lowImpactRawUnits += excessUnits;
      attrDrains.push({ key: k, unitCost: excessUnits });
    }
  }

  // Calibrated against verified FM27 CA distribution (wf=9, mp=0):
  // All-7 -> ~66 CA (16yo youth), All-10 -> ~91 CA, All-12 -> ~116 CA,
  // All-14 -> ~141 CA, All-16 -> ~177 CA, specialized superstars (Haaland/Kane/Van Dijk/Alisson) -> 176–193 CA.
  const avgUnit = totalWeight > 0 ? weightedUnits / totalWeight : 9.5;
  const baseCa = 14 + avgUnit * 10.55;

  // Weak Foot CA tax (keepers incur ~45% of outfield two-footed CA cost)
  const wfFactor = Math.max(0, wf - 9) / 11; // 0 at <=9, 1.0 at 20
  const skillScale = 0.55 + 0.55 * Math.min(1.2, avgUnit / 16);
  const gkWfMult = pos === "gk" ? 0.45 : 1.0;
  const weakFootCaTax = Math.round(Math.pow(wfFactor, 1.2) * 14 * skillScale * gkWfMult);

  // Extra natural positions tax (~3.5 CA per additional natural position on outfielders; 0 on GK)
  const multiPosCaTax = Math.round(extraPos * 3.5 * skillScale);

  const unitToCaScale = totalWeight > 0 ? 10.75 / totalWeight : 0.22;
  const lowImpactTechCaTax = Math.round(lowImpactRawUnits * unitToCaScale);

  const estimatedCa = clamp(Math.round(baseCa + weakFootCaTax + multiPosCaTax), 1, 200);

  const drains: CaDrainItem[] = [];
  if (weakFootCaTax >= 3) {
    drains.push({
      label: `Weak Foot (${wf}/20)`,
      estCaCost: weakFootCaTax,
      note:
        pos === "gk"
          ? "Two-footed kicking costs CA headroom without improving shot-stopping Agility or Reflexes"
          : "Either-footedness consumes heavy CA headroom without boosting speed or aerial duels"
    });
  }
  if (multiPosCaTax >= 3) {
    drains.push({
      label: `Extra Natural Positions (+${extraPos})`,
      estCaCost: multiPosCaTax,
      note: "Extra natural roles consume CA ceiling; FM27 match tests show minimal penalty at 10–14 familiarity"
    });
  }
  attrDrains
    .sort((a, b) => b.unitCost - a.unitCost)
    .slice(0, 3)
    .forEach((d) => {
      const caPts = Math.max(1, Math.round(d.unitCost * unitToCaScale));
      if (caPts >= 2) {
        drains.push({
          label: `${PLAYER_ATTR_LABELS[d.key]} (${attrs[d.key]}/20)`,
          estCaCost: caPts,
          note: `High CA weight at ${pos.toUpperCase()}, low direct solo-match goal-difference impact`
        });
      }
    });

  return {
    estimatedCa,
    weakFootCaTax,
    multiPosCaTax,
    lowImpactTechCaTax,
    caDrains: drains.slice(0, 4)
  };
}

const uniformCurveCache = new Map<PlayerPosGroup, { ca: number; meta: number }[]>();

function computeExpectedMetaForCa(pos: PlayerPosGroup, estimatedCa: number): number {
  let curve = uniformCurveCache.get(pos);
  if (!curve) {
    const bounds = computeMetaBounds(pos);
    const span = Math.max(0.001, bounds.maxGd - bounds.minGd);
    curve = [];
    for (let lvl = 1; lvl <= 20; lvl++) {
      const flat = createDefaultCaAttrs(undefined, lvl);
      const ca = estimateCaAndTaxes({
        pos,
        attrs: flat,
        weakFoot: 9,
        extraPositions: 0
      }).estimatedCa;
      const gd = computeRawMetaGd(pos, flat);
      const meta = clamp(Math.round(1 + ((gd - bounds.minGd) / span) * 99), 1, 100);
      curve.push({ ca, meta });
    }
    uniformCurveCache.set(pos, curve);
  }

  if (estimatedCa <= curve[0].ca) return curve[0].meta;
  for (let i = 1; i < curve.length; i++) {
    const prev = curve[i - 1];
    const curr = curve[i];
    if (estimatedCa <= curr.ca) {
      const denom = Math.max(1, curr.ca - prev.ca);
      const t = (estimatedCa - prev.ca) / denom;
      return clamp(Math.round(prev.meta + t * (curr.meta - prev.meta)), 1, 99);
    }
  }
  return curve[curve.length - 1].meta;
}

export function evaluateCaMetaProfile(input: CaMetaProfileInput): CaMetaResult {
  const { pos } = input;
  const posMeta = POSITION_GROUPS.find((g) => g.id === pos) ?? POSITION_GROUPS[0];
  const baseAttrs = createDefaultCaAttrs(input.attrs, 12);
  const proportional = input.scaleUnlistedFastStats
    ? applyProportionalFastAttrs(pos, baseAttrs)
    : null;
  const attrs = proportional ? proportional.resolvedAttrs : baseAttrs;
  const spread = clamp(Math.round(input.scoutSpread ?? 0), 0, 3);

  const bounds = computeMetaBounds(pos);
  const rawGd = computeRawMetaGd(pos, attrs);
  const span = Math.max(0.001, bounds.maxGd - bounds.minGd);
  const metaScore100 = clamp(Math.round(1 + ((rawGd - bounds.minGd) / span) * 99), 1, 100);
  const gdDeltaPer38 = Number((rawGd - bounds.base12Gd).toFixed(2));

  const {
    estimatedCa,
    weakFootCaTax,
    multiPosCaTax,
    lowImpactTechCaTax,
    caDrains
  } = estimateCaAndTaxes({ ...input, attrs, scaleUnlistedFastStats: false });

  // Range calculation when scouted attributes carry ±spread uncertainty
  let minMeta = metaScore100;
  let maxMeta = metaScore100;
  let minCa = estimatedCa;
  let maxCa = estimatedCa;
  if (spread > 0) {
    const lowAttrs = {} as Record<PlayerAttrKey, number>;
    const highAttrs = {} as Record<PlayerAttrKey, number>;
    (Object.keys(attrs) as PlayerAttrKey[]).forEach((k) => {
      lowAttrs[k] = clamp(attrs[k] - spread, 1, 20);
      highAttrs[k] = clamp(attrs[k] + spread, 1, 20);
    });
    const lowGd = computeRawMetaGd(pos, lowAttrs);
    const highGd = computeRawMetaGd(pos, highAttrs);
    minMeta = clamp(Math.round(1 + ((lowGd - bounds.minGd) / span) * 99), 1, 100);
    maxMeta = clamp(Math.round(1 + ((highGd - bounds.minGd) / span) * 99), 1, 100);
    minCa = estimateCaAndTaxes({ ...input, attrs: lowAttrs, scaleUnlistedFastStats: false }).estimatedCa;
    maxCa = estimateCaAndTaxes({ ...input, attrs: highAttrs, scaleUnlistedFastStats: false }).estimatedCa;
  }

  // Exact uniform-player Expected Meta Score at this position & Estimated CA (so flat All-12 = 0 delta)
  const expectedMetaForCa = computeExpectedMetaForCa(pos, estimatedCa);
  const efficiencyDelta = metaScore100 - expectedMetaForCa;

  let efficiencyTier: EfficiencyTierId = "balanced";
  let efficiencyLabel = "Balanced True-to-CA Profile";
  let efficiencySummary =
    "On-pitch match-engine output aligns closely with Estimated CA wage and transfer valuation.";

  if (efficiencyDelta >= 10) {
    efficiencyTier = "meta_monster";
    if (metaScore100 < 64) {
      efficiencyLabel = "Lower-League Athletic Bargain";
      efficiencySummary =
        "Punches well above a modest CA budget via raw speed and jumping, though weak technicals cap top-flight ceiling.";
    } else {
      efficiencyLabel = "Meta Monster (Underpriced CA Gem)";
      efficiencySummary =
        "Concentrates attributes directly into speed, jumping, and engine thresholds while avoiding Weak Foot and technical CA bloat — plays well above scout star rating.";
    }
  } else if (efficiencyDelta >= 4) {
    efficiencyTier = "high_efficiency";
    efficiencyLabel = "High Match-Engine Efficiency";
    efficiencySummary =
      "Outperforms typical players in the same CA bracket thanks to strong physical and anticipation distribution.";
  } else if (efficiencyDelta <= -10) {
    efficiencyTier = "ca_trap";
    efficiencyLabel = "Slow / Overpriced CA Trap";
    efficiencySummary =
      "Burns heavy CA on low-engine-impact technicals, Weak Foot, or multi-position familiarity while falling below key athletic thresholds.";
  } else if (efficiencyDelta <= -4) {
    efficiencyTier = "technical_luxury";
    efficiencyLabel = "High-CA Technical Luxury";
    efficiencySummary =
      "Carries inflated CA and wage demands relative to raw match-engine goal-difference impact; surround with fast runners.";
  }

  // Key attribute breakpoints & threshold flags
  const cliffFlags: MetaCliffFlag[] = [];
  if (pos === "gk") {
    if (attrs.agility >= 16 && attrs.reflexes >= 16) {
      cliffFlags.push({
        severity: "positive",
        title: `Elite Shot-Stopping Pair (Agility ${attrs.agility} · Reflexes ${attrs.reflexes})`,
        detail: "Agility and Reflexes drive the vast majority of goalkeeper goals saved per 38-game season."
      });
    } else if (attrs.agility <= 11 || attrs.reflexes <= 11) {
      cliffFlags.push({
        severity: "warning",
        title: `Keeper Shot-Stopping Deficit (Agility ${attrs.agility} · Reflexes ${attrs.reflexes})`,
        detail: "High Passing, Kicking, or Communication cannot compensate for sub-12 Agility or Reflexes in FM27."
      });
    }
  } else {
    if (attrs.pace < 13) {
      cliffFlags.push({
        severity: "warning",
        title: `Pace Cliff (< 13 · Current: ${attrs.pace})`,
        detail: "Pace carries a steeper match-engine penalty below 13; prioritize Quickness focus before role polishing."
      });
    }
    if (attrs.acceleration < 11) {
      cliffFlags.push({
        severity: "warning",
        title: `Acceleration Cliff (< 11 · Current: ${attrs.acceleration})`,
        detail: "First-step burst loses disproportionate 50/50 race outcomes below 11 across every outfield slot."
      });
    }
    if ((pos === "cb" || pos === "st") && attrs.jumpingReach >= 16) {
      cliffFlags.push({
        severity: "positive",
        title: `16+ Aerial Dominance Surge (Jumping Reach ${attrs.jumpingReach}/20)`,
        detail: "Every point from 16 to 20 Jumping Reach roughly doubles aerial goal impact across open play and set pieces."
      });
    } else if (pos === "cb" && attrs.jumpingReach <= 12) {
      cliffFlags.push({
        severity: "warning",
        title: `Centre-Back Aerial Vulnerability (Jumping Reach ${attrs.jumpingReach}/20)`,
        detail: "Jumping Reach is the #1 single-attribute point driver on CBs; consider retraining to FB/DM if under 19."
      });
    }
    if (attrs.workRate <= 6) {
      cliffFlags.push({
        severity: "warning",
        title: `Work Rate Floor Penalty (${attrs.workRate}/20 <= 6)`,
        detail: "Work Rate suffers a sharp drop-off at 6 or below; train Endurance until reaching 9+."
      });
    }
    if (attrs.pace >= 16 && attrs.acceleration >= 16) {
      cliffFlags.push({
        severity: "positive",
        title: `Elite Speed Ceiling (Pace ${attrs.pace} · Acceleration ${attrs.acceleration})`,
        detail: "Clears the highest-weighted outfield match-engine drivers for transition creation and recovery."
      });
    }
  }

  // Authentic FM26/FM27 Individual Training -> Additional Focus options (marginal Meta Score gain per +1 step)
  const focusDefs: {
    id: string;
    focusName: string;
    targetStats: string;
    keys: PlayerAttrKey[];
    gkOnly?: boolean;
    outfieldOnly?: boolean;
    alreadyHighAt?: number;
    reasonFn: (a: Record<PlayerAttrKey, number>) => string;
  }[] = [
    {
      id: "quickness",
      focusName: "Quickness",
      targetStats: "Pace & Acceleration",
      keys: ["pace", "acceleration"],
      alreadyHighAt: 17,
      reasonFn: (a) =>
        pos === "gk"
          ? "Speeds up Sweeper Keeper rushing-out recovery behind a high defensive line."
          : a.pace < 13 || a.acceleration < 11
          ? "Clears steep sub-13 Pace / sub-11 Acceleration penalty cliffs fastest."
          : "Highest per-point match-engine return across outfield roles until reaching 17+."
    },
    {
      id: "strength",
      focusName: "Strength",
      targetStats: "Jumping Reach & Strength",
      keys: ["jumpingReach", "strength"],
      outfieldOnly: true,
      alreadyHighAt: 18,
      reasonFn: (a) =>
        a.jumpingReach >= 15
          ? "Pushes Jumping Reach into the steep 16→20 aerial surge (Strength trains Jumping Reach, not Aerial)."
          : "Builds Jumping Reach and body-contest Strength simultaneously."
    },
    {
      id: "endurance",
      focusName: "Endurance",
      targetStats: "Stamina & Work Rate",
      keys: ["stamina", "workRate"],
      outfieldOnly: true,
      alreadyHighAt: 17,
      reasonFn: (a) =>
        a.workRate < 9 || a.stamina < 12
          ? "Fixes Work Rate floor (<9) and prevents late-match speed decay."
          : "Preserves 90-minute effective Pace, Acceleration, and Balance."
    },
    {
      id: "agility_balance",
      focusName: "Agility and Balance",
      targetStats: "Agility & Balance",
      keys: ["agility", "balance"],
      alreadyHighAt: 18,
      reasonFn: () =>
        pos === "gk"
          ? "Directly trains Agility — the #1 goalkeeper shot-stopping attribute in FM27."
          : "Improves turn speed and 50/50 physical duel stability."
    },
    {
      id: "attacking_movement",
      focusName: "Attacking Movement",
      targetStats: "Anticipation & Off The Ball",
      keys: ["anticipation", "offTheBall"],
      outfieldOnly: true,
      alreadyHighAt: 18,
      reasonFn: () => "Raises Anticipation (#1 outfield mental driver) and final-third movement timing."
    },
    {
      id: "shooting",
      focusName: "Shooting",
      targetStats: "Finishing & Long Shots",
      keys: ["finishing", "longShots"],
      outfieldOnly: true,
      alreadyHighAt: 18,
      reasonFn: () => "Sharpens box finishing once speed and stamina thresholds (15+) are already secure."
    },
    {
      id: "ball_control",
      focusName: "Ball Control",
      targetStats: "Dribbling & First Touch",
      keys: ["dribbling", "firstTouch"],
      outfieldOnly: true,
      alreadyHighAt: 18,
      reasonFn: () => "Boosts ball-carrying burst and tight-space control under pressing traps."
    },
    {
      id: "final_third",
      focusName: "Final Third",
      targetStats: "Composure & Decisions",
      keys: ["composure", "decisions"],
      outfieldOnly: true,
      alreadyHighAt: 18,
      reasonFn: () => "Polishes 1v1 composure and final-pass decision quality."
    },
    {
      id: "gk_reactions",
      focusName: "GK Reactions",
      targetStats: "Reflexes, Anticipation & Concentration",
      keys: ["reflexes", "anticipation", "concentration"],
      gkOnly: true,
      alreadyHighAt: 18,
      reasonFn: () => "Trains Reflexes (#2 GK king) alongside Concentration and Anticipation."
    },
    {
      id: "gk_sweeping",
      focusName: "GK Sweeping",
      targetStats: "One on Ones & Command of Area",
      keys: ["oneOnOnes", "commandOfArea"],
      gkOnly: true,
      alreadyHighAt: 18,
      reasonFn: () => "Improves 1v1 breakaway stops and penalty-box cross authority."
    },
    {
      id: "gk_technique",
      focusName: "GK Technique",
      targetStats: "Handling & Composure",
      keys: ["handling", "composure"],
      gkOnly: true,
      alreadyHighAt: 18,
      reasonFn: () => "Reduces parried rebounds into dangerous six-yard zones."
    }
  ];

  const candidateFocuses = focusDefs
    .filter((f) => (pos === "gk" ? !f.outfieldOnly : !f.gkOnly))
    .map((f) => {
      const cap = f.alreadyHighAt ?? 18;
      const allAlreadyCapped = f.keys.every((k) => (attrs[k] ?? 12) >= cap);
      const bumped = { ...attrs };
      f.keys.forEach((k) => {
        if ((attrs[k] ?? 12) < 20) {
          bumped[k] = clamp((attrs[k] ?? 12) + 1, 1, 20);
        }
      });
      const bumpedGd = computeRawMetaGd(pos, bumped);
      const gain100 = Number((((bumpedGd - rawGd) / span) * 99).toFixed(2));
      return {
        id: f.id,
        focusName: f.focusName,
        targetStats: f.targetStats,
        metaGainPerStep: Math.max(0, gain100),
        allAlreadyCapped,
        reason: f.reasonFn(attrs)
      };
    });

  const uncappedFocuses = candidateFocuses.filter(
    (f) => !f.allAlreadyCapped && f.metaGainPerStep >= 0.1
  );
  const trainingFocuses: TrainingFocusRecommendation[] = (
    uncappedFocuses.length >= 3 ? uncappedFocuses : candidateFocuses.filter((f) => f.metaGainPerStep > 0)
  )
    .sort((a, b) => {
      if (a.allAlreadyCapped !== b.allAlreadyCapped) return a.allAlreadyCapped ? 1 : -1;
      return b.metaGainPerStep - a.metaGainPerStep;
    })
    .slice(0, 3)
    .map(({ id, focusName, targetStats, metaGainPerStep, reason }) => ({
      id,
      focusName,
      targetStats,
      metaGainPerStep,
      reason
    }));

  const { ipRanked, oopRanked } = scorePlayerRoles(pos, attrs);
  const topIp = ipRanked[0];
  const topOop = oopRanked[0];

  return {
    pos,
    posShort: posMeta.short,
    estimatedCa,
    caRange: { minCa, maxCa },
    metaScore100,
    metaRange: { minMeta, maxMeta },
    gdDeltaPer38,
    expectedMetaForCa,
    efficiencyDelta,
    efficiencyTier,
    efficiencyLabel,
    efficiencySummary,
    weakFootCaTax,
    multiPosCaTax,
    lowImpactTechCaTax,
    caDrains,
    cliffFlags,
    trainingFocuses,
    bestIpRole: {
      id: topIp?.role.id ?? "cf",
      name: topIp?.role.name ?? "Centre Forward",
      score20: topIp?.score20 ?? 12
    },
    bestOopRole: {
      id: topOop?.role.id ?? "cf_oop",
      name: topOop?.role.name ?? "Centre Forward",
      score20: topOop?.score20 ?? 12
    },
    assumedSecondaryBaseline: proportional?.assumedBaseline
  };
}

export function compareTwoCaMetaProfiles(
  inputA: CaMetaProfileInput,
  inputB: CaMetaProfileInput
): CaMetaComparison {
  const a = evaluateCaMetaProfile(inputA);
  const b = evaluateCaMetaProfile(inputB);
  const metaDiff = b.metaScore100 - a.metaScore100;
  const caDiff = b.estimatedCa - a.estimatedCa;
  const efficiencyDiff = b.efficiencyDelta - a.efficiencyDelta;
  const gdDiffPer38 = Number((b.gdDeltaPer38 - a.gdDeltaPer38).toFixed(2));

  const nameA = inputA.name?.trim() || "Player A";
  const nameB = inputB.name?.trim() || "Player B";
  let verdict = `${nameA} and ${nameB} project near-identical match-engine output (${a.metaScore100} vs ${b.metaScore100} Meta).`;
  if (Math.abs(metaDiff) >= 2) {
    const winner = metaDiff > 0 ? nameB : nameA;
    const winMeta = Math.abs(metaDiff);
    const winGd = Math.abs(gdDiffPer38).toFixed(2);
    const winCaDiff = metaDiff > 0 ? caDiff : -caDiff;
    if (winCaDiff <= -4) {
      verdict = `${winner} leads by +${winMeta} Meta (+${winGd} Goals / 38 Games) while costing ${Math.abs(winCaDiff)} LESS Estimated CA — clear value winner.`;
    } else {
      verdict = `${winner} leads on pitch impact by +${winMeta} Meta (+${winGd} Goals / 38 Games${winCaDiff > 0 ? ` at +${winCaDiff} Est. CA` : ""}).`;
    }
  }

  return { a, b, metaDiff, caDiff, efficiencyDiff, gdDiffPer38, verdict };
}

// ---------------------------------------------------------------------------
// 3. URL QUERY (?...) & HASH (#...) DEEP-LINK PARSER & BUILDER
//    Supports compact short aliases (pac, acc, jr, sta, ant, wf, mp...) AND
//    full attribute keys so both user share links and AI Co-Manager links
//    pre-fill the calculator deterministically in 1 click.
// ---------------------------------------------------------------------------

export const URL_SHORT_TO_ATTR: Record<string, PlayerAttrKey> = {
  pac: "pace",
  acc: "acceleration",
  jr: "jumpingReach",
  sta: "stamina",
  str: "strength",
  bal: "balance",
  agi: "agility",
  nat: "naturalFitness",
  ant: "anticipation",
  con: "concentration",
  cmp: "composure",
  dec: "decisions",
  det: "determination",
  otb: "offTheBall",
  pos_a: "positioning",
  vis: "vision",
  wr: "workRate",
  tea: "teamwork",
  fla: "flair",
  bra: "bravery",
  agg: "aggression",
  ldr: "leadership",
  fin: "finishing",
  dri: "dribbling",
  ft: "firstTouch",
  pas: "passing",
  tec: "technique",
  cro: "crossing",
  hea: "heading",
  mar: "marking",
  tac: "tackling",
  lon: "longShots",
  cor: "corners",
  fk: "freeKick",
  lth: "longThrows",
  pen: "penaltyTaking",
  ref: "reflexes",
  aer: "aerialReach",
  cmd: "commandOfArea",
  han: "handling",
  ooo: "oneOnOnes",
  kic: "kicking",
  com: "communication",
  rus: "rushingOut",
  thr: "throwing",
  pun: "punching",
  ecc: "eccentricity"
};

const ATTR_TO_URL_SHORT: Partial<Record<PlayerAttrKey, string>> = Object.fromEntries(
  Object.entries(URL_SHORT_TO_ATTR).map(([shortK, fullK]) => [fullK, shortK])
);

const ALL_PLAYER_KEYS = new Set<string>(Object.keys(PLAYER_ATTR_LABELS));

export function parseCaCalculatorDeepLink(rawSearchOrHash: string): {
  hasParams: boolean;
  pos?: PlayerPosGroup;
  mode?: CaMetaInputMode;
  weakFoot?: number;
  extraPositions?: number;
  scoutSpread?: number;
  name?: string;
  div?: Fm27DivisionId;
  wage?: number;
  patch: Partial<Record<PlayerAttrKey, number>>;
} {
  const clean = rawSearchOrHash.replace(/^[?#]+/, "").trim();
  if (!clean) return { hasParams: false, patch: {} };
  const params = new URLSearchParams(clean);
  const patch: Partial<Record<PlayerAttrKey, number>> = {};
  let matchedAny = false;

  let pos: PlayerPosGroup | undefined;
  const rawPos = (params.get("pos") || "").toLowerCase().trim();
  const posAliases: Record<string, PlayerPosGroup> = {
    gk: "gk", goalkeeper: "gk",
    cb: "cb", dc: "cb",
    fb: "fb", wb: "fb", dl: "fb", dr: "fb", wbl: "fb", wbr: "fb",
    dm: "dm", dmc: "dm",
    cm: "cm", mc: "cm",
    am: "am", amc: "am", cam: "am",
    w: "w", aml: "w", amr: "w", lw: "w", rw: "w",
    st: "st", stc: "st", cf: "st"
  };
  if (rawPos && posAliases[rawPos]) {
    pos = posAliases[rawPos];
    matchedAny = true;
  }

  const rawMode = (params.get("mode") || "").toLowerCase();
  const mode: CaMetaInputMode | undefined =
    rawMode === "full" ? "full" : rawMode === "fast" ? "fast" : undefined;

  let weakFoot: number | undefined;
  const wfRaw = params.get("wf") ?? params.get("weakFoot");
  if (wfRaw !== null) {
    const n = parseInt(wfRaw, 10);
    if (!Number.isNaN(n)) {
      weakFoot = clamp(n, 1, 20);
      matchedAny = true;
    }
  }

  let extraPositions: number | undefined;
  const mpRaw = params.get("mp") ?? params.get("extraPositions");
  if (mpRaw !== null) {
    const n = parseInt(mpRaw, 10);
    if (!Number.isNaN(n)) {
      extraPositions = clamp(n, 0, 3);
      matchedAny = true;
    }
  }

  let scoutSpread: number | undefined;
  const spRaw = params.get("sp") ?? params.get("spread");
  if (spRaw !== null) {
    const n = parseInt(spRaw, 10);
    if (!Number.isNaN(n)) {
      scoutSpread = clamp(n, 0, 3);
      matchedAny = true;
    }
  }

  const rawName = params.get("name")?.trim();
  const name = rawName ? rawName.slice(0, 48) : undefined;
  if (name) matchedAny = true;

  let div: Fm27DivisionId | undefined;
  const rawDiv = (params.get("div") || "").toLowerCase().trim();
  if (rawDiv && VALID_DIVISION_IDS.has(rawDiv)) {
    div = rawDiv as Fm27DivisionId;
    matchedAny = true;
  }

  let wage: number | undefined;
  const rawWage = params.get("wage");
  if (rawWage !== null && rawWage.trim() !== "") {
    const parsedW = parseFloat(rawWage.trim());
    if (Number.isFinite(parsedW) && parsedW > 0 && parsedW <= 2000) {
      wage = Math.round(parsedW * 10) / 10;
      matchedAny = true;
    }
  }

  params.forEach((val, key) => {
    const kTrim = key.trim();
    const kLow = kTrim.toLowerCase();
    const attrKey: PlayerAttrKey | undefined =
      URL_SHORT_TO_ATTR[kLow] ??
      (ALL_PLAYER_KEYS.has(kTrim)
        ? (kTrim as PlayerAttrKey)
        : (Array.from(ALL_PLAYER_KEYS).find((ak) => ak.toLowerCase() === kLow) as PlayerAttrKey | undefined));
    if (!attrKey) return;
    const rangeMatch = val.trim().match(/^(\d{1,2})\s*[-–]\s*(\d{1,2})$/);
    if (rangeMatch) {
      const lo = clamp(parseInt(rangeMatch[1], 10), 1, 20);
      const hi = clamp(parseInt(rangeMatch[2], 10), 1, 20);
      patch[attrKey] = Math.round((lo + hi) / 2);
      if (scoutSpread === undefined && Math.abs(hi - lo) >= 2) {
        scoutSpread = clamp(Math.round(Math.abs(hi - lo) / 2), 1, 3);
      }
      matchedAny = true;
    } else {
      const n = parseInt(val, 10);
      if (!Number.isNaN(n)) {
        patch[attrKey] = clamp(n, 1, 20);
        matchedAny = true;
      }
    }
  });

  return {
    hasParams: matchedAny,
    pos,
    mode,
    weakFoot,
    extraPositions,
    scoutSpread,
    name,
    div,
    wage,
    patch
  };
}

export function buildCaCalculatorQuery(
  input: CaMetaProfileInput,
  mode: CaMetaInputMode = "fast",
  extra?: { div?: Fm27DivisionId; wage?: number }
): string {
  const params = new URLSearchParams();
  params.set("pos", input.pos);
  if (mode === "full") params.set("mode", "full");
  if (input.name && input.name.trim()) params.set("name", input.name.trim().slice(0, 48));
  if (input.weakFoot !== 9) params.set("wf", String(clamp(Math.round(input.weakFoot), 1, 20)));
  if (input.extraPositions > 0) params.set("mp", String(clamp(Math.round(input.extraPositions), 0, 3)));
  if (input.scoutSpread && input.scoutSpread > 0) {
    params.set("sp", String(clamp(Math.round(input.scoutSpread), 0, 3)));
  }
  if (extra?.div && VALID_DIVISION_IDS.has(extra.div) && extra.div !== "epl") {
    params.set("div", extra.div);
  }
  if (typeof extra?.wage === "number" && Number.isFinite(extra.wage) && extra.wage > 0 && extra.wage <= 2000) {
    params.set("wage", String(Math.round(extra.wage * 10) / 10));
  }

  const fastKeySet = new Set<PlayerAttrKey>(FAST_KEYS_BY_POS[input.pos]);
  const allPosKeys: PlayerAttrKey[] = Array.from(
    new Set<PlayerAttrKey>([
      ...FAST_KEYS_BY_POS[input.pos],
      ...(input.pos === "gk" ? GK_TECH_KEYS : OUTFIELD_TECH_KEYS),
      ...MENTAL_PLAYER_KEYS,
      ...PHYSICAL_PLAYER_KEYS,
      ...(Object.keys(POS_CA_WEIGHTS[input.pos]) as PlayerAttrKey[])
    ])
  );

  allPosKeys.forEach((k) => {
    const v = clamp(Math.round(input.attrs[k] ?? 12), 1, 20);
    if ((mode === "fast" && fastKeySet.has(k)) || v !== 12) {
      const shortK = ATTR_TO_URL_SHORT[k] ?? k;
      params.set(shortK, String(v));
    }
  });

  return params.toString();
}
