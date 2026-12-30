// Verified FM27 (Data: 27.1 / db\2700) 8-Division Positional Benchmark Engine
// Pure deterministic module isolated from React UI components.
// Quartiles ([p25, p50, p75, p90]) derived from 162 clubs across 8 leagues
// (top 2 GKs + top 18 outfielders = 20-man first-team matchday squads per club;
// player counted in each position group where familiarity >= 15 Accomplished/Natural).

import type { PlayerPosGroup } from "./fm27PlayerRoles";

export type Fm27DivisionId =
  | "epl"
  | "laliga"
  | "seriea"
  | "bundesliga"
  | "ligue1"
  | "championship"
  | "superlig"
  | "leagueone";

export type BenchmarkCurrency = "GBP" | "EUR";

export type MoneyballSignal = "bargain_surplus" | "fair_value" | "wage_trap";

export interface DivisionPosQuartile {
  /** Verified db\2700 senior squad player-position sample size (accomplished/natural >= 15) */
  n: number;
  /** Current Ability (1–200) quartiles: [p25, p50, p75, p90] */
  ca: [number, number, number, number];
  /** Match-Engine Meta Score (1–100) quartiles: [p25, p50, p75, p90] */
  meta: [number, number, number, number];
  /** Weekly contract wage in GBP/wk quartiles: [p25, p50, p75, p90] */
  wageGbp: [number, number, number, number];
}

export interface Fm27DivisionBenchmarkDef {
  id: Fm27DivisionId;
  name: string;
  shortName: string;
  countryCode: string;
  clubs: number;
  positions: Record<PlayerPosGroup, DivisionPosQuartile>;
}

export interface DivisionBenchmarkResult {
  divisionId: Fm27DivisionId;
  divisionName: string;
  divisionShort: string;
  clubs: number;
  sampleSize: number;
  metaPercentile: number;
  caPercentile: number;
  percentileSpread: number;
  medianMeta: number;
  medianCa: number;
  medianWageGbp: number;
  fairWageForMetaGbp: number;
  expectedWageForCaGbp: number;
  metaTierLabel: string;
  moneyballSignal: MoneyballSignal;
  moneyballLabel: string;
  verdictText: string;
  hasCustomWage: boolean;
}

export const EUR_PER_GBP_RATE = 1.17;

export const FM27_DIVISION_BENCHMARKS: Fm27DivisionBenchmarkDef[] = [
  {
    id: "epl",
    name: "Premier League",
    shortName: "Premier League",
    countryCode: "ENG",
    clubs: 20,
    positions: {
      gk: { n: 40, ca: [134, 140, 146, 155], meta: [67, 70, 73, 78], wageGbp: [35000, 70000, 96250, 163000] },
      cb: { n: 90, ca: [138, 144, 150, 158], meta: [65, 68, 70, 73], wageGbp: [55000, 77500, 120000, 200000] },
      fb: { n: 100, ca: [138, 142, 148, 151], meta: [69, 71, 73, 74], wageGbp: [55000, 70000, 95000, 136500] },
      dm: { n: 91, ca: [136, 143, 150, 159], meta: [67, 69, 71, 73], wageGbp: [50000, 70000, 120000, 200000] },
      cm: { n: 122, ca: [137, 143, 151, 160], meta: [67, 69, 71, 73], wageGbp: [55000, 77500, 129500, 200000] },
      am: { n: 115, ca: [137, 144, 152, 159], meta: [67, 69, 72, 73], wageGbp: [51000, 95000, 137500, 200000] },
      w: { n: 139, ca: [134, 141, 148, 156], meta: [69, 70, 73, 74], wageGbp: [50000, 80000, 126500, 200000] },
      st: { n: 66, ca: [134, 140, 152, 158], meta: [65, 68, 70, 72], wageGbp: [50000, 80000, 147500, 210000] }
    }
  },
  {
    id: "laliga",
    name: "La Liga",
    shortName: "La Liga",
    countryCode: "ESP",
    clubs: 20,
    positions: {
      gk: { n: 39, ca: [121, 137, 145, 154], meta: [65, 69, 72, 76], wageGbp: [8590, 18533, 75594, 230650] },
      cb: { n: 97, ca: [128, 134, 144, 151], meta: [62, 64, 66, 68], wageGbp: [13990, 37830, 108238, 202731] },
      fb: { n: 93, ca: [127, 137, 145, 154], meta: [67, 70, 71, 74], wageGbp: [12622, 42951, 109956, 194212] },
      dm: { n: 84, ca: [130, 138, 149, 156], meta: [65, 67, 69, 71], wageGbp: [14826, 60132, 154625, 274890] },
      cm: { n: 98, ca: [128, 138, 148, 159], meta: [65, 67, 69, 71], wageGbp: [14268, 32949, 137445, 250837] },
      am: { n: 86, ca: [130, 138, 146, 160], meta: [65, 67, 69, 71], wageGbp: [13711, 30066, 122841, 206167] },
      w: { n: 130, ca: [130, 137, 146, 159], meta: [67, 69, 71, 73], wageGbp: [14054, 36541, 191164, 279185] },
      st: { n: 72, ca: [132, 135, 145, 150], meta: [63, 66, 68, 70], wageGbp: [13711, 32949, 78913, 213039] }
    }
  },
  {
    id: "seriea",
    name: "Serie A",
    shortName: "Serie A",
    countryCode: "ITA",
    clubs: 20,
    positions: {
      gk: { n: 40, ca: [122, 127, 142, 145], meta: [65, 67, 72, 76], wageGbp: [9912, 18336, 36673, 72918] },
      cb: { n: 94, ca: [128, 136, 145, 151], meta: [63, 66, 69, 72], wageGbp: [13711, 27587, 53028, 94196] },
      fb: { n: 94, ca: [125, 133, 143, 148], meta: [67, 69, 71, 73], wageGbp: [13463, 24944, 56538, 83917] },
      dm: { n: 90, ca: [128, 135, 146, 152], meta: [66, 67, 69, 72], wageGbp: [15363, 30561, 61123, 91850] },
      cm: { n: 117, ca: [126, 134, 146, 154], meta: [66, 67, 69, 71], wageGbp: [15363, 30561, 59016, 102431] },
      am: { n: 105, ca: [128, 136, 144, 152], meta: [66, 68, 71, 72], wageGbp: [18336, 37416, 62982, 107048] },
      w: { n: 126, ca: [127, 136, 144, 150], meta: [68, 69, 71, 73], wageGbp: [18006, 36673, 61123, 101679] },
      st: { n: 78, ca: [125, 135, 144, 153], meta: [65, 66, 69, 72], wageGbp: [15363, 39812, 77188, 122412] }
    }
  },
  {
    id: "bundesliga",
    name: "Bundesliga",
    shortName: "Bundesliga",
    countryCode: "GER",
    clubs: 18,
    positions: {
      gk: { n: 36, ca: [123, 132, 138, 142], meta: [65, 68, 71, 74], wageGbp: [13797, 24711, 41186, 70016] },
      cb: { n: 91, ca: [128, 132, 140, 148], meta: [65, 67, 69, 71], wageGbp: [16474, 24711, 47776, 98847] },
      fb: { n: 108, ca: [128, 132, 140, 148], meta: [68, 69, 71, 72], wageGbp: [19769, 26359, 58526, 98847] },
      dm: { n: 94, ca: [125, 132, 138, 146], meta: [65, 67, 69, 70], wageGbp: [16474, 28418, 49423, 96748] },
      cm: { n: 111, ca: [126, 134, 140, 148], meta: [65, 67, 68, 70], wageGbp: [19769, 29654, 53542, 98847] },
      am: { n: 117, ca: [125, 132, 140, 148], meta: [65, 67, 69, 71], wageGbp: [19769, 29654, 57660, 98847] },
      w: { n: 109, ca: [126, 132, 140, 147], meta: [67, 69, 70, 72], wageGbp: [19769, 29654, 57660, 90857] },
      st: { n: 62, ca: [125, 132, 140, 146], meta: [64, 66, 69, 72], wageGbp: [19769, 27182, 49423, 98023] }
    }
  },
  {
    id: "ligue1",
    name: "Ligue 1",
    shortName: "Ligue 1",
    countryCode: "FRA",
    clubs: 18,
    positions: {
      gk: { n: 36, ca: [109, 122, 135, 140], meta: [61, 64, 70, 72], wageGbp: [10572, 15033, 30066, 48883] },
      cb: { n: 89, ca: [118, 128, 133, 139], meta: [62, 64, 66, 69], wageGbp: [12059, 20980, 36013, 77511] },
      fb: { n: 87, ca: [117, 123, 132, 139], meta: [65, 68, 70, 71], wageGbp: [10572, 16520, 36013, 69152] },
      dm: { n: 91, ca: [119, 129, 135, 141], meta: [64, 66, 68, 69], wageGbp: [12059, 20980, 48073, 90033] },
      cm: { n: 98, ca: [120, 128, 136, 141], meta: [63, 66, 68, 69], wageGbp: [12059, 20980, 48073, 90033] },
      am: { n: 75, ca: [120, 130, 138, 142], meta: [63, 66, 68, 69], wageGbp: [13546, 22467, 48073, 82897] },
      w: { n: 109, ca: [118, 126, 134, 140], meta: [65, 67, 69, 71], wageGbp: [11316, 22467, 45099, 74570] },
      st: { n: 56, ca: [120, 126, 137, 143], meta: [62, 65, 67, 69], wageGbp: [18007, 30066, 47411, 75165] }
    }
  },
  {
    id: "championship",
    name: "EFL Championship",
    shortName: "Championship",
    countryCode: "ENG",
    clubs: 24,
    positions: {
      gk: { n: 48, ca: [110, 118, 125, 131], meta: [61, 65, 68, 69], wageGbp: [7375, 10000, 17625, 30000] },
      cb: { n: 123, ca: [115, 119, 126, 129], meta: [58, 61, 64, 67], wageGbp: [10000, 12500, 20000, 30000] },
      fb: { n: 126, ca: [115, 120, 125, 129], meta: [64, 66, 68, 69], wageGbp: [8125, 12000, 20000, 25000] },
      dm: { n: 99, ca: [117, 120, 126, 129], meta: [61, 64, 66, 67], wageGbp: [10000, 15000, 20000, 25600] },
      cm: { n: 134, ca: [116, 120, 125, 129], meta: [61, 63, 65, 66], wageGbp: [10000, 13375, 20000, 25000] },
      am: { n: 113, ca: [116, 120, 125, 129], meta: [62, 64, 66, 67], wageGbp: [10000, 14000, 20000, 25000] },
      w: { n: 139, ca: [116, 121, 125, 129], meta: [64, 66, 68, 69], wageGbp: [8000, 12000, 20000, 25400] },
      st: { n: 89, ca: [116, 120, 124, 130], meta: [61, 63, 66, 68], wageGbp: [10000, 12500, 20000, 31000] }
    }
  },
  {
    id: "superlig",
    name: "Trendyol Süper Lig",
    shortName: "Süper Lig",
    countryCode: "TUR",
    clubs: 18,
    positions: {
      gk: { n: 34, ca: [105, 110, 120, 125], meta: [59, 62, 66, 69], wageGbp: [7215, 11342, 40446, 107056] },
      cb: { n: 80, ca: [105, 115, 125, 135], meta: [57, 60, 64, 66], wageGbp: [7425, 13307, 39300, 79442] },
      fb: { n: 75, ca: [105, 115, 120, 130], meta: [63, 65, 66, 70], wageGbp: [6861, 12183, 26328, 48320] },
      dm: { n: 67, ca: [110, 115, 128, 137], meta: [60, 62, 65, 68], wageGbp: [9878, 14454, 61949, 101183] },
      cm: { n: 92, ca: [110, 115, 125, 135], meta: [60, 62, 64, 66], wageGbp: [10308, 19769, 44741, 90859] },
      am: { n: 74, ca: [115, 120, 125, 137], meta: [61, 62, 65, 67], wageGbp: [19981, 28249, 51603, 112541] },
      w: { n: 116, ca: [110, 115, 125, 130], meta: [63, 65, 67, 69], wageGbp: [11532, 21417, 41299, 127136] },
      st: { n: 68, ca: [110, 120, 128, 142], meta: [60, 63, 66, 70], wageGbp: [12885, 28007, 52542, 148492] }
    }
  },
  {
    id: "leagueone",
    name: "EFL League One",
    shortName: "League One",
    countryCode: "ENG",
    clubs: 24,
    positions: {
      gk: { n: 46, ca: [84, 95, 105, 112], meta: [56, 59, 62, 65], wageGbp: [1462, 2875, 4375, 6500] },
      cb: { n: 124, ca: [99, 104, 109, 115], meta: [55, 57, 60, 63], wageGbp: [2788, 4000, 6500, 8000] },
      fb: { n: 138, ca: [97, 102, 108, 113], meta: [59, 62, 64, 65], wageGbp: [3000, 4000, 5000, 7500] },
      dm: { n: 115, ca: [100, 106, 111, 117], meta: [57, 59, 62, 63], wageGbp: [3000, 4200, 6500, 9000] },
      cm: { n: 133, ca: [100, 107, 112, 117], meta: [58, 60, 61, 63], wageGbp: [3000, 4000, 6500, 10000] },
      am: { n: 109, ca: [100, 105, 110, 116], meta: [58, 60, 62, 63], wageGbp: [3000, 4000, 7000, 10100] },
      w: { n: 121, ca: [97, 104, 109, 115], meta: [60, 62, 64, 66], wageGbp: [3000, 4000, 6000, 9000] },
      st: { n: 92, ca: [96, 104, 108, 113], meta: [56, 58, 61, 63], wageGbp: [3000, 5000, 6125, 10000] }
    }
  }
];

const DIVISION_BY_ID: Record<Fm27DivisionId, Fm27DivisionBenchmarkDef> = FM27_DIVISION_BENCHMARKS.reduce(
  (acc, div) => {
    acc[div.id] = div;
    return acc;
  },
  {} as Record<Fm27DivisionId, Fm27DivisionBenchmarkDef>
);

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

export function interpolatePercentile(
  value: number,
  q: [number, number, number, number],
  lowSpan: number,
  highSpan: number
): number {
  const anchors: [number, number][] = [
    [q[0] - lowSpan, 5],
    [q[0], 25],
    [q[1], 50],
    [q[2], 75],
    [q[3], 90],
    [q[3] + highSpan, 99]
  ];

  if (value <= anchors[0][0]) return 1;
  for (let i = 1; i < anchors.length; i++) {
    const [x0, y0] = anchors[i - 1];
    const [x1, y1] = anchors[i];
    if (value <= x1) {
      const segSpan = Math.max(1, x1 - x0);
      const t = (value - x0) / segSpan;
      return clamp(Math.round(y0 + t * (y1 - y0)), 1, 99);
    }
  }
  return 99;
}

export function interpolateWageAtPercentile(
  pct: number,
  wageQ: [number, number, number, number]
): number {
  const p = clamp(pct, 1, 99);
  const anchors: [number, number][] = [
    [5, Math.round(wageQ[0] * 0.55)],
    [25, wageQ[0]],
    [50, wageQ[1]],
    [75, wageQ[2]],
    [90, wageQ[3]],
    [99, Math.round(wageQ[3] * 1.45)]
  ];

  if (p <= anchors[0][0]) {
    return Math.max(0, Math.round((anchors[0][1] * p) / 5));
  }
  for (let i = 1; i < anchors.length; i++) {
    const [p0, w0] = anchors[i - 1];
    const [p1, w1] = anchors[i];
    if (p <= p1) {
      const t = (p - p0) / Math.max(1, p1 - p0);
      return Math.max(0, Math.round(w0 + t * (w1 - w0)));
    }
  }
  return Math.max(0, anchors[anchors.length - 1][1]);
}

export function formatBenchmarkWage(
  wageGbp: number,
  currency: BenchmarkCurrency = "GBP"
): string {
  const sym = currency === "EUR" ? "€" : "£";
  const rate = currency === "EUR" ? EUR_PER_GBP_RATE : 1;
  const v = Math.max(0, wageGbp) * rate;
  if (v >= 10000) return `${sym}${Math.round(v / 1000)}k/wk`;
  if (v >= 1000) {
    const formatted = (Math.round(v / 100) / 10).toFixed(1).replace(/\.0$/, "");
    return `${sym}${formatted}k/wk`;
  }
  return `${sym}${Math.round(v / 50) * 50}/wk`;
}

export function formatOrdinalPercentile(pct: number): string {
  const n = clamp(Math.round(pct), 1, 99);
  const mod100 = n % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${n}th`;
  const mod10 = n % 10;
  if (mod10 === 1) return `${n}st`;
  if (mod10 === 2) return `${n}nd`;
  if (mod10 === 3) return `${n}rd`;
  return `${n}th`;
}

export function evaluateDivisionBenchmark(params: {
  divisionId: Fm27DivisionId;
  pos: PlayerPosGroup;
  metaScore100: number;
  estimatedCa: number;
  weeklyWageGbp?: number | null;
}): DivisionBenchmarkResult {
  const div = DIVISION_BY_ID[params.divisionId] ?? FM27_DIVISION_BENCHMARKS[0];
  const cell = div.positions[params.pos] ?? div.positions.st;

  const metaPercentile = interpolatePercentile(params.metaScore100, cell.meta, 10, 8);
  const caPercentile = interpolatePercentile(params.estimatedCa, cell.ca, 18, 18);
  const percentileSpread = metaPercentile - caPercentile;

  const medianMeta = cell.meta[1];
  const medianCa = cell.ca[1];
  const medianWageGbp = cell.wageGbp[1];
  const fairWageForMetaGbp = interpolateWageAtPercentile(metaPercentile, cell.wageGbp);
  const expectedWageForCaGbp = interpolateWageAtPercentile(caPercentile, cell.wageGbp);

  let metaTierLabel = "Below Division Level";
  if (metaPercentile >= 85) metaTierLabel = "Division Elite";
  else if (metaPercentile >= 65) metaTierLabel = "Top-Half Starter";
  else if (metaPercentile >= 40) metaTierLabel = "First-Team Rotation";
  else if (metaPercentile >= 20) metaTierLabel = "Squad / Backup";

  const customWage =
    typeof params.weeklyWageGbp === "number" &&
    Number.isFinite(params.weeklyWageGbp) &&
    params.weeklyWageGbp > 0
      ? params.weeklyWageGbp
      : null;

  let moneyballSignal: MoneyballSignal = "fair_value";
  let moneyballLabel = "Fair Market Tier";
  let verdictText = `Pitch output (${formatOrdinalPercentile(metaPercentile)} %ile) aligns closely with ${div.shortName} CA & wage cost (${formatOrdinalPercentile(caPercentile)} %ile).`;

  if (customWage !== null) {
    const wageRatio = customWage / Math.max(250, fairWageForMetaGbp);
    if (metaPercentile >= 45 && wageRatio <= 0.72) {
      moneyballSignal = "bargain_surplus";
      moneyballLabel = "Wage Bargain";
      verdictText = `Contract demand sits ${Math.round((1 - wageRatio) * 100)}% below typical ${div.shortName} pay for ${formatOrdinalPercentile(metaPercentile)} %ile pitch output.`;
    } else if (wageRatio >= 1.45 || (metaPercentile < 25 && customWage > medianWageGbp)) {
      moneyballSignal = "wage_trap";
      moneyballLabel = "Overpaid Risk";
      const pctAbove = Math.round((wageRatio - 1) * 100);
      verdictText =
        pctAbove > 0
          ? `Wage demand sits ${pctAbove}% above typical ${div.shortName} pay for ${formatOrdinalPercentile(metaPercentile)} %ile pitch output.`
          : `Wage exceeds the ${div.shortName} median for below-average pitch output (${formatOrdinalPercentile(metaPercentile)} %ile).`;
    } else {
      moneyballSignal = "fair_value";
      moneyballLabel = "Fair Wage Ask";
      verdictText = `Wage demand falls within the normal ${div.shortName} band for ${formatOrdinalPercentile(metaPercentile)} %ile pitch output.`;
    }
  } else {
    if (metaPercentile >= 45 && percentileSpread >= 15) {
      moneyballSignal = "bargain_surplus";
      moneyballLabel = "Moneyball Surplus";
      verdictText = `Delivers ${formatOrdinalPercentile(metaPercentile)} %ile ${div.shortName} pitch output on a ${formatOrdinalPercentile(caPercentile)} %ile CA wage tier (+${percentileSpread} pts edge).`;
    } else if (percentileSpread <= -18) {
      moneyballSignal = "wage_trap";
      moneyballLabel = "CA / Wage Drain";
      verdictText = `Carries ${formatOrdinalPercentile(caPercentile)} %ile ${div.shortName} CA/wage cost while delivering only ${formatOrdinalPercentile(metaPercentile)} %ile pitch output (${percentileSpread} pts).`;
    }
  }

  return {
    divisionId: div.id,
    divisionName: div.name,
    divisionShort: div.shortName,
    clubs: div.clubs,
    sampleSize: cell.n,
    metaPercentile,
    caPercentile,
    percentileSpread,
    medianMeta,
    medianCa,
    medianWageGbp,
    fairWageForMetaGbp,
    expectedWageForCaGbp,
    metaTierLabel,
    moneyballSignal,
    moneyballLabel,
    verdictText,
    hasCustomWage: customWage !== null
  };
}
