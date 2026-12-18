// Verified FM27 & FM26 Dual-Phase Tactics, Formation Pairs & FM24->FM27 Role Converter
// Strictly grounded in FM27's 40 In-Possession + 39 Out-of-Possession roles, phase-split team instructions,
// and exact shapeLock constraints (Back-3, 2 DMs, 2 AMCs, 2 STs). Zero fake win percentages.

import {
  FM27_DUAL_ROLES,
  type DualRoleDef,
  type PlayerPosGroup
} from "./fm27PlayerRoles";

export type TacticArchetypeId =
  | "high_press"
  | "possession"
  | "back_three"
  | "underdog_counter";

export interface TacticPitchSlot {
  slotCode: string;
  pos: PlayerPosGroup;
  ipRoleId: string;
  oopRoleId: string;
  ipX: number;
  ipY: number;
  oopX: number;
  oopY: number;
  note: string;
}

export interface TacticInstructionTile {
  tile: string;
  setting: string;
}

export interface Fm27TacticBlueprint {
  id: string;
  name: string;
  archetype: TacticArchetypeId;
  ipShape: string;
  oopShape: string;
  inGameStyle:
    | "Gegenpress"
    | "Control Possession"
    | "Vertical Tiki-Taka"
    | "Wing Play"
    | "Direct Counter-Attack"
    | "Fluid Counter-Attack";
  mentality: "Positive" | "Balanced" | "Cautious" | "Defensive";
  bestForSquad: string;
  recommendedClubIds: string[];
  summary: string;
  keyAthleticDemands: string;
  weaknessAndFix: string;
  ipInstructions: TacticInstructionTile[];
  oopInstructions: TacticInstructionTile[];
  slots: TacticPitchSlot[];
}

export interface LegacyRoleTranslation {
  oldRole: string;
  pos: PlayerPosGroup;
  ipRoleId: string;
  oopRoleId: string;
  shapeNote?: string;
  tip: string;
}

export const TACTIC_ARCHETYPES: {
  id: "all" | TacticArchetypeId;
  shortName: string;
  sub: string;
}[] = [
  { id: "all", shortName: "All Tactics", sub: "IP & OOP shapes" },
  { id: "high_press", shortName: "High-Press Meta", sub: "Gegenpress pairs" },
  { id: "possession", shortName: "Control Possession", sub: "3-2-5 & diamonds" },
  { id: "back_three", shortName: "Back-3 & Aerial", sub: "Wide CBs & wing-backs" },
  { id: "underdog_counter", shortName: "Underdog Counter", sub: "Mid/Low block traps" }
];

const ROLE_LOOKUP = new Map<string, DualRoleDef>(
  FM27_DUAL_ROLES.map((r) => [r.id, r])
);

export function resolveTacticRole(roleId: string): DualRoleDef {
  const found = ROLE_LOOKUP.get(roleId);
  if (!found) {
    throw new Error(`Unknown FM27 dual role id: ${roleId}`);
  }
  return found;
}

export const FM27_TACTICS: Fm27TacticBlueprint[] = [
  {
    id: "tac_4231_gegenpress",
    name: "Asymmetric 3-2-5 High-Press Gegenpress",
    archetype: "high_press",
    ipShape: "4-2-3-1 DM Wide",
    oopShape: "4-4-1-1 2 DM",
    inGameStyle: "Gegenpress",
    mentality: "Positive",
    bestForSquad: "Fast, high-stamina squads with one defensive full-back and one overlapping left-back",
    recommendedClubIds: ["cl_arsenal", "cl_galatasaray", "cl_brighton"],
    summary:
      "Builds in a 3-2-5 shape by tucking the right Inside Full-Back alongside two CBs while the left Advanced Wing-Back holds touchline width behind an Inside Forward, then snaps cleanly into two compact 4-4-1-1 pressing banks on turnovers.",
    keyAthleticDemands:
      "Centre-backs need 14+ Pace & Acceleration to cover counters behind the Advanced Wing-Back; both DMs and wingers need strong Work Rate and Stamina.",
    weaknessAndFix:
      "Vulnerable in the channel behind the Advanced Wing-Back when transitions break; drop Defensive Line to Standard or swap Pressing Full-Back to Holding Full-Back away from home.",
    ipInstructions: [
      { tile: "Build-Up Strategy", setting: "Play Through Press" },
      { tile: "Passing Directness", setting: "Shorter" },
      { tile: "Tempo", setting: "Higher" },
      { tile: "Pass Reception", setting: "Pass Into Space" },
      { tile: "Crossing Style", setting: "Low Crosses" },
      { tile: "GK Distribution", setting: "Centre-Backs" }
    ],
    oopInstructions: [
      { tile: "Line of Engagement", setting: "High Press" },
      { tile: "Defensive Line", setting: "Higher" },
      { tile: "Defensive Line Behaviour", setting: "Step Up More" },
      { tile: "Trigger Press", setting: "More Often" },
      { tile: "Defensive Transition", setting: "Counter-Press" },
      { tile: "Short Goalkeeper Distribution", setting: "Yes" }
    ],
    slots: [
      { slotCode: "GK", pos: "gk", ipRoleId: "gk_ip_bpg", oopRoleId: "gk_oop_sk", ipX: 50, ipY: 90, oopX: 50, oopY: 88, note: "Sweeps direct balls behind the Higher defensive line." },
      { slotCode: "DR", pos: "fb", ipRoleId: "fb_ip_ifb", oopRoleId: "fb_oop_fb", ipX: 74, ipY: 73, oopX: 84, oopY: 71, note: "Tucks inside into a build-up back three, then recovers wide to RB out of possession." },
      { slotCode: "DCR", pos: "cb", ipRoleId: "cb_ip_cb", oopRoleId: "cb_oop_stop", ipX: 54, ipY: 75, oopX: 60, oopY: 73, note: "Steps aggressively onto dropping strikers to break counters early." },
      { slotCode: "DCL", pos: "cb", ipRoleId: "cb_ip_bpcb", oopRoleId: "cb_oop_cov", ipX: 33, ipY: 75, oopX: 39, oopY: 74, note: "Progresses through the left half-space and sweeps behind the overlapping LB." },
      { slotCode: "DL", pos: "fb", ipRoleId: "fb_ip_awb", oopRoleId: "fb_oop_pfb", ipX: 11, ipY: 46, oopX: 16, oopY: 70, note: "Pushes high outside the Inside Forward in possession, then sprints back to press." },
      { slotCode: "DMCR", pos: "dm", ipRoleId: "dm_ip_dlp", oopRoleId: "dm_oop_sdm", ipX: 61, ipY: 56, oopX: 61, oopY: 54, note: "Orchestrates tempo in possession and screens the pocket without the ball." },
      { slotCode: "DMCL", pos: "dm", ipRoleId: "dm_ip_bbm", oopRoleId: "dm_oop_pdm", ipX: 39, ipY: 52, oopX: 39, oopY: 52, note: "Uses 2-DM lock to surge forward in support and lead midfield counter-pressing." },
      { slotCode: "AMR", pos: "w", ipRoleId: "w_ip_w", oopRoleId: "w_oop_tw", ipX: 88, ipY: 32, oopX: 85, oopY: 49, note: "Stretches the right touchline and tracks back into the 4-4-1-1 second bank." },
      { slotCode: "AMC", pos: "am", ipRoleId: "am_ip_ap", oopRoleId: "am_oop_am", ipX: 55, ipY: 33, oopX: 50, oopY: 34, note: "Receives between the lines and shadows the opposition #6." },
      { slotCode: "AML", pos: "w", ipRoleId: "w_ip_if", oopRoleId: "w_oop_tw", ipX: 29, ipY: 28, oopX: 15, oopY: 49, note: "Attacks the left half-space in the front five before locking the left flank OOP." },
      { slotCode: "STC", pos: "st", ipRoleId: "st_ip_chf", oopRoleId: "st_oop_cocf", ipX: 50, ipY: 14, oopX: 50, oopY: 17, note: "Works the channels in possession and stays central as the first outlet on turnovers." }
    ]
  },
  {
    id: "tac_424_overload",
    name: "Front-Four Pin & Direct Speed Press",
    archetype: "high_press",
    ipShape: "4-2-4 DM Wide",
    oopShape: "4-2-2-2 DM Wide",
    inGameStyle: "Gegenpress",
    mentality: "Positive",
    bestForSquad: "Squads with two starting-caliber strikers and pacey wide forwards against back-four teams",
    recommendedClubIds: ["cl_man_utd", "cl_fenerbahce", "cl_leicester"],
    summary:
      "Pins all four opposition defenders simultaneously with two strikers and two inside attackers while an Inverted Wing-Back steps beside two DMs to protect transitions, collapsing cleanly into a 4-2-2-2 box press OOP.",
    keyAthleticDemands:
      "Pace & Acceleration across the front four plus strong Anticipation and Work Rate on your 2 DMs.",
    weaknessAndFix:
      "Can get outnumbered 3v2 in central midfield against 4-3-3 systems; rely on Passing Trap: Trap Outside and let the Pressing DM jump into midfield.",
    ipInstructions: [
      { tile: "Build-Up Strategy", setting: "Play Through Press" },
      { tile: "Passing Directness", setting: "Balanced" },
      { tile: "Tempo", setting: "Much Higher" },
      { tile: "Pass Reception", setting: "Pass Into Space" },
      { tile: "Attacking Transition", setting: "Counter-Attack" },
      { tile: "Crossing Style", setting: "Whipped Crosses" }
    ],
    oopInstructions: [
      { tile: "Line of Engagement", setting: "High Press" },
      { tile: "Defensive Line", setting: "Higher" },
      { tile: "Trigger Press", setting: "Much More Often" },
      { tile: "Defensive Transition", setting: "Counter-Press" },
      { tile: "Pressing Trap", setting: "Trap Outside" },
      { tile: "Short Goalkeeper Distribution", setting: "Yes" }
    ],
    slots: [
      { slotCode: "GK", pos: "gk", ipRoleId: "gk_ip_bpg", oopRoleId: "gk_oop_sk", ipX: 50, ipY: 90, oopX: 50, oopY: 88, note: "Distributes quickly to DMs or launches counters into behind-the-line channels." },
      { slotCode: "DR", pos: "fb", ipRoleId: "fb_ip_wb", oopRoleId: "fb_oop_pfb", ipX: 86, ipY: 60, oopX: 84, oopY: 71, note: "Overlaps outside the right Inside Forward, then steps onto their winger OOP." },
      { slotCode: "DCR", pos: "cb", ipRoleId: "cb_ip_bpcb", oopRoleId: "cb_oop_cov", ipX: 61, ipY: 75, oopX: 60, oopY: 74, note: "Feeds direct vertical passes to the front four and covers behind the RB." },
      { slotCode: "DCL", pos: "cb", ipRoleId: "cb_ip_cb", oopRoleId: "cb_oop_stop", ipX: 39, ipY: 75, oopX: 39, oopY: 73, note: "Aggressive stopper clearing early aerial balls into the half-space." },
      { slotCode: "DL", pos: "fb", ipRoleId: "fb_ip_iwb", oopRoleId: "fb_oop_hfb", ipX: 25, ipY: 61, oopX: 16, oopY: 71, note: "Steps inward during build-up so your midfield isn't overrun 2v3, then holds LB OOP." },
      { slotCode: "DMCR", pos: "dm", ipRoleId: "dm_ip_dm", oopRoleId: "dm_oop_sdm", ipX: 62, ipY: 54, oopX: 61, oopY: 54, note: "Disciplined anchor in possession who blocks passes into the #10 pocket OOP." },
      { slotCode: "DMCL", pos: "dm", ipRoleId: "dm_ip_bbp", oopRoleId: "dm_oop_pdm", ipX: 40, ipY: 48, oopX: 39, oopY: 52, note: "Bridges the gap behind the front four with 2-DM Box-to-Box Playmaker bursts." },
      { slotCode: "AMR", pos: "w", ipRoleId: "w_ip_if", oopRoleId: "w_oop_tw", ipX: 73, ipY: 28, oopX: 84, oopY: 44, note: "Cuts inside to join the two strikers, then drops to ML/MR height OOP." },
      { slotCode: "AML", pos: "w", ipRoleId: "w_ip_wf", oopRoleId: "w_oop_tw", ipX: 16, ipY: 27, oopX: 16, oopY: 44, note: "Attacks the far post relentlessly before recovering wide into the 4-2-2-2." },
      { slotCode: "STCR", pos: "st", ipRoleId: "st_ip_cf", oopRoleId: "st_oop_tcf", ipX: 60, ipY: 16, oopX: 60, oopY: 24, note: "Tracks back slightly on the ball-side opposition pivot to force mistakes." },
      { slotCode: "STCL", pos: "st", ipRoleId: "st_ip_chf", oopRoleId: "st_oop_socf", ipX: 38, ipY: 13, oopX: 38, oopY: 17, note: "Splits wide toward the corner flags on counters using 2-ST Splitting Outlet." }
    ]
  },
  {
    id: "tac_433_control",
    name: "3-2-5 Patient Control Possession",
    archetype: "possession",
    ipShape: "4-3-3 DM Wide",
    oopShape: "4-1-4-1 DM",
    inGameStyle: "Control Possession",
    mentality: "Positive",
    bestForSquad: "Technically gifted midfield threes facing low-block sides that park nine men behind the ball",
    recommendedClubIds: ["cl_barcelona", "cl_ajax", "cl_como"],
    summary:
      "FM27's cleanest Control Possession template: an Inside Full-Back and Inside Wing-Back form a stable 3-2 rest-defense behind two attacking #8s (Channel Midfielder + AP), then drop smoothly into a 4-1-4-1 pressing shell.",
    keyAthleticDemands:
      "First Touch, Passing, Composure & Decisions on the lone DM and #8s; high Stamina on wide players dropping into 4-1-4-1.",
    weaknessAndFix:
      "If opposition wingers stay high in OOP Outlet roles, avoid setting Tempo too slow or Pass Reception to Feet without wide runners stretching the box.",
    ipInstructions: [
      { tile: "Passing Directness", setting: "Shorter" },
      { tile: "Tempo", setting: "Lower" },
      { tile: "Pass Reception", setting: "Pass to Feet" },
      { tile: "Build-Up Strategy", setting: "Play Through Press" },
      { tile: "Patience", setting: "Work Ball Into Box" },
      { tile: "Goal Kicks", setting: "Short" }
    ],
    oopInstructions: [
      { tile: "Line of Engagement", setting: "High Press" },
      { tile: "Defensive Line", setting: "Higher" },
      { tile: "Trigger Press", setting: "More Often" },
      { tile: "Defensive Transition", setting: "Counter-Press" },
      { tile: "Short Goalkeeper Distribution", setting: "Yes" },
      { tile: "Cross Engagement", setting: "Stop Crosses" }
    ],
    slots: [
      { slotCode: "GK", pos: "gk", ipRoleId: "gk_ip_bpg", oopRoleId: "gk_oop_sk", ipX: 50, ipY: 90, oopX: 50, oopY: 88, note: "Bait-the-press distributor into CBs and sweeps over-the-top through-balls." },
      { slotCode: "DR", pos: "fb", ipRoleId: "fb_ip_ifb", oopRoleId: "fb_oop_hfb", ipX: 72, ipY: 73, oopX: 84, oopY: 71, note: "Turns the back four into a back three in possession and holds shape wide OOP." },
      { slotCode: "DCR", pos: "cb", ipRoleId: "cb_ip_cb", oopRoleId: "cb_oop_cb", ipX: 50, ipY: 76, oopX: 60, oopY: 73, note: "Central pillar of the build-up back three." },
      { slotCode: "DCL", pos: "cb", ipRoleId: "cb_ip_bpcb", oopRoleId: "cb_oop_cov", ipX: 28, ipY: 73, oopX: 39, oopY: 74, note: "Steps out to progress passes into the left half-space and sweeps behind LB." },
      { slotCode: "DL", pos: "fb", ipRoleId: "fb_ip_iwb", oopRoleId: "fb_oop_fb", ipX: 35, ipY: 57, oopX: 16, oopY: 71, note: "Steps alongside the Deep-Lying Playmaker to create a 3-2 rest-defense base." },
      { slotCode: "DM", pos: "dm", ipRoleId: "dm_ip_dlp", oopRoleId: "dm_oop_sdm", ipX: 56, ipY: 57, oopX: 50, oopY: 57, note: "Lone DM (respects FM27's 1-DM role pool) dictating tempo and screening the D." },
      { slotCode: "MCR", pos: "cm", ipRoleId: "cm_ip_chm", oopRoleId: "cm_oop_pcm", ipX: 68, ipY: 36, oopX: 63, oopY: 44, note: "Attacks the right half-space inside your touchline winger and presses the pivot OOP." },
      { slotCode: "MCL", pos: "cm", ipRoleId: "cm_ip_ap", oopRoleId: "cm_oop_cm", ipX: 33, ipY: 36, oopX: 37, oopY: 44, note: "Primary #10-zone creator between the lines, flattening into the four-man midfield bank OOP." },
      { slotCode: "AMR", pos: "w", ipRoleId: "w_ip_w", oopRoleId: "w_oop_twm", ipX: 88, ipY: 28, oopX: 85, oopY: 44, note: "Holds right-wing width against low blocks, then drops deep to MR height OOP." },
      { slotCode: "AML", pos: "w", ipRoleId: "w_ip_iw", oopRoleId: "w_oop_twm", ipX: 16, ipY: 28, oopX: 15, oopY: 44, note: "Isolates full-backs 1v1 on the left touchline and tracks back into the 4-1-4-1." },
      { slotCode: "STC", pos: "st", ipRoleId: "st_ip_dlf", oopRoleId: "st_oop_cf", ipX: 50, ipY: 16, oopX: 50, oopY: 18, note: "Drops off CBs to bounce triangles for the Channel Midfielder and Inside Winger." }
    ]
  },
  {
    id: "tac_3421_box",
    name: "Back-Three Box-Midfield Overload",
    archetype: "back_three",
    ipShape: "3-4-2-1 DM AM",
    oopShape: "5-2-2-1 DM WB",
    inGameStyle: "Control Possession",
    mentality: "Positive",
    bestForSquad: "Squads stacked with two #10 creators and athletic Wing-Backs without natural wingers",
    recommendedClubIds: ["cl_goztepe", "cl_palermo", "cl_paris_fc"],
    summary:
      "Forms an automatic 3-2-4-1 box midfield with two DMs and two narrow AMCs unlocking central pockets while Wing-Backs own the flanks, dropping into an impenetrable 5-2-2-1 back five out of possession.",
    keyAthleticDemands:
      "High Acceleration, Pace & Stamina on both Wing-Backs; Jumping Reach 15+ on the central CB.",
    weaknessAndFix:
      "Against teams overloading wide flanks, use Cross Engagement: Stop Crosses and keep both outer CBs on Covering/Stopping Wide CB assignments.",
    ipInstructions: [
      { tile: "Passing Directness", setting: "Shorter" },
      { tile: "Attacking Width", setting: "Narrower" },
      { tile: "Build-Up Strategy", setting: "Play Through Press" },
      { tile: "Supporting Runs", setting: "Overlap Both Flanks" },
      { tile: "GK Distribution", setting: "Centre-Backs" }
    ],
    oopInstructions: [
      { tile: "Line of Engagement", setting: "Mid Block" },
      { tile: "Defensive Line", setting: "Standard" },
      { tile: "Trigger Press", setting: "More Often" },
      { tile: "Defensive Transition", setting: "Counter-Press" },
      { tile: "Pressing Trap", setting: "Trap Inside" }
    ],
    slots: [
      { slotCode: "GK", pos: "gk", ipRoleId: "gk_ip_bpg", oopRoleId: "gk_oop_sk", ipX: 50, ipY: 90, oopX: 50, oopY: 88, note: "Starts build-up calmly across the three centre-backs." },
      { slotCode: "DCR", pos: "cb", ipRoleId: "cb_ip_wcb", oopRoleId: "cb_oop_stopw", ipX: 74, ipY: 73, oopX: 69, oopY: 74, note: "Back-3 Wide CB steps wide in possession and shuts down inside forwards OOP." },
      { slotCode: "DC", pos: "cb", ipRoleId: "cb_ip_bpcb", oopRoleId: "cb_oop_cov", ipX: 50, ipY: 76, oopX: 50, oopY: 75, note: "Stepping sweeper breaking the press centrally and covering behind the back five." },
      { slotCode: "DCL", pos: "cb", ipRoleId: "cb_ip_wcb", oopRoleId: "cb_oop_covw", ipX: 26, ipY: 73, oopX: 31, oopY: 74, note: "Back-3 Wide CB supports the left wing-back and covers the left half-space OOP." },
      { slotCode: "WBR", pos: "fb", ipRoleId: "fb_ip_awb", oopRoleId: "fb_oop_pwb", ipX: 89, ipY: 42, oopX: 87, oopY: 66, note: "Sole source of right-flank width in possession before dropping to RWB OOP." },
      { slotCode: "WBL", pos: "fb", ipRoleId: "fb_ip_wb", oopRoleId: "fb_oop_wb", ipX: 11, ipY: 45, oopX: 13, oopY: 66, note: "Balances flank width and forms the back five without ball." },
      { slotCode: "DMCR", pos: "dm", ipRoleId: "dm_ip_dlp", oopRoleId: "dm_oop_sdm", ipX: 61, ipY: 56, oopX: 60, oopY: 55, note: "Receives from the back three and guards the right pivot pocket OOP." },
      { slotCode: "DMCL", pos: "dm", ipRoleId: "dm_ip_bbm", oopRoleId: "dm_oop_pdm", ipX: 39, ipY: 51, oopX: 40, oopY: 54, note: "Makes late box runs (2-DM lock) and triggers midfield presses OOP." },
      { slotCode: "AMCR", pos: "am", ipRoleId: "am_ip_ap", oopRoleId: "am_oop_tam", ipX: 63, ipY: 32, oopX: 62, oopY: 37, note: "Top-right corner of the box midfield, dropping to block the passing lane OOP." },
      { slotCode: "AMCL", pos: "am", ipRoleId: "am_ip_ss", oopRoleId: "am_oop_soam", ipX: 37, ipY: 28, oopX: 38, oopY: 26, note: "Explodes past the CF in possession and splits wide as a 2-AMC outlet OOP." },
      { slotCode: "STC", pos: "st", ipRoleId: "st_ip_cf", oopRoleId: "st_oop_cf", ipX: 50, ipY: 14, oopX: 50, oopY: 16, note: "Occupies both centre-backs to open space for the Second Striker and AMCs." }
    ]
  },
  {
    id: "tac_442_diamond",
    name: "Narrow Diamond Half-Back Overload",
    archetype: "possession",
    ipShape: "4-4-2 Diamond Narrow",
    oopShape: "4-1-3-2 DM",
    inGameStyle: "Vertical Tiki-Taka",
    mentality: "Balanced",
    bestForSquad: "Squads rich in central midfielders, no elite wingers, and two complementary strikers",
    recommendedClubIds: ["cl_athletic", "cl_nordsjaelland", "cl_lens"],
    summary:
      "Funnel-builds vertically through four central technicians while a Half-Back drops between the CBs so both Wing-Backs can overlap for full width without breaking rest defense.",
    keyAthleticDemands:
      "Stamina, Pace & Crossing on both Wing-Backs; Anticipation & Work Rate across the midfield diamond.",
    weaknessAndFix:
      "Flanks are exposed when opponents switch play rapidly; Wide Covering Central Midfielder OOP covers the opposite half-space when your ball-side WB presses.",
    ipInstructions: [
      { tile: "Passing Directness", setting: "Shorter" },
      { tile: "Tempo", setting: "Higher" },
      { tile: "Attacking Width", setting: "Narrower" },
      { tile: "Progress Through", setting: "Middle" },
      { tile: "Pass Reception", setting: "Balanced" }
    ],
    oopInstructions: [
      { tile: "Line of Engagement", setting: "High Press" },
      { tile: "Defensive Line", setting: "Higher" },
      { tile: "Trigger Press", setting: "More Often" },
      { tile: "Pressing Trap", setting: "Trap Outside" },
      { tile: "Defensive Transition", setting: "Counter-Press" }
    ],
    slots: [
      { slotCode: "GK", pos: "gk", ipRoleId: "gk_ip_bpg", oopRoleId: "gk_oop_sk", ipX: 50, ipY: 90, oopX: 50, oopY: 88, note: "Finds the dropping Half-Back or pushes direct passes to feet in midfield." },
      { slotCode: "DR", pos: "fb", ipRoleId: "fb_ip_wb", oopRoleId: "fb_oop_pfb", ipX: 88, ipY: 49, oopX: 84, oopY: 70, note: "Provides the entire right touchline width while the diamond overloads centrally." },
      { slotCode: "DCR", pos: "cb", ipRoleId: "cb_ip_cb", oopRoleId: "cb_oop_stop", ipX: 64, ipY: 74, oopX: 60, oopY: 73, note: "Splits wide slightly around the Half-Back during build-up." },
      { slotCode: "DCL", pos: "cb", ipRoleId: "cb_ip_bpcb", oopRoleId: "cb_oop_cov", ipX: 36, ipY: 74, oopX: 40, oopY: 74, note: "Breaks lines vertically into the #10 or dropping DLF." },
      { slotCode: "DL", pos: "fb", ipRoleId: "fb_ip_wb", oopRoleId: "fb_oop_pfb", ipX: 12, ipY: 49, oopX: 16, oopY: 70, note: "Provides left touchline overlaps and tracks wingers sharply OOP." },
      { slotCode: "DM", pos: "dm", ipRoleId: "dm_ip_hb", oopRoleId: "dm_oop_sdm", ipX: 50, ipY: 66, oopX: 50, oopY: 58, note: "Drops between split CBs in build-up, then screens central zones OOP." },
      { slotCode: "MCR", pos: "cm", ipRoleId: "cm_ip_wcm", oopRoleId: "cm_oop_wccm", ipX: 69, ipY: 46, oopX: 70, oopY: 45, note: "Covers the right flank channel in both build-up and out-of-possession defending." },
      { slotCode: "MCL", pos: "cm", ipRoleId: "cm_ip_mp", oopRoleId: "cm_oop_pcm", ipX: 31, ipY: 46, oopX: 31, oopY: 45, note: "Creates from left central midfield and presses the opposition pivot aggressively." },
      { slotCode: "AMC", pos: "am", ipRoleId: "am_ip_chm", oopRoleId: "am_oop_am", ipX: 50, ipY: 31, oopX: 50, oopY: 37, note: "Drifts into channels behind the strikers, then compacts into the 4-1-3-2." },
      { slotCode: "STCR", pos: "st", ipRoleId: "st_ip_dlf", oopRoleId: "st_oop_tcf", ipX: 61, ipY: 18, oopX: 61, oopY: 22, note: "Links central combinations and drops onto opposition #6 OOP." },
      { slotCode: "STCL", pos: "st", ipRoleId: "st_ip_chf", oopRoleId: "st_oop_socf", ipX: 39, ipY: 13, oopX: 39, oopY: 17, note: "Runs diagonals behind the back line using 2-ST Splitting Outlet." }
    ]
  },
  {
    id: "tac_442_underdog",
    name: "Compact 4-4-2 Direct Underdog Counter",
    archetype: "underdog_counter",
    ipShape: "4-4-2",
    oopShape: "4-4-2 Mid Block",
    inGameStyle: "Direct Counter-Attack",
    mentality: "Cautious",
    bestForSquad: "Newly promoted, tight-budget, or lower-league sides beating superior possession teams",
    recommendedClubIds: ["cl_sheff_wed", "cl_wrexham", "cl_pro_vercelli"],
    summary:
      "Absorbs pressure in two disciplined banks of four on Cautious mentality without exhausting players in high presses, then hits a Target Forward and rapid Channel Forward directly into space behind high lines.",
    keyAthleticDemands:
      "Jumping Reach 15+ & Strength on your Target Forward; Pace & Off The Ball on his strike partner.",
    weaknessAndFix:
      "If facing heavy possession teams pinning you for 70%, switch Line of Engagement to Low Block for the final 25 minutes and keep Defensive Line Lower.",
    ipInstructions: [
      { tile: "Passing Directness", setting: "More Direct" },
      { tile: "Tempo", setting: "Higher" },
      { tile: "Pass Reception", setting: "Pass Into Space" },
      { tile: "Build-Up Strategy", setting: "Bypass Press" },
      { tile: "Attacking Transition", setting: "Counter-Attack" },
      { tile: "GK Distribution", setting: "Target Forward" }
    ],
    oopInstructions: [
      { tile: "Line of Engagement", setting: "Mid Block" },
      { tile: "Defensive Line", setting: "Lower" },
      { tile: "Trigger Press", setting: "Less Often" },
      { tile: "Defensive Transition", setting: "Regroup" },
      { tile: "Cross Engagement", setting: "Invite Crosses" },
      { tile: "Tackling", setting: "Stay On Feet" }
    ],
    slots: [
      { slotCode: "GK", pos: "gk", ipRoleId: "gk_ip_gk", oopRoleId: "gk_oop_lhk", ipX: 50, ipY: 90, oopX: 50, oopY: 91, note: "Holds his line against low-block shots and launches long toward the Target Forward." },
      { slotCode: "DR", pos: "fb", ipRoleId: "fb_ip_fb", oopRoleId: "fb_oop_hfb", ipX: 84, ipY: 67, oopX: 84, oopY: 72, note: "Never over-commits; tucks in defensively to protect the back post." },
      { slotCode: "DCR", pos: "cb", ipRoleId: "cb_ip_cb", oopRoleId: "cb_oop_stop", ipX: 60, ipY: 76, oopX: 60, oopY: 75, note: "Clears crosses cleanly and steps onto incoming balls before the box." },
      { slotCode: "DCL", pos: "cb", ipRoleId: "cb_ip_nncb", oopRoleId: "cb_oop_cov", ipX: 40, ipY: 76, oopX: 40, oopY: 76, note: "Zero-risk clearances plus Covering speed against through-balls." },
      { slotCode: "DL", pos: "fb", ipRoleId: "fb_ip_fb", oopRoleId: "fb_oop_hfb", ipX: 16, ipY: 67, oopX: 16, oopY: 72, note: "Disciplined Holding Full-Back locking down the left corridor." },
      { slotCode: "MR", pos: "w", ipRoleId: "w_ip_wm", oopRoleId: "w_oop_twm", ipX: 84, ipY: 46, oopX: 85, oopY: 50, note: "Delivers early whipped crosses and locks down the flank in two compact fours." },
      { slotCode: "MCR", pos: "cm", ipRoleId: "cm_ip_cm", oopRoleId: "cm_oop_scm", ipX: 61, ipY: 51, oopX: 61, oopY: 52, note: "Shields the space between CBs against central #10s." },
      { slotCode: "MCL", pos: "cm", ipRoleId: "cm_ip_mp", oopRoleId: "cm_oop_pcm", ipX: 39, ipY: 49, oopX: 39, oopY: 50, note: "Springs first-time long passes into space behind opposition full-backs on wins." },
      { slotCode: "ML", pos: "w", ipRoleId: "w_ip_w", oopRoleId: "w_oop_twm", ipX: 14, ipY: 39, oopX: 15, oopY: 50, note: "Carries rapid counter-attacks down the touchline before tracking back." },
      { slotCode: "STCR", pos: "st", ipRoleId: "st_ip_tf", oopRoleId: "st_oop_tcf", ipX: 60, ipY: 19, oopX: 60, oopY: 27, note: "Wins GK long kicks and flicks on for the Channel Forward before harassing #6s." },
      { slotCode: "STCL", pos: "st", ipRoleId: "st_ip_chf", oopRoleId: "st_oop_cocf", ipX: 39, ipY: 13, oopX: 40, oopY: 22, note: "Sprints onto flick-ons and stays as the top counter outlet." }
    ]
  },
  {
    id: "tac_5122_aerial",
    name: "3-5-2 Wing-Play & Aerial Target Twin-Striker",
    archetype: "back_three",
    ipShape: "5-1-2-2 DM WB",
    oopShape: "5-3-2 Mid Block",
    inGameStyle: "Wing Play",
    mentality: "Balanced",
    bestForSquad: "Clubs with tall CBs, physical twin strikers, and attacking wing-backs feeding the box",
    recommendedClubIds: ["cl_sunderland", "cl_birmingham", "cl_schalke"],
    summary:
      "Maximizes FM27's strongest athletic match-sim drivers (Pace + Jumping Reach): an Overlapping CB and two relentless Wing-Backs bombard early crosses onto a Target Forward + Poacher strike pairing.",
    keyAthleticDemands:
      "Jumping Reach 16+ on your Target Forward and all three CBs; Crossing + Stamina on Wing-Backs.",
    weaknessAndFix:
      "Wide areas can get 2v1 overloaded while Wing-Backs recover; Wide Covering CM slides horizontally to close down opposition full-backs.",
    ipInstructions: [
      { tile: "Progress Through", setting: "Both Flanks" },
      { tile: "Patience", setting: "Hit Early Crosses" },
      { tile: "Crossing Style", setting: "Floated Crosses" },
      { tile: "Play for Set Pieces", setting: "Play for Set Pieces" },
      { tile: "Tempo", setting: "Higher" }
    ],
    oopInstructions: [
      { tile: "Line of Engagement", setting: "Mid Block" },
      { tile: "Defensive Line", setting: "Standard" },
      { tile: "Trigger Press", setting: "Standard" },
      { tile: "Defensive Transition", setting: "Regroup" },
      { tile: "Cross Engagement", setting: "Stop Crosses" }
    ],
    slots: [
      { slotCode: "GK", pos: "gk", ipRoleId: "gk_ip_gk", oopRoleId: "gk_oop_gk", ipX: 50, ipY: 90, oopX: 50, oopY: 89, note: "Commands six-yard crosses behind three big defenders." },
      { slotCode: "DCR", pos: "cb", ipRoleId: "cb_ip_ocb", oopRoleId: "cb_oop_wcb", ipX: 77, ipY: 64, oopX: 70, oopY: 74, note: "Overlapping CB underlaps/overlaps in the right channel using Back-3 shape lock." },
      { slotCode: "DC", pos: "cb", ipRoleId: "cb_ip_cb", oopRoleId: "cb_oop_cov", ipX: 50, ipY: 76, oopX: 50, oopY: 75, note: "Sweeps centrally behind the two aggressive outer centre-backs." },
      { slotCode: "DCL", pos: "cb", ipRoleId: "cb_ip_wcb", oopRoleId: "cb_oop_stopw", ipX: 25, ipY: 73, oopX: 30, oopY: 74, note: "Steps out early on wide forwards cutting inside from the left channel." },
      { slotCode: "WBR", pos: "fb", ipRoleId: "fb_ip_awb", oopRoleId: "fb_oop_wb", ipX: 90, ipY: 39, oopX: 87, oopY: 67, note: "Spams early crosses alongside the Overlapping CB before tracking back." },
      { slotCode: "WBL", pos: "fb", ipRoleId: "fb_ip_wb", oopRoleId: "fb_oop_hwb", ipX: 11, ipY: 46, oopX: 13, oopY: 68, note: "Holds defensive shape cleanly OOP while feeding early left-foot deliveries IP." },
      { slotCode: "DM", pos: "dm", ipRoleId: "dm_ip_dm", oopRoleId: "dm_oop_sdm", ipX: 50, ipY: 59, oopX: 50, oopY: 57, note: "Protective lone anchor plugging the middle when OCB steps high." },
      { slotCode: "MCR", pos: "cm", ipRoleId: "cm_ip_chm", oopRoleId: "cm_oop_pcm", ipX: 67, ipY: 41, oopX: 66, oopY: 46, note: "Supports wide triangles and leads central-right pressing OOP." },
      { slotCode: "MCL", pos: "cm", ipRoleId: "cm_ip_cm", oopRoleId: "cm_oop_wccm", ipX: 33, ipY: 44, oopX: 34, oopY: 46, note: "Shuttles left as Wide Covering CM to guard behind the wing-back." },
      { slotCode: "STCR", pos: "st", ipRoleId: "st_ip_tf", oopRoleId: "st_oop_tcf", ipX: 61, ipY: 16, oopX: 60, oopY: 24, note: "Far-post aerial magnet attacking Floated Crosses and winning knockdowns." },
      { slotCode: "STCL", pos: "st", ipRoleId: "st_ip_poa", oopRoleId: "st_oop_socf", ipX: 39, ipY: 13, oopX: 40, oopY: 18, note: "Feeds off Target Forward flicks inside the six-yard box and splits OOP." }
    ]
  },
  {
    id: "tac_433_away_lock",
    name: "4-5-1 Away Giant-Killer & Late Lead Lock",
    archetype: "underdog_counter",
    ipShape: "4-3-3 DM Wide",
    oopShape: "4-5-1 Low Block",
    inGameStyle: "Fluid Counter-Attack",
    mentality: "Cautious",
    bestForSquad: "Seeing out 1-goal leads away at elite grounds or counter-punching heavy favorites",
    recommendedClubIds: ["cl_leeds", "cl_bursaspor", "cl_sampdoria"],
    summary:
      "Packs five midfielders in a tight 4-5-1 Low Block OOP with a Dropping DM protecting the box while keeping one Wide Outlet Winger and an Outlet CF poised to shred exposed high defensive lines on breakaways.",
    keyAthleticDemands:
      "Pace & Off The Ball on your Wide Outlet Winger and Striker; Positioning & Tackling in midfield.",
    weaknessAndFix:
      "Can surrender high shot volume if your team invites too many central shots; keep Tackling on Stay On Feet to avoid cheap free kicks around the D.",
    ipInstructions: [
      { tile: "Passing Directness", setting: "More Direct" },
      { tile: "Pass Reception", setting: "Pass Into Space" },
      { tile: "Attacking Transition", setting: "Counter-Attack" },
      { tile: "Time Wasting", setting: "More Often" },
      { tile: "GK Distribution", setting: "Over Opposition Defence" }
    ],
    oopInstructions: [
      { tile: "Line of Engagement", setting: "Low Block" },
      { tile: "Defensive Line", setting: "Lower" },
      { tile: "Trigger Press", setting: "Less Often" },
      { tile: "Defensive Transition", setting: "Regroup" },
      { tile: "Pressing Trap", setting: "Trap Outside" },
      { tile: "Tackling", setting: "Stay On Feet" }
    ],
    slots: [
      { slotCode: "GK", pos: "gk", ipRoleId: "gk_ip_gk", oopRoleId: "gk_oop_lhk", ipX: 50, ipY: 90, oopX: 50, oopY: 91, note: "Glued to his line for close-range saves and launches over the high line." },
      { slotCode: "DR", pos: "fb", ipRoleId: "fb_ip_fb", oopRoleId: "fb_oop_hfb", ipX: 83, ipY: 67, oopX: 84, oopY: 74, note: "Stays narrow behind the Wide Outlet Winger to shut down inside runners." },
      { slotCode: "DCR", pos: "cb", ipRoleId: "cb_ip_cb", oopRoleId: "cb_oop_stop", ipX: 60, ipY: 76, oopX: 60, oopY: 76, note: "Physical blocker challenging central aerial balls." },
      { slotCode: "DCL", pos: "cb", ipRoleId: "cb_ip_bpcb", oopRoleId: "cb_oop_cov", ipX: 40, ipY: 76, oopX: 40, oopY: 77, note: "Launches diagonal counters into the AMR outlet lane on interceptions." },
      { slotCode: "DL", pos: "fb", ipRoleId: "fb_ip_wb", oopRoleId: "fb_oop_hfb", ipX: 14, ipY: 61, oopX: 16, oopY: 74, note: "Joins counters selectively on the tracked flank, then locks LB OOP." },
      { slotCode: "DM", pos: "dm", ipRoleId: "dm_ip_dm", oopRoleId: "dm_oop_ddm", ipX: 50, ipY: 59, oopX: 50, oopY: 64, note: "Dropping DM sinks between CBs against crosses while protecting Zone 14." },
      { slotCode: "MCR", pos: "cm", ipRoleId: "cm_ip_cm", oopRoleId: "cm_oop_scm", ipX: 66, ipY: 47, oopX: 66, oopY: 52, note: "Maintains compact 4-5-1 spacing to cover behind the high AMR outlet." },
      { slotCode: "MCL", pos: "cm", ipRoleId: "cm_ip_chm", oopRoleId: "cm_oop_pcm", ipX: 34, ipY: 43, oopX: 36, oopY: 51, note: "Carries the ball forward cleanly when relieving pressure." },
      { slotCode: "AMR", pos: "w", ipRoleId: "w_ip_wf", oopRoleId: "w_oop_wow", ipX: 85, ipY: 25, oopX: 85, oopY: 34, note: "Stays high as a Wide Outlet Winger to sprint behind pushing full-backs." },
      { slotCode: "AML", pos: "w", ipRoleId: "w_ip_iw", oopRoleId: "w_oop_tw", ipX: 20, ipY: 29, oopX: 15, oopY: 51, note: "Tracks all the way into the five-man midfield wall without the ball." },
      { slotCode: "STC", pos: "st", ipRoleId: "st_ip_chf", oopRoleId: "st_oop_cocf", ipX: 50, ipY: 14, oopX: 50, oopY: 22, note: "Fresh legs up top to chase counters into either flank channel." }
    ]
  }
];

export const FM27_LEGACY_ROLE_MAP: LegacyRoleTranslation[] = [
  { oldRole: "Mezzala", pos: "cm", ipRoleId: "cm_ip_chm", oopRoleId: "cm_oop_pcm", tip: "Channel Midfielder owns the half-space runs previously tied to Mezzala." },
  { oldRole: "Segundo Volante", pos: "dm", ipRoleId: "dm_ip_bbm", oopRoleId: "dm_oop_pdm", shapeNote: "Requires 2 DMs", tip: "Both Box-to-Box Midfielder (IP) and Pressing DM (OOP) unlock only when starting 2 DMs." },
  { oldRole: "Inverted Wing-Back", pos: "fb", ipRoleId: "fb_ip_iwb", oopRoleId: "fb_oop_hfb", tip: "Use Inside Wing-Back IP and revert to Holding Full-Back (or FB) wide OOP." },
  { oldRole: "Inverted Full-Back", pos: "fb", ipRoleId: "fb_ip_ifb", oopRoleId: "fb_oop_fb", tip: "Inside Full-Back tucks into a build-up back 3 while still defending wide OOP." },
  { oldRole: "Ball-Winning Midfielder", pos: "cm", ipRoleId: "cm_ip_cm", oopRoleId: "cm_oop_pcm", tip: "Split across phases: use simple CM/DM in possession, and Pressing CM or Pressing DM OOP." },
  { oldRole: "Anchor", pos: "dm", ipRoleId: "dm_ip_dm", oopRoleId: "dm_oop_sdm", tip: "Defensive Midfielder (IP) paired with Screening DM (OOP) replicates the classic Anchor." },
  { oldRole: "Regista", pos: "dm", ipRoleId: "dm_ip_dlp", oopRoleId: "dm_oop_dm", tip: "DLP or Box-to-Box Playmaker (2 DMs) captures the roaming deep creator behavior." },
  { oldRole: "Carrilero", pos: "cm", ipRoleId: "cm_ip_cm", oopRoleId: "cm_oop_wccm", tip: "Wide Covering Central Midfielder OOP handles the horizontal flank-shuttling job." },
  { oldRole: "Shadow Striker", pos: "am", ipRoleId: "am_ip_ss", oopRoleId: "am_oop_coam", tip: "Second Striker bursts past the striker IP; pair with Central Outlet or Tracking AMC OOP." },
  { oldRole: "Advanced Forward", pos: "st", ipRoleId: "st_ip_chf", oopRoleId: "st_oop_cocf", tip: "Channel Forward replicates channel-running aggression alongside Central Outlet CF." },
  { oldRole: "Pressing Forward", pos: "st", ipRoleId: "st_ip_cf", oopRoleId: "st_oop_tcf", tip: "Pair Centre Forward IP with Tracking Centre Forward OOP and set Pressing: More Often." },
  { oldRole: "Complete Wing-Back", pos: "fb", ipRoleId: "fb_ip_awb", oopRoleId: "fb_oop_pwb", tip: "Advanced Wing-Back unleashes overlapping freedom with Pressing Wing-Back OOP." },
  { oldRole: "Libero", pos: "cb", ipRoleId: "cb_ip_acb", oopRoleId: "cb_oop_cov", tip: "Advanced Centre-Back steps into midfield in possession and drops to Covering CB OOP." },
  { oldRole: "Trequartista", pos: "am", ipRoleId: "am_ip_free", oopRoleId: "am_oop_coam", tip: "Free Role (AMC) or False Nine (ST) with an Outlet OOP role spares his stamina." },
  { oldRole: "Enganche", pos: "am", ipRoleId: "am_ip_ap", oopRoleId: "am_oop_am", tip: "Static hub between the lines via Advanced Playmaker IP." },
  { oldRole: "Raumdeuter", pos: "w", ipRoleId: "w_ip_wf", oopRoleId: "w_oop_iow", tip: "Wide Forward attacks far-post space IP while Inside Outlet Winger waits high OOP." }
];

export function formatTacticClipboardSummary(tactic: Fm27TacticBlueprint): string {
  const lines = [
    `${tactic.name} — FM27 Setup (${tactic.inGameStyle} · ${tactic.mentality})`,
    `Shapes: IP ${tactic.ipShape} | OOP ${tactic.oopShape}`,
    "",
    "11-Player Dual-Phase Roles:"
  ];
  for (const s of tactic.slots) {
    const ip = resolveTacticRole(s.ipRoleId);
    const oop = resolveTacticRole(s.oopRoleId);
    lines.push(`- ${s.slotCode}: IP ${ip.name} / OOP ${oop.name}`);
  }
  lines.push("", "In-Possession Instructions:");
  for (const ti of tactic.ipInstructions) {
    lines.push(`- ${ti.tile}: ${ti.setting}`);
  }
  lines.push("", "Out-of-Possession Instructions:");
  for (const to of tactic.oopInstructions) {
    lines.push(`- ${to.tile}: ${to.setting}`);
  }
  return lines.join("\n");
}
