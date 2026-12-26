// Pure Deterministic FM27 3-Player Mentoring Group & Player Trait (PPM) Contamination Simulator
// Combines exact 1–20 hidden-attribute constraint propagation (fm27PersonalitySolver) with
// squad-hierarchy mentoring influence rules and role-specific PPM transfer risk checks.

import {
  evaluateAssignedPersonality,
  evaluateDisplayedMediaStyles,
  MEDIA_HANDLING_STYLES,
  type MediaHandlingId,
  PERSONALITIES
} from "./fm27PersonalitySolver";

export type MentorHierarchyId =
  | "team_leader"
  | "highly_influential"
  | "influential"
  | "other_player";

export type MenteeSquadUnitId = "senior_training" | "youth_squad";

export type MenteeRoleArchetypeId =
  | "speed_striker"
  | "inside_winger"
  | "playmaker_10"
  | "box_to_box_8"
  | "holding_dm_6"
  | "wing_back"
  | "centre_back";

export interface PpmTraitDef {
  id: string;
  label: string;
  category: "movement" | "passing" | "finishing" | "defending" | "discipline";
  /** Universal risk across almost all roles (e.g. Fm-Match-Lab Study 26 Shoots From Distance xG drop or Argues With Officials) */
  universalWarning?: string;
  goodFor: MenteeRoleArchetypeId[];
  badFor: MenteeRoleArchetypeId[];
  badReasonByRole?: Partial<Record<MenteeRoleArchetypeId, string>>;
}

export const MENTOR_HIERARCHY_OPTIONS: {
  id: MentorHierarchyId;
  label: string;
  pullLabel: string;
  weight: number;
}[] = [
  { id: "team_leader", label: "Team Leader (Age 24+)", pullLabel: "Maximum Rub-Off Speed", weight: 1.0 },
  { id: "highly_influential", label: "Highly Influential", pullLabel: "Strong Rub-Off Speed", weight: 0.8 },
  { id: "influential", label: "Influential Player", pullLabel: "Moderate Rub-Off Speed", weight: 0.5 },
  { id: "other_player", label: "Regular / New Signing", pullLabel: "Negligible Pull (Too Low in Hierarchy)", weight: 0.1 }
];

export const MENTEE_ROLE_ARCHETYPES: {
  id: MenteeRoleArchetypeId;
  label: string;
  examples: string;
}[] = [
  { id: "speed_striker", label: "Speed / Channel Striker", examples: "Channel Forward · Centre Forward · Poacher" },
  { id: "inside_winger", label: "Inside / Wide Forward", examples: "Inside Forward · Wide Forward · Winger" },
  { id: "playmaker_10", label: "Central Playmaker (#10 / #8)", examples: "Advanced Playmaker · Free Role · Midfield Playmaker" },
  { id: "box_to_box_8", label: "Two-Way Runner (#8)", examples: "Box-to-Box Midfielder · Channel Midfielder · Pressing CM" },
  { id: "holding_dm_6", label: "Holding Shield (#6 / HB)", examples: "Half Back · Screening DM · Deep-Lying Playmaker" },
  { id: "wing_back", label: "Overlapping / Playmaking WB", examples: "Advanced Wing-Back · Wing-Back · Inside WB" },
  { id: "centre_back", label: "Centre-Back (CB / BPCB)", examples: "Covering CB · Ball-Playing CB · Wide CB" }
];

export const FM27_PPM_TRAITS: PpmTraitDef[] = [
  {
    id: "shoots_from_distance",
    label: "Shoots From Distance",
    category: "finishing",
    universalWarning:
      "Controlled FM27 simulations show Shoots From Distance adds +4.6 low-xG long shots and removes ~21 passes per match without raising expected goals.",
    goodFor: [],
    badFor: [
      "speed_striker",
      "inside_winger",
      "playmaker_10",
      "box_to_box_8",
      "holding_dm_6",
      "wing_back",
      "centre_back"
    ]
  },
  {
    id: "dwells_on_ball",
    label: "Dwells On Ball",
    category: "passing",
    universalWarning:
      "Delays release timing against aggressive FM27 OOP pressing traps, inviting dispossession in dangerous transition zones.",
    goodFor: [],
    badFor: [
      "speed_striker",
      "inside_winger",
      "playmaker_10",
      "box_to_box_8",
      "holding_dm_6",
      "wing_back",
      "centre_back"
    ]
  },
  {
    id: "argues_with_officials",
    label: "Argues With Officials",
    category: "discipline",
    universalWarning:
      "Raises dissent yellow-card accumulation and suspension risk with zero tactical upside.",
    goodFor: [],
    badFor: [
      "speed_striker",
      "inside_winger",
      "playmaker_10",
      "box_to_box_8",
      "holding_dm_6",
      "wing_back",
      "centre_back"
    ]
  },
  {
    id: "plays_one_twos",
    label: "Plays One-Twos",
    category: "passing",
    goodFor: ["speed_striker", "inside_winger", "playmaker_10", "box_to_box_8", "wing_back"],
    badFor: ["centre_back"],
    badReasonByRole: {
      centre_back: "Encourages risky give-and-go forward runs out of your rest-defence line."
    }
  },
  {
    id: "beats_offside_trap",
    label: "Likes To Beat Offside Trap",
    category: "movement",
    goodFor: ["speed_striker", "inside_winger"],
    badFor: ["holding_dm_6", "centre_back", "playmaker_10"],
    badReasonByRole: {
      playmaker_10: "Pushes a dropping creator onto the last line instead of receiving between the lines."
    }
  },
  {
    id: "comes_deep",
    label: "Comes Deep To Get Ball",
    category: "movement",
    goodFor: ["playmaker_10", "holding_dm_6"],
    badFor: ["speed_striker", "inside_winger"],
    badReasonByRole: {
      speed_striker: "Pulls a fast Channel/Centre Forward away from the last defender, killing runs in behind.",
      inside_winger: "Checks toward the ball instead of attacking far-post and half-space gaps."
    }
  },
  {
    id: "gets_forward",
    label: "Gets Forward Whenever Possible",
    category: "movement",
    goodFor: ["inside_winger", "box_to_box_8", "wing_back", "speed_striker"],
    badFor: ["holding_dm_6", "centre_back"],
    badReasonByRole: {
      holding_dm_6: "Breaks rest-defence screening structure on turnovers by abandoning Zone 14.",
      centre_back: "Vacates central counter-attack protection."
    }
  },
  {
    id: "stays_back",
    label: "Stays Back At All Times",
    category: "defending",
    goodFor: ["holding_dm_6", "centre_back"],
    badFor: ["speed_striker", "inside_winger", "box_to_box_8", "wing_back"],
    badReasonByRole: {
      wing_back: "Kills overlapping width on an Advanced Wing-Back or Wing-Back.",
      box_to_box_8: "Suppresses late box arrivals on a two-way #8."
    }
  },
  {
    id: "killer_balls",
    label: "Tries Killer Balls Often",
    category: "passing",
    goodFor: ["playmaker_10", "box_to_box_8", "holding_dm_6"],
    badFor: ["centre_back"],
    badReasonByRole: {
      centre_back: "Forces low-percentage through-balls from deep when simple recycling is safer."
    }
  },
  {
    id: "short_simple_passes",
    label: "Plays Short Simple Passes",
    category: "passing",
    goodFor: ["holding_dm_6", "centre_back"],
    badFor: ["playmaker_10"],
    badReasonByRole: {
      playmaker_10: "Discourages line-breaking final-third passes from your primary creator."
    }
  },
  {
    id: "places_shots",
    label: "Places Shots",
    category: "finishing",
    goodFor: ["speed_striker", "inside_winger", "playmaker_10"],
    badFor: []
  },
  {
    id: "cuts_inside",
    label: "Cuts Inside From Both Wings",
    category: "movement",
    goodFor: ["inside_winger"],
    badFor: ["wing_back"],
    badReasonByRole: {
      wing_back: "Drags a natural touchline overlapping Wing-Back into congested central traffic."
    }
  }
];

export interface MentorSlotInput {
  name?: string;
  personalityId: string;
  mediaStyle: MediaHandlingId | "none";
  hierarchy: MentorHierarchyId;
  traitIds: string[];
}

export interface MenteeSlotInput {
  name: string;
  personalityId: string;
  mediaStyle: MediaHandlingId | "none";
  squadUnit: MenteeSquadUnitId;
  roleArchetype: MenteeRoleArchetypeId;
}

export interface MenteeOutcome {
  name: string;
  valid: boolean;
  eligible: boolean;
  menteeProRange: [number, number];
  menteePreRange: [number, number];
  proDirection: "upgrade" | "plateau" | "downgrade";
  preDirection: "upgrade" | "plateau" | "downgrade";
  synergisticTraits: string[];
  toxicTraits: { label: string; reason: string }[];
  verdictTone: "safe" | "caution" | "danger";
  headline: string;
  notes: string[];
}

export interface MentoringGroupEvaluation {
  mentorProRange: [number, number];
  mentorAmbRange: [number, number];
  mentorPreRange: [number, number];
  mentorConRange: [number, number];
  mentorTemRange: [number, number];
  mentorValid: boolean;
  mentorConflict?: string;
  overallTone: "safe" | "caution" | "danger";
  overallVerdict: string;
  mentorFlags: { tone: "positive" | "warning" | "danger"; text: string }[];
  menteeOutcomes: MenteeOutcome[];
}

type MentoringBoundsMap = {
  professionalism: [number, number];
  ambition: [number, number];
  determination: [number, number];
  pressure: [number, number];
  temperament: [number, number];
  controversy: [number, number];
};

const PRO_INTS: [number, number][] = [
  [1, 1], [2, 4], [5, 10], [11, 12], [13, 13], [14, 14], [15, 17], [18, 19], [20, 20]
];
const AMB_INTS: [number, number][] = [
  [1, 5], [6, 7], [8, 9], [10, 11], [12, 13], [14, 14], [15, 15], [16, 19], [20, 20]
];
const LOY_INTS: [number, number][] = [
  [1, 3], [4, 6], [7, 9], [10, 10], [11, 14], [15, 17], [18, 19], [20, 20]
];
const PRE_INTS: [number, number][] = [
  [1, 1], [2, 3], [4, 13], [14, 14], [15, 16], [17, 19], [20, 20]
];
const TEM_INTS: [number, number][] = [
  [1, 2], [3, 4], [5, 6], [7, 7], [8, 9], [10, 14], [15, 15], [16, 17], [18, 20]
];
const SPO_INTS: [number, number][] = [
  [1, 1], [2, 4], [5, 7], [8, 11], [12, 14], [15, 17], [18, 19], [20, 20]
];
const CON_INTS: [number, number][] = [
  [1, 5], [6, 14], [15, 20]
];
const DET_INTS: [number, number][] = [
  [1, 1], [2, 5], [6, 9], [10, 10], [11, 13], [14, 14], [15, 17], [18, 19], [20, 20]
];

const slotBoundsCache = new Map<
  string,
  { valid: boolean; conflictReason?: string; ranges: MentoringBoundsMap }
>();

function computeContainingMediaBounds(
  personalityId: string,
  mediaStyle: MediaHandlingId | "none",
  age23Plus: boolean,
  isNewgen: boolean
): { valid: boolean; ranges: MentoringBoundsMap } {
  const pDef = PERSONALITIES.find((p) => p.id === personalityId) ?? PERSONALITIES[0];
  if ((pDef.minAge23 && !age23Plus) || (pDef.newgenOnly && !isNewgen)) {
    return {
      valid: false,
      ranges: {
        professionalism: [1, 20],
        ambition: [1, 20],
        determination: [1, 20],
        pressure: [1, 20],
        temperament: [1, 20],
        controversy: [1, 20]
      }
    };
  }

  const favClub = Boolean(pDef.favClub);
  const isLeaderId =
    personalityId === "born_leader" ||
    personalityId === "charismatic_leader" ||
    personalityId === "leader";
  const leaPoints = isLeaderId ? [19, 20] : [1];

  const conInts =
    mediaStyle === "outspoken"
      ? CON_INTS.filter((c) => c[0] >= 15)
      : mediaStyle === "reserved"
      ? CON_INTS.filter((c) => c[1] <= 5)
      : mediaStyle === "media_friendly" || mediaStyle === "level_headed" || mediaStyle === "evasive"
      ? CON_INTS.filter((c) => c[1] <= 14)
      : CON_INTS;

  const temInts =
    mediaStyle === "short_tempered"
      ? TEM_INTS.filter((t) => t[1] <= 2)
      : mediaStyle === "volatile"
      ? TEM_INTS.filter((t) => t[0] >= 3 && t[1] <= 6)
      : mediaStyle === "confrontational"
      ? TEM_INTS.filter((t) => t[1] <= 7)
      : mediaStyle === "unflappable"
      ? TEM_INTS.filter((t) => t[0] >= 15)
      : mediaStyle === "evasive"
      ? TEM_INTS.filter((t) => t[1] <= 15)
      : mediaStyle === "reserved"
      ? TEM_INTS.filter((t) => t[0] >= 7)
      : TEM_INTS;

  const proInts =
    mediaStyle === "evasive" || mediaStyle === "reserved"
      ? PRO_INTS.filter((p) => p[0] >= 15)
      : PRO_INTS;

  const preInts =
    mediaStyle === "evasive" || mediaStyle === "unflappable"
      ? PRE_INTS.filter((p) => p[0] >= 15)
      : PRE_INTS;

  const spoInts =
    mediaStyle === "confrontational" ? SPO_INTS.filter((s) => s[1] <= 7) : SPO_INTS;

  const loyInts =
    mediaStyle === "level_headed" ? LOY_INTS.filter((l) => l[0] >= 11) : LOY_INTS;

  let proMin = 21, proMax = 0;
  let ambMin = 21, ambMax = 0;
  let detMin = 21, detMax = 0;
  let preMin = 21, preMax = 0;
  let temMin = 21, temMax = 0;
  let conMin = 21, conMax = 0;
  let foundAny = false;

  const probe = { pro: 1, amb: 1, loy: 1, pre: 1, tem: 1, spo: 1, con: 1, det: 1, lea: 1 };

  for (let iPro = 0; iPro < proInts.length; iPro++) {
    const pro = proInts[iPro];
    probe.pro = pro[0];
    for (let iTem = 0; iTem < temInts.length; iTem++) {
      const tem = temInts[iTem];
      probe.tem = tem[0];
      for (let iPre = 0; iPre < preInts.length; iPre++) {
        const pre = preInts[iPre];
        probe.pre = pre[0];
        for (let iLoy = 0; iLoy < loyInts.length; iLoy++) {
          const loy = loyInts[iLoy];
          probe.loy = loy[0];
          for (let iSpo = 0; iSpo < spoInts.length; iSpo++) {
            const spo = spoInts[iSpo];
            probe.spo = spo[0];

            let cellConMin = 21;
            let cellConMax = 0;
            if (mediaStyle === "none") {
              cellConMin = 1;
              cellConMax = 20;
            } else {
              for (let iCon = 0; iCon < conInts.length; iCon++) {
                const con = conInts[iCon];
                const shown = evaluateDisplayedMediaStyles(
                  pro[0],
                  loy[0],
                  pre[0],
                  spo[0],
                  tem[0],
                  con[0]
                );
                if (shown.includes(mediaStyle)) {
                  if (con[0] < cellConMin) cellConMin = con[0];
                  if (con[1] > cellConMax) cellConMax = con[1];
                }
              }
            }
            if (cellConMin > cellConMax) continue;
            probe.con = cellConMin;

            let cellMatched = false;
            for (let iAmb = 0; iAmb < AMB_INTS.length; iAmb++) {
              const amb = AMB_INTS[iAmb];
              probe.amb = amb[0];
              let ambMatched = false;
              for (let iDet = 0; iDet < DET_INTS.length; iDet++) {
                const det = DET_INTS[iDet];
                probe.det = det[0];
                let detMatched = false;
                for (let iLea = 0; iLea < leaPoints.length; iLea++) {
                  probe.lea = leaPoints[iLea];
                  if (
                    evaluateAssignedPersonality(probe, age23Plus, isNewgen, favClub) ===
                    personalityId
                  ) {
                    detMatched = true;
                    break;
                  }
                }
                if (detMatched) {
                  ambMatched = true;
                  if (det[0] < detMin) detMin = det[0];
                  if (det[1] > detMax) detMax = det[1];
                }
              }
              if (ambMatched) {
                cellMatched = true;
                if (amb[0] < ambMin) ambMin = amb[0];
                if (amb[1] > ambMax) ambMax = amb[1];
              }
            }

            if (cellMatched) {
              foundAny = true;
              if (pro[0] < proMin) proMin = pro[0];
              if (pro[1] > proMax) proMax = pro[1];
              if (pre[0] < preMin) preMin = pre[0];
              if (pre[1] > preMax) preMax = pre[1];
              if (tem[0] < temMin) temMin = tem[0];
              if (tem[1] > temMax) temMax = tem[1];
              if (cellConMin < conMin) conMin = cellConMin;
              if (cellConMax > conMax) conMax = cellConMax;
            }
          }
        }
      }
    }
  }

  if (!foundAny) {
    return {
      valid: false,
      ranges: {
        professionalism: [1, 20],
        ambition: [1, 20],
        determination: [1, 20],
        pressure: [1, 20],
        temperament: [1, 20],
        controversy: [1, 20]
      }
    };
  }

  return {
    valid: true,
    ranges: {
      professionalism: [proMin, proMax],
      ambition: [ambMin, ambMax],
      determination: [detMin, detMax],
      pressure: [preMin, preMax],
      temperament: [temMin, temMax],
      controversy: [conMin, conMax]
    }
  };
}

function explainImpossiblePair(pLabel: string, mediaStyle: MediaHandlingId): string {
  const mDef = MEDIA_HANDLING_STYLES.find((m) => m.id === mediaStyle);
  const mLabel = mDef?.label ?? mediaStyle;
  if (mediaStyle === "evasive") {
    return `"${pLabel}" cannot co-exist with "${mLabel}" in FM27 because Evasive requires 15+ Professionalism & 15+ Pressure (which triggers higher-priority personalities like Spirited, Resolute, or Fairly Professional).`;
  }
  if (mediaStyle === "reserved") {
    return `"${pLabel}" cannot co-exist with "${mLabel}" in FM27 because Reserved requires 15+ Professionalism & Temperament 7+ (which overrides low-Pro catch-all personalities).`;
  }
  if (mediaStyle === "level_headed") {
    return `"${pLabel}" cannot co-exist with "${mLabel}" in FM27 because Level-headed requires 11+ Loyalty & composed Temperament (and is hidden whenever Evasive, Reserved, Unflappable, Volatile, or Outspoken is active).`;
  }
  if (mediaStyle === "volatile" || mediaStyle === "short_tempered" || mediaStyle === "confrontational") {
    return `"${pLabel}" cannot co-exist with "${mLabel}" in FM27 because ${pLabel} requires higher Temperament/Sportsmanship than ${mLabel} allows.`;
  }
  if (mediaStyle === "unflappable") {
    return `"${pLabel}" cannot co-exist with "${mLabel}" in FM27 because Unflappable requires both 15+ Pressure and 15+ Temperament.`;
  }
  return `"${pLabel}" cannot co-exist with "${mLabel}" in Football Manager — re-check the player's Personal Information screen.`;
}

function resolveMentoringSlotBounds(
  personalityId: string,
  mediaStyle: MediaHandlingId | "none",
  age23Plus: boolean,
  isNewgen: boolean
): {
  valid: boolean;
  conflictReason?: string;
  ranges: MentoringBoundsMap;
} {
  const cacheKey = `${personalityId}|${mediaStyle}|${age23Plus ? 1 : 0}|${isNewgen ? 1 : 0}`;
  const hit = slotBoundsCache.get(cacheKey);
  if (hit) return hit;

  const pDef = PERSONALITIES.find((p) => p.id === personalityId) ?? PERSONALITIES[0];
  const solved = computeContainingMediaBounds(personalityId, mediaStyle, age23Plus, isNewgen);

  if (solved.valid || mediaStyle === "none") {
    const out = {
      valid: solved.valid,
      conflictReason: solved.valid
        ? undefined
        : `No valid 1–20 attribute profile matches "${pDef.label}" under these age/player settings.`,
      ranges: solved.ranges
    };
    slotBoundsCache.set(cacheKey, out);
    return out;
  }

  // Genuinely impossible Personality + Media Handling combination in FM27:
  // Fall back to personality-only bounds so dummy [1, 20] ranges never fabricate upgrades/downgrades.
  const baseOnly = computeContainingMediaBounds(personalityId, "none", age23Plus, isNewgen);
  const out = {
    valid: false,
    conflictReason: explainImpossiblePair(pDef.label, mediaStyle),
    ranges: baseOnly.ranges
  };
  slotBoundsCache.set(cacheKey, out);
  return out;
}

export function evaluateMentoringGroup(
  mentor: MentorSlotInput,
  mentees: MenteeSlotInput[]
): MentoringGroupEvaluation {
  const mentorPDef = PERSONALITIES.find((p) => p.id === mentor.personalityId);
  const mentorSolved = resolveMentoringSlotBounds(
    mentor.personalityId,
    mentor.mediaStyle,
    true,
    Boolean(mentorPDef?.newgenOnly)
  );

  const mPro = mentorSolved.ranges.professionalism;
  const mAmb = mentorSolved.ranges.ambition;
  const mDet = mentorSolved.ranges.determination;
  const mPre = mentorSolved.ranges.pressure;
  const mCon = mentorSolved.ranges.controversy;
  const mTem = mentorSolved.ranges.temperament;
  const mProMid = (mPro[0] + mPro[1]) / 2;
  const mPreMid = (mPre[0] + mPre[1]) / 2;
  const isLowHierarchy = mentor.hierarchy === "other_player";

  const mentorFlags: { tone: "positive" | "warning" | "danger"; text: string }[] = [];

  if (!mentorSolved.valid) {
    mentorFlags.push({
      tone: "warning",
      text:
        mentorSolved.conflictReason ||
        "This Personality + Media Handling pair cannot co-exist in FM27 — adjust Media Style."
    });
  }

  if (isLowHierarchy) {
    mentorFlags.push({
      tone: "warning",
      text: "Low Hierarchy Standing: Regular / newly signed backups exert negligible mentoring pull until rising to Influential or Team Leader."
    });
  } else if (mentor.hierarchy === "team_leader") {
    mentorFlags.push({
      tone: "positive",
      text: "Team Leader Standing: Maximum dressing-room influence speed across hidden attributes and Player Traits."
    });
  }

  if (
    mentorSolved.valid &&
    mentor.mediaStyle === "none" &&
    (mPro[0] < 15 || mCon[1] >= 15 || mTem[0] <= 7)
  ) {
    mentorFlags.push({
      tone: "warning",
      text: `Media Style Not Checked: Open Personal Information in FM27 — without confirming Level-headed, Evasive, or Reserved, "${mentorPDef?.label ?? "this mentor"}" can hide low Professionalism (${mPro[0]}–${mPro[1]}) or Outspoken Controversy (15–20).`
    });
  }

  if (mentorSolved.valid && mCon[0] >= 15) {
    mentorFlags.push({
      tone: "danger",
      text: `Hidden Controversy Contamination (${mCon[0]}–${mCon[1]}): Outspoken media handling proves high Controversy, which rubs off on wonderkids even when Professionalism is high.`
    });
  }

  if (mentorSolved.valid && mTem[1] <= 7) {
    mentorFlags.push({
      tone: "danger",
      text: `Volatile / Low Temperament (${mTem[0]}–${mTem[1]}): Elevated red-card and dressing-room friction risk.`
    });
  }

  if (mentorSolved.valid && mPro[0] >= 15 && mCon[1] <= 14) {
    mentorFlags.push({
      tone: "positive",
      text: `Proven High Professionalism (${mPro[0]}–${mPro[1]}) with clean Controversy (${mCon[0]}–${mCon[1]}).`
    });
  } else if (mentorSolved.valid && mPro[1] <= 12) {
    mentorFlags.push({
      tone: "danger",
      text: `Weak Mentor Professionalism (${mPro[0]}–${mPro[1]}): Will drag high-potential youngsters down in training effort.`
    });
  } else if (mentorSolved.valid && mPro[0] < 14) {
    mentorFlags.push({
      tone: "warning",
      text: `Unproven Mentor Professionalism (${mPro[0]}–${mPro[1]}): Not guaranteed to improve wonderkid training ethic — prefer Model Citizen, Model Professional, Professional, Resolute, or Evasive/Reserved veterans (15+).`
    });
  }

  if (mentorSolved.valid && mAmb[1] <= 7) {
    mentorFlags.push({
      tone: "warning",
      text: `Low Mentor Ambition (${mAmb[0]}–${mAmb[1]}): Risks pulling down Ambition on high-drive prospects.`
    });
  }

  if (mentorSolved.valid && mDet[1] <= 11) {
    mentorFlags.push({
      tone: "warning",
      text: `Low Mentor Determination (${mDet[0]}–${mDet[1]}): Can drag down visible Determination on driven youngsters.`
    });
  }

  if (mentorSolved.valid && mPre[1] <= 9) {
    mentorFlags.push({
      tone: "warning",
      text: `Low Mentor Pressure (${mPre[0]}–${mPre[1]}): Risks pulling down big-match composure.`
    });
  }

  const selectedTraits = mentor.traitIds
    .map((id) => FM27_PPM_TRAITS.find((t) => t.id === id))
    .filter((t): t is PpmTraitDef => Boolean(t));

  const menteeOutcomes: MenteeOutcome[] = mentees.map((mentee) => {
    const menteePDef = PERSONALITIES.find((p) => p.id === mentee.personalityId);
    const requiresAge23 = Boolean(menteePDef?.minAge23);
    const solved = resolveMentoringSlotBounds(
      mentee.personalityId,
      mentee.mediaStyle,
      requiresAge23,
      true
    );
    const yPro = solved.ranges.professionalism;
    const yAmb = solved.ranges.ambition;
    const yDet = solved.ranges.determination;
    const yPre = solved.ranges.pressure;
    const yProMid = (yPro[0] + yPro[1]) / 2;
    const yPreMid = (yPre[0] + yPre[1]) / 2;

    const bothProfilesValid = mentorSolved.valid && solved.valid;
    const isEligible = mentee.squadUnit === "senior_training";

    const proDirection: "upgrade" | "plateau" | "downgrade" = !bothProfilesValid
      ? "plateau"
      : mPro[0] >= yPro[0] && mProMid >= yProMid + 2
      ? "upgrade"
      : mPro[1] <= yPro[1] && mProMid <= yProMid - 2
      ? "downgrade"
      : "plateau";
    const preDirection: "upgrade" | "plateau" | "downgrade" = !bothProfilesValid
      ? "plateau"
      : mPreMid >= yPreMid + 2
      ? "upgrade"
      : mPreMid <= yPreMid - 2
      ? "downgrade"
      : "plateau";

    const synergisticTraits: string[] = [];
    const toxicTraits: { label: string; reason: string }[] = [];

    for (const tr of selectedTraits) {
      if (tr.universalWarning) {
        toxicTraits.push({ label: tr.label, reason: tr.universalWarning });
      } else if (tr.badFor.includes(mentee.roleArchetype)) {
        toxicTraits.push({
          label: tr.label,
          reason:
            tr.badReasonByRole?.[mentee.roleArchetype] ??
            `Conflicts with ${mentee.roleArchetype.replace(/_/g, " ")} movement in FM27.`
        });
      } else if (tr.goodFor.includes(mentee.roleArchetype)) {
        synergisticTraits.push(tr.label);
      }
    }

    const notes: string[] = [];
    let verdictTone: "safe" | "caution" | "danger" = "safe";
    let headline = "Clean Professionalism & Trait Fit";

    if (!solved.valid) {
      verdictTone = "caution";
      headline = "Impossible FM27 Personality + Media Pair";
      notes.push(
        solved.conflictReason ||
          "This Personality + Media Handling combination cannot appear together on a player in FM27."
      );
    } else if (!mentorSolved.valid) {
      verdictTone = "caution";
      headline = "Fix Mentor Personality + Media Conflict First";
      notes.push(
        "Resolve the mentor's impossible Personality + Media Handling combination above to compute exact Professionalism rub-off."
      );
    } else if (!isEligible) {
      // U18 / U21 squad players receive ZERO senior mentoring until promoted to First-Team Squad
      verdictTone = "caution";
      headline = "Ineligible — Move to First-Team Squad First";
      notes.push(
        "U18/U21 squad players cannot join senior mentoring groups until moved to the First-Team Squad (mark 'Available for U21s' to keep match sharpness)."
      );
      if (proDirection === "downgrade" || mCon[0] >= 15 || mTem[1] <= 7) {
        verdictTone = "danger";
        notes.push(
          "Warning before promoting: do NOT place into this mentor's group (mentor carries lower Professionalism or Outspoken/Volatile dressing-room risk)."
        );
      } else if (mPro[0] >= 15 && mCon[1] <= 14) {
        notes.push(
          `Once promoted to First-Team training, mentor can pull Professionalism toward ${mPro[0]}–${mPro[1]}.`
        );
      }
    } else {
      // Eligible senior-training mentee
      if (requiresAge23) {
        verdictTone = "caution";
        headline = "Age 23+ Personality — Limited Mentee Plasticity";
        notes.push(
          `${menteePDef?.label} only appears at age 23+; older players absorb far less hidden-attribute rub-off as mentees.`
        );
      }

      if (proDirection === "downgrade") {
        verdictTone = isLowHierarchy ? "caution" : "danger";
        headline = isLowHierarchy
          ? "Mentor Has Weaker Professionalism (Low Hierarchy)"
          : "Professionalism Downgrade Trap — Remove Mentee!";
        notes.push(
          `Mentee already holds stronger Professionalism (${yPro[0]}–${yPro[1]}) than Mentor (${mPro[0]}–${mPro[1]}). Mentoring pulls toward the mentor's level and can erode training ethic.`
        );
      } else if (proDirection === "upgrade") {
        if (isLowHierarchy) {
          verdictTone = "caution";
          headline = "Low Mentor Hierarchy — Minimal Rub-Off";
          notes.push(
            `Mentor holds higher Professionalism (${mPro[0]}–${mPro[1]} vs ${yPro[0]}–${yPro[1]}), but Regular / New Signing standing produces negligible rub-off until rising in squad hierarchy.`
          );
        } else if (yPro[1] >= mPro[0] && yPro[1] - yPro[0] >= 10) {
          notes.push(
            `Likely pulls Professionalism upward (${yPro[0]}–${yPro[1]} → ${mPro[0]}–${mPro[1]}); check mentee's Media Handling to confirm they aren't already 15+ Evasive/Reserved.`
          );
        } else {
          notes.push(
            `Pulls hidden Professionalism upward (${yPro[0]}–${yPro[1]} → ${mPro[0]}–${mPro[1]}).`
          );
        }
      } else if (yPro[0] >= 15) {
        if (verdictTone === "safe") verdictTone = "caution";
        headline = "Already 15+ Professionalism — Graduate Soon";
        notes.push(
          `Mentee already sits at ${yPro[0]}–${yPro[1]} Professionalism; keep grouped only if chasing a beneficial Player Trait.`
        );
      } else if (mPro[0] < 14) {
        if (verdictTone === "safe") verdictTone = "caution";
        headline = "Unproven Mentor Professionalism — Upgrade Mentor";
        notes.push(
          `Mentor Professionalism (${mPro[0]}–${mPro[1]}) is not proven above ${yPro[0]}–${yPro[1]}; verify Media Style or switch to a 15+ Professionalism veteran.`
        );
      }

      if (yDet[0] >= 15 && mDet[1] <= 14) {
        verdictTone = mDet[1] <= 9 && !isLowHierarchy ? "danger" : verdictTone === "danger" ? "danger" : "caution";
        if (headline === "Clean Professionalism & Trait Fit") {
          headline = "Determination Trade-Off Warning";
        }
        notes.push(
          `Determination Trade-Off: Mentor's lower Determination (${mDet[0]}–${mDet[1]}) can pull down this prospect's ${yDet[0]}–${yDet[1]} Determination while raising Professionalism.`
        );
      }

      if (yAmb[0] >= 15 && mAmb[1] <= 9) {
        if (verdictTone === "safe") verdictTone = "caution";
        if (headline === "Clean Professionalism & Trait Fit") {
          headline = "Ambition Drag Warning";
        }
        notes.push(
          `Ambition Drag: Mentor's low Ambition (${mAmb[0]}–${mAmb[1]}) can pull down this prospect's ${yAmb[0]}–${yAmb[1]} Ambition drive.`
        );
      }

      if (mCon[0] >= 15 || mTem[1] <= 7) {
        verdictTone = "danger";
        headline = "Dressing-Room Contamination Risk (Controversy / Temperament)";
        notes.push(
          "Mentor's Outspoken/Volatile hidden stats risk passing high Controversy or poor Temperament onto this prospect."
        );
      }

      if (toxicTraits.length > 0) {
        verdictTone = verdictTone === "danger" ? "danger" : "caution";
        if (
          headline === "Clean Professionalism & Trait Fit" ||
          headline === "Already 15+ Professionalism — Graduate Soon"
        ) {
          headline = `Trait Conflict Warning (${toxicTraits.map((t) => t.label).join(", ")})`;
        }
        toxicTraits.forEach((t) => notes.push(`Trait Risk (${t.label}): ${t.reason}`));
      }

      if (synergisticTraits.length > 0 && !isLowHierarchy) {
        notes.push(`Beneficial Player Trait rub-off: ${synergisticTraits.join(", ")}.`);
      }

      if (isLowHierarchy && verdictTone === "safe") {
        verdictTone = "caution";
        headline = "Low Mentor Hierarchy — Minimal Effect";
      }

      if (notes.length === 0) {
        notes.push("Compatible Professionalism and clean Player Trait alignment.");
      }
    }

    return {
      name: mentee.name,
      valid: solved.valid,
      eligible: isEligible,
      menteeProRange: yPro,
      menteePreRange: yPre,
      proDirection,
      preDirection,
      synergisticTraits,
      toxicTraits,
      verdictTone,
      headline,
      notes
    };
  });

  let overallTone: "safe" | "caution" | "danger" = "safe";
  if (
    menteeOutcomes.some((o) => o.verdictTone === "danger") ||
    mentorFlags.some((f) => f.tone === "danger")
  ) {
    overallTone = "danger";
  } else if (
    menteeOutcomes.some((o) => o.verdictTone === "caution") ||
    mentorFlags.some((f) => f.tone === "warning") ||
    !mentorSolved.valid ||
    mPro[0] < 14 ||
    mCon[1] > 14 ||
    isLowHierarchy
  ) {
    overallTone = "caution";
  }

  const overallVerdict =
    overallTone === "safe"
      ? "Approved Mentoring Group — Proven High Professionalism & Clean Trait Fit"
      : overallTone === "danger"
      ? "High Contamination Risk — Replace Mentor or Remove Flagged Mentee"
      : "Conditional Group — Review Squad Unit, Media Style, or Trait Warnings Below";

  return {
    mentorProRange: mPro,
    mentorAmbRange: mAmb,
    mentorPreRange: mPre,
    mentorConRange: mCon,
    mentorTemRange: mTem,
    mentorValid: mentorSolved.valid,
    mentorConflict: mentorSolved.conflictReason,
    overallTone,
    overallVerdict,
    mentorFlags,
    menteeOutcomes
  };
}
