// Verified FM26 & FM27 Dual-Phase Player Roles Engine (40 In-Possession + 39 Out-of-Possession = 79 Roles)
// Uses exact in-game Key (3x) and Preferred/Supporting (1x) attributes across all 8 pitch slots.

import { attributeLevels } from "./attributeLevels";
import { levenshtein, matchFuzzyWordBand } from "./fm27StaffOptimizer";

export type PlayerPosGroup = "gk" | "cb" | "fb" | "dm" | "cm" | "am" | "w" | "st";

export type PlayerAttrKey =
  // Outfield Technical (14)
  | "corners"
  | "crossing"
  | "dribbling"
  | "finishing"
  | "firstTouch"
  | "freeKick"
  | "heading"
  | "longShots"
  | "longThrows"
  | "marking"
  | "passing"
  | "penaltyTaking"
  | "tackling"
  | "technique"
  // GK Specific (11)
  | "aerialReach"
  | "commandOfArea"
  | "communication"
  | "eccentricity"
  | "handling"
  | "kicking"
  | "oneOnOnes"
  | "punching"
  | "reflexes"
  | "rushingOut"
  | "throwing"
  // Mental (14)
  | "aggression"
  | "anticipation"
  | "bravery"
  | "composure"
  | "concentration"
  | "decisions"
  | "determination"
  | "flair"
  | "leadership"
  | "offTheBall"
  | "positioning"
  | "teamwork"
  | "vision"
  | "workRate"
  // Physical (8)
  | "acceleration"
  | "agility"
  | "balance"
  | "jumpingReach"
  | "naturalFitness"
  | "pace"
  | "stamina"
  | "strength";

export const PLAYER_ATTR_LABELS: Record<PlayerAttrKey, string> = {
  corners: "Corners",
  crossing: "Crossing",
  dribbling: "Dribbling",
  finishing: "Finishing",
  firstTouch: "First Touch",
  freeKick: "Free Kick Taking",
  heading: "Heading",
  longShots: "Long Shots",
  longThrows: "Long Throws",
  marking: "Marking",
  passing: "Passing",
  penaltyTaking: "Penalty Taking",
  tackling: "Tackling",
  technique: "Technique",
  aerialReach: "Aerial Reach",
  commandOfArea: "Command of Area",
  communication: "Communication",
  eccentricity: "Eccentricity",
  handling: "Handling",
  kicking: "Kicking",
  oneOnOnes: "One on Ones",
  punching: "Punching (Tendency)",
  reflexes: "Reflexes",
  rushingOut: "Rushing Out (Tendency)",
  throwing: "Throwing",
  aggression: "Aggression",
  anticipation: "Anticipation",
  bravery: "Bravery",
  composure: "Composure",
  concentration: "Concentration",
  decisions: "Decisions",
  determination: "Determination",
  flair: "Flair",
  leadership: "Leadership",
  offTheBall: "Off The Ball",
  positioning: "Positioning",
  teamwork: "Teamwork",
  vision: "Vision",
  workRate: "Work Rate",
  acceleration: "Acceleration",
  agility: "Agility",
  balance: "Balance",
  jumpingReach: "Jumping Reach",
  naturalFitness: "Natural Fitness",
  pace: "Pace",
  stamina: "Stamina",
  strength: "Strength"
};

export const OUTFIELD_TECH_KEYS: PlayerAttrKey[] = [
  "corners", "crossing", "dribbling", "finishing", "firstTouch",
  "freeKick", "heading", "longShots", "longThrows", "marking",
  "passing", "penaltyTaking", "tackling", "technique"
];

export const GK_TECH_KEYS: PlayerAttrKey[] = [
  "aerialReach", "commandOfArea", "communication", "eccentricity",
  "firstTouch", "handling", "kicking", "oneOnOnes", "passing",
  "punching", "reflexes", "rushingOut", "technique", "throwing"
];

export const MENTAL_PLAYER_KEYS: PlayerAttrKey[] = [
  "aggression", "anticipation", "bravery", "composure", "concentration",
  "decisions", "determination", "flair", "leadership", "offTheBall",
  "positioning", "teamwork", "vision", "workRate"
];

export const PHYSICAL_PLAYER_KEYS: PlayerAttrKey[] = [
  "acceleration", "agility", "balance", "jumpingReach",
  "naturalFitness", "pace", "stamina", "strength"
];

export interface DualRoleDef {
  id: string;
  name: string;
  pos: PlayerPosGroup;
  phase: "ip" | "oop";
  shapeLock?: string;
  key: PlayerAttrKey[];
  pref: PlayerAttrKey[];
}

export const POSITION_GROUPS: { id: PlayerPosGroup; short: string; name: string; sub: string }[] = [
  { id: "gk", short: "GK", name: "Goalkeeper", sub: "3 In · 3 Out" },
  { id: "cb", short: "DC", name: "Centre-Back", sub: "6 In · 6 Out" },
  { id: "fb", short: "FB / WB", name: "Full-Back / WB", sub: "6 In · 6 Out" },
  { id: "dm", short: "DM", name: "Defensive Mid", sub: "5 In · 5 Out" },
  { id: "cm", short: "MC", name: "Central Mid", sub: "5 In · 4 Out" },
  { id: "am", short: "AMC", name: "Attacking Mid", sub: "5 In · 4 Out" },
  { id: "w", short: "W / MLR", name: "Winger / Wide", sub: "6 In · 7 Out" },
  { id: "st", short: "ST", name: "Striker", sub: "6 In · 4 Out" }
];

// All 40 In-Possession + 39 Out-of-Possession FM27 Roles (81 slot mappings including shared MC/AMC roles)
export const FM27_DUAL_ROLES: DualRoleDef[] = [
  // 1. GK (3 IP / 3 OOP)
  { id: "gk_ip_gk", name: "Goalkeeper", pos: "gk", phase: "ip", key: ["aerialReach", "commandOfArea", "communication", "handling", "reflexes", "agility", "concentration", "positioning"], pref: ["kicking", "oneOnOnes", "throwing", "anticipation", "decisions"] },
  { id: "gk_ip_bpg", name: "Ball-Playing Goalkeeper", pos: "gk", phase: "ip", key: ["aerialReach", "commandOfArea", "communication", "handling", "kicking", "reflexes", "agility", "concentration", "positioning"], pref: ["eccentricity", "oneOnOnes", "throwing", "anticipation", "composure", "decisions", "passing"] },
  { id: "gk_ip_nng", name: "No-Nonsense Goalkeeper", pos: "gk", phase: "ip", key: ["aerialReach", "commandOfArea", "communication", "handling", "reflexes", "agility", "concentration", "positioning"], pref: ["oneOnOnes", "anticipation", "decisions"] },
  { id: "gk_oop_gk", name: "Goalkeeper", pos: "gk", phase: "oop", key: ["aerialReach", "commandOfArea", "communication", "handling", "reflexes", "agility", "concentration", "positioning"], pref: [] },
  { id: "gk_oop_lhk", name: "Line-Holding Keeper", pos: "gk", phase: "oop", key: ["aerialReach", "commandOfArea", "communication", "handling", "reflexes", "agility", "concentration", "positioning"], pref: [] },
  { id: "gk_oop_sk", name: "Sweeper Keeper", pos: "gk", phase: "oop", key: ["aerialReach", "commandOfArea", "communication", "handling", "oneOnOnes", "reflexes", "rushingOut", "anticipation", "decisions"], pref: ["acceleration", "pace"] },

  // 2. DC (6 IP / 6 OOP)
  { id: "cb_ip_cb", name: "Centre-Back", pos: "cb", phase: "ip", key: ["heading", "marking", "tackling", "anticipation", "positioning", "jumpingReach", "strength"], pref: ["aggression", "bravery", "composure", "concentration", "decisions", "pace"] },
  { id: "cb_ip_bpcb", name: "Ball-Playing Centre-Back", pos: "cb", phase: "ip", key: ["heading", "marking", "passing", "tackling", "anticipation", "positioning", "jumpingReach", "strength"], pref: ["firstTouch", "technique", "aggression", "bravery", "composure", "concentration", "decisions", "vision", "pace"] },
  { id: "cb_ip_nncb", name: "No-Nonsense Centre-Back", pos: "cb", phase: "ip", key: ["heading", "marking", "tackling", "anticipation", "positioning", "jumpingReach", "strength"], pref: ["aggression", "bravery", "concentration", "pace"] },
  { id: "cb_ip_wcb", name: "Wide Centre-Back", pos: "cb", phase: "ip", shapeLock: "Back-3", key: ["heading", "marking", "tackling", "anticipation", "positioning", "jumpingReach", "strength"], pref: ["dribbling", "aggression", "bravery", "composure", "concentration", "decisions", "workRate", "acceleration", "agility", "pace", "stamina"] },
  { id: "cb_ip_acb", name: "Advanced Centre-Back", pos: "cb", phase: "ip", key: ["heading", "marking", "passing", "tackling", "technique", "anticipation", "composure", "decisions", "positioning", "teamwork", "jumpingReach", "strength"], pref: ["dribbling", "firstTouch", "aggression", "bravery", "concentration", "vision", "pace", "stamina"] },
  { id: "cb_ip_ocb", name: "Overlapping Centre-Back", pos: "cb", phase: "ip", shapeLock: "Back-3", key: ["crossing", "heading", "marking", "tackling", "anticipation", "workRate", "jumpingReach", "pace", "stamina", "strength"], pref: ["dribbling", "technique", "aggression", "bravery", "composure", "concentration", "decisions", "offTheBall", "positioning", "acceleration", "agility"] },
  { id: "cb_oop_cb", name: "Centre-Back", pos: "cb", phase: "oop", key: ["heading", "marking", "tackling", "anticipation", "positioning", "jumpingReach", "strength"], pref: [] },
  { id: "cb_oop_cov", name: "Covering Centre-Back", pos: "cb", phase: "oop", key: ["heading", "marking", "tackling", "anticipation", "decisions", "positioning", "pace", "strength"], pref: ["acceleration"] },
  { id: "cb_oop_stop", name: "Stopping Centre-Back", pos: "cb", phase: "oop", key: ["heading", "marking", "tackling", "aggression", "anticipation", "bravery", "positioning", "jumpingReach", "strength"], pref: [] },
  { id: "cb_oop_wcb", name: "Wide Centre-Back", pos: "cb", phase: "oop", shapeLock: "Back-3", key: ["heading", "marking", "tackling", "anticipation", "positioning", "jumpingReach", "strength"], pref: [] },
  { id: "cb_oop_covw", name: "Covering Wide Centre-Back", pos: "cb", phase: "oop", shapeLock: "Back-3", key: ["heading", "marking", "tackling", "anticipation", "decisions", "positioning", "pace", "strength"], pref: ["acceleration"] },
  { id: "cb_oop_stopw", name: "Stopping Wide Centre-Back", pos: "cb", phase: "oop", shapeLock: "Back-3", key: ["heading", "marking", "tackling", "aggression", "anticipation", "bravery", "positioning", "jumpingReach", "strength"], pref: [] },

  // 3. FB / WB (6 IP / 6 OOP)
  { id: "fb_ip_fb", name: "Full-Back", pos: "fb", phase: "ip", key: ["marking", "tackling", "anticipation", "concentration", "positioning", "teamwork", "acceleration"], pref: ["crossing", "dribbling", "passing", "technique", "decisions", "workRate", "agility", "pace", "stamina"] },
  { id: "fb_ip_ifb", name: "Inside Full-Back", pos: "fb", phase: "ip", key: ["heading", "marking", "tackling", "anticipation", "positioning", "strength"], pref: ["dribbling", "aggression", "bravery", "composure", "concentration", "decisions", "workRate", "acceleration", "agility", "jumpingReach", "pace", "stamina"] },
  { id: "fb_ip_iwb", name: "Inside Wing-Back", pos: "fb", phase: "ip", key: ["passing", "tackling", "anticipation", "composure", "decisions", "positioning", "teamwork", "acceleration"], pref: ["firstTouch", "marking", "technique", "concentration", "workRate", "agility", "pace", "stamina"] },
  { id: "fb_ip_pwb", name: "Playmaking Wing-Back", pos: "fb", phase: "ip", key: ["firstTouch", "passing", "tackling", "technique", "composure", "decisions", "positioning", "teamwork", "vision", "acceleration"], pref: ["crossing", "dribbling", "marking", "anticipation", "concentration", "offTheBall", "workRate", "agility", "pace", "stamina"] },
  { id: "fb_ip_wb", name: "Wing-Back", pos: "fb", phase: "ip", key: ["crossing", "marking", "tackling", "teamwork", "workRate", "acceleration", "pace", "stamina"], pref: ["dribbling", "firstTouch", "passing", "technique", "anticipation", "concentration", "decisions", "offTheBall", "positioning", "agility", "balance"] },
  { id: "fb_ip_awb", name: "Advanced Wing-Back", pos: "fb", phase: "ip", key: ["crossing", "dribbling", "technique", "offTheBall", "teamwork", "workRate", "acceleration", "agility", "pace", "stamina"], pref: ["firstTouch", "marking", "passing", "tackling", "anticipation", "decisions", "flair", "positioning", "balance"] },
  { id: "fb_oop_fb", name: "Full-Back", pos: "fb", phase: "oop", key: ["marking", "tackling", "anticipation", "positioning", "teamwork", "acceleration"], pref: [] },
  { id: "fb_oop_hfb", name: "Holding Full-Back", pos: "fb", phase: "oop", key: ["marking", "tackling", "anticipation", "concentration", "decisions", "positioning", "acceleration"], pref: [] },
  { id: "fb_oop_pfb", name: "Pressing Full-Back", pos: "fb", phase: "oop", key: ["marking", "tackling", "aggression", "anticipation", "positioning", "teamwork", "workRate", "acceleration"], pref: [] },
  { id: "fb_oop_wb", name: "Wing-Back", pos: "fb", phase: "oop", key: ["marking", "tackling", "anticipation", "positioning", "teamwork", "acceleration", "stamina"], pref: [] },
  { id: "fb_oop_hwb", name: "Holding Wing-Back", pos: "fb", phase: "oop", key: ["marking", "tackling", "anticipation", "concentration", "decisions", "positioning", "acceleration"], pref: [] },
  { id: "fb_oop_pwb", name: "Pressing Wing-Back", pos: "fb", phase: "oop", key: ["marking", "tackling", "aggression", "anticipation", "positioning", "teamwork", "workRate", "acceleration", "stamina"], pref: [] },

  // 4. DM (5 IP / 5 OOP)
  { id: "dm_ip_dm", name: "Defensive Midfielder", pos: "dm", phase: "ip", key: ["tackling", "anticipation", "concentration", "positioning", "teamwork"], pref: ["firstTouch", "marking", "passing", "aggression", "composure", "decisions", "workRate", "stamina", "strength"] },
  { id: "dm_ip_bbm", name: "Box-to-Box Midfielder", pos: "dm", phase: "ip", shapeLock: "2 DMs", key: ["passing", "tackling", "offTheBall", "teamwork", "workRate", "stamina"], pref: ["dribbling", "finishing", "firstTouch", "longShots", "technique", "aggression", "anticipation", "composure", "decisions", "positioning", "acceleration", "balance", "pace", "strength"] },
  { id: "dm_ip_bbp", name: "Box-to-Box Playmaker", pos: "dm", phase: "ip", shapeLock: "2 DMs", key: ["firstTouch", "passing", "technique", "composure", "decisions", "offTheBall", "teamwork", "vision", "workRate", "stamina"], pref: ["dribbling", "marking", "tackling", "anticipation", "positioning", "acceleration", "agility", "balance", "pace"] },
  { id: "dm_ip_dlp", name: "Deep-Lying Playmaker", pos: "dm", phase: "ip", key: ["firstTouch", "passing", "technique", "composure", "decisions", "offTheBall", "teamwork", "vision"], pref: ["marking", "tackling", "anticipation", "concentration", "positioning", "workRate", "balance", "stamina"] },
  { id: "dm_ip_hb", name: "Half-Back", pos: "dm", phase: "ip", key: ["heading", "marking", "tackling", "anticipation", "concentration", "positioning", "teamwork", "jumpingReach", "strength"], pref: ["firstTouch", "passing", "aggression", "bravery", "composure", "decisions", "workRate", "stamina"] },
  { id: "dm_oop_dm", name: "Defensive Midfielder", pos: "dm", phase: "oop", key: ["tackling", "anticipation", "decisions", "positioning", "teamwork", "workRate"], pref: [] },
  { id: "dm_oop_ddm", name: "Dropping Defensive Midfielder", pos: "dm", phase: "oop", key: ["marking", "tackling", "anticipation", "decisions", "positioning", "teamwork", "workRate", "strength"], pref: [] },
  { id: "dm_oop_pdm", name: "Pressing Defensive Midfielder", pos: "dm", phase: "oop", shapeLock: "2 DMs", key: ["tackling", "aggression", "anticipation", "decisions", "positioning", "teamwork", "workRate", "stamina"], pref: [] },
  { id: "dm_oop_sdm", name: "Screening Defensive Midfielder", pos: "dm", phase: "oop", key: ["marking", "tackling", "anticipation", "concentration", "decisions", "positioning"], pref: [] },
  { id: "dm_oop_wcdm", name: "Wide Covering Defensive Midfielder", pos: "dm", phase: "oop", shapeLock: "2 DMs", key: ["marking", "tackling", "anticipation", "decisions", "positioning", "teamwork", "workRate", "stamina"], pref: ["pace"] },

  // 5. MC (5 IP / 4 OOP)
  { id: "cm_ip_cm", name: "Central Midfielder", pos: "cm", phase: "ip", key: ["firstTouch", "passing", "tackling", "decisions", "teamwork"], pref: ["technique", "anticipation", "composure", "concentration", "offTheBall", "positioning", "vision", "workRate", "stamina"] },
  { id: "cm_ip_mp", name: "Midfield Playmaker", pos: "cm", phase: "ip", key: ["firstTouch", "passing", "technique", "composure", "decisions", "offTheBall", "teamwork", "vision"], pref: ["dribbling", "tackling", "anticipation", "flair", "positioning", "workRate", "agility", "stamina"] },
  { id: "cm_ip_wcm", name: "Wide Central Midfielder", pos: "cm", phase: "ip", key: ["firstTouch", "passing", "tackling", "decisions", "teamwork"], pref: ["crossing", "dribbling", "technique", "anticipation", "composure", "concentration", "offTheBall", "positioning", "vision", "workRate", "agility", "stamina"] },
  { id: "cm_ip_ap", name: "Advanced Playmaker", pos: "cm", phase: "ip", key: ["firstTouch", "passing", "technique", "composure", "decisions", "offTheBall", "teamwork", "vision"], pref: ["crossing", "dribbling", "anticipation", "flair", "acceleration", "agility"] },
  { id: "cm_ip_am", name: "Attacking Midfielder", pos: "cm", phase: "ip", key: ["firstTouch", "longShots", "passing", "technique", "composure", "flair", "offTheBall"], pref: ["crossing", "dribbling", "finishing", "anticipation", "decisions", "vision", "acceleration", "agility"] },
  { id: "cm_oop_cm", name: "Central Midfielder", pos: "cm", phase: "oop", key: ["tackling", "decisions", "teamwork", "workRate"], pref: [] },
  { id: "cm_oop_pcm", name: "Pressing Central Midfielder", pos: "cm", phase: "oop", key: ["tackling", "aggression", "anticipation", "decisions", "teamwork", "workRate", "stamina"], pref: [] },
  { id: "cm_oop_scm", name: "Screening Central Midfielder", pos: "cm", phase: "oop", key: ["marking", "tackling", "concentration", "decisions", "positioning"], pref: [] },
  { id: "cm_oop_wccm", name: "Wide Covering Central Midfielder", pos: "cm", phase: "oop", key: ["marking", "tackling", "decisions", "teamwork", "workRate", "agility", "stamina"], pref: ["pace"] },

  // 6. AMC (5 IP / 4 OOP)
  { id: "am_ip_am", name: "Attacking Midfielder", pos: "am", phase: "ip", key: ["firstTouch", "longShots", "passing", "technique", "composure", "flair", "offTheBall"], pref: ["crossing", "dribbling", "finishing", "anticipation", "decisions", "vision", "acceleration", "agility"] },
  { id: "am_ip_ap", name: "Advanced Playmaker", pos: "am", phase: "ip", key: ["firstTouch", "passing", "technique", "composure", "decisions", "offTheBall", "teamwork", "vision"], pref: ["crossing", "dribbling", "anticipation", "flair", "acceleration", "agility"] },
  { id: "am_ip_chm", name: "Channel Midfielder", pos: "am", phase: "ip", key: ["crossing", "firstTouch", "passing", "technique", "composure", "offTheBall", "workRate", "acceleration"], pref: ["dribbling", "longShots", "anticipation", "decisions", "flair", "vision", "agility", "pace", "stamina"] },
  { id: "am_ip_free", name: "Free Role", pos: "am", phase: "ip", key: ["dribbling", "firstTouch", "longShots", "passing", "technique", "composure", "flair", "offTheBall", "vision"], pref: ["crossing", "finishing", "anticipation", "decisions", "acceleration", "agility"] },
  { id: "am_ip_ss", name: "Second Striker", pos: "am", phase: "ip", key: ["finishing", "firstTouch", "anticipation", "composure", "offTheBall", "acceleration"], pref: ["dribbling", "longShots", "passing", "technique", "concentration", "decisions", "workRate", "agility", "pace", "stamina"] },
  { id: "am_oop_am", name: "Attacking Midfielder", pos: "am", phase: "oop", key: ["anticipation", "decisions", "workRate"], pref: [] },
  { id: "am_oop_coam", name: "Central Outlet Attacking Mid", pos: "am", phase: "oop", key: ["anticipation", "concentration", "decisions", "offTheBall", "teamwork", "balance"], pref: [] },
  { id: "am_oop_soam", name: "Splitting Outlet Attacking Mid", pos: "am", phase: "oop", shapeLock: "2 AMCs", key: ["anticipation", "concentration", "decisions", "offTheBall", "teamwork", "pace"], pref: [] },
  { id: "am_oop_tam", name: "Tracking Attacking Midfielder", pos: "am", phase: "oop", key: ["aggression", "anticipation", "decisions", "teamwork", "workRate", "stamina"], pref: ["marking"] },

  // 7. Winger & Wide Mid (6 IP / 7 OOP)
  { id: "w_ip_wm", name: "Wide Midfielder", pos: "w", phase: "ip", key: ["crossing", "passing", "technique", "teamwork", "workRate", "pace", "stamina"], pref: ["dribbling", "firstTouch", "anticipation", "composure", "offTheBall", "vision", "acceleration", "agility"] },
  { id: "w_ip_w", name: "Winger", pos: "w", phase: "ip", key: ["crossing", "dribbling", "technique", "teamwork", "acceleration", "agility", "pace"], pref: ["firstTouch", "passing", "anticipation", "flair", "offTheBall", "workRate", "balance", "stamina"] },
  { id: "w_ip_iw", name: "Inside Winger", pos: "w", phase: "ip", key: ["dribbling", "firstTouch", "technique", "composure", "teamwork", "acceleration", "agility"], pref: ["crossing", "longShots", "passing", "anticipation", "flair", "offTheBall", "vision", "workRate", "balance", "pace", "stamina"] },
  { id: "w_ip_pw", name: "Playmaking Winger", pos: "w", phase: "ip", key: ["crossing", "dribbling", "firstTouch", "passing", "technique", "composure", "decisions", "offTheBall", "teamwork", "vision", "acceleration"], pref: ["anticipation", "flair", "workRate", "agility", "pace", "stamina"] },
  { id: "w_ip_wf", name: "Wide Forward", pos: "w", phase: "ip", key: ["dribbling", "firstTouch", "technique", "anticipation", "offTheBall", "acceleration", "agility", "pace"], pref: ["crossing", "finishing", "passing", "composure", "flair", "workRate", "balance", "stamina"] },
  { id: "w_ip_if", name: "Inside Forward", pos: "w", phase: "ip", key: ["dribbling", "firstTouch", "technique", "anticipation", "composure", "offTheBall", "acceleration", "agility"], pref: ["crossing", "finishing", "longShots", "passing", "flair", "vision", "workRate", "balance", "pace", "stamina"] },
  { id: "w_oop_wm", name: "Wide Midfielder", pos: "w", phase: "oop", key: ["decisions", "teamwork", "workRate", "acceleration"], pref: [] },
  { id: "w_oop_twm", name: "Tracking Wide Midfielder", pos: "w", phase: "oop", key: ["aggression", "anticipation", "decisions", "teamwork", "workRate", "acceleration", "stamina"], pref: ["marking"] },
  { id: "w_oop_wowm", name: "Wide Outlet Wide Midfielder", pos: "w", phase: "oop", key: ["anticipation", "concentration", "decisions", "offTheBall", "teamwork", "pace"], pref: [] },
  { id: "w_oop_w", name: "Winger", pos: "w", phase: "oop", key: ["anticipation", "decisions", "teamwork", "workRate", "acceleration"], pref: [] },
  { id: "w_oop_tw", name: "Tracking Winger", pos: "w", phase: "oop", key: ["aggression", "anticipation", "decisions", "teamwork", "workRate", "acceleration", "stamina"], pref: ["marking"] },
  { id: "w_oop_wow", name: "Wide Outlet Winger", pos: "w", phase: "oop", key: ["anticipation", "concentration", "decisions", "offTheBall", "teamwork", "pace"], pref: [] },
  { id: "w_oop_iow", name: "Inside Outlet Winger", pos: "w", phase: "oop", key: ["anticipation", "concentration", "decisions", "offTheBall", "teamwork", "balance"], pref: [] },

  // 8. Striker (6 IP / 4 OOP)
  { id: "st_ip_cf", name: "Centre Forward", pos: "st", phase: "ip", key: ["finishing", "firstTouch", "heading", "technique", "composure", "offTheBall", "acceleration", "strength"], pref: ["dribbling", "passing", "anticipation", "decisions", "agility", "balance", "jumpingReach", "pace"] },
  { id: "st_ip_chf", name: "Channel Forward", pos: "st", phase: "ip", key: ["dribbling", "finishing", "firstTouch", "technique", "composure", "offTheBall", "workRate", "acceleration"], pref: ["crossing", "heading", "passing", "anticipation", "decisions", "agility", "balance", "pace", "stamina"] },
  { id: "st_ip_dlf", name: "Deep-Lying Forward", pos: "st", phase: "ip", key: ["finishing", "firstTouch", "technique", "composure", "offTheBall", "strength"], pref: ["dribbling", "passing", "anticipation", "decisions", "teamwork", "vision", "balance"] },
  { id: "st_ip_f9", name: "False Nine", pos: "st", phase: "ip", key: ["dribbling", "firstTouch", "passing", "technique", "composure", "decisions", "offTheBall", "teamwork", "vision", "acceleration"], pref: ["finishing", "anticipation", "flair", "agility", "balance"] },
  { id: "st_ip_poa", name: "Poacher", pos: "st", phase: "ip", key: ["finishing", "heading", "anticipation", "composure", "concentration", "offTheBall", "acceleration"], pref: ["firstTouch", "technique", "decisions", "balance"] },
  { id: "st_ip_tf", name: "Target Forward", pos: "st", phase: "ip", key: ["finishing", "heading", "aggression", "bravery", "composure", "offTheBall", "balance", "jumpingReach", "strength"], pref: ["firstTouch", "anticipation", "decisions", "teamwork"] },
  { id: "st_oop_cf", name: "Centre Forward", pos: "st", phase: "oop", key: ["anticipation", "decisions", "workRate"], pref: [] },
  { id: "st_oop_cocf", name: "Central Outlet Centre Forward", pos: "st", phase: "oop", key: ["anticipation", "concentration", "decisions", "offTheBall", "teamwork", "balance"], pref: [] },
  { id: "st_oop_socf", name: "Splitting Outlet Centre Forward", pos: "st", phase: "oop", shapeLock: "2 STs", key: ["anticipation", "concentration", "decisions", "offTheBall", "teamwork", "pace"], pref: [] },
  { id: "st_oop_tcf", name: "Tracking Centre Forward", pos: "st", phase: "oop", key: ["aggression", "anticipation", "decisions", "teamwork", "workRate", "stamina"], pref: ["marking"] }
];

export interface ScoredPlayerRole {
  role: DualRoleDef;
  officialFit: number; // 0-100 exact 3x Key / 1x Preferred score
  metaFit: number;     // 0-100 blended with FM27 empirical ME elasticity (Pace/Accel/Jumping/Stamina/Agility-GK)
  activeFit: number;
}

export function scorePlayerRoles(
  pos: PlayerPosGroup,
  attrs: Record<PlayerAttrKey, number>,
  useMetaWeighting: boolean
): { ipRanked: ScoredPlayerRole[]; oopRanked: ScoredPlayerRole[] } {
  const relevant = FM27_DUAL_ROLES.filter((r) => r.pos === pos);

  const metaBonus =
    pos === "gk"
      ? (attrs.agility * 0.36 + attrs.reflexes * 0.34 + attrs.aerialReach * 0.18 + attrs.concentration * 0.12) / 20
      : pos === "cb" || pos === "st"
      ? (attrs.pace * 0.28 + attrs.acceleration * 0.26 + attrs.jumpingReach * 0.24 + attrs.stamina * 0.12 + attrs.anticipation * 0.1) / 20
      : (attrs.pace * 0.3 + attrs.acceleration * 0.3 + attrs.stamina * 0.18 + attrs.anticipation * 0.12 + attrs.dribbling * 0.1) / 20;

  const scored: ScoredPlayerRole[] = relevant.map((role) => {
    let wSum = 0;
    let wMax = 0;
    for (const k of role.key) {
      wSum += (attrs[k] ?? 10) * 3;
      wMax += 20 * 3;
    }
    for (const p of role.pref) {
      wSum += (attrs[p] ?? 10) * 1;
      wMax += 20 * 1;
    }
    const officialPct = wMax > 0 ? Math.round((wSum / wMax) * 1000) / 10 : 50;
    const blended = Math.round((officialPct * 0.72 + metaBonus * 100 * 0.28) * 10) / 10;

    return {
      role,
      officialFit: officialPct,
      metaFit: blended,
      activeFit: useMetaWeighting ? blended : officialPct
    };
  });

  const ipRanked = scored
    .filter((s) => s.role.phase === "ip")
    .sort((a, b) => b.activeFit - a.activeFit);
  const oopRanked = scored
    .filter((s) => s.role.phase === "oop")
    .sort((a, b) => b.activeFit - a.activeFit);

  return { ipRanked, oopRanked };
}

export interface CrossPositionFit {
  pos: PlayerPosGroup;
  posShort: string;
  posName: string;
  bestIp: ScoredPlayerRole;
  bestOop: ScoredPlayerRole;
  synergy: number;
}

export function scoreBestAcrossAllPositions(
  attrs: Record<PlayerAttrKey, number>,
  useMetaWeighting: boolean,
  includeGk = false
): CrossPositionFit[] {
  const groups = includeGk ? POSITION_GROUPS : POSITION_GROUPS.filter((g) => g.id !== "gk");
  const out: CrossPositionFit[] = groups.map((g) => {
    const { ipRanked, oopRanked } = scorePlayerRoles(g.id, attrs, useMetaWeighting);
    const bestIp = ipRanked[0];
    const bestOop = oopRanked[0];
    const synergy = Math.round(((bestIp.activeFit + bestOop.activeFit) / 2) * 10) / 10;
    return {
      pos: g.id,
      posShort: g.short,
      posName: g.name,
      bestIp,
      bestOop,
      synergy
    };
  });
  return out.sort((a, b) => b.synergy - a.synergy);
}

const PLAYER_ABBR_ALIASES: Record<string, PlayerAttrKey> = {
  cor: "corners",
  cro: "crossing",
  dri: "dribbling",
  fin: "finishing",
  fir: "firstTouch",
  fre: "freeKick",
  hea: "heading",
  lon: "longShots",
  lth: "longThrows",
  mar: "marking",
  pas: "passing",
  pen: "penaltyTaking",
  tck: "tackling",
  tec: "technique",
  aer: "aerialReach",
  cmd: "commandOfArea",
  com: "communication",
  ecc: "eccentricity",
  han: "handling",
  kic: "kicking",
  "1v1": "oneOnOnes",
  pun: "punching",
  ref: "reflexes",
  tro: "rushingOut",
  thr: "throwing",
  agg: "aggression",
  ant: "anticipation",
  bra: "bravery",
  cmp: "composure",
  cnt: "concentration",
  dec: "decisions",
  det: "determination",
  fla: "flair",
  ldr: "leadership",
  otb: "offTheBall",
  pos: "positioning",
  tea: "teamwork",
  vis: "vision",
  wor: "workRate",
  acc: "acceleration",
  agi: "agility",
  bal: "balance",
  jum: "jumpingReach",
  nat: "naturalFitness",
  pac: "pace",
  sta: "stamina",
  str: "strength"
};

export interface ImportedSquadPlayer {
  id: string;
  name: string;
  matched: number;
  patch: Partial<Record<PlayerAttrKey, number>>;
  levelsPatch: Partial<Record<PlayerAttrKey, number>>;
}

export function parseSquadHtmlPlayers(raw: string): ImportedSquadPlayer[] {
  if (!(raw.includes("<table") || raw.includes("<tr") || raw.includes("\t"))) return [];
  const entries = Object.entries(PLAYER_ATTR_LABELS) as [PlayerAttrKey, string][];
  entries.sort((a, b) => b[1].length - a[1].length);

  let tableRows: string[][] = [];
  if (raw.includes("<table") || raw.includes("<tr")) {
    const trMatches = raw.match(/<tr\b[^>]*>[\s\S]*?<\/tr>/gi) || [];
    for (const tr of trMatches) {
      const cells = tr.match(/<t[hd]\b[^>]*>[\s\S]*?<\/t[hd]>/gi) || [];
      const parsed = cells.map((c) =>
        c.replace(/<[^>]+>/g, " ").replace(/&nbsp;/gi, " ").replace(/&amp;/gi, "&").replace(/\s+/g, " ").trim()
      );
      if (parsed.some(Boolean)) tableRows.push(parsed);
    }
  } else {
    tableRows = raw
      .split(/\r?\n/)
      .map((l) => l.split("\t").map((c) => c.trim()))
      .filter((r) => r.length >= 4);
  }
  if (tableRows.length < 2) return [];

  const headers = tableRows[0].map((h) => h.toLowerCase().replace(/[^a-z0-9\s]/g, "").trim());
  const nameIdx = headers.findIndex((h) => h === "name" || h === "player");
  const players: ImportedSquadPlayer[] = [];

  for (let r = 1; r < tableRows.length; r++) {
    const valRow = tableRows[r];
    const patch: Partial<Record<PlayerAttrKey, number>> = {};
    const levelsPatch: Partial<Record<PlayerAttrKey, number>> = {};
    let hMatched = 0;

    headers.forEach((h, idx) => {
      const cellVal = valRow[idx] || "";
      const mappedKey =
        PLAYER_ABBR_ALIASES[h] ??
        entries.find(([, lbl]) => lbl.toLowerCase() === h)?.[0] ??
        null;
      if (mappedKey && cellVal) {
        const num = parseInt(cellVal, 10);
        if (!Number.isNaN(num) && num >= 1 && num <= 20 && String(num) === cellVal.trim()) {
          patch[mappedKey] = num;
          const lIdx = attributeLevels.findIndex((l) => num <= l.maxValue);
          levelsPatch[mappedKey] = lIdx >= 0 ? lIdx : 7;
          hMatched++;
        } else {
          const wb = matchFuzzyWordBand(cellVal);
          if (wb) {
            patch[mappedKey] = wb.mid;
            levelsPatch[mappedKey] = wb.idx;
            hMatched++;
          }
        }
      }
    });

    if (hMatched >= 3) {
      players.push({
        id: `sq_${r}`,
        name: (nameIdx >= 0 ? valRow[nameIdx] : valRow[0]) || `Player ${r}`,
        matched: hMatched,
        patch,
        levelsPatch
      });
    }
  }
  return players;
}

export function parsePastedPlayerAttributes(raw: string): {
  matched: number;
  patch: Partial<Record<PlayerAttrKey, number>>;
  levelsPatch: Partial<Record<PlayerAttrKey, number>>;
} {
  const patch: Partial<Record<PlayerAttrKey, number>> = {};
  const levelsPatch: Partial<Record<PlayerAttrKey, number>> = {};
  const entries = Object.entries(PLAYER_ATTR_LABELS) as [PlayerAttrKey, string][];
  entries.sort((a, b) => b[1].length - a[1].length);

  // 1. Support FM Ctrl+P (.html) or TSV table row with short/long column headers!
  if (raw.includes("<table") || raw.includes("<tr") || raw.includes("\t")) {
    let tableRows: string[][] = [];
    if (raw.includes("<table") || raw.includes("<tr")) {
      const trMatches = raw.match(/<tr\b[^>]*>[\s\S]*?<\/tr>/gi) || [];
      for (const tr of trMatches) {
        const cells = tr.match(/<t[hd]\b[^>]*>[\s\S]*?<\/t[hd]>/gi) || [];
        const parsed = cells.map((c) =>
          c.replace(/<[^>]+>/g, " ").replace(/&nbsp;/gi, " ").replace(/&amp;/gi, "&").replace(/\s+/g, " ").trim()
        );
        if (parsed.some(Boolean)) tableRows.push(parsed);
      }
    } else {
      tableRows = raw
        .split(/\r?\n/)
        .map((l) => l.split("\t").map((c) => c.trim()))
        .filter((r) => r.length >= 4);
    }

    if (tableRows.length >= 2) {
      const headers = tableRows[0].map((h) => h.toLowerCase().replace(/[^a-z0-9\s]/g, "").trim());
      const valRow = tableRows[1];
      let hMatched = 0;
      headers.forEach((h, idx) => {
        const cellVal = valRow[idx] || "";
        const mappedKey =
          PLAYER_ABBR_ALIASES[h] ??
          entries.find(([, lbl]) => lbl.toLowerCase() === h)?.[0] ??
          null;
        if (mappedKey && cellVal) {
          const wb = matchFuzzyWordBand(cellVal);
          if (wb) {
            patch[mappedKey] = wb.mid;
            levelsPatch[mappedKey] = wb.idx;
            hMatched++;
          }
        }
      });
      if (hMatched >= 3) {
        return { matched: hMatched, patch, levelsPatch };
      }
    }
  }

  // 2. Line / OCR / Free-text parser (supports BOTH 1-20 integers AND FM27 8-word bands + fuzzy OCR!)
  const lines = raw.split(/\r?\n|\t{2,}|;/).map((l) => l.trim()).filter(Boolean);
  let matched = 0;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const low = line.toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
    for (const [key, label] of entries) {
      if (patch[key] !== undefined) continue;
      const lblLow = label.toLowerCase();
      let foundPos = low.indexOf(lblLow);
      let usedLen = lblLow.length;

      if (foundPos < 0 && lblLow.length >= 6) {
        const firstTokens = low.split(" ").slice(0, lblLow.split(" ").length).join(" ");
        if (firstTokens.length >= 5) {
          const sim = 1 - levenshtein(firstTokens, lblLow) / Math.max(firstTokens.length, lblLow.length);
          if (sim >= 0.75) {
            foundPos = 0;
            usedLen = firstTokens.length;
          }
        }
      }

      if (foundPos >= 0) {
        const after = low.slice(foundPos + usedLen).trim();
        const mNum = after.match(/\b(20|1[0-9]|[1-9])\b/);
        if (mNum && after.replace(/[^a-z]/g, "").length <= 3) {
          const v = Number(mNum[1]);
          const lIdx = attributeLevels.findIndex((l) => v <= l.maxValue);
          patch[key] = v;
          levelsPatch[key] = lIdx >= 0 ? lIdx : 7;
          matched++;
          break;
        }
        const wb = matchFuzzyWordBand(after) || (lines[i + 1] ? matchFuzzyWordBand(lines[i + 1]) : null);
        if (wb) {
          patch[key] = wb.mid;
          levelsPatch[key] = wb.idx;
          matched++;
          break;
        }
      }
    }
  }
  return { matched, patch, levelsPatch };
}
