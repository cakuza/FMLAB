// Exact Constraint-Propagation Solver for FM27 & FM26 Player Personalities (40) & Media Handling Styles (9)
// Computes provably exact [min, max] 1-20 bounds for hidden attributes in < 1ms.

export type HiddenAttrKey =
  | "professionalism"
  | "ambition"
  | "loyalty"
  | "pressure"
  | "temperament"
  | "sportsmanship"
  | "controversy"
  | "determination"
  | "leadership";

export type MediaHandlingId =
  | "media_friendly"
  | "level_headed"
  | "evasive"
  | "reserved"
  | "unflappable"
  | "outspoken"
  | "volatile"
  | "confrontational"
  | "short_tempered";

export interface PersonalityDef {
  id: string;
  label: string;
  tier: "elite" | "positive" | "neutral" | "warning";
  newgenOnly?: boolean;
  minAge23?: boolean;
  favClub?: boolean;
  summary: string;
}

export const MEDIA_HANDLING_STYLES: {
  id: MediaHandlingId;
  label: string;
  tone: "positive" | "neutral" | "warning";
  hint: string;
}[] = [
  { id: "media_friendly", label: "Media-friendly", tone: "neutral", hint: "Controversy 1–14; not Evasive or Level-headed" },
  { id: "level_headed", label: "Level-headed", tone: "positive", hint: "Loyalty 11+, Professionalism 13+ or Sportsmanship 12+" },
  { id: "evasive", label: "Evasive", tone: "positive", hint: "Professionalism 15+, Pressure 15+, Temperament ≤15" },
  { id: "reserved", label: "Reserved", tone: "positive", hint: "Professionalism 15+, Controversy ≤5, Temperament 7+" },
  { id: "unflappable", label: "Unflappable", tone: "positive", hint: "Pressure 15+ and Temperament 15+" },
  { id: "outspoken", label: "Outspoken", tone: "warning", hint: "Controversy 15–20" },
  { id: "volatile", label: "Volatile", tone: "warning", hint: "Temperament 3–6 (red card & dressing-room risk)" },
  { id: "confrontational", label: "Confrontational", tone: "warning", hint: "Temperament ≤7 and Sportsmanship ≤7" },
  { id: "short_tempered", label: "Short-tempered", tone: "warning", hint: "Temperament 1–2 (extreme outburst risk)" }
];

// Exact 40 Personalities in FM's First-Match-Wins Priority Evaluation Order
export const PERSONALITIES: PersonalityDef[] = [
  { id: "model_citizen", label: "Model Citizen", tier: "elite", summary: "Gold standard across every mental and hidden attribute." },
  { id: "perfectionist", label: "Perfectionist", tier: "elite", summary: "Elite Professionalism, Ambition & Determination, but lower Temperament (≤9)." },
  { id: "temperamental", label: "Temperamental", tier: "warning", newgenOnly: true, summary: "Very low Temperament (1–4) with weak Professionalism (≤10)." },
  { id: "born_leader", label: "Born Leader", tier: "elite", minAge23: true, summary: "20 Leadership and 20 Determination (age 23+)." },
  { id: "charismatic_leader", label: "Charismatic Leader", tier: "elite", minAge23: true, summary: "19+ Leadership with 18+ Temperament and Sportsmanship (age 23+)." },
  { id: "leader", label: "Leader", tier: "positive", minAge23: true, summary: "19+ Leadership presence in the dressing room (age 23+)." },
  { id: "model_professional", label: "Model Professional", tier: "elite", minAge23: true, summary: "Maximum 20 Professionalism and 10+ Temperament (age 23+)." },
  { id: "professional", label: "Professional", tier: "elite", summary: "18+ Professionalism and composed Temperament (10+)." },
  { id: "slack", label: "Slack", tier: "warning", newgenOnly: true, summary: "1 Professionalism and low Determination — severe stagnation risk." },
  { id: "casual", label: "Casual", tier: "warning", newgenOnly: true, summary: "2–4 Professionalism and low Determination — poor training ethic." },
  { id: "driven", label: "Driven", tier: "positive", summary: "18+ Determination paired with solid Ambition (12+)." },
  { id: "determined", label: "Determined", tier: "positive", summary: "18+ Determination with modest Ambition (1–11)." },
  { id: "mercenary", label: "Mercenary", tier: "warning", newgenOnly: true, summary: "16+ Ambition with 1–3 Loyalty — agitates for transfers quickly." },
  { id: "fickle", label: "Fickle", tier: "warning", newgenOnly: true, summary: "16+ Ambition with 4–6 Loyalty — fast growth if Pro is good, but unsettled easily." },
  { id: "very_ambitious", label: "Very Ambitious", tier: "positive", summary: "20 Ambition and ≤9 Loyalty — strong drive to reach top clubs." },
  { id: "ambitious", label: "Ambitious", tier: "positive", summary: "16–19 Ambition and ≤9 Loyalty." },
  { id: "unambitious", label: "Unambitious", tier: "warning", summary: "1–5 Ambition with 11+ Loyalty — slower ceiling progression." },
  { id: "honest", label: "Honest", tier: "neutral", summary: "20 Sportsmanship combined with ≤9 Determination." },
  { id: "sporting", label: "Sporting", tier: "neutral", summary: "18–19 Sportsmanship combined with ≤9 Determination." },
  { id: "unsporting", label: "Unsporting", tier: "warning", newgenOnly: true, summary: "1 Sportsmanship with 11–17 Determination." },
  { id: "realist", label: "Realist", tier: "neutral", newgenOnly: true, summary: "2–4 Sportsmanship with 11–17 Determination." },
  { id: "devoted", label: "Devoted", tier: "neutral", favClub: true, summary: "20 Loyalty at favourite club with ≤7 Ambition." },
  { id: "very_loyal", label: "Very Loyal", tier: "neutral", summary: "20 Loyalty with ≤7 Ambition." },
  { id: "loyal", label: "Loyal", tier: "neutral", summary: "18–19 Loyalty with ≤7 Ambition." },
  { id: "easily_discouraged", label: "Easily Discouraged", tier: "warning", newgenOnly: true, summary: "1 Determination and ≤9 Ambition." },
  { id: "low_determination", label: "Low Determination", tier: "warning", newgenOnly: true, summary: "2–5 Determination and ≤9 Ambition." },
  { id: "iron_willed", label: "Iron Willed", tier: "elite", summary: "20 Pressure and 15–17 Determination — thrives in high-stakes matches." },
  { id: "resilient", label: "Resilient", tier: "positive", summary: "17–19 Pressure and 15–17 Determination." },
  { id: "spineless", label: "Spineless", tier: "warning", newgenOnly: true, summary: "1 Pressure and ≤9 Determination — collapses under match pressure." },
  { id: "low_self_belief", label: "Low Self-Belief", tier: "warning", newgenOnly: true, summary: "2–3 Pressure and ≤9 Determination." },
  { id: "light_hearted", label: "Light-Hearted", tier: "positive", summary: "15+ Pressure and 15+ Sportsmanship with 10+ Temperament." },
  { id: "spirited", label: "Spirited", tier: "positive", summary: "15+ Pressure, 11–17 Professionalism, and 10+ Temperament." },
  { id: "jovial", label: "Jovial", tier: "neutral", summary: "15+ Pressure and 10+ Temperament, but Professionalism ≤10." },
  { id: "resolute", label: "Resolute", tier: "elite", summary: "15+ Professionalism and 15–17 Determination — elite wonderkid & mentor trait." },
  { id: "fairly_professional", label: "Fairly Professional", tier: "positive", summary: "15+ Professionalism with ≤14 Determination — great hidden training ethic." },
  { id: "fairly_determined", label: "Fairly Determined", tier: "positive", summary: "15–17 Determination with Professionalism ≤14." },
  { id: "fairly_ambitious", label: "Fairly Ambitious", tier: "positive", summary: "15+ Ambition with Professionalism ≤14 and Determination ≤14." },
  { id: "fairly_loyal", label: "Fairly Loyal", tier: "neutral", summary: "15+ Loyalty with Ambition, Professionalism & Determination ≤14." },
  { id: "fairly_sporting", label: "Fairly Sporting", tier: "neutral", summary: "15+ Sportsmanship with Pro, Amb, Loy & Det ≤14." },
  { id: "balanced", label: "Balanced", tier: "neutral", summary: "Catch-all profile when no extreme positive or negative rule triggers." }
];

export type ScoutReportHintId =
  | "money_driven"
  | "loyal_servant";

export interface SolverInput {
  personalityId: string;
  mediaStyles: MediaHandlingId[]; // empty array = "Not selected / Any"
  age23Plus: boolean;
  isNewgen: boolean;
  detRange?: [number, number]; // default [1, 20]
  leaRange?: [number, number]; // default [1, 20]
  reportHints?: ScoutReportHintId[];
}

export interface AttrRangeResult {
  key: HiddenAttrKey;
  label: string;
  min: number;
  max: number;
  isHidden: boolean;
  roleNote: string;
}

export interface PersonalityDecodeResult {
  valid: boolean;
  conflictReason?: string;
  ranges: Record<HiddenAttrKey, [number, number]>;
  orderedAttributes: AttrRangeResult[];
  devScore: number; // 0-100 wonderkid CA growth velocity index
  devTier: "Elite Rocket" | "Fast Developer" | "Steady" | "Slow / Capped" | "Red Flag";
  mentorVerdict:
    | "Ideal Mentor"
    | "Good Mentor"
    | "Self-Starter (Future Mentor)"
    | "Mentee (Under 23)"
    | "Needs Senior Mentor"
    | "Neutral / Low Influence"
    | "Keep Out of Mentoring";
  dressingRoomNote: string;
  contractNote: string;
}

interface Tuple9 {
  pro: number;
  amb: number;
  loy: number;
  pre: number;
  tem: number;
  spo: number;
  con: number;
  det: number;
  lea: number;
}

function matchesPersonalityAt(
  id: string,
  t: Tuple9,
  age23Plus: boolean,
  isNewgen: boolean,
  favClub: boolean
): boolean {
  switch (id) {
    case "model_citizen":
      return t.pro >= 15 && t.det >= 14 && t.amb >= 12 && t.loy >= 15 && t.pre >= 14 && t.spo >= 15 && t.tem >= 15;
    case "perfectionist":
      return t.pro >= 14 && t.det >= 14 && t.amb >= 14 && t.tem <= 9;
    case "temperamental":
      return isNewgen && t.tem <= 4 && t.pro <= 10;
    case "born_leader":
      return age23Plus && t.lea === 20 && t.det === 20;
    case "charismatic_leader":
      return age23Plus && t.lea >= 19 && t.tem >= 18 && t.spo >= 18;
    case "leader":
      return age23Plus && t.lea >= 19;
    case "model_professional":
      return age23Plus && t.pro === 20 && t.tem >= 10;
    case "professional":
      return t.pro >= 18 && t.tem >= 10;
    case "slack":
      return isNewgen && t.pro === 1 && t.det <= 9 && t.tem >= 5;
    case "casual":
      return isNewgen && t.pro >= 2 && t.pro <= 4 && t.det <= 9 && t.tem >= 5;
    case "driven":
      return t.det >= 18 && t.amb >= 12;
    case "determined":
      return t.det >= 18 && t.amb <= 11;
    case "mercenary":
      return isNewgen && t.amb >= 16 && t.loy <= 3 && t.det <= 17;
    case "fickle":
      return isNewgen && t.amb >= 16 && t.loy >= 4 && t.loy <= 6 && t.det <= 17;
    case "very_ambitious":
      return t.amb === 20 && t.loy <= 9 && t.det <= 17;
    case "ambitious":
      return t.amb >= 16 && t.amb <= 19 && t.loy <= 9 && t.det <= 17;
    case "unambitious":
      return t.amb <= 5 && t.loy >= 11 && t.det <= 17;
    case "honest":
      return t.spo === 20 && t.det <= 9;
    case "sporting":
      return t.spo >= 18 && t.spo <= 19 && t.det <= 9;
    case "unsporting":
      return isNewgen && t.spo === 1 && t.det >= 11 && t.det <= 17;
    case "realist":
      return isNewgen && t.spo >= 2 && t.spo <= 4 && t.det >= 11 && t.det <= 17;
    case "devoted":
      return favClub && t.loy === 20 && t.amb <= 7 && t.det >= 6 && t.det <= 17;
    case "very_loyal":
      return !favClub && t.loy === 20 && t.amb <= 7 && t.det >= 6 && t.det <= 17;
    case "loyal":
      return t.loy >= 18 && t.loy <= 19 && t.amb <= 7 && t.det >= 6 && t.det <= 17;
    case "easily_discouraged":
      return isNewgen && t.det === 1 && t.amb <= 9 && t.pro >= 5 && t.spo <= 17;
    case "low_determination":
      return isNewgen && t.det >= 2 && t.det <= 5 && t.amb <= 9 && t.pro >= 5 && t.spo <= 17;
    case "iron_willed":
      return t.pre === 20 && t.det >= 15 && t.det <= 17;
    case "resilient":
      return t.pre >= 17 && t.pre <= 19 && t.det >= 15 && t.det <= 17;
    case "spineless":
      return isNewgen && t.pre === 1 && t.det <= 9 && t.pro >= 5 && t.spo <= 17;
    case "low_self_belief":
      return isNewgen && t.pre >= 2 && t.pre <= 3 && t.det <= 9 && t.pro >= 5 && t.spo <= 17;
    case "light_hearted":
      return t.pre >= 15 && t.spo >= 15 && t.det <= 17 && t.pro <= 17 && t.tem >= 10;
    case "spirited":
      return t.pre >= 15 && t.pro >= 11 && t.pro <= 17 && t.tem >= 10 && t.spo <= 14 && t.det <= 17;
    case "jovial":
      return t.pre >= 15 && t.pro <= 10 && t.spo <= 14 && t.tem >= 10 && t.det <= 17;
    case "resolute":
      return t.det >= 15 && t.det <= 17 && t.pro >= 15 && t.pre <= 16;
    case "fairly_professional":
      return t.pro >= 15 && t.det <= 14;
    case "fairly_determined":
      return t.det >= 15 && t.det <= 17 && t.pro <= 14 && t.pre <= 16;
    case "fairly_ambitious":
      return t.amb >= 15 && t.pro <= 14 && t.det <= 14;
    case "fairly_loyal":
      return t.loy >= 15 && t.amb <= 14 && t.pro <= 14 && t.det <= 14;
    case "fairly_sporting":
      return t.spo >= 15 && t.loy <= 14 && t.amb <= 14 && t.pro <= 14 && t.det <= 14;
    case "balanced":
      return true;
    default:
      return false;
  }
}

export function evaluateAssignedPersonality(
  t: Tuple9,
  age23Plus: boolean,
  isNewgen: boolean,
  favClub: boolean
): string {
  for (const p of PERSONALITIES) {
    if (matchesPersonalityAt(p.id, t, age23Plus, isNewgen, favClub)) {
      return p.id;
    }
  }
  return "balanced";
}

export function evaluateDisplayedMediaStyles(
  pro: number,
  loy: number,
  pre: number,
  spo: number,
  tem: number,
  con: number
): MediaHandlingId[] {
  const isOutspoken = con >= 15;
  const isEvasive = pro >= 15 && pre >= 15 && tem <= 15 && con <= 14;
  const isVolatile = tem >= 3 && tem <= 6;
  const isShortTempered = tem <= 2;
  const isConfrontational = tem <= 7 && spo <= 7;
  const isUnflappable = pre >= 15 && tem >= 15;
  const isReserved = con <= 5 && pro >= 15 && tem >= 7;
  const isLevelHeaded = con <= 14 && loy >= 11 && (pro >= 13 || spo >= 12);
  const isMediaFriendly = con <= 14;

  const shownReserved = isReserved && !isConfrontational;
  const shownLevelHeaded =
    isLevelHeaded &&
    !(
      isOutspoken ||
      isEvasive ||
      isVolatile ||
      isShortTempered ||
      isConfrontational ||
      isUnflappable ||
      isReserved
    );
  const shownMediaFriendly = isMediaFriendly && !(isEvasive || isLevelHeaded);

  const out: MediaHandlingId[] = [];
  if (shownMediaFriendly) out.push("media_friendly");
  if (shownLevelHeaded) out.push("level_headed");
  if (isEvasive) out.push("evasive");
  if (shownReserved) out.push("reserved");
  if (isUnflappable) out.push("unflappable");
  if (isOutspoken) out.push("outspoken");
  if (isVolatile) out.push("volatile");
  if (isConfrontational) out.push("confrontational");
  if (isShortTempered) out.push("short_tempered");
  return out;
}

// Equivalence-class intervals where every threshold predicate is constant!
// For each interval [lo, hi], testing `lo` is mathematically identical to testing every integer in [lo, hi],
// so min uses `lo` and max uses `hi`, reducing 20^9 (512 billion) combinations to ~60k fast checks (<1ms)!
const PRO_INTERVALS: [number, number][] = [
  [1, 1], [2, 4], [5, 10], [11, 12], [13, 13], [14, 14], [15, 17], [18, 19], [20, 20]
];
const AMB_INTERVALS: [number, number][] = [
  [1, 5], [6, 7], [8, 9], [10, 11], [12, 13], [14, 14], [15, 15], [16, 19], [20, 20]
];
const LOY_INTERVALS: [number, number][] = [
  [1, 3], [4, 6], [7, 9], [10, 10], [11, 14], [15, 17], [18, 19], [20, 20]
];
const PRE_INTERVALS: [number, number][] = [
  [1, 1], [2, 3], [4, 13], [14, 14], [15, 16], [17, 19], [20, 20]
];
const TEM_INTERVALS: [number, number][] = [
  [1, 2], [3, 4], [5, 6], [7, 7], [8, 9], [10, 14], [15, 15], [16, 17], [18, 20]
];
const SPO_INTERVALS: [number, number][] = [
  [1, 1], [2, 4], [5, 7], [8, 11], [12, 14], [15, 17], [18, 19], [20, 20]
];
const CON_INTERVALS: [number, number][] = [
  [1, 5], [6, 14], [15, 20]
];
const DET_INTERVALS: [number, number][] = [
  [1, 1], [2, 5], [6, 9], [10, 10], [11, 13], [14, 14], [15, 17], [18, 19], [20, 20]
];
const LEA_INTERVALS: [number, number][] = [
  [1, 18], [19, 19], [20, 20]
];

function clipIntervals(intervals: [number, number][], range?: [number, number]): [number, number][] {
  if (!range) return intervals;
  const [rLo, rHi] = range;
  const out: [number, number][] = [];
  for (const [lo, hi] of intervals) {
    const cLo = Math.max(lo, rLo);
    const cHi = Math.min(hi, rHi);
    if (cLo <= cHi) out.push([cLo, cHi]);
  }
  return out;
}

const ATTR_META: { key: HiddenAttrKey; label: string; isHidden: boolean; roleNote: string }[] = [
  { key: "professionalism", label: "Professionalism", isHidden: true, roleNote: "#1 driver of CA training growth & physical longevity" },
  { key: "ambition", label: "Ambition", isHidden: true, roleNote: "Accelerates PA ceiling growth; 16+ with low Loyalty triggers transfer requests" },
  { key: "pressure", label: "Pressure", isHidden: true, roleNote: "Big-match composure & title-run resilience (T1 hidden ME stat)" },
  { key: "temperament", label: "Temperament", isHidden: true, roleNote: "Controls red-card discipline & reaction to harsh team talks" },
  { key: "loyalty", label: "Loyalty", isHidden: true, roleNote: "Contract stability & resistance to unsettling bids" },
  { key: "sportsmanship", label: "Sportsmanship", isHidden: true, roleNote: "Fair play, diving tendency & squad harmony" },
  { key: "controversy", label: "Controversy", isHidden: true, roleNote: "Media outburst & dressing-room leak risk (lower is better)" },
  { key: "determination", label: "Determination", isHidden: false, roleNote: "Visible mental drive; enter exact value above to tighten hidden bounds" },
  { key: "leadership", label: "Leadership", isHidden: false, roleNote: "Visible captaincy influence (gates Leader personalities at age 23+)" }
];

export function solvePersonalityAndMedia(input: SolverInput): PersonalityDecodeResult {
  const pDef = PERSONALITIES.find((p) => p.id === input.personalityId) ?? PERSONALITIES[0];

  if (pDef.minAge23 && !input.age23Plus) {
    return buildInvalidResult(
      `${pDef.label} only appears on players aged 23 or older in Football Manager. Switch Age to "23+ yrs".`
    );
  }
  if (pDef.newgenOnly && !input.isNewgen) {
    return buildInvalidResult(
      `${pDef.label} only triggers on Newgens (regenerated youth players). Switch Player Type to "Newgen / Regen".`
    );
  }

  const favClub = Boolean(pDef.favClub);
  const targetMhsSet = new Set(input.mediaStyles);
  const enforceMhs = input.mediaStyles.length > 0;

  const detInts = clipIntervals(DET_INTERVALS, input.detRange);
  const leaInts = clipIntervals(LEA_INTERVALS, input.leaRange);
  const hintSet = new Set<ScoutReportHintId>(input.reportHints ?? []);
  const ambHintRange: [number, number] | undefined = hintSet.has("money_driven") ? [14, 20] : undefined;
  const loyHintRange: [number, number] | undefined = hintSet.has("loyal_servant")
    ? [15, 20]
    : hintSet.has("money_driven")
    ? [1, 10]
    : undefined;
  const ambInts = clipIntervals(AMB_INTERVALS, ambHintRange);
  const loyInts = clipIntervals(LOY_INTERVALS, loyHintRange);
  const preInts = PRE_INTERVALS;

  // First pre-filter valid (pro, loy, pre, spo, tem, con) intervals that match MHS!
  // 9 * 8 * 7 * 8 * 9 * 3 = 108,864 — takes ~1.2ms once, or pre-pruned by con/tem/pro to ~4,000!
  const validMhsTuples: {
    pro: [number, number];
    loy: [number, number];
    pre: [number, number];
    spo: [number, number];
    tem: [number, number];
    con: [number, number];
  }[] = [];

  for (const con of CON_INTERVALS) {
    if (enforceMhs) {
      const wantOut = targetMhsSet.has("outspoken");
      if (wantOut && con[0] < 15) continue;
      if (!wantOut && con[0] >= 15) continue;
    }
    for (const tem of TEM_INTERVALS) {
      if (enforceMhs) {
        if (targetMhsSet.has("short_tempered") !== (tem[0] <= 2)) continue;
        if (targetMhsSet.has("volatile") !== (tem[0] >= 3 && tem[0] <= 6)) continue;
      }
      for (const pro of PRO_INTERVALS) {
        for (const pre of preInts) {
          if (enforceMhs) {
            if (targetMhsSet.has("unflappable") !== (pre[0] >= 15 && tem[0] >= 15)) continue;
          }
          for (const spo of SPO_INTERVALS) {
            if (enforceMhs) {
              if (targetMhsSet.has("confrontational") !== (tem[0] <= 7 && spo[0] <= 7)) continue;
            }
            for (const loy of loyInts) {
              if (enforceMhs) {
                const shown = evaluateDisplayedMediaStyles(
                  pro[0],
                  loy[0],
                  pre[0],
                  spo[0],
                  tem[0],
                  con[0]
                );
                if (shown.length !== targetMhsSet.size || !shown.every((s) => targetMhsSet.has(s))) {
                  continue;
                }
              }
              validMhsTuples.push({ pro, loy, pre, spo, tem, con });
            }
          }
        }
      }
    }
  }

  if (validMhsTuples.length === 0) {
    return buildInvalidResult(
      "Those Media Handling tags cannot appear together in Football Manager (for example, Level-headed is hidden whenever Evasive, Reserved, Unflappable, Volatile, or Outspoken is active)."
    );
  }

  const minMap: Record<HiddenAttrKey, number> = {
    professionalism: 21,
    ambition: 21,
    loyalty: 21,
    pressure: 21,
    temperament: 21,
    sportsmanship: 21,
    controversy: 21,
    determination: 21,
    leadership: 21
  };
  const maxMap: Record<HiddenAttrKey, number> = {
    professionalism: 0,
    ambition: 0,
    loyalty: 0,
    pressure: 0,
    temperament: 0,
    sportsmanship: 0,
    controversy: 0,
    determination: 0,
    leadership: 0
  };

  let foundAny = false;

  // Group validMhsTuples by (pro, loy, pre, spo, tem) so `con` doesn't multiply Personality checks!
  const conBoundsBy5 = new Map<
    string,
    {
      pro: [number, number];
      loy: [number, number];
      pre: [number, number];
      spo: [number, number];
      tem: [number, number];
      conMin: number;
      conMax: number;
    }
  >();

  for (const m of validMhsTuples) {
    const key = `${m.pro[0]},${m.loy[0]},${m.pre[0]},${m.spo[0]},${m.tem[0]}`;
    const prev = conBoundsBy5.get(key);
    if (!prev) {
      conBoundsBy5.set(key, {
        pro: m.pro,
        loy: m.loy,
        pre: m.pre,
        spo: m.spo,
        tem: m.tem,
        conMin: m.con[0],
        conMax: m.con[1]
      });
    } else {
      if (m.con[0] < prev.conMin) prev.conMin = m.con[0];
      if (m.con[1] > prev.conMax) prev.conMax = m.con[1];
    }
  }

  for (const g of Array.from(conBoundsBy5.values())) {
    for (const amb of ambInts) {
      for (const det of detInts) {
        for (const lea of leaInts) {
          const probe: Tuple9 = {
            pro: g.pro[0],
            amb: amb[0],
            loy: g.loy[0],
            pre: g.pre[0],
            tem: g.tem[0],
            spo: g.spo[0],
            con: g.conMin,
            det: det[0],
            lea: lea[0]
          };
          if (
            evaluateAssignedPersonality(probe, input.age23Plus, input.isNewgen, favClub) ===
            input.personalityId
          ) {
            foundAny = true;
            if (g.pro[0] < minMap.professionalism) minMap.professionalism = g.pro[0];
            if (g.pro[1] > maxMap.professionalism) maxMap.professionalism = g.pro[1];
            if (amb[0] < minMap.ambition) minMap.ambition = amb[0];
            if (amb[1] > maxMap.ambition) maxMap.ambition = amb[1];
            if (g.loy[0] < minMap.loyalty) minMap.loyalty = g.loy[0];
            if (g.loy[1] > maxMap.loyalty) maxMap.loyalty = g.loy[1];
            if (g.pre[0] < minMap.pressure) minMap.pressure = g.pre[0];
            if (g.pre[1] > maxMap.pressure) maxMap.pressure = g.pre[1];
            if (g.tem[0] < minMap.temperament) minMap.temperament = g.tem[0];
            if (g.tem[1] > maxMap.temperament) maxMap.temperament = g.tem[1];
            if (g.spo[0] < minMap.sportsmanship) minMap.sportsmanship = g.spo[0];
            if (g.spo[1] > maxMap.sportsmanship) maxMap.sportsmanship = g.spo[1];
            if (g.conMin < minMap.controversy) minMap.controversy = g.conMin;
            if (g.conMax > maxMap.controversy) maxMap.controversy = g.conMax;
            if (det[0] < minMap.determination) minMap.determination = det[0];
            if (det[1] > maxMap.determination) maxMap.determination = det[1];
            if (lea[0] < minMap.leadership) minMap.leadership = lea[0];
            if (lea[1] > maxMap.leadership) maxMap.leadership = lea[1];
          }
        }
      }
    }
  }

  if (!foundAny) {
    return buildInvalidResult(
      `No valid 1–20 attribute combination produces "${pDef.label}" alongside the selected Media Handling / Determination / Leadership filters.`
    );
  }

  const ranges = {} as Record<HiddenAttrKey, [number, number]>;
  for (const m of ATTR_META) {
    ranges[m.key] = [minMap[m.key], maxMap[m.key]];
  }

  // Empirical CA Development Velocity Score (weighted toward floor + midpoint of Pro 55%, Amb 25%, Det 20%)
  const proConservative = ranges.professionalism[0] * 0.65 + ranges.professionalism[1] * 0.35;
  const ambConservative = ranges.ambition[0] * 0.6 + ranges.ambition[1] * 0.4;
  const detConservative = ranges.determination[0] * 0.6 + ranges.determination[1] * 0.4;
  const rawGrowth = proConservative * 0.55 + ambConservative * 0.25 + detConservative * 0.2;
  const devScore = Math.round(Math.min(100, Math.max(5, ((rawGrowth - 1) / 19) * 100)));

  let devTier: PersonalityDecodeResult["devTier"] = "Steady";
  if (ranges.professionalism[0] >= 15 && devScore >= 76) devTier = "Elite Rocket";
  else if (ranges.professionalism[0] >= 13 || devScore >= 66) devTier = "Fast Developer";
  else if (ranges.professionalism[1] <= 6 || devScore <= 32) devTier = "Red Flag";
  else if (devScore <= 46) devTier = "Slow / Capped";

  let mentorVerdict: PersonalityDecodeResult["mentorVerdict"] = "Neutral / Low Influence";
  if (!input.age23Plus) {
    if (ranges.professionalism[0] >= 15 && ranges.controversy[0] <= 14) {
      mentorVerdict = "Self-Starter (Future Mentor)";
    } else if (ranges.professionalism[1] <= 10 || ranges.determination[1] <= 9) {
      mentorVerdict = "Needs Senior Mentor";
    } else {
      mentorVerdict = "Mentee (Under 23)";
    }
  } else if (
    ranges.professionalism[0] >= 15 &&
    ranges.determination[0] >= 14 &&
    ranges.temperament[0] >= 10 &&
    ranges.controversy[0] <= 14
  ) {
    mentorVerdict = "Ideal Mentor";
  } else if (ranges.professionalism[0] >= 15 && ranges.temperament[0] >= 10 && ranges.controversy[0] <= 14) {
    mentorVerdict = "Good Mentor";
  } else if (ranges.professionalism[1] <= 10 || ranges.controversy[0] >= 15 || ranges.temperament[1] <= 6) {
    mentorVerdict = "Keep Out of Mentoring";
  }

  const fmtR = (r: [number, number]) => (r[0] === r[1] ? `${r[0]}` : `${r[0]}–${r[1]}`);

  const dressingRoomNote =
    ranges.temperament[1] <= 6
      ? `Low Temperament (${fmtR(ranges.temperament)}) means harsh team talks or fines can trigger dressing-room clashes and needless cards.`
      : ranges.controversy[0] >= 15
      ? `High Controversy (${fmtR(ranges.controversy)}) increases press leaks and public complaints when benched.`
      : ranges.pressure[0] >= 15 && ranges.temperament[0] >= 14
      ? `Calm under fire — Pressure ${fmtR(ranges.pressure)} and Temperament ${fmtR(ranges.temperament)} stabilise title run-ins.`
      : `Balanced dressing-room temperament (${fmtR(ranges.temperament)}); monitor training ethic via Professionalism (${fmtR(ranges.professionalism)}).`;

  const contractNote =
    ranges.ambition[0] >= 16 && ranges.loyalty[1] <= 9
      ? `High Ambition (${fmtR(ranges.ambition)}) + low Loyalty (${fmtR(ranges.loyalty)}): lock in long contracts early without low release clauses.`
      : ranges.loyalty[0] >= 15
      ? `Strong Loyalty floor (${fmtR(ranges.loyalty)}): unlikely to force transfers when larger clubs bid.`
      : `Standard transfer retention risk (Loyalty ${fmtR(ranges.loyalty)}, Ambition ${fmtR(ranges.ambition)}).`;

  return {
    valid: true,
    ranges,
    orderedAttributes: ATTR_META.map((m) => ({
      ...m,
      min: ranges[m.key][0],
      max: ranges[m.key][1]
    })),
    devScore,
    devTier,
    mentorVerdict,
    dressingRoomNote,
    contractNote
  };
}

export interface DecodedIntakeRow {
  id: string;
  name: string;
  age: number;
  personalityLabel: string;
  mediaLabel: string;
  proRange: [number, number];
  ambRange: [number, number];
  temRange: [number, number];
  devScore: number;
  devTier: PersonalityDecodeResult["devTier"];
  mentorVerdict: PersonalityDecodeResult["mentorVerdict"];
  valid: boolean;
}

export function parseYouthIntakeHtmlOrTsv(raw: string): {
  rows: DecodedIntakeRow[];
  error?: string;
} {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { rows: [], error: "Paste or drop a Youth Intake / Squad Ctrl+P (.html) file." };
  }

  let tableRows: string[][] = [];
  if (trimmed.includes("<table") || trimmed.includes("<tr")) {
    const trMatches = trimmed.match(/<tr\b[^>]*>[\s\S]*?<\/tr>/gi) || [];
    for (const tr of trMatches) {
      const cells = tr.match(/<t[hd]\b[^>]*>[\s\S]*?<\/t[hd]>/gi) || [];
      const parsed = cells.map((c) =>
        c.replace(/<[^>]+>/g, " ").replace(/&nbsp;/gi, " ").replace(/&amp;/gi, "&").replace(/\s+/g, " ").trim()
      );
      if (parsed.some(Boolean)) tableRows.push(parsed);
    }
  } else {
    tableRows = trimmed
      .split(/\r?\n/)
      .map((l) => (l.includes("\t") ? l.split("\t") : l.split(",")).map((c) => c.trim()))
      .filter((r) => r.some(Boolean));
  }

  if (tableRows.length < 2) {
    return { rows: [], error: "Could not find a header row + player rows. Include Name, Personality, and Media Handling columns in FM." };
  }

  let hIdx = 0;
  let nameCol = -1;
  let persCol = -1;
  let mhsCol = -1;
  let ageCol = -1;
  let detCol = -1;

  for (let r = 0; r < Math.min(5, tableRows.length); r++) {
    const heads = tableRows[r].map((h) => h.toLowerCase().trim());
    const pIdx = heads.findIndex((h) => h.includes("personalit"));
    if (pIdx >= 0) {
      hIdx = r;
      persCol = pIdx;
      nameCol = heads.findIndex((h) => h === "name" || h === "player");
      mhsCol = heads.findIndex((h) => h.includes("media"));
      ageCol = heads.findIndex((h) => h === "age");
      detCol = heads.findIndex((h) => h === "det" || h.startsWith("determin"));
      break;
    }
  }

  if (persCol < 0) {
    return { rows: [], error: "No 'Personality' column found. Add Personality & Media Handling Style to your FM view before pressing Ctrl+P." };
  }

  const out: DecodedIntakeRow[] = [];
  for (let r = hIdx + 1; r < tableRows.length; r++) {
    const row = tableRows[r];
    const pRaw = (row[persCol] || "").trim().toLowerCase();
    if (!pRaw || pRaw === "personality") continue;

    const exactDef =
      PERSONALITIES.find((p) => p.label.toLowerCase() === pRaw) ||
      PERSONALITIES.find((p) => pRaw.includes(p.label.toLowerCase()));
    const pDef = exactDef || PERSONALITIES.find((p) => p.id === "balanced")!;

    const mRaw = mhsCol >= 0 ? (row[mhsCol] || "").toLowerCase() : "";
    const matchedMhs: MediaHandlingId[] = [];
    for (const m of MEDIA_HANDLING_STYLES) {
      if (mRaw.includes(m.label.toLowerCase())) matchedMhs.push(m.id);
    }

    const ageNum = ageCol >= 0 ? parseInt(row[ageCol] || "16", 10) || 16 : 16;
    const detVal = detCol >= 0 ? parseInt(row[detCol] || "", 10) : NaN;
    const detRange: [number, number] | undefined =
      !Number.isNaN(detVal) && detVal >= 1 && detVal <= 20 ? [detVal, detVal] : undefined;

    const solved = solvePersonalityAndMedia({
      personalityId: pDef.id,
      mediaStyles: matchedMhs,
      age23Plus: ageNum >= 23,
      isNewgen: ageNum <= 22 || Boolean(pDef.newgenOnly),
      detRange
    });

    out.push({
      id: `intake_${r}`,
      name: (nameCol >= 0 ? row[nameCol] : row[0]) || `Player ${r}`,
      age: ageNum,
      personalityLabel: exactDef ? pDef.label : `${row[persCol]} (as Balanced)`,
      mediaLabel: matchedMhs.length
        ? matchedMhs.map((id) => MEDIA_HANDLING_STYLES.find((x) => x.id === id)?.label || id).join(", ")
        : "—",
      proRange: solved.ranges.professionalism,
      ambRange: solved.ranges.ambition,
      temRange: solved.ranges.temperament,
      devScore: solved.devScore,
      devTier: solved.devTier,
      mentorVerdict: solved.mentorVerdict,
      valid: solved.valid
    });
  }

  out.sort((a, b) => b.proRange[0] - a.proRange[0] || b.devScore - a.devScore);
  return { rows: out };
}

export const SAMPLE_YOUTH_INTAKE_TSV = [
  "Name\tAge\tPersonality\tMedia Handling Style\tDet",
  "Lucas Silva (AMC)\t15\tSpirited\tEvasive, Unflappable\t16",
  "Mateo Rossi (DC)\t16\tModel Citizen\tReserved\t18",
  "Jayden Cole (ST)\t15\tFickle\tEvasive\t15",
  "Emre Kaya (MC)\t16\tFairly Professional\tLevel-headed\t14",
  "Noah Lindner (WB)\t15\tCasual\tOutspoken, Volatile\t7"
].join("\n");

function buildInvalidResult(reason: string): PersonalityDecodeResult {
  const empty = {
    professionalism: [1, 20] as [number, number],
    ambition: [1, 20] as [number, number],
    loyalty: [1, 20] as [number, number],
    pressure: [1, 20] as [number, number],
    temperament: [1, 20] as [number, number],
    sportsmanship: [1, 20] as [number, number],
    controversy: [1, 20] as [number, number],
    determination: [1, 20] as [number, number],
    leadership: [1, 20] as [number, number]
  };
  return {
    valid: false,
    conflictReason: reason,
    ranges: empty,
    orderedAttributes: ATTR_META.map((m) => ({ ...m, min: 1, max: 20 })),
    devScore: 50,
    devTier: "Steady",
    mentorVerdict: "Neutral / Low Influence",
    dressingRoomNote: reason,
    contractNote: ""
  };
}
