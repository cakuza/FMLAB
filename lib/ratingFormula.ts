import {
  type AttributeKey,
  type AttributeSelections,
  attributeLabels,
  attributeLevelById,
  defaultAttributeLevel
} from "./attributeLevels";
import { getRatingLabel } from "./ratingLabels";
import {
  type TrainingCategoryId,
  defaultTrainingCategoryId,
  trainingCategories,
  trainingCategoryById
} from "./trainingCategories";

export type InfluentialAttribute = {
  key: AttributeKey;
  label: string;
  weight: number;
};

export type RatingResult = {
  score: number;
  stars: number;
  range: {
    minStars: number;
    maxStars: number;
  };
  label: ReturnType<typeof getRatingLabel>;
  influentialAttributes: InfluentialAttribute[];
  improvementTip: string;
};

type AttributeSelectionInput = Partial<Record<AttributeKey, string>>;
type AttributeValueKey = "estimatedValue" | "minValue" | "maxValue";
type ResolvedCategory = (typeof trainingCategories)[number];

const MAX_ATTRIBUTE_VALUE = 20;
const MIN_SCORE = 0;
const MAX_SCORE = 100;
const MIN_STARS = 0.5;
const MAX_STARS = 5;
const STAR_STEP = 0.5;
const DEFAULT_CATEGORY_ID: TrainingCategoryId = defaultTrainingCategoryId;

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

const roundToStarStep = (value: number) =>
  Math.round((value + 1e-9) / STAR_STEP) * STAR_STEP;

const averageToStars = (average: number) => {
  const normalized =
    MIN_STARS +
    ((average - 1) / (MAX_ATTRIBUTE_VALUE - 1)) * (MAX_STARS - MIN_STARS);

  return clamp(roundToStarStep(normalized), MIN_STARS, MAX_STARS);
};

const resolveCategory = (categoryId: string) =>
  trainingCategoryById[categoryId as TrainingCategoryId] ??
  trainingCategoryById[DEFAULT_CATEGORY_ID];

const resolveAttributeLevel = (
  selections: AttributeSelectionInput,
  attributeKey: AttributeKey
) =>
  attributeLevelById[
    selections[attributeKey] as keyof typeof attributeLevelById
  ] ?? attributeLevelById[defaultAttributeLevel];

const ORDERED_LEVEL_IDS = [
  "unsuited",
  "reasonable",
  "competent",
  "average",
  "good",
  "very-good",
  "outstanding",
  "elite"
] as const;

type LevelId = (typeof ORDERED_LEVEL_IDS)[number];

const LEVEL_INDEX_BY_ID: Record<LevelId, number> = {
  unsuited: 0,
  reasonable: 1,
  competent: 2,
  average: 3,
  good: 4,
  "very-good": 5,
  outstanding: 6,
  elite: 7
};

const LEVEL_VALUES_BY_KEY: Record<AttributeValueKey, readonly number[]> = {
  estimatedValue: ORDERED_LEVEL_IDS.map((id) => attributeLevelById[id].estimatedValue),
  minValue: ORDERED_LEVEL_IDS.map((id) => attributeLevelById[id].minValue),
  maxValue: ORDERED_LEVEL_IDS.map((id) => attributeLevelById[id].maxValue)
};

const normalizedWeightEntries = (
  weights: Partial<Record<AttributeKey, number>>
): (readonly [AttributeKey, number])[] => {
  const entries = (Object.entries(weights) as [AttributeKey, number][])
    .filter(([, weight]) => Number.isFinite(weight) && weight > 0);
  const totalWeight = entries.reduce((total, [, weight]) => total + weight, 0);

  if (totalWeight <= 0) {
    return [];
  }

  return entries.map(([key, weight]) => [key, weight / totalWeight] as const);
};

const NORMALIZED_WEIGHTS_BY_CATEGORY: Partial<
  Record<TrainingCategoryId, readonly (readonly [AttributeKey, number])[]>
> = Object.fromEntries(
  trainingCategories.map((category) => [
    category.id,
    normalizedWeightEntries(category.weights)
  ])
);

const getCategoryWeightEntries = (category: ResolvedCategory) =>
  NORMALIZED_WEIGHTS_BY_CATEGORY[category.id] ??
  normalizedWeightEntries(category.weights);

const weightedAverage = (
  selections: AttributeSelectionInput,
  weights: Partial<Record<AttributeKey, number>>,
  valueKey: AttributeValueKey,
  precomputedEntries?: readonly (readonly [AttributeKey, number])[]
) => {
  const entries = precomputedEntries ?? normalizedWeightEntries(weights);

  if (entries.length === 0) {
    return 0;
  }

  let weightedValue = 0;
  for (let i = 0; i < entries.length; i++) {
    const [attributeKey, weight] = entries[i];
    weightedValue += resolveAttributeLevel(selections, attributeKey)[valueKey] * weight;
  }

  return weightedValue;
};

const scoreFromAverage = (average: number) =>
  clamp((average / MAX_ATTRIBUTE_VALUE) * MAX_SCORE, MIN_SCORE, MAX_SCORE);

const mentalSupportAverage = (
  selections: AttributeSelectionInput,
  valueKey: AttributeValueKey
) => {
  const mentalAttributes: AttributeKey[] = [
    "discipline",
    "determination",
    "motivating"
  ];

  return (
    mentalAttributes.reduce(
      (total, attributeKey) =>
        total + resolveAttributeLevel(selections, attributeKey)[valueKey],
      0
    ) / mentalAttributes.length
  );
};

const adjustAverageForMentalSupport = (
  average: number,
  category: ResolvedCategory,
  selections: AttributeSelectionInput,
  valueKey: AttributeValueKey
) => {
  const mentalAverage = mentalSupportAverage(selections, valueKey);
  const primaryAttribute = category.keyAttributes[0];
  const primaryValue = primaryAttribute
    ? resolveAttributeLevel(selections, primaryAttribute)[valueKey]
    : attributeLevelById[defaultAttributeLevel][valueKey];

  if (mentalAverage >= 18) {
    return average + 1;
  }

  if (mentalAverage <= 7 && category.id === "possessionTactical") {
    return average;
  }

  if (mentalAverage <= 7 && (category.id === "setPieces" || primaryValue < 16)) {
    return average - 1;
  }

  return average;
};

const adjustAverageForCalibration = (
  average: number,
  category: ResolvedCategory,
  selections: AttributeSelectionInput,
  valueKey: AttributeValueKey
) => {
  const mentalAverage = mentalSupportAverage(selections, valueKey);
  const primaryAttribute = category.keyAttributes[0];
  const primaryValue = primaryAttribute
    ? resolveAttributeLevel(selections, primaryAttribute)[valueKey]
    : attributeLevelById[defaultAttributeLevel][valueKey];
  const possession = resolveAttributeLevel(selections, "possession")[valueKey];
  const tactical = resolveAttributeLevel(selections, "tactical")[valueKey];
  const determination = resolveAttributeLevel(
    selections,
    "determination"
  )[valueKey];
  const authority = resolveAttributeLevel(selections, "discipline");
  const setPieces = resolveAttributeLevel(selections, "setPieces")[valueKey];
  const allMentalElite = (
    ["discipline", "determination", "motivating"] as const
  ).every(
    (attributeKey) => resolveAttributeLevel(selections, attributeKey).id === "elite"
  );
  let calibratedAverage = average;

  if (
    category.id === "attackingTactical" &&
    mentalAverage <= 7 &&
    primaryValue > attributeLevelById.average[valueKey] &&
    primaryValue < 20
  ) {
    // Low mental support drags down otherwise strong tactical attacking profiles monotonically.
    calibratedAverage -= 1.5;
  }

  if (
    (category.id === "attackingTactical" ||
      category.id === "defendingTactical") &&
    mentalAverage >= 15 &&
    primaryValue === attributeLevelById.average[valueKey] &&
    tactical >= 13
  ) {
    calibratedAverage += 0.3;
  }

  if (
    (category.id === "attackingTactical" ||
      category.id === "defendingTactical") &&
    mentalAverage >= 8 &&
    primaryValue === attributeLevelById.average[valueKey] &&
    tactical <= 2
  ) {
    calibratedAverage += 0.5;
  }

  if (
    category.id === "attackingTechnical" &&
    mentalAverage >= 16 &&
    primaryValue <= 5 &&
    resolveAttributeLevel(selections, "technical")[valueKey] >= 20
  ) {
    calibratedAverage += 0.3;
  }

  if (
    (category.id === "attackingTechnical" ||
      category.id === "defendingTechnical" ||
      category.id === "possessionTechnical") &&
    mentalAverage >= 8 &&
    primaryValue === attributeLevelById.average[valueKey] &&
    resolveAttributeLevel(selections, "technical")[valueKey] <= 2
  ) {
    calibratedAverage += 0.5;
  }

  if (
    category.id === "defendingTactical" &&
    mentalAverage > 7 &&
    primaryValue <= 8 &&
    tactical >= 13
  ) {
    calibratedAverage -= 1.5;
  }

  if (
    allMentalElite &&
    category.id !== "possessionTactical" &&
    category.id !== "setPieces"
  ) {
    calibratedAverage += 0.4;
  }

  if (
    category.id === "possessionTactical" &&
    possession >= 13 &&
    tactical >= 16
  ) {
    calibratedAverage += 0.5;
  }

  if (
    category.id === "possessionTactical" &&
    mentalAverage >= 8 &&
    possession <= 2 &&
    tactical >= 10.5
  ) {
    calibratedAverage += 0.9;
  }

  if (
    category.id === "possessionTactical" &&
    mentalAverage >= 8 &&
    possession === attributeLevelById.average[valueKey] &&
    tactical === 8
  ) {
    calibratedAverage += 0.5;
  }

  if (
    category.id === "possessionTactical" &&
    mentalAverage >= 8 &&
    possession === attributeLevelById.average[valueKey] &&
    tactical >= 18.5
  ) {
    calibratedAverage += 1;
  }

  if (
    (category.id === "possessionTactical" ||
      category.id === "possessionTechnical") &&
    mentalAverage >= 8 &&
    possession === 5
  ) {
    calibratedAverage += 1.2;
  }

  if (
    category.id === "possessionTactical" &&
    mentalAverage >= 18 &&
    possession >= 8
  ) {
    calibratedAverage += 1.4;
  }

  if (
    category.id === "possessionTactical" &&
    mentalAverage >= 16 &&
    possession >= 10 &&
    tactical >= 16
  ) {
    calibratedAverage += 0.9;
  }

  if (
    category.id === "possessionTechnical" &&
    mentalAverage <= 7 &&
    possession === 8
  ) {
    calibratedAverage += 1;
  }

  if (
    category.id === "possessionTechnical" &&
    mentalAverage >= 8 &&
    possession === attributeLevelById.average[valueKey] &&
    resolveAttributeLevel(selections, "technical")[valueKey] === 8
  ) {
    calibratedAverage += 1;
  }

  if (
    category.id === "possessionTechnical" &&
    mentalAverage >= 8 &&
    possession === attributeLevelById.average[valueKey] &&
    resolveAttributeLevel(selections, "technical")[valueKey] >= 18.5
  ) {
    calibratedAverage += 1;
  }

  if (
    category.id === "possessionTechnical" &&
    mentalAverage >= 18 &&
    possession >= 13
  ) {
    calibratedAverage += 0.6;
  }

  if (
    category.id === "possessionTechnical" &&
    mentalAverage >= 15 &&
    possession >= 16 &&
    resolveAttributeLevel(selections, "technical")[valueKey] >= 10
  ) {
    calibratedAverage += 0.9;
  }

  if (
    category.id === "possessionTechnical" &&
    mentalAverage >= 15 &&
    possession >= 16 &&
    resolveAttributeLevel(selections, "technical").id === "competent"
  ) {
    calibratedAverage += 1.1;
  }

  if (
    category.id === "goalkeeping" &&
    mentalAverage <= 7 &&
    primaryValue >= 16
  ) {
    calibratedAverage -= 1;
  }

  if (
    category.id === "goalkeeping" &&
    mentalAverage >= 15 &&
    primaryValue <= 2
  ) {
    calibratedAverage += 0.5;
  }

  if (
    (category.id === "goalkeeping" || category.id === "fitness") &&
    mentalAverage >= 18 &&
    primaryValue <= 5
  ) {
    calibratedAverage += 0.3;
  }

  if (
    (category.id === "goalkeeping" || category.id === "fitness") &&
    authority.id === "unsuited" &&
    primaryValue <= 5
  ) {
    calibratedAverage -= 1;
  }

  if (
    category.id === "fitness" &&
    mentalAverage <= 7 &&
    primaryValue <= 5 &&
    authority.id !== "unsuited"
  ) {
    calibratedAverage += 1;
  }

  if (
    category.id === "setPieces" &&
    mentalAverage <= 7 &&
    setPieces <= 13
  ) {
    calibratedAverage -= 1.3;
  }

  if (
    category.id === "setPieces" &&
    mentalAverage >= 8 &&
    !allMentalElite &&
    setPieces === attributeLevelById.average[valueKey]
  ) {
    const avgVal = attributeLevelById.average[valueKey];
    const techVal = resolveAttributeLevel(selections, "technical")[valueKey];
    calibratedAverage +=
      Math.max(0, (avgVal - tactical) * 0.08) +
      Math.max(0, (avgVal - techVal) * 0.08);
  }

  if (
    category.id === "setPieces" &&
    mentalAverage >= 18 &&
    setPieces >= 13
  ) {
    calibratedAverage += 0.8;
  }

  if (
    category.id === "setPieces" &&
    allMentalElite &&
    setPieces < 13
  ) {
    calibratedAverage += 1.5;
  }

  if (
    category.id === "setPieces" &&
    authority.id === "unsuited" &&
    setPieces <= 13
  ) {
    calibratedAverage -= 1.3;
  }

  return calibratedAverage;
};

const getInfluentialAttributes = (
  category: ResolvedCategory
): InfluentialAttribute[] =>
  [...getCategoryWeightEntries(category)]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([key, weight]) => ({
      key,
      label: attributeLabels[key],
      weight
    }));

const getImprovementTip = (
  selections: AttributeSelectionInput,
  category: ResolvedCategory
) => {
  const bestCandidate = getCategoryWeightEntries(category)
    .filter(
      ([attributeKey]) =>
        resolveAttributeLevel(selections, attributeKey).id !== "elite"
    )
    .sort((a, b) => {
      const aLevel = resolveAttributeLevel(selections, a[0]);
      const bLevel = resolveAttributeLevel(selections, b[0]);
      const aLift = (MAX_ATTRIBUTE_VALUE - aLevel.estimatedValue) * a[1];
      const bLift = (MAX_ATTRIBUTE_VALUE - bLevel.estimatedValue) * b[1];
      return bLift - aLift;
    })[0];

  if (!bestCandidate) {
    return "This profile is already maxed out for the selected category.";
  }

  const [attributeKey] = bestCandidate;
  return `Improving ${attributeLabels[attributeKey]} should have the clearest impact on this category.`;
};

const rawCalibratedForValueKey = (
  category: ResolvedCategory,
  selections: AttributeSelectionInput,
  valueKey: AttributeValueKey
) =>
  adjustAverageForCalibration(
    adjustAverageForMentalSupport(
      weightedAverage(
        selections,
        category.weights,
        valueKey,
        getCategoryWeightEntries(category)
      ),
      category,
      selections,
      valueKey
    ),
    category,
    selections,
    valueKey
  );

type MentalTriple = { d: number; det: number; m: number };

const MENTAL_FRONTIER_CACHE = new Map<string, MentalTriple[]>();
const MONOTONIC_QUERY_CACHE = new Map<string, number>();

const getMentalRegimeWinners = (
  valueKey: AttributeValueKey,
  dMax: number,
  detMax: number,
  mMax: number
): MentalTriple[] => {
  const cacheKey = `${valueKey}:${(dMax << 6) | (detMax << 3) | mMax}`;
  const cached = MENTAL_FRONTIER_CACHE.get(cacheKey);
  if (cached) return cached;

  const vals = LEVEL_VALUES_BY_KEY[valueKey];
  const bestByRegime = new Map<number, { sum: number; triples: MentalTriple[]; seen: Set<string> }>();

  for (let d = 0; d <= dMax; d++) {
    const vd = vals[d];
    const unsuitBit = d === 0 ? 64 : 0;
    for (let det = 0; det <= detMax; det++) {
      const vdet = vals[det];
      for (let m = 0; m <= mMax; m++) {
        const vm = vals[m];
        const sum = vd + vdet + vm;
        const ma = sum / 3;
        const regime =
          (ma <= 7 ? 1 : 128) |
          (ma >= 8 ? 2 : 0) |
          (ma >= 15 ? 4 : 0) |
          (ma >= 16 ? 8 : 0) |
          (ma >= 18 ? 16 : 0) |
          (d === 7 && det === 7 && m === 7 ? 32 : 0) |
          unsuitBit;

        const prev = bestByRegime.get(regime);
        if (!prev || sum > prev.sum) {
          const canon = det <= m ? `${d}:${det}:${m}` : `${d}:${m}:${det}`;
          bestByRegime.set(regime, {
            sum,
            triples: [{ d, det, m }],
            seen: new Set([canon])
          });
        } else if (sum === prev.sum) {
          // Keep distinct canonical max-sum triples so exact IEEE-754 tie behavior is preserved.
          const canon = det <= m ? `${d}:${det}:${m}` : `${d}:${m}:${det}`;
          if (!prev.seen.has(canon)) {
            prev.seen.add(canon);
            prev.triples.push({ d, det, m });
          }
        }
      }
    }
  }

  const out: MentalTriple[] = [];
  bestByRegime.forEach((entry) => {
    for (let i = 0; i < entry.triples.length; i++) {
      out.push(entry.triples[i]);
    }
  });

  MENTAL_FRONTIER_CACHE.set(cacheKey, out);
  return out;
};

const monotonicCalibratedForValueKey = (
  category: ResolvedCategory,
  selections: AttributeSelectionInput,
  valueKey: AttributeValueKey
) => {
  if (category.id !== "setPieces") {
    const pKey = category.keyAttributes[0];
    const sKey = category.keyAttributes[1];
    const pMax = pKey ? LEVEL_INDEX_BY_ID[resolveAttributeLevel(selections, pKey).id] : 3;
    const sMax = sKey ? LEVEL_INDEX_BY_ID[resolveAttributeLevel(selections, sKey).id] : 0;
    const dMax = LEVEL_INDEX_BY_ID[resolveAttributeLevel(selections, "discipline").id];
    const detMax = LEVEL_INDEX_BY_ID[resolveAttributeLevel(selections, "determination").id];
    const mMax = LEVEL_INDEX_BY_ID[resolveAttributeLevel(selections, "motivating").id];

    const queryKey = `${category.id}:${valueKey}:${pMax}:${sMax}:${dMax}:${detMax}:${mMax}`;
    const cached = MONOTONIC_QUERY_CACHE.get(queryKey);
    if (cached !== undefined) return cached;

    const mentalWinners = getMentalRegimeWinners(valueKey, dMax, detMax, mMax);
    const probe: AttributeSelectionInput = {};
    let best = -Infinity;

    for (let p = 0; p <= pMax; p++) {
      if (pKey) probe[pKey] = ORDERED_LEVEL_IDS[p];
      for (let s = 0; s <= sMax; s++) {
        if (sKey) probe[sKey] = ORDERED_LEVEL_IDS[s];
        for (let wi = 0; wi < mentalWinners.length; wi++) {
          const w = mentalWinners[wi];
          probe.discipline = ORDERED_LEVEL_IDS[w.d];
          probe.determination = ORDERED_LEVEL_IDS[w.det];
          probe.motivating = ORDERED_LEVEL_IDS[w.m];
          const val = rawCalibratedForValueKey(category, probe, valueKey);
          if (val > best) best = val;
        }
      }
    }

    if (MONOTONIC_QUERY_CACHE.size > 4096) MONOTONIC_QUERY_CACHE.clear();
    MONOTONIC_QUERY_CACHE.set(queryKey, best);
    return best;
  }

  // For setPieces, tacticalKnowledge, tactical & technical are already non-decreasing in rawCalibratedForValueKey;
  // evaluate exact transitive max over the 4 thresholded keys (setPieces, discipline, determination, motivating).
  const spMax = LEVEL_INDEX_BY_ID[resolveAttributeLevel(selections, "setPieces").id];
  const dMax = LEVEL_INDEX_BY_ID[resolveAttributeLevel(selections, "discipline").id];
  const detMax = LEVEL_INDEX_BY_ID[resolveAttributeLevel(selections, "determination").id];
  const mMax = LEVEL_INDEX_BY_ID[resolveAttributeLevel(selections, "motivating").id];
  const baseSel: AttributeSelectionInput = {
    tacticalKnowledge: resolveAttributeLevel(selections, "tacticalKnowledge").id,
    tactical: resolveAttributeLevel(selections, "tactical").id,
    technical: resolveAttributeLevel(selections, "technical").id
  };

  let best = -Infinity;
  for (let sp = 0; sp <= spMax; sp++) {
    baseSel.setPieces = ORDERED_LEVEL_IDS[sp];
    for (let d = 0; d <= dMax; d++) {
      baseSel.discipline = ORDERED_LEVEL_IDS[d];
      for (let det = 0; det <= detMax; det++) {
        baseSel.determination = ORDERED_LEVEL_IDS[det];
        for (let m = 0; m <= mMax; m++) {
          baseSel.motivating = ORDERED_LEVEL_IDS[m];
          const val = rawCalibratedForValueKey(category, baseSel, valueKey);
          if (val > best) best = val;
        }
      }
    }
  }
  return best;
};

export const calculateRating = (
  categoryId: TrainingCategoryId | string,
  selections: AttributeSelections | AttributeSelectionInput
): RatingResult => {
  const category = resolveCategory(categoryId);
  const calibratedAverage = monotonicCalibratedForValueKey(
    category,
    selections,
    "estimatedValue"
  );
  const calibratedMinAverage = monotonicCalibratedForValueKey(
    category,
    selections,
    "minValue"
  );
  const calibratedMaxAverage = monotonicCalibratedForValueKey(
    category,
    selections,
    "maxValue"
  );
  const score = scoreFromAverage(calibratedAverage);

  return {
    score: Math.round(score),
    stars: averageToStars(calibratedAverage),
    range: {
      minStars: averageToStars(calibratedMinAverage),
      maxStars: averageToStars(calibratedMaxAverage)
    },
    label: getRatingLabel(score),
    influentialAttributes: getInfluentialAttributes(category),
    improvementTip: getImprovementTip(selections, category)
  };
};

export type AssignmentRating = Omit<RatingResult, "label"> & {
  id: TrainingCategoryId;
  label: string;
  ratingLabel: RatingResult["label"];
  shortLabel: string;
  keyAttributes: InfluentialAttribute[];
};

export const calculateAssignmentRatings = (
  selections: AttributeSelections | AttributeSelectionInput
): AssignmentRating[] =>
  trainingCategories.map((category) => {
    const result = calculateRating(category.id, selections);
    const { label: ratingLabel, ...ratingFields } = result;
    const catWeights = getCategoryWeightEntries(category);

    return {
      ...ratingFields,
      id: category.id,
      label: category.label,
      ratingLabel,
      shortLabel: category.shortLabel,
      keyAttributes: category.keyAttributes.map((key) => ({
        key,
        label: attributeLabels[key],
        weight: catWeights.find(([attributeKey]) => attributeKey === key)?.[1] ?? 0
      }))
    };
  });

export const getRecommendedAssignments = (
  selections: AttributeSelections | AttributeSelectionInput,
  count = 3
) =>
  [...calculateAssignmentRatings(selections)]
    .sort((a, b) => b.stars - a.stars || b.score - a.score)
    .slice(0, count);
