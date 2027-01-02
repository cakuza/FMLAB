// Pure deterministic module for FM27 shareable shortlist URL encoding/decoding,
// transfer-fee & wage budget rollup against 34 club caps, and RFC-4180 CSV export.
// Relative imports only so scripts/audit-site.mjs loads this module directly.

import { FM27_SAVE_CLUBS } from "./fm27ClubPlannerData";
import { EUR_PER_GBP_RATE, type BenchmarkCurrency } from "./fm27LeagueBenchmarks";
import {
  FM27_BACKROOM_STAFF,
  FM27_FREE_AGENTS,
  FM27_WONDERKIDS
} from "./fm27RecruitmentData";
import { FM27_RAW_PAYLOAD } from "./fm27StaffData";

export interface ShortlistPlanParsed {
  isSharedPlan: boolean;
  coachIds: string[];
  recIds: string[];
  clubId: string | null;
}

export interface ShortlistBudgetSummary {
  totalTargets: number;
  coachCount: number;
  wonderkidCount: number;
  freeAgentCount: number;
  backroomCount: number;
  feeMinM: number;
  feeMaxM: number;
  wageMinK: number;
  wageMaxK: number;
  unlistedWageCount: number;
  clubId: string | null;
  clubName: string | null;
  clubBudgetM: number | null;
  headroomMinM: number | null;
  headroomMaxM: number | null;
  withinTransferBudget: boolean | null;
}

const VALID_COACH_IDS = new Set<string>([
  ...FM27_RAW_PAYLOAD.coaches.map((c) => c.id),
  ...FM27_RAW_PAYLOAD.extraIcons.map((x) => x.id)
]);

const VALID_REC_IDS = new Set<string>([
  ...FM27_WONDERKIDS.map((x) => x.id),
  ...FM27_FREE_AGENTS.map((x) => x.id),
  ...FM27_BACKROOM_STAFF.map((x) => x.id)
]);

const COACH_BY_ID = new Map(
  FM27_RAW_PAYLOAD.coaches.map((c) => [
    c.id,
    {
      name: c.n,
      age: c.a,
      nat: c.na,
      club: c.c,
      isFree: c.c === "Free Agent",
      wageK: c.w,
      maxStars: Math.max(...Object.values(c.r)),
      roleLabel: "Coach / Staff"
    }
  ])
);
for (const x of FM27_RAW_PAYLOAD.extraIcons) {
  if (!COACH_BY_ID.has(x.id)) {
    COACH_BY_ID.set(x.id, {
      name: x.n,
      age: x.a,
      nat: x.na,
      club: x.c,
      isFree: x.c === "Free Agent",
      wageK: x.w,
      maxStars: x.ms,
      roleLabel: x.job
    });
  }
}

const WK_BY_ID = new Map(FM27_WONDERKIDS.map((x) => [x.id, x]));
const FA_BY_ID = new Map(FM27_FREE_AGENTS.map((x) => [x.id, x]));
const BR_BY_ID = new Map(FM27_BACKROOM_STAFF.map((x) => [x.id, x]));
const CLUB_BY_ID = new Map(FM27_SAVE_CLUBS.map((c) => [c.id, c]));

const MAX_SHARED_ITEMS = 60;

function dedupeFilter(ids: string[], validSet: Set<string>, limit: number): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of ids) {
    const id = raw.trim();
    if (!id || seen.has(id) || !validSet.has(id)) continue;
    seen.add(id);
    out.push(id);
    if (out.length >= limit) break;
  }
  return out;
}

export function encodeShortlistShareHash(params: {
  coachIds: string[];
  recIds: string[];
  clubId?: string | null;
}): string {
  const cleanCoaches = dedupeFilter(params.coachIds, VALID_COACH_IDS, MAX_SHARED_ITEMS);
  const remaining = Math.max(0, MAX_SHARED_ITEMS - cleanCoaches.length);
  const cleanRecs = dedupeFilter(params.recIds, VALID_REC_IDS, remaining);
  const cleanClub = params.clubId && CLUB_BY_ID.has(params.clubId) ? params.clubId : null;

  const qs = new URLSearchParams();
  if (cleanCoaches.length > 0) qs.set("c", cleanCoaches.join(","));
  if (cleanRecs.length > 0) qs.set("r", cleanRecs.join(","));
  if (cleanClub) qs.set("club", cleanClub);
  const str = qs.toString();
  return str ? `shortlist&${str}` : "shortlist";
}

export function parseShortlistShareHash(rawHash: string): ShortlistPlanParsed {
  const clean = rawHash.replace(/^#/, "").trim();
  const queryPart = clean.startsWith("shortlist&")
    ? clean.slice("shortlist&".length)
    : clean === "shortlist"
      ? ""
      : clean;
  if (!queryPart) {
    return { isSharedPlan: false, coachIds: [], recIds: [], clubId: null };
  }
  const params = new URLSearchParams(queryPart);
  const rawC = params.get("c") || "";
  const rawR = params.get("r") || "";
  const rawClub = (params.get("club") || "").trim();

  const coachIds = rawC ? dedupeFilter(rawC.split(","), VALID_COACH_IDS, MAX_SHARED_ITEMS) : [];
  const remaining = Math.max(0, MAX_SHARED_ITEMS - coachIds.length);
  const recIds = rawR ? dedupeFilter(rawR.split(","), VALID_REC_IDS, remaining) : [];
  const clubId = rawClub && CLUB_BY_ID.has(rawClub) ? rawClub : null;

  return {
    isSharedPlan: coachIds.length > 0 || recIds.length > 0,
    coachIds,
    recIds,
    clubId
  };
}

export function computeShortlistBudgetSummary(params: {
  coachIds: string[];
  recIds: string[];
  clubId?: string | null;
}): ShortlistBudgetSummary {
  const coachIds = dedupeFilter(params.coachIds, VALID_COACH_IDS, 200);
  const recIds = dedupeFilter(params.recIds, VALID_REC_IDS, 200);

  let feeMinM = 0;
  let feeMaxM = 0;
  let wageMinK = 0;
  let wageMaxK = 0;
  let unlistedWageCount = 0;
  let wonderkidCount = 0;
  let freeAgentCount = 0;
  let backroomCount = 0;

  for (const id of coachIds) {
    const c = COACH_BY_ID.get(id);
    if (!c) continue;
    if (!c.isFree && c.wageK > 0) {
      wageMinK += c.wageK;
      wageMaxK += c.wageK;
    } else {
      unlistedWageCount++;
    }
  }

  for (const id of recIds) {
    const wk = WK_BY_ID.get(id);
    if (wk) {
      wonderkidCount++;
      if (wk.club !== "Free Agent") {
        feeMinM += wk.askMinM;
        feeMaxM += wk.askMaxM;
        if (wk.wageK > 0) {
          wageMinK += wk.wageK;
          wageMaxK += wk.wageK;
        } else {
          unlistedWageCount++;
        }
      } else {
        const linkedFa = FA_BY_ID.get(id);
        if (linkedFa?.estWageMinK && linkedFa?.estWageMaxK) {
          wageMinK += linkedFa.estWageMinK;
          wageMaxK += linkedFa.estWageMaxK;
        } else {
          unlistedWageCount++;
        }
      }
      continue;
    }

    const fa = FA_BY_ID.get(id);
    if (fa) {
      freeAgentCount++;
      if (fa.club === "Free Agent") {
        if (fa.estWageMinK && fa.estWageMaxK) {
          wageMinK += fa.estWageMinK;
          wageMaxK += fa.estWageMaxK;
        } else {
          unlistedWageCount++;
        }
      } else if (fa.wageK > 0) {
        wageMinK += fa.wageK;
        wageMaxK += fa.wageK;
      } else {
        unlistedWageCount++;
      }
      continue;
    }

    if (BR_BY_ID.has(id)) {
      backroomCount++;
      unlistedWageCount++;
    }
  }

  const r1 = (n: number) => Math.round(n * 10) / 10;
  feeMinM = r1(feeMinM);
  feeMaxM = r1(feeMaxM);
  wageMinK = r1(wageMinK);
  wageMaxK = r1(wageMaxK);

  const club = params.clubId ? CLUB_BY_ID.get(params.clubId) ?? null : null;
  return {
    totalTargets: coachIds.length + wonderkidCount + freeAgentCount + backroomCount,
    coachCount: coachIds.length,
    wonderkidCount,
    freeAgentCount,
    backroomCount,
    feeMinM,
    feeMaxM,
    wageMinK,
    wageMaxK,
    unlistedWageCount,
    clubId: club?.id ?? null,
    clubName: club?.name ?? null,
    clubBudgetM: club?.budgetM ?? null,
    headroomMinM: club ? r1(club.budgetM - feeMaxM) : null,
    headroomMaxM: club ? r1(club.budgetM - feeMinM) : null,
    withinTransferBudget: club ? feeMinM <= club.budgetM : null
  };
}

function escapeCsvCell(v: string | number): string {
  const s = String(v);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function buildShortlistCsv(params: {
  coachIds: string[];
  recIds: string[];
  curr: BenchmarkCurrency;
  period: "wk" | "yr";
}): string {
  const sym = params.curr === "EUR" ? "€" : "£";
  const rate = params.curr === "EUR" ? EUR_PER_GBP_RATE : 1;

  const fmtFeeRange = (minM: number, maxM: number): string => {
    if (maxM <= 0) return `${sym}0`;
    const lo = Math.round(minM * rate * 10) / 10;
    const hi = Math.round(maxM * rate * 10) / 10;
    return lo === hi ? `${sym}${hi}M` : `${sym}${lo}M-${sym}${hi}M`;
  };

  const fmtWageVal = (k: number): string => {
    if (k <= 0) return "Unlisted";
    if (params.period === "yr") {
      const y = k * 52 * rate;
      return y >= 1000 ? `${sym}${(y / 1000).toFixed(2)}M/yr` : `${sym}${Math.round(y)}k/yr`;
    }
    const w = k * rate;
    return w < 1 ? `${sym}${Math.round(w * 1000)}/wk` : `${sym}${Math.round(w * 10) / 10}k/wk`;
  };

  const lines: string[] = [
    "Category,Name,Age,Nationality,Club,Role / Specialty,Rating / CA,PA / Tier,Est. Transfer Fee,Wage"
  ];

  for (const id of dedupeFilter(params.coachIds, VALID_COACH_IDS, 200)) {
    const c = COACH_BY_ID.get(id);
    if (!c) continue;
    lines.push(
      [
        "Coach",
        c.name,
        c.age,
        c.nat,
        c.club,
        c.roleLabel,
        `${c.maxStars.toFixed(1)}*`,
        "",
        c.isFree ? `${sym}0` : "Comp.",
        c.isFree ? "Free Agent" : fmtWageVal(c.wageK)
      ]
        .map(escapeCsvCell)
        .join(",")
    );
  }

  for (const id of dedupeFilter(params.recIds, VALID_REC_IDS, 200)) {
    const wk = WK_BY_ID.get(id);
    if (wk) {
      const linkedFa = wk.club === "Free Agent" ? FA_BY_ID.get(id) : undefined;
      const wkWageStr =
        wk.club === "Free Agent"
          ? linkedFa?.estWageMinK && linkedFa?.estWageMaxK
            ? `${fmtWageVal(linkedFa.estWageMinK)}-${fmtWageVal(linkedFa.estWageMaxK)}`
            : "Free Agent"
          : fmtWageVal(wk.wageK);
      lines.push(
        [
          "Wonderkid",
          wk.name,
          wk.age,
          wk.nat,
          wk.club,
          `${wk.pos} · ${wk.roleFit}`,
          `CA ${wk.ca}`,
          `PA ${wk.pa}`,
          fmtFeeRange(wk.askMinM, wk.askMaxM),
          wkWageStr
        ]
          .map(escapeCsvCell)
          .join(",")
      );
      continue;
    }

    const fa = FA_BY_ID.get(id);
    if (fa) {
      const wageStr =
        fa.club === "Free Agent"
          ? fa.estWageMinK && fa.estWageMaxK
            ? `${fmtWageVal(fa.estWageMinK)}-${fmtWageVal(fa.estWageMaxK)}`
            : "Negotiable"
          : fmtWageVal(fa.wageK);
      lines.push(
        [
          "Free Agent / Bosman",
          fa.name,
          fa.age,
          fa.nat,
          fa.club === "Free Agent" ? "Free Agent" : `${fa.club} (${fa.expiryLabel})`,
          `${fa.pos} · ${fa.roleFit}`,
          `CA ${fa.ca}`,
          `PA ${fa.pa}`,
          fa.club === "Free Agent" ? `${sym}0` : "Bosman / Expiry",
          wageStr
        ]
          .map(escapeCsvCell)
          .join(",")
      );
      continue;
    }

    const br = BR_BY_ID.get(id);
    if (br) {
      lines.push(
        [
          "Backroom Staff",
          br.name,
          br.age,
          br.nat,
          br.isFree ? "Free Agent" : br.club,
          br.roleLabel,
          br.keyBands.map((k) => `${k.shortLabel}: ${k.band}`).join(" | "),
          br.personality || br.repAccess,
          br.isFree ? `${sym}0` : "Comp.",
          "Unlisted"
        ]
          .map(escapeCsvCell)
          .join(",")
      );
    }
  }

  return lines.join("\r\n");
}
