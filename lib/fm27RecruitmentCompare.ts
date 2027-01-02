// Pure deterministic helper for FM27 recruitment league benchmarking, EUR/annual
// wage threshold filtering, honest CA calculator handoff links, and A vs B comparisons.
// Relative imports only so scripts/audit-site.mjs loads this module directly.

import { attributeLevels } from "./attributeLevels";
import {
  EUR_PER_GBP_RATE,
  FM27_DIVISION_BENCHMARKS,
  type BenchmarkCurrency,
  type Fm27DivisionId
} from "./fm27LeagueBenchmarks";
import type { PlayerPosGroup } from "./fm27PlayerRoles";
import type {
  Fm27BackroomRecord,
  Fm27FreeAgentRecord,
  Fm27WonderkidRecord,
  PlayerPosSlot
} from "./fm27RecruitmentData";

export type RecruitmentCaTier = "p90_elite" | "above_median" | "rotation" | "developing";
export type RecruitmentWageSignal = "bargain_surplus" | "fair_value" | "wage_trap" | "unlisted";

export interface RecruitmentBenchmarkResult {
  divisionId: Fm27DivisionId;
  divisionShort: string;
  posGroup: PlayerPosGroup;
  caTier: RecruitmentCaTier;
  caTierLabel: string;
  shortBadge: string;
  beatsMedianCa: boolean;
  medianCa: number;
  medianWageK: number;
  wageSignal: RecruitmentWageSignal;
  wageSignalLabel: string;
}

export interface RecruitmentCompareRow {
  label: string;
  valA: string;
  valB: string;
  winner: "a" | "b" | "tie" | "none";
}

const BAND_RANK = new Map<string, number>(
  attributeLevels.map((lvl, idx) => [lvl.label.toLowerCase(), idx])
);

const DIV_SHORT_MAP: Record<Fm27DivisionId, string> = {
  epl: "EPL",
  laliga: "La Liga",
  seriea: "Serie A",
  bundesliga: "Bundesliga",
  ligue1: "Ligue 1",
  championship: "Champ.",
  superlig: "Süper Lig",
  leagueone: "L1"
};

export function resolveBenchmarkPosGroup(
  posStr: string,
  posSlot: PlayerPosSlot
): PlayerPosGroup {
  if (posSlot === "GK") return "gk";
  if (posSlot === "CB") return "cb";
  if (posSlot === "FB") return "fb";
  if (posSlot === "ST") return "st";
  const primaryToken = (posStr.toUpperCase().split(",")[0] ?? "").trim();
  if (posSlot === "DM_CM") {
    return primaryToken.startsWith("DM") ? "dm" : "cm";
  }
  // AM_W
  return primaryToken.startsWith("AM (C)") ? "am" : "w";
}

export function evaluateRecruitmentBenchmark(params: {
  ca: number;
  posStr: string;
  posSlot: PlayerPosSlot;
  wageK?: number;
  estWageMinK?: number;
  estWageMaxK?: number;
  isFreeClub: boolean;
  divisionId: Fm27DivisionId;
}): RecruitmentBenchmarkResult {
  const div =
    FM27_DIVISION_BENCHMARKS.find((d) => d.id === params.divisionId) ??
    FM27_DIVISION_BENCHMARKS[0];
  const posGroup = resolveBenchmarkPosGroup(params.posStr, params.posSlot);
  const q = div.positions[posGroup];
  const [p25, p50, p75, p90] = q.ca;
  const [, w50, w75] = q.wageGbp;
  const shortDiv = DIV_SHORT_MAP[div.id];

  let caTier: RecruitmentCaTier;
  let caTierLabel: string;
  let shortBadge: string;
  if (params.ca >= p90) {
    caTier = "p90_elite";
    caTierLabel = `Top 10% CA (${div.shortName})`;
    shortBadge = `Top 10% ${shortDiv}`;
  } else if (params.ca >= p50) {
    caTier = "above_median";
    caTierLabel = `≥ Median CA (${div.shortName})`;
    shortBadge = `≥ ${shortDiv} Med`;
  } else if (params.ca >= p25) {
    caTier = "rotation";
    caTierLabel = `p25–p50 CA (${div.shortName})`;
    shortBadge = `p25–50 ${shortDiv}`;
  } else {
    caTier = "developing";
    caTierLabel = `< p25 Youth / Dev (${div.shortName})`;
    shortBadge = `< p25 ${shortDiv}`;
  }

  let effWageGbp: number | null = null;
  if (params.isFreeClub && params.estWageMinK && params.estWageMaxK) {
    effWageGbp = ((params.estWageMinK + params.estWageMaxK) / 2) * 1000;
  } else if (typeof params.wageK === "number" && params.wageK > 0) {
    effWageGbp = params.wageK * 1000;
  }

  let wageSignal: RecruitmentWageSignal = "unlisted";
  let wageSignalLabel = "Wage unlisted";
  if (effWageGbp !== null) {
    if ((params.ca >= p50 && effWageGbp <= w50 * 0.85) || (params.ca >= p75 && effWageGbp <= w50 * 1.1)) {
      wageSignal = "bargain_surplus";
      wageSignalLabel = "Below median wage for CA";
    } else if ((params.ca < p25 && effWageGbp > w50) || (effWageGbp > w75 && params.ca < p50)) {
      wageSignal = "wage_trap";
      wageSignalLabel = "High wage vs CA tier";
    } else {
      wageSignal = "fair_value";
      wageSignalLabel = "In line with division wage";
    }
  }

  return {
    divisionId: div.id,
    divisionShort: shortDiv,
    posGroup,
    caTier,
    caTierLabel,
    shortBadge,
    beatsMedianCa: params.ca >= p50,
    medianCa: p50,
    medianWageK: Math.round((w50 / 1000) * 10) / 10,
    wageSignal,
    wageSignalLabel
  };
}

export function matchesLowWageFilter(
  p: Pick<Fm27FreeAgentRecord, "club" | "wageK" | "estWageMaxK">,
  curr: BenchmarkCurrency,
  period: "wk" | "yr"
): boolean {
  const thresholdGbpK =
    period === "yr"
      ? curr === "EUR"
        ? 1500 / 52 / EUR_PER_GBP_RATE
        : 1300 / 52
      : curr === "EUR"
        ? 30 / EUR_PER_GBP_RATE
        : 25;

  if (p.club === "Free Agent") {
    return (p.estWageMaxK ?? 999) <= thresholdGbpK;
  }
  return p.wageK > 0 && p.wageK <= thresholdGbpK;
}

export function buildRecruitmentCaHandoffHref(
  p: {
    name: string;
    pos: string;
    posSlot: PlayerPosSlot;
    foot: "Right" | "Left" | "Either";
    wageK: number;
    estWageMinK?: number;
    estWageMaxK?: number;
    club: string;
  },
  div?: Fm27DivisionId | "off"
): string {
  const posGroup = resolveBenchmarkPosGroup(p.pos, p.posSlot);
  const params = new URLSearchParams();
  params.set("pos", posGroup);
  params.set("name", p.name);
  if (p.foot === "Either") {
    params.set("wf", "18");
  }
  if (div && div !== "off" && div !== "epl") {
    params.set("div", div);
  }
  let wageGbpK = 0;
  if (p.club === "Free Agent" && p.estWageMinK && p.estWageMaxK) {
    wageGbpK = Math.round(((p.estWageMinK + p.estWageMaxK) / 2) * 10) / 10;
  } else if (p.wageK > 0) {
    wageGbpK = Math.round(p.wageK * 10) / 10;
  }
  if (wageGbpK > 0) {
    params.set("wage", String(wageGbpK));
  }
  return `/fm27-ca-calculator?${params.toString()}`;
}

export function compareWonderkids(
  a: Fm27WonderkidRecord,
  b: Fm27WonderkidRecord,
  div: Fm27DivisionId
): RecruitmentCompareRow[] {
  const ba = evaluateRecruitmentBenchmark({
    ca: a.ca,
    posStr: a.pos,
    posSlot: a.posSlot,
    wageK: a.wageK,
    isFreeClub: a.club === "Free Agent",
    divisionId: div
  });
  const bb = evaluateRecruitmentBenchmark({
    ca: b.ca,
    posStr: b.pos,
    posSlot: b.posSlot,
    wageK: b.wageK,
    isFreeClub: b.club === "Free Agent",
    divisionId: div
  });
  const feeMidA = a.club === "Free Agent" ? 0 : (a.askMinM + a.askMaxM) / 2;
  const feeMidB = b.club === "Free Agent" ? 0 : (b.askMinM + b.askMaxM) / 2;
  const fmtFee = (p: Fm27WonderkidRecord) =>
    p.club === "Free Agent" || p.askMaxM <= 0
      ? "£0 Free"
      : `£${p.askMinM.toFixed(1).replace(/\.0$/, "")}M–£${p.askMaxM.toFixed(1).replace(/\.0$/, "")}M`;
  const fmtWage = (p: Fm27WonderkidRecord) =>
    p.club === "Free Agent" ? "Free Agent" : p.wageK > 0 ? `£${p.wageK}k/wk` : "Unlisted";

  return [
    {
      label: "Age",
      valA: `${a.age} yrs`,
      valB: `${b.age} yrs`,
      winner: a.age < b.age ? "a" : b.age < a.age ? "b" : "tie"
    },
    {
      label: "Position / Foot",
      valA: `${a.pos} · ${a.foot}`,
      valB: `${b.pos} · ${b.foot}`,
      winner: "none"
    },
    {
      label: "Current Ability (CA)",
      valA: String(a.ca),
      valB: String(b.ca),
      winner: a.ca > b.ca ? "a" : b.ca > a.ca ? "b" : "tie"
    },
    {
      label: "Potential Ability (PA)",
      valA: a.pa,
      valB: b.pa,
      winner: a.paCeiling > b.paCeiling ? "a" : b.paCeiling > a.paCeiling ? "b" : a.paSort > b.paSort ? "a" : b.paSort > a.paSort ? "b" : "tie"
    },
    {
      label: `${ba.divisionShort} CA Benchmark`,
      valA: `${ba.shortBadge} (Med ${ba.medianCa})`,
      valB: `${bb.shortBadge} (Med ${bb.medianCa})`,
      winner: "none"
    },
    {
      label: "Est. Transfer Fee",
      valA: fmtFee(a),
      valB: fmtFee(b),
      winner: feeMidA < feeMidB ? "a" : feeMidB < feeMidA ? "b" : "tie"
    },
    {
      label: "Weekly Wage",
      valA: fmtWage(a),
      valB: fmtWage(b),
      winner: a.wageK > 0 && b.wageK > 0 ? (a.wageK < b.wageK ? "a" : b.wageK < a.wageK ? "b" : "tie") : "none"
    },
    {
      label: "Best FM27 Role",
      valA: a.roleFit,
      valB: b.roleFit,
      winner: "none"
    }
  ];
}

export function compareFreeAgents(
  a: Fm27FreeAgentRecord,
  b: Fm27FreeAgentRecord,
  div: Fm27DivisionId
): RecruitmentCompareRow[] {
  const ba = evaluateRecruitmentBenchmark({
    ca: a.ca,
    posStr: a.pos,
    posSlot: a.posSlot,
    wageK: a.wageK,
    estWageMinK: a.estWageMinK,
    estWageMaxK: a.estWageMaxK,
    isFreeClub: a.club === "Free Agent",
    divisionId: div
  });
  const bb = evaluateRecruitmentBenchmark({
    ca: b.ca,
    posStr: b.pos,
    posSlot: b.posSlot,
    wageK: b.wageK,
    estWageMinK: b.estWageMinK,
    estWageMaxK: b.estWageMaxK,
    isFreeClub: b.club === "Free Agent",
    divisionId: div
  });
  const wageNum = (p: Fm27FreeAgentRecord): number | null => {
    if (p.club === "Free Agent" && p.estWageMinK && p.estWageMaxK) {
      return (p.estWageMinK + p.estWageMaxK) / 2;
    }
    return p.wageK > 0 ? p.wageK : null;
  };
  const fmtWage = (p: Fm27FreeAgentRecord) => {
    if (p.club === "Free Agent" && p.estWageMinK && p.estWageMaxK) {
      return `~£${p.estWageMinK}k–${p.estWageMaxK}k/wk`;
    }
    return p.wageK > 0 ? `£${p.wageK}k/wk` : "Negotiable";
  };
  const wa = wageNum(a);
  const wb = wageNum(b);

  return [
    {
      label: "Age",
      valA: `${a.age} yrs`,
      valB: `${b.age} yrs`,
      winner: a.age < b.age ? "a" : b.age < a.age ? "b" : "tie"
    },
    {
      label: "Club / Window",
      valA: a.club === "Free Agent" ? "Free Now" : `${a.club} (${a.expiryLabel})`,
      valB: b.club === "Free Agent" ? "Free Now" : `${b.club} (${b.expiryLabel})`,
      winner: "none"
    },
    {
      label: "Current Ability (CA)",
      valA: String(a.ca),
      valB: String(b.ca),
      winner: a.ca > b.ca ? "a" : b.ca > a.ca ? "b" : "tie"
    },
    {
      label: "Potential Ability (PA)",
      valA: a.pa,
      valB: b.pa,
      winner: a.paCeiling > b.paCeiling ? "a" : b.paCeiling > a.paCeiling ? "b" : "tie"
    },
    {
      label: `${ba.divisionShort} CA Benchmark`,
      valA: `${ba.shortBadge} (Med ${ba.medianCa})`,
      valB: `${bb.shortBadge} (Med ${bb.medianCa})`,
      winner: "none"
    },
    {
      label: "Est. / Club Wage",
      valA: fmtWage(a),
      valB: fmtWage(b),
      winner: wa !== null && wb !== null ? (wa < wb ? "a" : wb < wa ? "b" : "tie") : "none"
    },
    {
      label: "Wage Signal",
      valA: ba.wageSignalLabel,
      valB: bb.wageSignalLabel,
      winner: "none"
    },
    {
      label: "Best FM27 Role",
      valA: a.roleFit,
      valB: b.roleFit,
      winner: "none"
    }
  ];
}

export function compareBackroomStaff(
  a: Fm27BackroomRecord,
  b: Fm27BackroomRecord
): RecruitmentCompareRow[] {
  const bandKeys: string[] = [];
  const seen = new Set<string>();
  for (const kb of [...a.keyBands, ...b.keyBands]) {
    if (!seen.has(kb.shortLabel)) {
      seen.add(kb.shortLabel);
      bandKeys.push(kb.shortLabel);
    }
  }

  const rows: RecruitmentCompareRow[] = [
    {
      label: "Role & Club",
      valA: `${a.roleLabel} · ${a.isFree ? "Free Agent" : a.club}`,
      valB: `${b.roleLabel} · ${b.isFree ? "Free Agent" : b.club}`,
      winner: a.isFree !== b.isFree ? (a.isFree ? "a" : "b") : "none"
    },
    {
      label: "Age",
      valA: `${a.age} yrs`,
      valB: `${b.age} yrs`,
      winner: a.age < b.age ? "a" : b.age < a.age ? "b" : "tie"
    },
    {
      label: "Stature Fit",
      valA: a.repAccess,
      valB: b.repAccess,
      winner: "none"
    }
  ];

  if (a.personality || b.personality) {
    rows.push({
      label: "Personality",
      valA: a.personality ?? "—",
      valB: b.personality ?? "—",
      winner: "none"
    });
  }

  for (const keyLbl of bandKeys) {
    const ba = a.keyBands.find((k) => k.shortLabel === keyLbl)?.band ?? null;
    const bb = b.keyBands.find((k) => k.shortLabel === keyLbl)?.band ?? null;
    const ra = ba ? BAND_RANK.get(ba.toLowerCase()) ?? -1 : -1;
    const rb = bb ? BAND_RANK.get(bb.toLowerCase()) ?? -1 : -1;
    rows.push({
      label: keyLbl,
      valA: ba ?? "—",
      valB: bb ?? "—",
      winner: ra >= 0 && rb >= 0 ? (ra > rb ? "a" : rb > ra ? "b" : "tie") : "none"
    });
  }

  return rows;
}
