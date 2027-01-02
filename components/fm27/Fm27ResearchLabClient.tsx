"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { copyPlainText, Fm27QuickStart, Fm27Shell, safeReadPrefs, safeWritePrefs } from "./Fm27Shell";
import { trackToolInteract } from "@/lib/fm27Analytics";

type StudyTab = "elasticity" | "training" | "effectiveness";
type PosFilter = "st" | "am" | "wb" | "cb" | "dm" | "gk" | "squad";
type OutfieldSlot = "st" | "am" | "wb" | "cb" | "dm";
type GaugeId = "understanding" | "ability" | "buyin" | "nextmatch";
type WeekTypeId = "one_match" | "two_match" | "preseason" | "u21_youth";
type TeStageId = "building" | "settled";
type SessionKind = "tactical" | "prep" | "dev" | "phys" | "rest" | "match";

interface TrainingSlotItem {
  label: string;
  kind: SessionKind;
}

interface TrainingDayPlan {
  day: string;
  slots: [TrainingSlotItem, TrainingSlotItem, TrainingSlotItem];
}

const SESSION_BADGE_STYLES: Record<SessionKind, { bg: string; color: string; border: string }> = {
  tactical: { bg: "var(--accent-soft)", color: "var(--accent-ink)", border: "var(--accent-line)" },
  prep: { bg: "var(--info-soft)", color: "var(--info-ink)", border: "var(--info-line)" },
  dev: { bg: "var(--gold-soft)", color: "var(--gold-ink)", border: "var(--gold-line)" },
  phys: { bg: "var(--supp-soft)", color: "var(--supp-ink)", border: "var(--supp-line)" },
  rest: { bg: "var(--bg-pill)", color: "var(--ink-3)", border: "var(--line)" },
  match: { bg: "var(--accent)", color: "#ffffff", border: "var(--accent)" }
};

const EDITABLE_SLOT_CYCLE: TrainingSlotItem[] = [
  { label: "Rest", kind: "rest" },
  { label: "Individual Development", kind: "dev" },
  { label: "Conditioning", kind: "phys" },
  { label: "Light Conditioning", kind: "phys" },
  { label: "Attacking Ball Work", kind: "dev" },
  { label: "Defensive Ball Work", kind: "dev" },
  { label: "In Possession Shape", kind: "tactical" },
  { label: "Pressing Trap", kind: "tactical" },
  { label: "Press Avoidance", kind: "prep" },
  { label: "Corners / Set Pieces", kind: "prep" },
  { label: "Recovery", kind: "phys" },
  { label: "Team Bonding", kind: "phys" },
  { label: "Theory - Shadow Play", kind: "dev" }
];

function buildWeeklyTrainingPlan(weekType: WeekTypeId, teStage: TeStageId): TrainingDayPlan[] {
  const s = (label: string, kind: SessionKind): TrainingSlotItem => ({ label, kind });
  const isBuild = teStage === "building";

  if (weekType === "two_match") {
    return [
      { day: "Sun", slots: [s("Rest", "rest"), s("Rest", "rest"), s("Rest", "rest")] },
      {
        day: "Mon",
        slots: isBuild
          ? [s("In Possession Shape", "tactical"), s("Pressing Trap", "tactical"), s("Individual Development", "dev")]
          : [s("Attacking Ball Work", "dev"), s("Individual Development", "dev"), s("Defensive Ball Work", "dev")]
      },
      { day: "Tue", slots: [s("Corners / Set Pieces", "prep"), s("Individual Development", "dev"), s("Rest", "rest")] },
      { day: "Wed", slots: [s("Rest", "rest"), s("Midweek Match", "match"), s("Rest", "rest")] },
      { day: "Thu", slots: [s("Rest", "rest"), s("Rest", "rest"), s("Rest", "rest")] },
      {
        day: "Fri",
        slots: isBuild
          ? [s("Line of Engagement", "tactical"), s("Ball Progression", "prep"), s("Recovery", "phys")]
          : [s("Conditioning", "phys"), s("Individual Development", "dev"), s("Recovery", "phys")]
      },
      { day: "Sat", slots: [s("Rest", "rest"), s("League Match", "match"), s("Rest", "rest")] }
    ];
  }

  if (weekType === "preseason") {
    return [
      { day: "Mon", slots: [s("Conditioning", "phys"), s("Individual Development", "dev"), s("Attacking Ball Work", "dev")] },
      { day: "Tue", slots: [s("In Possession Shape", "tactical"), s("Pressing Trap", "tactical"), s("Line of Engagement", "tactical")] },
      { day: "Wed", slots: [s("Rest", "rest"), s("Friendly Match", "match"), s("Rest", "rest")] },
      { day: "Thu", slots: [s("Rest", "rest"), s("Rest", "rest"), s("Rest", "rest")] },
      { day: "Fri", slots: [s("Build Up", "tactical"), s("Chance Creation", "tactical"), s("Corners / Set Pieces", "prep")] },
      { day: "Sat", slots: [s("Rest", "rest"), s("Friendly Match", "match"), s("Rest", "rest")] },
      { day: "Sun", slots: [s("Rest", "rest"), s("Rest", "rest"), s("Rest", "rest")] }
    ];
  }

  if (weekType === "u21_youth") {
    return [
      { day: "Mon", slots: [s("Conditioning", "phys"), s("Individual Development", "dev"), s("Theory - Shadow Play", "dev")] },
      { day: "Tue", slots: [s("Rest", "rest"), s("Rest", "rest"), s("Rest", "rest")] },
      { day: "Wed", slots: [s("Conditioning", "phys"), s("Individual Development", "dev"), s("Tech - Chance Conversion", "dev")] },
      { day: "Thu", slots: [s("Individual Development", "dev"), s("Transition - Restrict", "dev"), s("Recovery", "phys")] },
      { day: "Fri", slots: [s("Corners / Set Pieces", "prep"), s("Individual Development", "dev"), s("Rest", "rest")] },
      { day: "Sat", slots: [s("Rest", "rest"), s("Youth Match", "match"), s("Rest", "rest")] },
      { day: "Sun", slots: [s("Rest", "rest"), s("Rest", "rest"), s("Rest", "rest")] }
    ];
  }

  // Standard 1-match league week (Saturday fixture — packed active days + 2 Full-Rest days to skip daily injury rolls)
  return [
    { day: "Sun", slots: [s("Rest", "rest"), s("Rest", "rest"), s("Rest", "rest")] },
    {
      day: "Mon",
      slots: isBuild
        ? [s("Conditioning", "phys"), s("In Possession Shape", "tactical"), s("Pressing Trap", "tactical")]
        : [s("Conditioning", "phys"), s("Attacking Ball Work", "dev"), s("Individual Development", "dev")]
    },
    {
      day: "Tue",
      slots: [s("Rest", "rest"), s("Rest", "rest"), s("Rest", "rest")]
    },
    {
      day: "Wed",
      slots: isBuild
        ? [s("Line of Engagement", "tactical"), s("Individual Development", "dev"), s("Attacking Ball Work", "dev")]
        : [s("Conditioning", "phys"), s("Defensive Ball Work", "dev"), s("Individual Development", "dev")]
    },
    {
      day: "Thu",
      slots: isBuild
        ? [s("Build Up", "tactical"), s("Chance Creation", "tactical"), s("Individual Development", "dev")]
        : [s("Attacking Ball Work", "dev"), s("Individual Development", "dev"), s("Recovery", "phys")]
    },
    {
      day: "Fri",
      slots: [s("In Possession Shape", "tactical"), s("Corners / Set Pieces", "prep"), s("Recovery", "phys")]
    },
    { day: "Sat", slots: [s("Rest", "rest"), s("League Match", "match"), s("Rest", "rest")] }
  ];
}

interface OutfieldStudyRow {
  attr: string;
  squadPtsPer1: number | null; // Fm-Match-Lab Study 12 (21,000 matches, 1–20 dose-response) & Study 01 (32,700 matches) over 38 matches
  slotPtsPer1: Record<OutfieldSlot, number | null>; // Fm-Match-Lab Study 13b (50,000 matches, solo-slot +1 point over 38 matches); null = within ±0.03 solo-slot noise
  curveNote: string;
  isRoleSpecific?: boolean;
}

interface RoleTypeGuide {
  title: string;
  examples: string;
  mustHave: string;
  note: string;
}

const POSITION_ROLE_TYPES: Record<PosFilter, RoleTypeGuide[]> = {
  squad: [
    {
      title: "High-Press / Transition XI",
      examples: "4-2-3-1 / 4-3-3 Gegenpress",
      mustHave: "Acceleration, Pace, Stamina, Anticipation",
      note: "Fast recovery speed & Stamina win loose balls higher and create more transition chances."
    },
    {
      title: "Set-Piece & Cross-Heavy XI",
      examples: "3-4-2-1 / Wing-Play",
      mustHave: "Jumping Reach (16+), Strength, Crossing, Bravery",
      note: "Jumping Reach from 16 → 20 snowballs aerial goal difference at both ends of the pitch."
    },
    {
      title: "Patient Possession XI",
      examples: "3-2-4-1 / Control Possession",
      mustHave: "First Touch, Dribbling, Anticipation, Concentration, Passing",
      note: "Even in possession systems, Dribbling + Anticipation carry past press traps reliably."
    }
  ],
  st: [
    {
      title: "1. Speed / Run-in-Behind Striker",
      examples: "Channel Forward · Centre Forward · Poacher",
      mustHave: "Acceleration, Pace, Off The Ball, Anticipation, Composure",
      note: "Separates from defenders to reach far more 1-on-1 shots — Pace (+0.21/pt) leads all striker stats."
    },
    {
      title: "2. Aerial / Hold-Up Striker",
      examples: "Target Forward · Physical Centre Forward",
      mustHave: "Jumping Reach (16+), Strength, Heading, Bravery, Balance",
      note: "Jumping Reach (+0.19/pt) is nearly equal to Pace on Strikers when fed crosses and corners."
    },
    {
      title: "3. Link-Up / Dropping Striker",
      examples: "False Nine · Deep-Lying Forward",
      mustHave: "First Touch, Passing, Vision, Decisions, Balance, Dribbling",
      note: "Pulls centre-backs out of line so fast Inside Forwards or Second Strikers run in behind."
    }
  ],
  am: [
    {
      title: "1. Goal-Scoring Wide Forward",
      examples: "Inside Forward · Wide Forward · Second Striker",
      mustHave: "Pace, Acceleration, Jumping Reach, Stamina, Dribbling",
      note: "Cuts inside onto through-balls and far-post crosses; Pace (+0.17/pt) & Accel (+0.15/pt) lead."
    },
    {
      title: "2. Touchline Byline Winger",
      examples: "Winger · Wide Midfielder",
      mustHave: "Pace, Acceleration, Stamina, Dribbling, Crossing",
      note: "Beats the full-back down the line to deliver low cutbacks or far-post headers."
    },
    {
      title: "3. Central #10 Creator",
      examples: "Advanced Playmaker · Free Role · Channel Midfielder",
      mustHave: "First Touch, Technique, Vision, Passing, Anticipation, Dribbling",
      note: "Role-specific passing & vision unlock low blocks once athletic baseline is met."
    }
  ],
  wb: [
    {
      title: "1. Overlapping Flank Runner",
      examples: "Wing-Back · Advanced Wing-Back",
      mustHave: "Acceleration, Pace, Stamina, Dribbling, Crossing",
      note: "Covers the entire flank for 90 minutes — Accel (+0.17/pt), Pace (+0.17/pt) & Stamina (+0.10/pt) lead."
    },
    {
      title: "2. Inverted Midfield Creator",
      examples: "Playmaking Wing-Back · Inside Wing-Back",
      mustHave: "Passing, First Touch, Decisions, Composure, Tackling, Anticipation",
      note: "Steps into DM alongside your #6 during build-up to recycle play and stop counters."
    },
    {
      title: "3. Back-Three Stay-Home Defender",
      examples: "Inside Full-Back · Holding Full-Back",
      mustHave: "Tackling, Marking, Positioning, Jumping Reach, Concentration, Pace",
      note: "Tucks in as a 3rd Centre-Back when your opposite Wing-Back pushes high."
    }
  ],
  cb: [
    {
      title: "1. Aerial & High-Line Dominator",
      examples: "Covering Centre-Back · Wide Centre-Back",
      mustHave: "Jumping Reach (16+), Acceleration, Pace, Anticipation, Balance",
      note: "Jumping Reach (+0.32/pt) delivers the single largest single-player point gain on the pitch, followed by Acceleration (+0.20/pt)."
    },
    {
      title: "2. Build-Up Progressive Defender",
      examples: "Ball-Playing Centre-Back · Advanced CB · Overlapping CB",
      mustHave: "Jumping Reach, Acceleration, Pace, Passing, Composure, First Touch",
      note: "Breaks the first press line; never sacrifice Jumping Reach & Acceleration for Passing alone."
    },
    {
      title: "3. Low-Block Box Stopper",
      examples: "No-Nonsense CB · Stopping Centre-Back",
      mustHave: "Jumping Reach (17+), Strength, Tackling, Aggression, Positioning",
      note: "In deep defensive blocks with little space behind, aerial reach clears repeated crosses."
    }
  ],
  dm: [
    {
      title: "1. Athletic Ball-Winning Shield",
      examples: "Screening DM · Pressing DM · Half-Back",
      mustHave: "Acceleration, Pace, Stamina, Anticipation, Positioning, Tackling",
      note: "Covers ground horizontally in front of CBs — Accel (+0.15/pt), Pace (+0.12/pt) & Stamina (+0.09/pt) lead."
    },
    {
      title: "2. Tempo Controller (#6)",
      examples: "Deep-Lying Playmaker · Midfield Playmaker",
      mustHave: "First Touch, Passing, Composure, Decisions, Vision, Positioning",
      note: "Recycles possession cleanly; pair him with an athletic ball-winner or Inside Wing-Back."
    },
    {
      title: "3. Two-Way Engine (#8)",
      examples: "Box-to-Box Midfielder · Pressing CM · Channel Midfielder",
      mustHave: "Acceleration, Pace, Stamina, Anticipation, Work Rate, Off The Ball",
      note: "Arrives in the box and tracks runners back for 90 minutes without late-match drop-off."
    }
  ],
  gk: [
    {
      title: "1. Shot-Stopping Foundation (All GKs)",
      examples: "Goalkeeper · Line-Holding Keeper",
      mustHave: "Agility (+0.58/pt), Reflexes (+0.50/pt), Aerial Reach (+0.16/pt)",
      note: "Agility (−0.93 goals conceded/pt) and Reflexes (−0.76 goals/pt) dominate every GK test."
    },
    {
      title: "2. High-Line Sweeper Keeper",
      examples: "Sweeper Keeper (OOP)",
      mustHave: "Agility, Reflexes, Acceleration (+0.16/pt), Rushing Out, Anticipation",
      note: "Acceleration (+0.16/pt) directly helps sweepers reach through-balls behind a high line."
    },
    {
      title: "3. Build-Up Ball-Playing Keeper",
      examples: "Ball-Playing Goalkeeper (IP)",
      mustHave: "Agility, Reflexes, Aerial Reach, Handling (+0.05/pt), Kicking",
      note: "Prioritize Agility & Reflexes first — distribution attributes never compensate for weak shot-stopping."
    }
  ]
};

// Published Data from Fm-Match-Lab Open Dataset (github.com/caiograco289/Fm-Match-Lab):
// - Study 12 (21,000 matches, 1–20 dose-response xPts; Strength & Finishing from Study 12 actual Points / goal-conversion table) & Study 01 (32,700 matches): Whole-squad +1 level over 38 matches
// - Study 13b (50,000 matches): Single-position +1 attribute level across 38-match league season
// Zero interpolated, rescaled, or fabricated decimals!
const OUTFIELD_STUDY_ROWS: OutfieldStudyRow[] = [
  {
    attr: "Acceleration",
    squadPtsPer1: 2.58,
    slotPtsPer1: { st: 0.20, am: 0.15, wb: 0.17, cb: 0.20, dm: 0.15 },
    curveNote: "First-step burst — top-2 point driver at every outfield position"
  },
  {
    attr: "Pace",
    squadPtsPer1: 2.36,
    slotPtsPer1: { st: 0.21, am: 0.17, wb: 0.17, cb: 0.13, dm: 0.12 },
    curveNote: "Top speed — #1 single-player point driver for Strikers (+0.21/pt), Wingers/AMs & Full-Backs"
  },
  {
    attr: "Jumping Reach",
    squadPtsPer1: 1.33,
    slotPtsPer1: { st: 0.19, am: 0.10, wb: 0.08, cb: 0.32, dm: 0.06 },
    curveNote: "#1 single-player gain on Centre-Backs (+0.32/pt) & elite on Strikers (+0.19/pt)"
  },
  {
    attr: "Stamina",
    squadPtsPer1: 1.29,
    slotPtsPer1: { st: 0.07, am: 0.10, wb: 0.10, cb: 0.08, dm: 0.09 },
    curveNote: "Sustains pressing & sprint speed past minute 65 across every outfield unit"
  },
  {
    attr: "Anticipation",
    squadPtsPer1: 0.91,
    slotPtsPer1: { st: 0.10, am: 0.07, wb: 0.07, cb: 0.10, dm: 0.07 },
    curveNote: "#1 mental attribute — earliest reaction to loose balls, rebounds & cutbacks"
  },
  {
    attr: "Concentration",
    squadPtsPer1: 0.89,
    slotPtsPer1: { st: 0.06, am: 0.03, wb: 0.07, cb: 0.05, dm: 0.02 },
    curveNote: "Reduces costly defensive & transition lapses across a 38-match season"
  },
  {
    attr: "Dribbling",
    squadPtsPer1: 0.88,
    slotPtsPer1: { st: 0.05, am: 0.07, wb: 0.08, cb: 0.03, dm: 0.02 },
    curveNote: "#1 technical ball-progression stat — strongest on Wide players & Full-Backs"
  },
  {
    attr: "Balance",
    squadPtsPer1: 0.62,
    slotPtsPer1: { st: 0.09, am: 0.03, wb: 0.06, cb: 0.10, dm: 0.04 },
    curveNote: "Physical stability in shoulder-to-shoulder duels — strongest on CBs (+0.10/pt) & Strikers (+0.09/pt)"
  },
  {
    attr: "Strength",
    squadPtsPer1: 1.37,
    slotPtsPer1: { st: null, am: null, wb: null, cb: null, dm: null },
    curveNote: "From Study 12 actual Points / goal-conversion table (+0.69 pts/game across 1→20; +0.34 in xPts-only table) — converts chances into goals; minimal solo-slot xPts"
  },
  {
    attr: "Work Rate",
    squadPtsPer1: 0.65,
    slotPtsPer1: { st: null, am: null, wb: null, cb: null, dm: null },
    curveNote: "Helps across the Full Squad (+0.65 pts), flattening from ~9–12 upward; minimal gain on one player alone"
  },
  {
    attr: "Finishing",
    squadPtsPer1: 0.55,
    slotPtsPer1: { st: null, am: null, wb: null, cb: null, dm: null },
    curveNote: "Actual goal-conversion Points metric (+0.55 pts across Full Squad; 0.00 in Study 12 xPts table) — converts shots rather than creating new chances"
  },
  // Role-Specific / High-CA-Cost Attributes (Zero fake decimals — shown honestly!)
  {
    attr: "Passing & Vision",
    isRoleSpecific: true,
    squadPtsPer1: null,
    slotPtsPer1: { st: null, am: null, wb: null, cb: null, dm: null },
    curveNote: "Role-dependent — target on Playmakers & False 9s once athletic minimums are met"
  },
  {
    attr: "Decisions & Off The Ball",
    isRoleSpecific: true,
    squadPtsPer1: null,
    slotPtsPer1: { st: null, am: null, wb: null, cb: null, dm: null },
    curveNote: "Expensive in Current Ability (CA); complements speed rather than replacing it"
  },
  {
    attr: "Marking & Tackling",
    isRoleSpecific: true,
    squadPtsPer1: null,
    slotPtsPer1: { st: null, am: null, wb: null, cb: null, dm: null },
    curveNote: "Role-dependent — defenders still need recovery Pace & Jumping Reach first"
  }
];

// Verbatim Fm-Match-Lab Study 13b Goalkeeper Results (50,000 matches, per +1 attribute point over 38 matches)
const GK_STUDY_13B: {
  attr: string;
  tier: "S-Tier" | "A-Tier" | "B-Tier" | "Low Solo";
  ptsPer1: number | null;
  goalsSavedPer1: string;
  note: string;
}[] = [
  {
    attr: "Agility",
    tier: "S-Tier",
    ptsPer1: 0.58,
    goalsSavedPer1: "−0.93 goals conceded / +1 pt",
    note: "#1 Goalkeeper attribute — dive speed & second-save recovery"
  },
  {
    attr: "Reflexes",
    tier: "S-Tier",
    ptsPer1: 0.50,
    goalsSavedPer1: "−0.76 goals conceded / +1 pt",
    note: "#2 Goalkeeper attribute — close-range shot-stopping & reaction saves"
  },
  {
    attr: "Aerial Reach",
    tier: "A-Tier",
    ptsPer1: 0.16,
    goalsSavedPer1: "−0.23 goals conceded / +1 pt",
    note: "High-cross & set-piece claiming in crowded six-yard boxes"
  },
  {
    attr: "Acceleration",
    tier: "A-Tier",
    ptsPer1: 0.16,
    goalsSavedPer1: "−0.15 goals conceded / +1 pt",
    note: "Off-the-line speed to sweep through-balls behind a high defensive block"
  },
  {
    attr: "Handling",
    tier: "B-Tier",
    ptsPer1: 0.05,
    goalsSavedPer1: "−0.11 goals conceded / +1 pt",
    note: "Cleanly holding shots instead of parrying rebounds into the box"
  },
  {
    attr: "Positioning, 1v1s & Concentration",
    tier: "Low Solo",
    ptsPer1: null,
    goalsSavedPer1: "~0.00 in solo +1 GK tests",
    note: "No measurable solo point gain in isolated GK tests — never trade Agility or Reflexes for these"
  }
];

const FM27_GAUGES: {
  id: GaugeId;
  number: string;
  title: string;
  subtitle: string;
  inGameSubAreas: string[];
  howToFix: string[];
  toolLink?: { href: string; label: string };
}[] = [
  {
    id: "understanding",
    number: "Gauge 1",
    title: "Tactical Understanding",
    subtitle: "Squad familiarity across FM27's 8 In-Possession & Out-of-Possession tactical areas",
    inGameSubAreas: [
      "In Possession Shape",
      "Passing Style",
      "Build Up",
      "Chance Creation",
      "Out Of Possession Shape",
      "Line of Engagement",
      "Pressing Intensity",
      "Pressing Trap"
    ],
    howToFix: [
      "Prioritize In Possession Shape (buffs in-match Anticipation + Off The Ball) and Pressing Trap (buffs Anticipation + Tackling) first, followed by Line of Engagement (Concentration + Marking).",
      "Target the 85+ / 40+ UI Split (Studies 25 & 29): keep In Possession Shape and Pressing Trap at 85+ on the Tactical Effectiveness display while holding Line of Engagement, Build Up, Chance Creation, and Passing Style at 40+. Pushing the top two from 85 to 100 while letting those four drop below 40 costs +6.8 xPts/season.",
      "Keep one primary In/Out-of-Possession shape steady — moving tactical sliders costs familiarity points until re-trained."
    ]
  },
  {
    id: "ability",
    number: "Gauge 2",
    title: "Player Ability",
    subtitle: "Whether your starting XI's 1–20 attributes actually suit their assigned IP & OOP roles",
    inGameSubAreas: [
      "In-Possession Role Key & Preferable Attributes",
      "Out-of-Possession Role Key Attributes",
      "Positional Familiarity (Natural vs Accomplished)"
    ],
    howToFix: [
      "Avoid assigning demanding roles (Playmaking Wing-Back, Ball-Playing GK, Free Role) to lower-league players with 9–11 Passing, Vision, or Composure.",
      "Pair low-Work-Rate attackers with Outlet OOP roles (Wide Outlet Winger / Central Outlet CF) instead of Tracking OOP roles.",
      "Check your squad's exact 1–20 Key averages across all 79 FM27 roles before locking your shape."
    ],
    toolLink: { href: "/fm27-role-calculator", label: "Check Squad 1–20 Role Fit →" }
  },
  {
    id: "buyin",
    number: "Gauge 3",
    title: "Player Buy-In",
    subtitle: "No measurable direct in-match xPts effect (Study 25) — tracks dressing-room morale, managerial support & promise health",
    inGameSubAreas: [
      "Managerial Support",
      "Teammates & Staff Relationships",
      "Manager Tendencies"
    ],
    howToFix: [
      "Direct Match Impact (Study 25, 80,000 matches): Varying the Player Buy-In gauge byte from 8 to 95 produced no measurable direct xPts gain inside the match engine. Use it as a save-management indicator for locker-room harmony, contract-promise compliance, and managerial backing rather than an on-pitch stat boost.",
      "Praise players who train or play at 7.75+ each week — Patch 27.2 fixed the Praise Form backlash bug, so positive feedback now safely builds Managerial Support and prevents dressing-room mutinies.",
      "Avoid unnecessary contract promises (star playing time or role locks) that trigger transfer requests if broken, and audit hidden Pressure (1–3 costs up to 0.68 pts/game in Study 27) and Mentoring groups separately."
    ],
    toolLink: { href: "/fm27-player-personalities-mentoring-guide", label: "Test Mentoring Group & Hidden Stats →" }
  },
  {
    id: "nextmatch",
    number: "Gauge 4",
    title: "Next Match Info",
    subtitle: "No measurable direct in-match xPts effect (Study 25) — provides pre-match opposition scouting & analyst reports at zero fatigue",
    inGameSubAreas: [
      "Opposition Scouting Report",
      "Opposition Tactical & Data Analysis Report"
    ],
    howToFix: [
      "Direct Match Impact (Study 25, 80,000 matches): Varying Next Match Info from 8 to 95 produced no measurable automatic xPts boost on the pitch. Its real value is giving you pre-match opposition formation, weakness, and analyst reports so you can make informed tactical adjustments.",
      "Open Staff → Responsibilities → Delegation → Scouting and assign 'Provide Next Opposition Report' to an active Scout (Judging Ability + Tactical Knowledge) and Performance Analyst (Analysing Data + Tactical Knowledge).",
      "Because delegation is handled by backroom staff off the pitch, filling Next Match Info costs zero player condition or training-injury risk."
    ],
    toolLink: { href: "/fm27-staff-calculator", label: "Check Performance Analyst & Scout →" }
  }
];

export function Fm27ResearchLabClient({ seoFooter }: { seoFooter: React.ReactNode }) {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [tab, setTab] = useState<StudyTab>("elasticity");
  const [posFilter, setPosFilter] = useState<PosFilter>("st");
  const [showRoleSpecific, setShowRoleSpecific] = useState<boolean>(false);
  const [activeGaugeId, setActiveGaugeId] = useState<GaugeId>("understanding");
  const [weekType, setWeekType] = useState<WeekTypeId>("one_match");
  const [teStage, setTeStage] = useState<TeStageId>("building");
  const [customPlan, setCustomPlan] = useState<TrainingDayPlan[] | null>(null);
  const [slotPicker, setSlotPicker] = useState<{
    dayIdx: number;
    slotIdx: 0 | 1 | 2;
    top: number;
    left: number;
  } | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!slotPicker) return;
    const onClose = () => setSlotPicker(null);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSlotPicker(null);
    };
    window.addEventListener("click", onClose);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("click", onClose);
      window.removeEventListener("keydown", onKey);
    };
  }, [slotPicker]);

  const presetPlan = useMemo(
    () => buildWeeklyTrainingPlan(weekType, teStage),
    [weekType, teStage]
  );
  const weeklyPlan = customPlan ?? presetPlan;

  const scheduleStats = useMemo(() => {
    let fullRestDays = 0;
    let activeTrainDays = 0;
    let setPieceCount = 0;
    let anticipationTuCount = 0;
    weeklyPlan.forEach((d) => {
      const hasMatch = d.slots.some((s) => s.kind === "match");
      if (!hasMatch) {
        if (d.slots.every((s) => s.kind === "rest")) {
          fullRestDays++;
        } else {
          activeTrainDays++;
        }
      }
      d.slots.forEach((s) => {
        if (s.label.toLowerCase().includes("set piece") || s.label.toLowerCase().includes("corner")) {
          setPieceCount++;
        }
        if (
          s.label === "In Possession Shape" ||
          s.label === "Pressing Trap" ||
          s.label === "Theory - Shadow Play"
        ) {
          anticipationTuCount++;
        }
      });
    });
    return { fullRestDays, activeTrainDays, setPieceCount, anticipationTuCount };
  }, [weeklyPlan]);

  const setDaySlotItem = (dayIdx: number, slotIdx: 0 | 1 | 2, nextItem: TrainingSlotItem) => {
    const base = weeklyPlan.map((d) => ({
      day: d.day,
      slots: [...d.slots] as [TrainingSlotItem, TrainingSlotItem, TrainingSlotItem]
    }));
    const cur = base[dayIdx]?.slots[slotIdx];
    if (!cur || cur.kind === "match") return;
    base[dayIdx].slots[slotIdx] = { ...nextItem };
    setCustomPlan(base);
    setSlotPicker(null);
  };

  const toggleDayFullRest = (dayIdx: number) => {
    const base = weeklyPlan.map((d) => ({
      day: d.day,
      slots: [...d.slots] as [TrainingSlotItem, TrainingSlotItem, TrainingSlotItem]
    }));
    const targetDay = base[dayIdx];
    if (!targetDay || targetDay.slots.some((s) => s.kind === "match")) return;
    const isAlreadyFullRest = targetDay.slots.every((s) => s.kind === "rest");
    targetDay.slots = isAlreadyFullRest
      ? [
          { label: "Conditioning", kind: "phys" },
          { label: "Individual Development", kind: "dev" },
          { label: "Rest", kind: "rest" }
        ]
      : [
          { label: "Rest", kind: "rest" },
          { label: "Rest", kind: "rest" },
          { label: "Rest", kind: "rest" }
        ];
    setCustomPlan(base);
  };

  const flashToast = (msg: string) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToastMsg(msg);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMsg(null);
      toastTimerRef.current = null;
    }, 2300);
  };

  useEffect(() => {
    const prefs = safeReadPrefs();
    if (prefs.theme === "light") setTheme("light");
  }, []);

  const visibleOutfieldRows = useMemo(() => {
    if (posFilter === "gk") return [];
    const base = showRoleSpecific
      ? OUTFIELD_STUDY_ROWS
      : OUTFIELD_STUDY_ROWS.filter((r) => !r.isRoleSpecific);

    return [...base].sort((a, b) => {
      const va = posFilter === "squad" ? a.squadPtsPer1 ?? -1 : a.slotPtsPer1[posFilter] ?? -1;
      const vb = posFilter === "squad" ? b.squadPtsPer1 ?? -1 : b.slotPtsPer1[posFilter] ?? -1;
      if (vb !== va) return vb - va;
      return (b.squadPtsPer1 ?? -1) - (a.squadPtsPer1 ?? -1);
    });
  }, [posFilter, showRoleSpecific]);

  const activeGauge = useMemo(
    () => FM27_GAUGES.find((g) => g.id === activeGaugeId) ?? FM27_GAUGES[0],
    [activeGaugeId]
  );

  return (
    <Fm27Shell activeNav="research" theme={theme} seoFooter={seoFooter}>
      <header className="iw-top-bar">
        <div className="iw-h1-wrap">
          <h1 className="iw-h1">FM27 Meta Attributes &amp; Training Guide</h1>
          <span className="iw-h1-sub">
            Published match-sim attribute impact, Training Intensity setup &amp; FM27 4-Gauge Tactical Effectiveness
          </span>
        </div>

        <div className="iw-pill-toggles">
          <div className="iw-soft-seg" role="group" aria-label="Theme">
            <button
              type="button"
              className={theme === "dark" ? "is-active" : ""}
              onClick={() => {
                setTheme("dark");
                safeWritePrefs({ theme: "dark" });
              }}
            >
              Dark
            </button>
            <button
              type="button"
              className={theme === "light" ? "is-active" : ""}
              onClick={() => {
                setTheme("light");
                safeWritePrefs({ theme: "light" });
              }}
            >
              Light
            </button>
          </div>
        </div>
      </header>

      <Fm27QuickStart
        steps={[
          "Pick a Position below (Striker, CB, WB, GK...) to compare role types",
          "Read published league-point gains per +1 attribute point (zero made-up numbers)",
          "Switch tabs for FM27 Training Intensity bands or the 4-Gauge Tactic Troubleshooter"
        ]}
      />

      {/* 3 Single-Row Accessible Study Tabs */}
      <section className="iw-tab-bar" aria-label="Research lab sections">
        <div className="iw-tab-list" role="tablist" aria-label="Meta and training guide sections">
          <button
            id="tab-elasticity"
            type="button"
            role="tab"
            aria-controls="panel-elasticity"
            aria-selected={tab === "elasticity"}
            className={`iw-tab-btn ${tab === "elasticity" ? "is-active" : ""}`}
            onClick={(e) => {
              setTab("elasticity");
              e.currentTarget.scrollIntoView({ block: "nearest", inline: "nearest" });
            }}
          >
            <span>1. Stats by Position</span>
          </button>
          <button
            id="tab-training"
            type="button"
            role="tab"
            aria-controls="panel-training"
            aria-selected={tab === "training"}
            className={`iw-tab-btn ${tab === "training" ? "is-active" : ""}`}
            onClick={(e) => {
              setTab("training");
              e.currentTarget.scrollIntoView({ block: "nearest", inline: "nearest" });
            }}
          >
            <span>2. Weekly Training</span>
          </button>
          <button
            id="tab-effectiveness"
            type="button"
            role="tab"
            aria-controls="panel-effectiveness"
            aria-selected={tab === "effectiveness"}
            className={`iw-tab-btn ${tab === "effectiveness" ? "is-active" : ""}`}
            onClick={(e) => {
              setTab("effectiveness");
              e.currentTarget.scrollIntoView({ block: "nearest", inline: "nearest" });
            }}
          >
            <span>3. 4-Gauge Guide</span>
          </button>
        </div>
      </section>

      <div
        id="panel-elasticity"
        role="tabpanel"
        aria-labelledby="tab-elasticity"
        hidden={tab !== "elasticity"}
      >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
            <div className="iw-chips">
              <span style={{ fontSize: 12, color: "var(--ink-3)" }}>Position:</span>
              {(
                [
                  { id: "st", label: "Striker (ST)" },
                  { id: "am", label: "Winger / AM" },
                  { id: "wb", label: "Full-Back / WB" },
                  { id: "cb", label: "Centre-Back (CB)" },
                  { id: "dm", label: "DM / CM" },
                  { id: "gk", label: "Goalkeeper (GK)" },
                  { id: "squad", label: "Full Starting XI" }
                ] as { id: PosFilter; label: string }[]
              ).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className={`iw-mini-filter ${posFilter === p.id ? "is-active" : ""}`}
                  onClick={() => setPosFilter(p.id)}
                >
                  {p.label}
                </button>
              ))}
            </div>

            {posFilter !== "gk" && (
              <button
                type="button"
                className={`iw-chip ${showRoleSpecific ? "is-active" : ""}`}
                onClick={() => setShowRoleSpecific((v) => !v)}
              >
                <span>
                  {showRoleSpecific
                    ? "✓ Showing Role-Specific Stats"
                    : "+ Show Role-Specific Stats (Passing, Vision...)"}
                </span>
              </button>
            )}
          </div>

          {/* Role-Type Breakdown Cards */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
              gap: 10,
              marginBottom: 16
            }}
          >
            {POSITION_ROLE_TYPES[posFilter].map((rt) => (
              <div key={rt.title} className="iw-kpi-card" style={{ padding: "13px 15px" }}>
                <div style={{ fontSize: 13.5, fontWeight: 600, color: "var(--ink-1)" }}>{rt.title}</div>
                <div style={{ fontSize: 11.5, color: "var(--accent-ink)", fontWeight: 600, marginTop: 2 }}>
                  {rt.examples}
                </div>
                <div style={{ fontSize: 12, color: "var(--ink-1)", marginTop: 7 }}>
                  <strong>Prioritize:</strong> {rt.mustHave}
                </div>
                <p style={{ fontSize: 12, color: "var(--ink-3)", margin: "5px 0 0", lineHeight: 1.45 }}>
                  {rt.note}
                </p>
              </div>
            ))}
          </div>

          <div className="iw-sec-head">
            <h2 className="iw-sec-title">
              {posFilter === "squad"
                ? "Full Squad: League Points Gained per +1 Attribute Level (38 Matches · Study 12 21,000-Match 1–20 Dose-Response & Study 01 32,700-Match Sim)"
                : "Single Starter: League Points Gained per +1 Attribute on 1 Position Only (38 Matches · Study 13b 50,000-Match Sim)"}
            </h2>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
              <a
                href="https://github.com/caiograco289/Fm-Match-Lab"
                target="_blank"
                rel="noopener noreferrer"
                style={{ fontSize: 11.5, color: "var(--ink-3)", textDecoration: "underline" }}
              >
                Source: Fm-Match-Lab Open Sim Dataset (FM27 27.0) ↗
              </a>
              <Link
                href="/fm27-ca-calculator"
                style={{ fontSize: 12, fontWeight: 600, color: "var(--accent-ink)", textDecoration: "none" }}
              >
                Score any player&apos;s CA vs Meta Efficiency →
              </Link>
            </span>
          </div>

          {posFilter === "gk" ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {GK_STUDY_13B.map((row) => (
                <div key={row.attr} className="iw-research-row">
                  <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 215 }}>
                    <span
                      className="iw-best-mini"
                      style={
                        row.tier === "Low Solo"
                          ? { background: "var(--bg-pill)", color: "var(--ink-3)" }
                          : undefined
                      }
                    >
                      {row.tier}
                    </span>
                    <strong style={{ fontSize: 13.5 }}>{row.attr}</strong>
                  </div>
                  <div style={{ flex: 1, minWidth: 160 }}>
                    {row.ptsPer1 !== null && (
                      <div className="iw-bar-track">
                        <div
                          className="iw-bar-fill"
                          style={{ width: `${Math.round((row.ptsPer1 / 0.60) * 100)}%` }}
                        />
                      </div>
                    )}
                    <div style={{ fontSize: 11.5, color: "var(--ink-3)", marginTop: row.ptsPer1 !== null ? 3 : 0 }}>
                      <strong style={{ color: "var(--ink-2)" }}>{row.goalsSavedPer1}</strong> · {row.note}
                    </div>
                  </div>
                  <strong
                    className="tabular"
                    style={{
                      fontSize: 13,
                      color: row.ptsPer1 !== null ? "var(--accent-ink)" : "var(--ink-3)",
                      minWidth: 118,
                      textAlign: "right"
                    }}
                  >
                    {row.ptsPer1 !== null ? `+${row.ptsPer1.toFixed(2)} pts / +1` : "Minimal solo"}
                  </strong>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {visibleOutfieldRows.map((row) => {
                const val =
                  posFilter === "squad" ? row.squadPtsPer1 : row.slotPtsPer1[posFilter];
                const maxScale = posFilter === "squad" ? 2.65 : 0.34;
                const pct =
                  val !== null
                    ? Math.min(100, Math.max(6, Math.round((val / maxScale) * 100)))
                    : 0;
                const dynTier = row.isRoleSpecific
                  ? "Role-Specific"
                  : val === null
                  ? "Squad Only"
                  : posFilter === "squad"
                  ? val >= 1.3
                    ? "S-Tier"
                    : val >= 0.85
                    ? "A-Tier"
                    : "B-Tier"
                  : val >= 0.17
                  ? "S-Tier"
                  : val >= 0.08
                  ? "A-Tier"
                  : "B-Tier";

                return (
                  <div key={row.attr} className="iw-research-row">
                    <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 205 }}>
                      <span
                        className="iw-best-mini"
                        style={{
                          background:
                            dynTier === "S-Tier"
                              ? "var(--accent)"
                              : dynTier === "A-Tier"
                              ? "var(--accent-soft)"
                              : dynTier === "Role-Specific"
                              ? "var(--supp-soft)"
                              : "var(--bg-pill)",
                          color:
                            dynTier === "S-Tier"
                              ? "#fff"
                              : dynTier === "A-Tier"
                              ? "var(--accent-ink)"
                              : dynTier === "Role-Specific"
                              ? "var(--supp-ink)"
                              : "var(--ink-3)"
                        }}
                      >
                        {dynTier}
                      </span>
                      <strong style={{ fontSize: 13.5 }}>{row.attr}</strong>
                    </div>

                    <div style={{ flex: 1, minWidth: 160 }}>
                      {val !== null && (
                        <div className="iw-bar-track">
                          <div
                            className={`iw-bar-fill ${row.isRoleSpecific ? "is-muted" : ""}`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      )}
                      <div style={{ fontSize: 11.5, color: "var(--ink-3)", marginTop: val !== null ? 3 : 0 }}>
                        {row.curveNote}
                      </div>
                    </div>

                    <strong
                      className="tabular"
                      style={{
                        fontSize: 13,
                        color:
                          val === null
                            ? "var(--ink-3)"
                            : val >= (posFilter === "squad" ? 1.25 : 0.15)
                            ? "var(--accent-ink)"
                            : "var(--ink-1)",
                        minWidth: 132,
                        textAlign: "right"
                      }}
                    >
                      {val !== null
                        ? `+${val.toFixed(2)} pts / +1`
                        : row.squadPtsPer1 !== null
                        ? `XI-wide (+${row.squadPtsPer1.toFixed(2)} all 11)`
                        : "Role-dependent"}
                    </strong>
                  </div>
                );
              })}
              <div style={{ fontSize: "0.75rem", color: "var(--ink-4)", marginTop: 4 }}>
                Data source: Open <code>Fm-Match-Lab</code> dataset — Study 12 (21,000-match 1–20 dose-response; Strength &amp; Finishing from actual Points / goal-conversion table), Study 13b (50,000-match single-position), and Study 01 (32,700-match whole-squad; 103,700+ matches combined).
              </div>
            </div>
          )}
        </div>

      <div
        id="panel-training"
        role="tabpanel"
        aria-labelledby="tab-training"
        className="iw-calc-split"
        hidden={tab !== "training"}
      >
          <div>
            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 6, marginBottom: 10 }}>
              {(
                [
                  ["one_match", "1-Match Week"],
                  ["two_match", "2-Match Congested"],
                  ["preseason", "Pre-Season"],
                  ["u21_youth", "U21 / Youth"]
                ] as [WeekTypeId, string][]
              ).map(([id, lbl]) => (
                <button
                  key={id}
                  type="button"
                  className={`iw-chip ${weekType === id ? "is-active" : ""}`}
                  onClick={() => {
                    setWeekType(id);
                    setCustomPlan(null);
                  }}
                >
                  <span>{lbl}</span>
                </button>
              ))}
              {customPlan && (
                <button
                  type="button"
                  className="iw-reset-btn"
                  onClick={() => setCustomPlan(null)}
                >
                  Reset Preset
                </button>
              )}
            </div>

            {weekType !== "u21_youth" && weekType !== "preseason" ? (
              <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 8, marginBottom: 12 }}>
                <div className="iw-soft-seg" role="group" aria-label="Tactical Familiarity stage">
                  <button
                    type="button"
                    className={teStage === "building" ? "is-active" : ""}
                    onClick={() => {
                      setTeStage("building");
                      setCustomPlan(null);
                    }}
                  >
                    Building Tactic (&lt;85 Key / &lt;40 Core)
                  </button>
                  <button
                    type="button"
                    className={teStage === "settled" ? "is-active" : ""}
                    onClick={() => {
                      setTeStage("settled");
                      setCustomPlan(null);
                    }}
                  >
                    Settled Split (85+ Key / 40+ Core)
                  </button>
                </div>
                <span style={{ fontSize: 11.5, color: "var(--ink-3)" }}>
                  Click any training slot (▾) to pick a drill &amp; test injury/set-piece rules
                </span>
              </div>
            ) : (
              <div style={{ fontSize: 11.5, color: "var(--ink-3)", marginBottom: 10 }}>
                Click any non-match training slot (▾) below to swap drills or toggle Full-Rest days
              </div>
            )}

            {/* Live Empirical Training Guardrails Strip */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(175px, 1fr))",
                gap: 8,
                marginBottom: 12
              }}
            >
              <div
                style={{
                  padding: "8px 10px",
                  borderRadius: 10,
                  background:
                    scheduleStats.fullRestDays >= 2 ? "var(--accent-soft)" : "var(--gold-soft)",
                  border: `1px solid ${
                    scheduleStats.fullRestDays >= 2 ? "var(--accent-line)" : "var(--gold-line)"
                  }`
                }}
              >
                <div style={{ fontSize: 10.5, fontWeight: 700, color: "var(--ink-3)", textTransform: "uppercase" }}>
                  Full-Rest Injury Shield
                </div>
                <div
                  className="tabular"
                  style={{
                    fontSize: 13,
                    fontWeight: 700,
                    color:
                      scheduleStats.fullRestDays >= 2 ? "var(--accent-ink)" : "var(--gold-ink)",
                    marginTop: 2
                  }}
                >
                  {scheduleStats.fullRestDays} Full-Rest {scheduleStats.fullRestDays === 1 ? "Day" : "Days"}
                </div>
                <div style={{ fontSize: 11, color: "var(--ink-2)", marginTop: 2, lineHeight: 1.35 }}>
                  {scheduleStats.fullRestDays >= 2
                    ? "Full-Rest days (3× Rest slots) skip the daily training-injury roll (~4.0% low-injury rate vs 13.8% default)."
                    : "0–1 Full-Rest days raises weekly training-injury risk toward ~13.8%."}
                </div>
              </div>

              <div
                style={{
                  padding: "8px 10px",
                  borderRadius: 10,
                  background:
                    scheduleStats.setPieceCount === 1
                      ? "var(--accent-soft)"
                      : scheduleStats.setPieceCount > 1
                      ? "var(--gold-soft)"
                      : "var(--bg-elevated)",
                  border: `1px solid ${
                    scheduleStats.setPieceCount === 1
                      ? "var(--accent-line)"
                      : scheduleStats.setPieceCount > 1
                      ? "var(--gold-line)"
                      : "var(--line)"
                  }`
                }}
              >
                <div style={{ fontSize: 10.5, fontWeight: 700, color: "var(--ink-3)", textTransform: "uppercase" }}>
                  Set-Piece 1x/Wk Cap
                </div>
                <div
                  className="tabular"
                  style={{
                    fontSize: 13,
                    fontWeight: 700,
                    color:
                      scheduleStats.setPieceCount === 1
                        ? "var(--accent-ink)"
                        : scheduleStats.setPieceCount > 1
                        ? "var(--gold-ink)"
                        : "var(--ink-2)",
                    marginTop: 2
                  }}
                >
                  {scheduleStats.setPieceCount === 1
                    ? "1 / 1 Optimal Cap"
                    : scheduleStats.setPieceCount > 1
                    ? `${scheduleStats.setPieceCount} / 1 Over Cap (Wasted!)`
                    : "0 / 1 Scheduled"}
                </div>
                <div style={{ fontSize: 11, color: "var(--ink-2)", marginTop: 2, lineHeight: 1.35 }}>
                  {scheduleStats.setPieceCount === 1
                    ? "1 weekly session trains Corners, Free Kicks & Long Throws equally."
                    : scheduleStats.setPieceCount > 1
                    ? "2+ set-piece slots add zero extra familiarity — swap extra slot to Rest/Dev."
                    : "Add 1 weekly slot to prevent 10-match routine decay."}
                </div>
              </div>

              <div
                style={{
                  padding: "8px 10px",
                  borderRadius: 10,
                  background: "var(--info-soft)",
                  border: "1px solid var(--info-line)"
                }}
              >
                <div style={{ fontSize: 10.5, fontWeight: 700, color: "var(--ink-3)", textTransform: "uppercase" }}>
                  {weekType === "u21_youth" ? "Youth Anticipation Drills" : "85+ / 40+ Familiarity Split"}
                </div>
                <div
                  className="tabular"
                  style={{ fontSize: 13, fontWeight: 700, color: "var(--info-ink)", marginTop: 2 }}
                >
                  {scheduleStats.anticipationTuCount} Active {scheduleStats.anticipationTuCount === 1 ? "Session" : "Sessions"}
                </div>
                <div style={{ fontSize: 11, color: "var(--ink-2)", marginTop: 2, lineHeight: 1.35 }}>
                  {weekType === "u21_youth"
                    ? "U18/U21 squads skip senior shape grinding; Shadow Play trains pure Anticipation."
                    : "Keep IP Shape & Pressing Trap at 85+ and the other 4 areas at 40+ on screen."}
                </div>
              </div>
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "6px 12px", fontSize: 11, color: "var(--ink-3)", marginBottom: 8 }}>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "6px 12px" }}>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                  <span className="iw-cmp-dot" style={{ background: "var(--accent-ink)" }} aria-hidden="true" /> Tactical
                </span>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                  <span className="iw-cmp-dot" style={{ background: "var(--info-ink)" }} aria-hidden="true" /> Match Prep
                </span>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                  <span className="iw-cmp-dot" style={{ background: "var(--gold-ink)" }} aria-hidden="true" /> Development
                </span>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                  <span className="iw-cmp-dot" style={{ background: "var(--supp-ink)" }} aria-hidden="true" /> Physical / Recovery
                </span>
              </div>
              <span style={{ fontSize: 10.5, color: "var(--ink-4)" }}>
                3 Daily Slots: Morning · Afternoon · Extra
              </span>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
              {weeklyPlan.map((d, dIdx) => {
                const hasMatch = d.slots.some((s) => s.kind === "match");
                const isFullRest = !hasMatch && d.slots.every((s) => s.kind === "rest");
                return (
                  <div
                    key={d.day}
                    style={{
                      background: "var(--bg-elevated)",
                      border: `1px solid ${isFullRest ? "var(--accent-line)" : "var(--line)"}`,
                      borderRadius: 11,
                      padding: "8px 10px",
                      display: "flex",
                      flexWrap: "wrap",
                      alignItems: "center",
                      gap: 8
                    }}
                  >
                    <div style={{ width: 68, flexShrink: 0, display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 4 }}>
                      <strong
                        className="tabular"
                        style={{
                          fontSize: 12,
                          fontWeight: 700,
                          color: "var(--ink-1)"
                        }}
                      >
                        {d.day}
                      </strong>
                      {!hasMatch && (
                        <button
                          type="button"
                          onClick={() => toggleDayFullRest(dIdx)}
                          title="Toggle 3× Full Rest day to skip daily training-injury roll"
                          style={{
                            border: `1px solid ${isFullRest ? "var(--accent-line)" : "var(--line-strong)"}`,
                            background: isFullRest ? "var(--accent-soft)" : "var(--bg-canvas)",
                            borderRadius: 999,
                            padding: "1px 7px",
                            fontSize: 10,
                            fontWeight: 600,
                            color: isFullRest ? "var(--accent-ink)" : "var(--ink-2)",
                            cursor: "pointer",
                            whiteSpace: "nowrap"
                          }}
                        >
                          {isFullRest ? "3× Rest ✓" : "Full Rest"}
                        </button>
                      )}
                    </div>
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fit, minmax(135px, 1fr))",
                        gap: 6,
                        flex: "1 1 240px",
                        minWidth: 0
                      }}
                    >
                      {d.slots.map((slot, sIdx) => {
                        const st = SESSION_BADGE_STYLES[slot.kind];
                        const editable = slot.kind !== "match";
                        return (
                          <button
                            key={sIdx}
                            type="button"
                            disabled={!editable}
                            onClick={(e) => {
                              if (!editable) return;
                              e.stopPropagation();
                              const rect = e.currentTarget.getBoundingClientRect();
                              setSlotPicker({
                                dayIdx: dIdx,
                                slotIdx: sIdx as 0 | 1 | 2,
                                top: Math.max(8, Math.min(window.innerHeight - 310, rect.bottom + 4)),
                                left: Math.min(window.innerWidth - 220, Math.max(10, rect.left))
                              });
                            }}
                            title={
                              editable
                                ? `${slot.label} — click to pick training session`
                                : slot.label
                            }
                            style={{
                              minHeight: 34,
                              padding: "5px 8px",
                              borderRadius: 8,
                              background: st.bg,
                              color: st.color,
                              border: `1px solid ${st.border}`,
                              fontSize: 11.5,
                              fontWeight: 600,
                              lineHeight: 1.25,
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "space-between",
                              gap: 5,
                              minWidth: 0,
                              cursor: editable ? "pointer" : "default",
                              textAlign: "left"
                            }}
                          >
                            <span style={{ whiteSpace: "normal", overflowWrap: "anywhere" }}>
                              {slot.label}
                            </span>
                            {editable && (
                              <span
                                aria-hidden="true"
                                style={{ fontSize: 10, opacity: 0.78, flexShrink: 0 }}
                              >
                                ▾
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            <div
              style={{
                marginTop: 12,
                background: "var(--bg-elevated)",
                border: "1px solid var(--line)",
                borderRadius: 12,
                padding: "11px 13px"
              }}
            >
              <div style={{ fontSize: 12, fontWeight: 600, color: "var(--ink-1)", marginBottom: 7 }}>
                FM27 Condition Intensity Bands (<code>Training → Training Intensity</code>)
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(96px, 1fr))", gap: 6 }}>
                {[
                  { band: "Very Poor", rule: "No Pitch / Gym", color: "var(--danger-ink)", bg: "var(--danger-soft)", border: "var(--danger-line)" },
                  { band: "Poor", rule: "No Pitch / Gym", color: "var(--danger-ink)", bg: "var(--danger-soft)", border: "var(--danger-line)" },
                  { band: "Fair", rule: "Half / Normal", color: "var(--supp-ink)", bg: "var(--supp-soft)", border: "var(--supp-line)" },
                  { band: "Good", rule: "Normal Intensity", color: "var(--info-ink)", bg: "var(--info-soft)", border: "var(--info-line)" },
                  { band: "Excellent", rule: "Double Intensity", color: "var(--accent-ink)", bg: "var(--accent-soft)", border: "var(--accent-line)" }
                ].map((item) => (
                  <div
                    key={item.band}
                    style={{
                      padding: "6px 8px",
                      borderRadius: 8,
                      background: item.bg,
                      border: `1px solid ${item.border}`
                    }}
                  >
                    <div style={{ fontSize: 11, color: "var(--ink-2)", fontWeight: 600 }}>{item.band}</div>
                    <div style={{ fontSize: 11.5, color: item.color, fontWeight: 700, marginTop: 1 }}>{item.rule}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <aside className="iw-result-panel" aria-label="FM27 Individual Training and Patch 27.2 notes">
            <div>
              <span style={{ fontSize: 11, fontWeight: 600, color: "var(--ink-3)", textTransform: "uppercase", letterSpacing: "0.04em" }}>
                Individual Focus &amp; Patch 27.2
              </span>
              <div style={{ fontSize: 18, fontWeight: 600, marginTop: 3, color: "var(--ink-1)" }}>
                Verified FM27 Training Setup
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 12 }}>
                <div className="iw-tip-box" style={{ margin: 0 }}>
                  <strong>1. Individual Training:</strong> Keep outfield players on their <em>Playing Position</em> with <strong>Quickness</strong> focus (<em>Acceleration &amp; Pace</em> — switch to <em>Endurance</em> or <strong>Strength</strong> [<em>Jumping Reach &amp; Strength</em>] once speed hits 17+). Alternate keepers between <strong>Agility and Balance</strong> and <strong>GK Reactions</strong> (<em>Agility &amp; Reflexes</em>).
                </div>

                <div className="iw-tip-box" style={{ margin: 0, borderLeftColor: "var(--info-ink)" }}>
                  <strong>2. 85+ / 40+ Familiarity Split &amp; 1x Set-Piece Rule:</strong> Keep <em>In Possession Shape</em> &amp; <em>Pressing Trap</em> at <strong>85+</strong> on the Tactical Effectiveness display and hold <em>Line of Engagement</em>, <em>Build Up</em>, <em>Chance Creation</em> &amp; <em>Passing Style</em> at <strong>40+</strong> (Study 29). Cap Set-Piece sessions at <strong>1/week</strong> and use Full-Rest days (3× Rest slots) to skip daily injury rolls.
                </div>

                <div className="iw-tip-box" style={{ margin: 0, borderLeftColor: "var(--gold-ink)" }}>
                  <strong>3. U18 Micro-Sessions &amp; Zero-Fatigue Prep:</strong> U18s need zero senior Tactical sessions — use <em>Conditioning</em>, <em>Individual Development</em>, and youth <em>Shadow Play</em> (pure Anticipation). Delegate <em>Next Opposition Report</em> to a Scout + Analyst to fill Gauge 4 at zero fatigue.
                </div>
              </div>

              <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 14, paddingTop: 12, borderTop: "1px solid var(--line)" }}>
                <Link href="/" className="iw-chip is-active" style={{ minHeight: "1.75rem", fontSize: "0.75rem" }}>
                  <span>Coach Calculator →</span>
                </Link>
                <Link href="/fm27-ca-calculator" className="iw-chip" style={{ minHeight: "1.75rem", fontSize: "0.75rem" }}>
                  <span>CA &amp; Meta Calculator</span>
                </Link>
                <Link href="/fm27-staff-optimizer" className="iw-chip" style={{ minHeight: "1.75rem", fontSize: "0.75rem" }}>
                  <span>Auto-Assign 9 Coaches</span>
                </Link>
              </div>
            </div>
          </aside>
        </div>

      <div
        id="panel-effectiveness"
        role="tabpanel"
        aria-labelledby="tab-effectiveness"
        className="iw-calc-split"
        hidden={tab !== "effectiveness"}
      >
          <div>
            <div className="iw-sec-head">
              <h2 className="iw-sec-title">FM27 4-Gauge Tactical Effectiveness Troubleshooter</h2>
              <span className="iw-sec-sub">New in FM27 · Click any low gauge on your Tactics screen</span>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
              {FM27_GAUGES.map((g) => {
                const isSel = g.id === activeGauge.id;
                return (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setActiveGaugeId(g.id)}
                    style={{
                      textAlign: "left",
                      padding: "13px 15px",
                      borderRadius: 12,
                      cursor: "pointer",
                      background: isSel ? "var(--accent-soft)" : "var(--bg-elevated)",
                      border: `1px solid ${isSel ? "var(--accent-line)" : "var(--line)"}`,
                      color: "var(--ink-1)"
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                      <strong style={{ fontSize: 14, color: isSel ? "var(--accent-ink)" : "var(--ink-1)" }}>
                        {g.number} · {g.title}
                      </strong>
                      <span style={{ fontSize: 11.5, fontWeight: 600, color: isSel ? "var(--accent-ink)" : "var(--ink-3)" }}>
                        {isSel ? "Viewing Fix →" : "Select"}
                      </span>
                    </div>
                    <p style={{ fontSize: 12, color: "var(--ink-3)", margin: "4px 0 0", lineHeight: 1.45 }}>
                      {g.subtitle}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <aside className="iw-result-panel" aria-label="FM27 Tactical Effectiveness fix checklist">
            <div>
              <span style={{ fontSize: 11, fontWeight: 600, color: "var(--ink-3)", textTransform: "uppercase" }}>
                In-Game Breakdown · {activeGauge.number}
              </span>
              <div style={{ fontSize: 20, fontWeight: 700, marginTop: 4, color: "var(--accent-ink)" }}>
                {activeGauge.title}
              </div>
              <p style={{ fontSize: 12.5, color: "var(--ink-2)", margin: "4px 0 12px", lineHeight: 1.45 }}>
                {activeGauge.subtitle}
              </p>

              <div style={{ fontSize: 11, fontWeight: 700, color: "var(--ink-3)", textTransform: "uppercase", marginBottom: 6 }}>
                FM27 Sub-Areas Inside This Gauge ({activeGauge.inGameSubAreas.length})
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 5, marginBottom: 14 }}>
                {activeGauge.inGameSubAreas.map((sa) => (
                  <span key={sa} className="iw-pers-tag" style={{ fontSize: 11, padding: "3px 8px" }}>
                    {sa}
                  </span>
                ))}
              </div>

              <div style={{ fontSize: 11, fontWeight: 700, color: "var(--ink-3)", textTransform: "uppercase", marginBottom: 6 }}>
                How to Raise It in FM27
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {activeGauge.howToFix.map((step, idx) => (
                  <div key={idx} className="iw-tip-box" style={{ margin: 0 }}>
                    <strong>Step {idx + 1}:</strong> {step}
                  </div>
                ))}
              </div>

              {activeGauge.toolLink && (
                <div style={{ marginTop: 12 }}>
                  <Link
                    href={activeGauge.toolLink.href}
                    className="iw-chip is-active"
                    style={{ textDecoration: "none", display: "inline-flex" }}
                  >
                    <span>{activeGauge.toolLink.label}</span>
                  </Link>
                </div>
              )}
            </div>
          </aside>
        </div>

      {slotPicker && (
        <div
          className="iw-popover"
          style={{
            top: slotPicker.top,
            left: slotPicker.left,
            minWidth: 205,
            maxHeight: 295,
            overflowY: "auto"
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <div style={{ fontSize: 10.5, fontWeight: 700, color: "var(--ink-3)", padding: "3px 6px 5px", textTransform: "uppercase" }}>
            Select Training Session
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
            {EDITABLE_SLOT_CYCLE.map((opt) => {
              const curLabel = weeklyPlan[slotPicker.dayIdx]?.slots[slotPicker.slotIdx]?.label;
              const isSelected = curLabel === opt.label;
              const st = SESSION_BADGE_STYLES[opt.kind];
              return (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => setDaySlotItem(slotPicker.dayIdx, slotPicker.slotIdx, opt)}
                  style={{
                    padding: "5px 8px",
                    borderRadius: 7,
                    border: `1px solid ${isSelected ? st.border : "transparent"}`,
                    background: isSelected ? st.bg : "transparent",
                    color: isSelected ? st.color : "var(--ink-1)",
                    fontSize: 11.5,
                    fontWeight: isSelected ? 700 : 500,
                    textAlign: "left",
                    cursor: "pointer"
                  }}
                >
                  {isSelected ? "✓ " : ""}
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Downloadable FM27 Patch 27.2 AI Co-Manager Knowledge Pack (.md) */}
      <section
        id="ai-pack"
        aria-label="FM27 AI Co-Manager Knowledge Pack for ChatGPT, Claude, and Gemini"
        style={{
          marginTop: 18,
          padding: "14px 16px",
          borderRadius: 14,
          background: "var(--bg-elevated)",
          border: "1px solid var(--accent-line)",
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 14
        }}
      >
        <div style={{ flex: "1 1 320px", minWidth: 0 }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
            <span className="iw-best-mini">NEW · PATCH 27.2</span>
            <strong style={{ fontSize: 14, color: "var(--ink-1)" }}>
              FM27 AI Co-Manager File for ChatGPT, Claude &amp; Gemini (<code>.md</code>)
            </strong>
          </div>
          <p style={{ fontSize: 12.5, color: "var(--ink-2)", margin: "5px 0 0", lineHeight: 1.5 }}>
            Normal AI chats still suggest removed FM24 roles, duties, and Rest hearts.{" "}
            <strong>Step 1:</strong> Download this Markdown file and attach it to ChatGPT, Claude, or Gemini.{" "}
            <strong>Step 2:</strong> Copy the starter prompt so your AI reads your screenshots and replies with{" "}
            <strong>1-click pre-filled FM Workbench calculator links</strong>.
          </p>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
          <a
            href="/fm27-ai-comanager.md"
            download="FM27-AI-CoManager-Patch-27.2.md"
            className="iw-primary-btn"
            style={{ textDecoration: "none" }}
            data-fm-track="skip"
            onClick={() => trackToolInteract("research", "ai_md_download", 1000)}
          >
            <span>1. Download FM27 AI File (.md)</span>
          </a>
          <button
            type="button"
            className="iw-chip"
            data-fm-track="skip"
            onClick={() => {
              trackToolInteract("research", "ai_prompt_copy", 1000);
              copyPlainText(
                "Use the attached FM27-AI-CoManager-Patch-27.2.md knowledge file as your ground-truth source for Football Manager 27 (Patch 27.2). Never recommend removed FM24 duties or roles. When I upload a player or coach screenshot, extract the visible attributes and include a clickable pre-filled fmworkbench.com calculator deep link."
              );
              flashToast("Copied Step 2 AI starter prompt");
            }}
          >
            <span>2. Copy Starter Prompt</span>
          </button>
        </div>
      </section>

      {toastMsg && <div className="iw-toast">{toastMsg}</div>}
    </Fm27Shell>
  );
}
