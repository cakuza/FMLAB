// Verified FM27 (27.1.0 / 27.1.1) Recruitment Datasets
// Every player role matches an exact In-Possession role in lib/fm27PlayerRoles.ts.
// Every staff attribute uses canonical 8-level FM27 qualitative word bands — zero invented /100 scores.

export type PosGroup = "GK" | "DEF" | "MID" | "ATT";

export type FreeAgentWindow = "day1_free" | "young_free" | "dec_2026" | "jun_2027";

export interface Fm27FreeAgentRecord {
  id: string;
  name: string;
  age: number;
  pos: string;
  posGroups: PosGroup[];
  club: string; // "Free Agent" or FM27 start club
  clubAlias?: string; // Unlicensed in-game FM27 search alias (e.g. "R. Madrid", "Lago", "Parthenope")
  engDomestic?: boolean; // English club contract (1-month domestic Bosman rule vs Jan 1 foreign)
  nat: string;
  natCode: string;
  ca: number;
  pa: string;
  paSort: number;
  paCeiling: number;
  wageK: number; // GBP thousands/week (0 if unattached or unlisted)
  window: FreeAgentWindow;
  expiryLabel: string; // "Free Now" | "Dec 31, 2026" | "Jun 30, 2027"
  roleFit: string; // Exact In-Possession role name from lib/fm27PlayerRoles.ts
  statusTag?: string;
  isWarnTag?: boolean;
}

export type WonderkidBudgetTier = "free" | "bargain" | "mid" | "elite";
export type WonderkidPosSlot = "GK" | "CB" | "FB" | "DM_CM" | "AM_W" | "ST";

export interface Fm27WonderkidRecord {
  id: string;
  name: string;
  age: number;
  pos: string;
  posSlot: WonderkidPosSlot;
  club: string;
  clubAlias?: string;
  isGiantClub?: boolean;
  nat: string;
  natCode: string;
  ca: number;
  pa: string;
  paSort: number;
  paCeiling: number;
  wageK: number; // GBP thousands/week (0 if free agent or youth unlisted)
  tier: WonderkidBudgetTier;
  roleFit: string; // Exact In-Possession role name from lib/fm27PlayerRoles.ts
  noteTag?: string;
}

export type BackroomDept = "hoyd" | "scout" | "medical";

export interface Fm27BackroomRecord {
  id: string;
  name: string;
  age: number;
  dept: BackroomDept;
  medSub?: "physio" | "scientist";
  roleLabel: string;
  club: string;
  clubAlias?: string;
  isFree: boolean;
  nat: string;
  natCode: string;
  // Canonical FM27 qualitative word bands only (Elite, Outstanding, Very Good, Good, Average, Competent, Reasonable, Unsuited)
  keyBands: { label: string; shortLabel: string; band: string; isPrimaryKey: boolean }[];
  personality?: string;
  specialtyTag: string;
  checkerRoleId: string; // Deep-link ID into /fm27-staff-calculator
  rankOrder: number;
}

export const FM27_FREE_AGENTS: Fm27FreeAgentRecord[] = [
  // --- Day-1 Free Agents (Unattached July 13, 2026) ---
  { id: "fa_benzema", name: "Karim Benzema", age: 38, pos: "ST (C)", posGroups: ["ATT"], club: "Free Agent", nat: "France", natCode: "FRA", ca: 145, pa: "185", paSort: 185, paCeiling: 185, wageK: 0, window: "day1_free", expiryLabel: "Free Now", roleFit: "Deep-Lying Forward", statusTag: "Retiring S1 (Ret)", isWarnTag: true },
  { id: "fa_mahrez", name: "Riyad Mahrez", age: 35, pos: "AM (R)", posGroups: ["ATT"], club: "Free Agent", nat: "Algeria", natCode: "ALG", ca: 145, pa: "165", paSort: 165, paCeiling: 165, wageK: 0, window: "day1_free", expiryLabel: "Free Now", roleFit: "Inside Winger" },
  { id: "fa_eriksen", name: "Christian Eriksen", age: 34, pos: "AM (C), M (C)", posGroups: ["MID"], club: "Free Agent", nat: "Denmark", natCode: "DEN", ca: 144, pa: "170", paSort: 170, paCeiling: 170, wageK: 0, window: "day1_free", expiryLabel: "Free Now", roleFit: "Advanced Playmaker", statusTag: "Starts Injured (Inj)", isWarnTag: true },
  { id: "fa_acerbi", name: "Francesco Acerbi", age: 38, pos: "D (C)", posGroups: ["DEF"], club: "Free Agent", nat: "Italy", natCode: "ITA", ca: 143, pa: "159", paSort: 159, paCeiling: 159, wageK: 0, window: "day1_free", expiryLabel: "Free Now", roleFit: "Centre-Back" },
  { id: "fa_muller", name: "Thomas Müller", age: 36, pos: "AM (C), ST (C)", posGroups: ["ATT", "MID"], club: "Free Agent", nat: "Germany", natCode: "GER", ca: 142, pa: "174", paSort: 174, paCeiling: 174, wageK: 0, window: "day1_free", expiryLabel: "Free Now", roleFit: "Second Striker" },
  { id: "fa_guerreiro", name: "Raphaël Guerreiro", age: 32, pos: "D (L), WB (L), M (C)", posGroups: ["DEF", "MID"], club: "Free Agent", nat: "Portugal", natCode: "POR", ca: 142, pa: "159", paSort: 159, paCeiling: 159, wageK: 0, window: "day1_free", expiryLabel: "Free Now", roleFit: "Inside Wing-Back" },
  { id: "fa_march", name: "Solly March", age: 31, pos: "AM (R), WB (L)", posGroups: ["ATT", "DEF"], club: "Free Agent", nat: "England", natCode: "ENG", ca: 142, pa: "149", paSort: 149, paCeiling: 149, wageK: 0, window: "day1_free", expiryLabel: "Free Now", roleFit: "Inside Winger" },
  { id: "fa_zinchenko", name: "Oleksandr Zinchenko", age: 29, pos: "D (L), M (C)", posGroups: ["DEF", "MID"], club: "Free Agent", nat: "Ukraine", natCode: "UKR", ca: 141, pa: "165", paSort: 165, paCeiling: 165, wageK: 0, window: "day1_free", expiryLabel: "Free Now", roleFit: "Inside Full-Back" },
  { id: "fa_luuk", name: "Luuk de Jong", age: 35, pos: "ST (C)", posGroups: ["ATT"], club: "Free Agent", nat: "Netherlands", natCode: "NED", ca: 139, pa: "147", paSort: 147, paCeiling: 147, wageK: 0, window: "day1_free", expiryLabel: "Free Now", roleFit: "Target Forward" },
  { id: "fa_webster", name: "Adam Webster", age: 31, pos: "D (C)", posGroups: ["DEF"], club: "Free Agent", nat: "England", natCode: "ENG", ca: 138, pa: "145", paSort: 145, paCeiling: 145, wageK: 0, window: "day1_free", expiryLabel: "Free Now", roleFit: "Ball-Playing Centre-Back" },
  { id: "fa_parejo", name: "Dani Parejo", age: 37, pos: "M (C), DM", posGroups: ["MID"], club: "Free Agent", nat: "Spain", natCode: "ESP", ca: 136, pa: "159", paSort: 159, paCeiling: 159, wageK: 0, window: "day1_free", expiryLabel: "Free Now", roleFit: "Deep-Lying Playmaker" },
  { id: "fa_gauld", name: "Ryan Gauld", age: 30, pos: "AM (C)", posGroups: ["MID", "ATT"], club: "Free Agent", nat: "Scotland", natCode: "SCO", ca: 136, pa: "146", paSort: 146, paCeiling: 146, wageK: 0, window: "day1_free", expiryLabel: "Free Now", roleFit: "Attacking Midfielder" },
  { id: "fa_sancho", name: "Jadon Sancho", age: 26, pos: "AM (L), AM (R)", posGroups: ["ATT"], club: "Free Agent", nat: "England", natCode: "ENG", ca: 135, pa: "177", paSort: 177, paCeiling: 177, wageK: 0, window: "day1_free", expiryLabel: "Free Now", roleFit: "Inside Winger" },
  { id: "fa_cazorla", name: "Santi Cazorla", age: 41, pos: "M (C), AM (C)", posGroups: ["MID"], club: "Free Agent", nat: "Spain", natCode: "ESP", ca: 135, pa: "165", paSort: 165, paCeiling: 165, wageK: 0, window: "day1_free", expiryLabel: "Free Now", roleFit: "Midfield Playmaker" },
  { id: "fa_sterling", name: "Raheem Sterling", age: 31, pos: "AM (L), AM (R)", posGroups: ["ATT"], club: "Free Agent", nat: "England", natCode: "ENG", ca: 134, pa: "180", paSort: 180, paCeiling: 180, wageK: 0, window: "day1_free", expiryLabel: "Free Now", roleFit: "Inside Forward" },
  { id: "fa_alexis", name: "Alexis Sánchez", age: 37, pos: "ST (C), AM (C)", posGroups: ["ATT"], club: "Free Agent", nat: "Chile", natCode: "CHI", ca: 133, pa: "175", paSort: 175, paCeiling: 175, wageK: 0, window: "day1_free", expiryLabel: "Free Now", roleFit: "False Nine" },
  { id: "fa_krafth", name: "Emil Krafth", age: 31, pos: "D (R), D (C)", posGroups: ["DEF"], club: "Free Agent", nat: "Sweden", natCode: "SWE", ca: 133, pa: "134", paSort: 134, paCeiling: 134, wageK: 0, window: "day1_free", expiryLabel: "Free Now", roleFit: "Full-Back" },
  { id: "fa_zaha", name: "Wilfried Zaha", age: 33, pos: "AM (L), ST (C)", posGroups: ["ATT"], club: "Free Agent", nat: "Ivory Coast", natCode: "CIV", ca: 132, pa: "154", paSort: 154, paCeiling: 154, wageK: 0, window: "day1_free", expiryLabel: "Free Now", roleFit: "Inside Forward" },
  { id: "fa_vecino", name: "Matías Vecino", age: 34, pos: "M (C), DM", posGroups: ["MID"], club: "Free Agent", nat: "Uruguay", natCode: "URU", ca: 132, pa: "150", paSort: 150, paCeiling: 150, wageK: 0, window: "day1_free", expiryLabel: "Free Now", roleFit: "Box-to-Box Midfielder", statusTag: "Starts Injured (Inj)", isWarnTag: true },
  { id: "fa_mihailovic", name: "Djordje Mihailović", age: 27, pos: "AM (C)", posGroups: ["MID", "ATT"], club: "Free Agent", nat: "United States", natCode: "USA", ca: 131, pa: "138", paSort: 138, paCeiling: 138, wageK: 0, window: "day1_free", expiryLabel: "Free Now", roleFit: "Attacking Midfielder" },
  { id: "fa_ramos", name: "Sergio Ramos", age: 40, pos: "D (C)", posGroups: ["DEF"], club: "Free Agent", nat: "Spain", natCode: "ESP", ca: 130, pa: "174", paSort: 174, paCeiling: 174, wageK: 0, window: "day1_free", expiryLabel: "Free Now", roleFit: "Ball-Playing Centre-Back" },
  { id: "fa_icardi", name: "Mauro Icardi", age: 33, pos: "ST (C)", posGroups: ["ATT"], club: "Free Agent", nat: "Argentina", natCode: "ARG", ca: 130, pa: "174", paSort: 174, paCeiling: 174, wageK: 0, window: "day1_free", expiryLabel: "Free Now", roleFit: "Poacher" },
  { id: "fa_lucasperez", name: "Lucas Pérez", age: 37, pos: "ST (C)", posGroups: ["ATT"], club: "Free Agent", nat: "Spain", natCode: "ESP", ca: 130, pa: "150", paSort: 150, paCeiling: 150, wageK: 0, window: "day1_free", expiryLabel: "Free Now", roleFit: "Deep-Lying Forward" },
  { id: "fa_fernando", name: "Fernando", age: 38, pos: "DM", posGroups: ["MID"], club: "Free Agent", nat: "Brazil", natCode: "BRA", ca: 130, pa: "150", paSort: 150, paCeiling: 150, wageK: 0, window: "day1_free", expiryLabel: "Free Now", roleFit: "Defensive Midfielder" },
  { id: "fa_coleman", name: "Seamus Coleman", age: 37, pos: "D (R)", posGroups: ["DEF"], club: "Free Agent", nat: "Republic of Ireland", natCode: "IRL", ca: 128, pa: "153", paSort: 153, paCeiling: 153, wageK: 0, window: "day1_free", expiryLabel: "Free Now", roleFit: "Full-Back" },
  { id: "fa_juancarlos", name: "Juan Carlos", age: 38, pos: "GK", posGroups: ["GK"], club: "Free Agent", nat: "Spain", natCode: "ESP", ca: 128, pa: "135", paSort: 135, paCeiling: 135, wageK: 0, window: "day1_free", expiryLabel: "Free Now", roleFit: "Goalkeeper" },
  { id: "fa_ismaily", name: "Ismaily", age: 36, pos: "D (L)", posGroups: ["DEF"], club: "Free Agent", nat: "Brazil", natCode: "BRA", ca: 127, pa: "165", paSort: 165, paCeiling: 165, wageK: 0, window: "day1_free", expiryLabel: "Free Now", roleFit: "Wing-Back" },
  { id: "fa_albiol", name: "Raúl Albiol", age: 40, pos: "D (C)", posGroups: ["DEF"], club: "Free Agent", nat: "Spain", natCode: "ESP", ca: 127, pa: "161", paSort: 161, paCeiling: 161, wageK: 0, window: "day1_free", expiryLabel: "Free Now", roleFit: "Centre-Back" },
  { id: "fa_clyne", name: "Nathaniel Clyne", age: 35, pos: "D (R)", posGroups: ["DEF"], club: "Free Agent", nat: "England", natCode: "ENG", ca: 126, pa: "150", paSort: 150, paCeiling: 150, wageK: 0, window: "day1_free", expiryLabel: "Free Now", roleFit: "Full-Back" },
  { id: "fa_campana", name: "José Campaña", age: 33, pos: "M (C)", posGroups: ["MID"], club: "Free Agent", nat: "Spain", natCode: "ESP", ca: 126, pa: "148", paSort: 148, paCeiling: 148, wageK: 0, window: "day1_free", expiryLabel: "Free Now", roleFit: "Midfield Playmaker" },

  // --- Young U23 Free Agents (Unattached July 13, 2026) ---
  { id: "fa_orynbasar", name: "Däulet Orynbasar", age: 17, pos: "ST (C)", posGroups: ["ATT"], club: "Free Agent", nat: "Kazakhstan", natCode: "KAZ", ca: 90, pa: "140–170", paSort: 155, paCeiling: 170, wageK: 0, window: "young_free", expiryLabel: "Free Now", roleFit: "Channel Forward", statusTag: "Free Wonderkid" },
  { id: "fa_maku", name: "Lazola Maku", age: 19, pos: "M (C)", posGroups: ["MID"], club: "Free Agent", nat: "South Africa", natCode: "RSA", ca: 90, pa: "150", paSort: 150, paCeiling: 150, wageK: 0, window: "young_free", expiryLabel: "Free Now", roleFit: "Central Midfielder", statusTag: "Free Wonderkid" },
  { id: "fa_serrano", name: "Javi Serrano", age: 23, pos: "M (C), DM", posGroups: ["MID"], club: "Free Agent", nat: "Spain", natCode: "ESP", ca: 114, pa: "146", paSort: 146, paCeiling: 146, wageK: 0, window: "young_free", expiryLabel: "Free Now", roleFit: "Defensive Midfielder" },
  { id: "fa_cocchi", name: "Matteo Cocchi", age: 19, pos: "D (L), WB (L)", posGroups: ["DEF"], club: "Free Agent", nat: "Italy", natCode: "ITA", ca: 114, pa: "130–160", paSort: 145, paCeiling: 160, wageK: 0, window: "young_free", expiryLabel: "Free Now", roleFit: "Wing-Back" },
  { id: "fa_topalovic", name: "Luka Topalović", age: 20, pos: "M (C), AM (C)", posGroups: ["MID"], club: "Free Agent", nat: "Slovenia", natCode: "SVN", ca: 111, pa: "130–160", paSort: 145, paCeiling: 160, wageK: 0, window: "young_free", expiryLabel: "Free Now", roleFit: "Midfield Playmaker" },
  { id: "fa_mosconi", name: "Mattia Mosconi", age: 19, pos: "ST (C)", posGroups: ["ATT"], club: "Free Agent", nat: "Italy", natCode: "ITA", ca: 103, pa: "130–160", paSort: 145, paCeiling: 160, wageK: 0, window: "young_free", expiryLabel: "Free Now", roleFit: "Centre Forward" },
  { id: "fa_anavarro", name: "Albert Navarro", age: 19, pos: "D (C), D (L)", posGroups: ["DEF"], club: "Free Agent", nat: "Spain", natCode: "ESP", ca: 102, pa: "130–160", paSort: 145, paCeiling: 160, wageK: 0, window: "young_free", expiryLabel: "Free Now", roleFit: "Ball-Playing Centre-Back" },
  { id: "fa_iddrissou", name: "Jamal Iddrissou", age: 18, pos: "ST (C)", posGroups: ["ATT"], club: "Free Agent", nat: "Italy", natCode: "ITA", ca: 98, pa: "130–160", paSort: 145, paCeiling: 160, wageK: 0, window: "young_free", expiryLabel: "Free Now", roleFit: "Channel Forward" },
  { id: "fa_steffanoni", name: "Federico Steffanoni", age: 17, pos: "M (C)", posGroups: ["MID"], club: "Free Agent", nat: "Italy", natCode: "ITA", ca: 98, pa: "130–160", paSort: 145, paCeiling: 160, wageK: 0, window: "young_free", expiryLabel: "Free Now", roleFit: "Channel Midfielder" },
  { id: "fa_benkotic", name: "Jona Benkotić", age: 17, pos: "M (C)", posGroups: ["MID"], club: "Free Agent", nat: "Croatia", natCode: "CRO", ca: 98, pa: "130–160", paSort: 145, paCeiling: 160, wageK: 0, window: "young_free", expiryLabel: "Free Now", roleFit: "Midfield Playmaker" },

  // --- Expiring Dec 31, 2026 (Inside final 6 months on Day 1 -> Approachable Immediately) ---
  { id: "exp_son", name: "Heung-Min Son", age: 34, pos: "M (L), AM (L), ST (C)", posGroups: ["ATT", "MID"], club: "LAFC", nat: "South Korea", natCode: "KOR", ca: 143, pa: "173", paSort: 173, paCeiling: 173, wageK: 159.2, window: "dec_2026", expiryLabel: "Dec 31, 2026", roleFit: "Inside Forward", statusTag: "Sign Pre-Contract Now" },
  { id: "exp_neymar", name: "Neymar", age: 34, pos: "AM (C), AM (L)", posGroups: ["ATT", "MID"], club: "Santos", nat: "Brazil", natCode: "BRA", ca: 138, pa: "190", paSort: 190, paCeiling: 190, wageK: 137.1, window: "dec_2026", expiryLabel: "Dec 31, 2026", roleFit: "Free Role", statusTag: "Sign Pre-Contract Now" },
  { id: "exp_evander", name: "Evander", age: 28, pos: "AM (C), M (C)", posGroups: ["MID", "ATT"], club: "FC Cincinnati", nat: "Brazil", natCode: "BRA", ca: 138, pa: "155", paSort: 155, paCeiling: 155, wageK: 67.6, window: "dec_2026", expiryLabel: "Dec 31, 2026", roleFit: "Advanced Playmaker", statusTag: "Sign Pre-Contract Now" },
  { id: "exp_herrera", name: "Héctor Herrera", age: 36, pos: "DM, M (C)", posGroups: ["MID"], club: "Houston Dynamo", nat: "Mexico", natCode: "MEX", ca: 137, pa: "153", paSort: 153, paCeiling: 153, wageK: 8.1, window: "dec_2026", expiryLabel: "Dec 31, 2026", roleFit: "Deep-Lying Playmaker", statusTag: "Sign Pre-Contract Now" },
  { id: "exp_arthur", name: "Arthur", age: 29, pos: "M (C), DM", posGroups: ["MID"], club: "Santos", nat: "Brazil", natCode: "BRA", ca: 137, pa: "154", paSort: 154, paCeiling: 154, wageK: 5.5, window: "dec_2026", expiryLabel: "Dec 31, 2026", roleFit: "Midfield Playmaker", statusTag: "Sign Pre-Contract Now" },
  { id: "exp_thiagosilva", name: "Thiago Silva", age: 41, pos: "D (C)", posGroups: ["DEF"], club: "Fluminense", nat: "Brazil", natCode: "BRA", ca: 136, pa: "174", paSort: 174, paCeiling: 174, wageK: 0, window: "dec_2026", expiryLabel: "Dec 31, 2026", roleFit: "Ball-Playing Centre-Back", statusTag: "Sign Pre-Contract Now" },
  { id: "exp_reyes", name: "Israel Reyes", age: 26, pos: "D (C), DM", posGroups: ["DEF", "MID"], club: "Club América", nat: "Mexico", natCode: "MEX", ca: 136, pa: "142", paSort: 142, paCeiling: 142, wageK: 0, window: "dec_2026", expiryLabel: "Dec 31, 2026", roleFit: "Ball-Playing Centre-Back", statusTag: "Sign Pre-Contract Now" },
  { id: "exp_zendejas", name: "Alejandro Zendejas", age: 28, pos: "AM (R)", posGroups: ["ATT"], club: "Club América", nat: "United States", natCode: "USA", ca: 134, pa: "142", paSort: 142, paCeiling: 142, wageK: 0, window: "dec_2026", expiryLabel: "Dec 31, 2026", roleFit: "Inside Winger", statusTag: "Sign Pre-Contract Now" },
  { id: "exp_muslera", name: "Fernando Muslera", age: 40, pos: "GK", posGroups: ["GK"], club: "Estudiantes", nat: "Uruguay", natCode: "URU", ca: 134, pa: "160", paSort: 160, paCeiling: 160, wageK: 15.4, window: "dec_2026", expiryLabel: "Dec 31, 2026", roleFit: "Goalkeeper", statusTag: "Sign Pre-Contract Now" },
  { id: "exp_forsberg", name: "Emil Forsberg", age: 34, pos: "AM (L), AM (C)", posGroups: ["MID", "ATT"], club: "NY Red Bulls", nat: "Sweden", natCode: "SWE", ca: 134, pa: "150", paSort: 150, paCeiling: 150, wageK: 86.1, window: "dec_2026", expiryLabel: "Dec 31, 2026", roleFit: "Advanced Playmaker", statusTag: "Sign Pre-Contract Now" },

  // --- Expiring Jun 30, 2027 (Foreign Pre-Contract Jan 1, 2027 · English Domestic May 31, 2027) ---
  { id: "exp_kane", name: "Harry Kane", age: 32, pos: "ST (C)", posGroups: ["ATT"], club: "Bayern München", nat: "England", natCode: "ENG", ca: 188, pa: "190", paSort: 190, paCeiling: 190, wageK: 378.9, window: "jun_2027", expiryLabel: "Jun 30, 2027", roleFit: "Centre Forward" },
  { id: "exp_courtois", name: "Thibaut Courtois", age: 34, pos: "GK", posGroups: ["GK"], club: "Real Madrid", clubAlias: "R. Madrid", nat: "Belgium", natCode: "BEL", ca: 181, pa: "181", paSort: 181, paCeiling: 181, wageK: 254.3, window: "jun_2027", expiryLabel: "Jun 30, 2027", roleFit: "Goalkeeper" },
  { id: "exp_bruno", name: "Bruno Fernandes", age: 31, pos: "AM (C), M (C)", posGroups: ["MID", "ATT"], club: "Man Utd", engDomestic: true, nat: "Portugal", natCode: "POR", ca: 178, pa: "178", paSort: 178, paCeiling: 178, wageK: 300.0, window: "jun_2027", expiryLabel: "Jun 30, 2027", roleFit: "Attacking Midfielder" },
  { id: "exp_vandijk", name: "Virgil van Dijk", age: 35, pos: "D (C)", posGroups: ["DEF"], club: "Liverpool", engDomestic: true, nat: "Netherlands", natCode: "NED", ca: 176, pa: "185", paSort: 185, paCeiling: 185, wageK: 350.0, window: "jun_2027", expiryLabel: "Jun 30, 2027", roleFit: "Ball-Playing Centre-Back" },
  { id: "exp_alisson", name: "Alisson", age: 33, pos: "GK", posGroups: ["GK"], club: "Liverpool", engDomestic: true, nat: "Brazil", natCode: "BRA", ca: 172, pa: "182", paSort: 182, paCeiling: 182, wageK: 255.0, window: "jun_2027", expiryLabel: "Jun 30, 2027", roleFit: "Ball-Playing Goalkeeper" },
  { id: "exp_kdb", name: "Kevin De Bruyne", age: 35, pos: "AM (C), M (C)", posGroups: ["MID", "ATT"], club: "Napoli", clubAlias: "Parthenope", nat: "Belgium", natCode: "BEL", ca: 163, pa: "190", paSort: 190, paCeiling: 190, wageK: 183.5, window: "jun_2027", expiryLabel: "Jun 30, 2027", roleFit: "Advanced Playmaker" },
  { id: "exp_dimarco", name: "Federico Dimarco", age: 28, pos: "D (L), WB (L)", posGroups: ["DEF"], club: "Inter", clubAlias: "Blu-neri", nat: "Italy", natCode: "ITA", ca: 163, pa: "164", paSort: 164, paCeiling: 164, wageK: 122.4, window: "jun_2027", expiryLabel: "Jun 30, 2027", roleFit: "Advanced Wing-Back" },
  { id: "exp_hakan", name: "Hakan Çalhanoğlu", age: 32, pos: "DM, M (C)", posGroups: ["MID"], club: "Inter", clubAlias: "Blu-neri", nat: "Türkiye", natCode: "TUR", ca: 162, pa: "164", paSort: 164, paCeiling: 164, wageK: 183.5, window: "jun_2027", expiryLabel: "Jun 30, 2027", roleFit: "Deep-Lying Playmaker" },
  { id: "exp_llorente", name: "Marcos Llorente", age: 31, pos: "D (R), M (C), AM (R)", posGroups: ["DEF", "MID", "ATT"], club: "Atlético Madrid", clubAlias: "A. Madrid", nat: "Spain", natCode: "ESP", ca: 159, pa: "160", paSort: 160, paCeiling: 160, wageK: 137.4, window: "jun_2027", expiryLabel: "Jun 30, 2027", roleFit: "Wing-Back" },
  { id: "exp_modric", name: "Luka Modrić", age: 40, pos: "M (C)", posGroups: ["MID"], club: "AC Milan", clubAlias: "Casciavit", nat: "Croatia", natCode: "CRO", ca: 158, pa: "180", paSort: 180, paCeiling: 180, wageK: 107.0, window: "jun_2027", expiryLabel: "Jun 30, 2027", roleFit: "Midfield Playmaker" },
  { id: "exp_pulisic", name: "Christian Pulisic", age: 27, pos: "AM (R), AM (L)", posGroups: ["ATT"], club: "AC Milan", clubAlias: "Casciavit", nat: "United States", natCode: "USA", ca: 158, pa: "163", paSort: 163, paCeiling: 163, wageK: 84.7, window: "jun_2027", expiryLabel: "Jun 30, 2027", roleFit: "Inside Forward" },
  { id: "exp_mitoma", name: "Kaoru Mitoma", age: 29, pos: "AM (L)", posGroups: ["ATT"], club: "Brighton", engDomestic: true, nat: "Japan", natCode: "JPN", ca: 158, pa: "160", paSort: 160, paCeiling: 160, wageK: 100.0, window: "jun_2027", expiryLabel: "Jun 30, 2027", roleFit: "Winger" },
  { id: "exp_lobotka", name: "Stanislav Lobotka", age: 31, pos: "DM, M (C)", posGroups: ["MID"], club: "Napoli", clubAlias: "Parthenope", nat: "Slovakia", natCode: "SVK", ca: 155, pa: "158", paSort: 158, paCeiling: 158, wageK: 59.3, window: "jun_2027", expiryLabel: "Jun 30, 2027", roleFit: "Deep-Lying Playmaker" },
  { id: "exp_anguissa", name: "André-Franck Zambo Anguissa", age: 30, pos: "M (C), DM", posGroups: ["MID"], club: "Napoli", clubAlias: "Parthenope", nat: "Cameroon", natCode: "CMR", ca: 154, pa: "161", paSort: 161, paCeiling: 161, wageK: 57.2, window: "jun_2027", expiryLabel: "Jun 30, 2027", roleFit: "Box-to-Box Midfielder" },
  { id: "exp_grealish", name: "Jack Grealish", age: 30, pos: "AM (L), AM (C)", posGroups: ["ATT", "MID"], club: "Man City", engDomestic: true, nat: "England", natCode: "ENG", ca: 152, pa: "175", paSort: 175, paCeiling: 175, wageK: 270.0, window: "jun_2027", expiryLabel: "Jun 30, 2027", roleFit: "Inside Winger" },
  { id: "exp_licha", name: "Lisandro Martínez", age: 28, pos: "D (C)", posGroups: ["DEF"], club: "Man Utd", engDomestic: true, nat: "Argentina", natCode: "ARG", ca: 152, pa: "160", paSort: 160, paCeiling: 160, wageK: 120.0, window: "jun_2027", expiryLabel: "Jun 30, 2027", roleFit: "Ball-Playing Centre-Back" },
  { id: "exp_raum", name: "David Raum", age: 28, pos: "D (L), WB (L)", posGroups: ["DEF"], club: "RB Leipzig", nat: "Germany", natCode: "GER", ca: 152, pa: "154", paSort: 154, paCeiling: 154, wageK: 98.8, window: "jun_2027", expiryLabel: "Jun 30, 2027", roleFit: "Advanced Wing-Back" },
  { id: "exp_dybala", name: "Paulo Dybala", age: 32, pos: "AM (C), ST (C)", posGroups: ["ATT", "MID"], club: "Roma", nat: "Argentina", natCode: "ARG", ca: 151, pa: "177", paSort: 177, paCeiling: 177, wageK: 76.5, window: "jun_2027", expiryLabel: "Jun 30, 2027", roleFit: "Second Striker" },
  { id: "exp_kovacic", name: "Mateo Kovačić", age: 32, pos: "M (C), DM", posGroups: ["MID"], club: "Man City", engDomestic: true, nat: "Croatia", natCode: "CRO", ca: 151, pa: "172", paSort: 172, paCeiling: 172, wageK: 165.0, window: "jun_2027", expiryLabel: "Jun 30, 2027", roleFit: "Box-to-Box Midfielder" },
  { id: "exp_rudiger", name: "Antonio Rüdiger", age: 33, pos: "D (C)", posGroups: ["DEF"], club: "Real Madrid", clubAlias: "R. Madrid", nat: "Germany", natCode: "GER", ca: 150, pa: "166", paSort: 166, paCeiling: 166, wageK: 238.9, window: "jun_2027", expiryLabel: "Jun 30, 2027", roleFit: "Centre-Back" },
  { id: "exp_felix", name: "João Félix", age: 26, pos: "AM (C), ST (C)", posGroups: ["ATT", "MID"], club: "Al Nassr", nat: "Portugal", natCode: "POR", ca: 150, pa: "165", paSort: 165, paCeiling: 165, wageK: 576.6, window: "jun_2027", expiryLabel: "Jun 30, 2027", roleFit: "Free Role" },
  { id: "exp_remiro", name: "Álex Remiro", age: 31, pos: "GK", posGroups: ["GK"], club: "Real Sociedad", clubAlias: "Real San Sebastián", nat: "Spain", natCode: "ESP", ca: 150, pa: "152", paSort: 152, paCeiling: 152, wageK: 0, window: "jun_2027", expiryLabel: "Jun 30, 2027", roleFit: "Ball-Playing Goalkeeper" },
  { id: "exp_bassey", name: "Calvin Bassey", age: 26, pos: "D (C), D (L)", posGroups: ["DEF"], club: "Fulham", engDomestic: true, nat: "Nigeria", natCode: "NGA", ca: 148, pa: "149", paSort: 149, paCeiling: 149, wageK: 70.0, window: "jun_2027", expiryLabel: "Jun 30, 2027", roleFit: "Centre-Back" },
  { id: "exp_mateta", name: "Jean-Philippe Mateta", age: 29, pos: "ST (C)", posGroups: ["ATT"], club: "Crystal Palace", engDomestic: true, nat: "France", natCode: "FRA", ca: 147, pa: "150", paSort: 150, paCeiling: 150, wageK: 55.0, window: "jun_2027", expiryLabel: "Jun 30, 2027", roleFit: "Channel Forward" },
  { id: "exp_brahim", name: "Brahim Díaz", age: 26, pos: "AM (C), AM (R)", posGroups: ["MID", "ATT"], club: "Real Madrid", clubAlias: "R. Madrid", nat: "Morocco", natCode: "MAR", ca: 146, pa: "162", paSort: 162, paCeiling: 162, wageK: 120.3, window: "jun_2027", expiryLabel: "Jun 30, 2027", roleFit: "Inside Winger" },
  { id: "exp_mitchell", name: "Tyrick Mitchell", age: 26, pos: "D (L), WB (L)", posGroups: ["DEF"], club: "Crystal Palace", engDomestic: true, nat: "England", natCode: "ENG", ca: 144, pa: "151", paSort: 151, paCeiling: 151, wageK: 60.0, window: "jun_2027", expiryLabel: "Jun 30, 2027", roleFit: "Full-Back" },
  { id: "exp_elhilali", name: "Omar El Hilali", age: 22, pos: "D (R)", posGroups: ["DEF"], club: "Espanyol", nat: "Morocco", natCode: "MAR", ca: 142, pa: "165", paSort: 165, paCeiling: 165, wageK: 8.16, window: "jun_2027", expiryLabel: "Jun 30, 2027", roleFit: "Full-Back", statusTag: "U23 Comp Fee", isWarnTag: true },
  { id: "exp_ayari", name: "Yasin Ayari", age: 22, pos: "M (C)", posGroups: ["MID"], club: "Brighton", engDomestic: true, nat: "Sweden", natCode: "SWE", ca: 141, pa: "160", paSort: 160, paCeiling: 160, wageK: 22.0, window: "jun_2027", expiryLabel: "Jun 30, 2027", roleFit: "Channel Midfielder", statusTag: "U23 Comp Fee", isWarnTag: true },
  { id: "exp_mmane", name: "Mateus Mané", age: 18, pos: "AM (R), ST (C)", posGroups: ["ATT"], club: "Wolves", engDomestic: true, nat: "England", natCode: "ENG", ca: 140, pa: "140–170", paSort: 155, paCeiling: 170, wageK: 8.0, window: "jun_2027", expiryLabel: "Jun 30, 2027", roleFit: "Inside Forward", statusTag: "U19 Tribunal Comp", isWarnTag: true },
  { id: "exp_alcaraz", name: "Carlos Alcaraz", age: 23, pos: "AM (C), M (C)", posGroups: ["MID", "ATT"], club: "Everton", engDomestic: true, nat: "Argentina", natCode: "ARG", ca: 139, pa: "155", paSort: 155, paCeiling: 155, wageK: 55.0, window: "jun_2027", expiryLabel: "Jun 30, 2027", roleFit: "Channel Midfielder", statusTag: "U24 Eng Comp", isWarnTag: true }
];

export const FM27_WONDERKIDS: Fm27WonderkidRecord[] = [
  // --- Free-Agent U20 Wonderkids ---
  { id: "wk_orynbasar", name: "Däulet Orynbasar", age: 17, pos: "ST (C)", posSlot: "ST", club: "Free Agent", nat: "Kazakhstan", natCode: "KAZ", ca: 90, pa: "140–170", paSort: 155, paCeiling: 170, wageK: 0, tier: "free", roleFit: "Channel Forward", noteTag: "Free Agent" },
  { id: "wk_maku", name: "Lazola Maku", age: 19, pos: "M (C)", posSlot: "DM_CM", club: "Free Agent", nat: "South Africa", natCode: "RSA", ca: 90, pa: "150", paSort: 150, paCeiling: 150, wageK: 0, tier: "free", roleFit: "Central Midfielder", noteTag: "Free Agent" },
  { id: "wk_cocchi", name: "Matteo Cocchi", age: 19, pos: "D (L), WB (L)", posSlot: "FB", club: "Free Agent", nat: "Italy", natCode: "ITA", ca: 114, pa: "130–160", paSort: 145, paCeiling: 160, wageK: 0, tier: "free", roleFit: "Wing-Back", noteTag: "Free Agent" },
  { id: "wk_topalovic", name: "Luka Topalović", age: 20, pos: "M (C), AM (C)", posSlot: "DM_CM", club: "Free Agent", nat: "Slovenia", natCode: "SVN", ca: 111, pa: "130–160", paSort: 145, paCeiling: 160, wageK: 0, tier: "free", roleFit: "Midfield Playmaker", noteTag: "Free Agent" },
  { id: "wk_mosconi", name: "Mattia Mosconi", age: 19, pos: "ST (C)", posSlot: "ST", club: "Free Agent", nat: "Italy", natCode: "ITA", ca: 103, pa: "130–160", paSort: 145, paCeiling: 160, wageK: 0, tier: "free", roleFit: "Centre Forward", noteTag: "Free Agent" },
  { id: "wk_anavarro", name: "Albert Navarro", age: 19, pos: "D (C), D (L)", posSlot: "CB", club: "Free Agent", nat: "Spain", natCode: "ESP", ca: 102, pa: "130–160", paSort: 145, paCeiling: 160, wageK: 0, tier: "free", roleFit: "Ball-Playing Centre-Back", noteTag: "Free Agent" },
  { id: "wk_iddrissou", name: "Jamal Iddrissou", age: 18, pos: "ST (C)", posSlot: "ST", club: "Free Agent", nat: "Italy", natCode: "ITA", ca: 98, pa: "130–160", paSort: 145, paCeiling: 160, wageK: 0, tier: "free", roleFit: "Channel Forward", noteTag: "Free Agent" },
  { id: "wk_steffanoni", name: "Federico Steffanoni", age: 17, pos: "M (C)", posSlot: "DM_CM", club: "Free Agent", nat: "Italy", natCode: "ITA", ca: 98, pa: "130–160", paSort: 145, paCeiling: 160, wageK: 0, tier: "free", roleFit: "Channel Midfielder", noteTag: "Free Agent" },
  { id: "wk_benkotic", name: "Jona Benkotić", age: 17, pos: "M (C)", posSlot: "DM_CM", club: "Free Agent", nat: "Croatia", natCode: "CRO", ca: 98, pa: "130–160", paSort: 145, paCeiling: 160, wageK: 0, tier: "free", roleFit: "Midfield Playmaker", noteTag: "Free Agent" },

  // --- Bargain Selling-Club Gems (Low Wage at Smaller / Selling Clubs) ---
  { id: "wk_ouazane", name: "Abdellah Ouazane", age: 17, pos: "AM (C), M (C)", posSlot: "AM_W", club: "Ajax", nat: "Morocco", natCode: "MAR", ca: 120, pa: "160–190", paSort: 175, paCeiling: 190, wageK: 4.30, tier: "bargain", roleFit: "Attacking Midfielder", noteTag: "Top Low-Wage Ceiling" },
  { id: "wk_zelucas", name: "Zé Lucas", age: 18, pos: "DM, M (C)", posSlot: "DM_CM", club: "Cruzeiro", nat: "Brazil", natCode: "BRA", ca: 120, pa: "150–180", paSort: 165, paCeiling: 180, wageK: 4.64, tier: "bargain", roleFit: "Defensive Midfielder" },
  { id: "wk_araki", name: "Rui Araki", age: 18, pos: "GK", posSlot: "GK", club: "Gamba Osaka", nat: "Japan", natCode: "JPN", ca: 110, pa: "150–180", paSort: 165, paCeiling: 180, wageK: 0.36, tier: "bargain", roleFit: "Ball-Playing Goalkeeper", noteTag: "Bargain #1 GK" },
  { id: "wk_ateya", name: "Belal Ateya", age: 18, pos: "AM (C), M (C)", posSlot: "AM_W", club: "Al Ahly", nat: "Egypt", natCode: "EGY", ca: 105, pa: "165", paSort: 165, paCeiling: 165, wageK: 0.25, tier: "bargain", roleFit: "Advanced Playmaker", noteTag: "Fixed 165 PA Steal" },
  { id: "wk_megnan", name: "Laciné Megnan", age: 16, pos: "ST (C)", posSlot: "ST", club: "Montpellier", nat: "France", natCode: "FRA", ca: 98, pa: "150–180", paSort: 165, paCeiling: 180, wageK: 2.97, tier: "bargain", roleFit: "Channel Forward" },
  { id: "wk_saba", name: "Saba Kharebashvili", age: 17, pos: "D (L), WB (L)", posSlot: "FB", club: "Başakşehir FK", nat: "Georgia", natCode: "GEO", ca: 110, pa: "150–180", paSort: 165, paCeiling: 180, wageK: 5.15, tier: "bargain", roleFit: "Wing-Back" },
  { id: "wk_jdominguez", name: "Jorge Domínguez", age: 16, pos: "D (C)", posSlot: "CB", club: "Atlético Madrid", clubAlias: "A. Madrid", nat: "Spain", natCode: "ESP", ca: 100, pa: "166", paSort: 166, paCeiling: 166, wageK: 1.50, tier: "bargain", roleFit: "Ball-Playing Centre-Back" },
  { id: "wk_angelo", name: "Ângelo", age: 17, pos: "D (R), WB (R)", posSlot: "FB", club: "São Paulo", nat: "Brazil", natCode: "BRA", ca: 82, pa: "163", paSort: 163, paCeiling: 163, wageK: 0.90, tier: "bargain", roleFit: "Advanced Wing-Back", noteTag: "Joins at Age 18" },
  { id: "wk_motta", name: "Edoardo Motta", age: 21, pos: "GK", posSlot: "GK", club: "Lazio", clubAlias: "Latium", nat: "Italy", natCode: "ITA", ca: 122, pa: "159", paSort: 159, paCeiling: 159, wageK: 4.63, tier: "bargain", roleFit: "Goalkeeper" },
  { id: "wk_deamorim", name: "Mathias De Amorim", age: 21, pos: "DM, M (C)", posSlot: "DM_CM", club: "Famalicão", nat: "Portugal", natCode: "POR", ca: 131, pa: "155", paSort: 155, paCeiling: 155, wageK: 3.35, tier: "bargain", roleFit: "Midfield Playmaker" },
  { id: "wk_lyan", name: "Lyan", age: 17, pos: "AM (L)", posSlot: "AM_W", club: "Bahia", nat: "Brazil", natCode: "BRA", ca: 80, pa: "155", paSort: 155, paCeiling: 155, wageK: 0.60, tier: "bargain", roleFit: "Inside Winger", noteTag: "Joins at Age 18" },
  { id: "wk_kislyak", name: "Matvey Kislyak", age: 20, pos: "DM, M (C)", posSlot: "DM_CM", club: "CSKA Moscow", nat: "Russia", natCode: "RUS", ca: 129, pa: "140–170", paSort: 155, paCeiling: 170, wageK: 1.98, tier: "bargain", roleFit: "Defensive Midfielder" },
  { id: "wk_babadi", name: "Isaac Babadi", age: 21, pos: "AM (C)", posSlot: "AM_W", club: "PSV", nat: "Netherlands", natCode: "NED", ca: 127, pa: "140–170", paSort: 155, paCeiling: 170, wageK: 4.30, tier: "bargain", roleFit: "Attacking Midfielder" },
  { id: "wk_zawie", name: "Christian Zawieschitzky", age: 19, pos: "GK", posSlot: "GK", club: "RB Salzburg", nat: "Austria", natCode: "AUT", ca: 122, pa: "140–170", paSort: 155, paCeiling: 170, wageK: 2.77, tier: "bargain", roleFit: "Goalkeeper" },
  { id: "wk_cacciamani", name: "Alessio Cacciamani", age: 19, pos: "M (L), AM (L)", posSlot: "AM_W", club: "Torino", nat: "Italy", natCode: "ITA", ca: 122, pa: "140–170", paSort: 155, paCeiling: 170, wageK: 4.63, tier: "bargain", roleFit: "Winger" },
  { id: "wk_torrents", name: "Jofre Torrents", age: 19, pos: "D (L)", posSlot: "FB", club: "Ajax", nat: "Spain", natCode: "ESP", ca: 120, pa: "140–170", paSort: 155, paCeiling: 170, wageK: 4.30, tier: "bargain", roleFit: "Full-Back" },
  { id: "wk_aranda", name: "Tomás Aranda", age: 19, pos: "AM (C)", posSlot: "AM_W", club: "Boca Juniors", nat: "Argentina", natCode: "ARG", ca: 120, pa: "140–170", paSort: 155, paCeiling: 170, wageK: 0.26, tier: "bargain", roleFit: "Advanced Playmaker" },
  { id: "wk_kaua", name: "Kauã Moraes", age: 19, pos: "D (R)", posSlot: "FB", club: "Cruzeiro", nat: "Brazil", natCode: "BRA", ca: 119, pa: "140–170", paSort: 155, paCeiling: 170, wageK: 2.98, tier: "bargain", roleFit: "Wing-Back" },
  { id: "wk_zabransky", name: "Valentin Zabransky", age: 19, pos: "D (C)", posSlot: "CB", club: "RB Salzburg", nat: "Austria", natCode: "AUT", ca: 117, pa: "140–170", paSort: 155, paCeiling: 170, wageK: 2.37, tier: "bargain", roleFit: "Ball-Playing Centre-Back" },
  { id: "wk_hodl", name: "Jacob Peter Hödl", age: 19, pos: "M (R), AM (R)", posSlot: "AM_W", club: "SK Sturm Graz", nat: "Austria", natCode: "AUT", ca: 117, pa: "140–170", paSort: 155, paCeiling: 170, wageK: 0.87, tier: "bargain", roleFit: "Winger" },
  { id: "wk_mazurek", name: "Bartosz Mazurek", age: 19, pos: "AM (C)", posSlot: "AM_W", club: "RB Salzburg", nat: "Poland", natCode: "POL", ca: 116, pa: "140–170", paSort: 155, paCeiling: 170, wageK: 3.01, tier: "bargain", roleFit: "Attacking Midfielder" },
  { id: "wk_doi", name: "Kanta Doi", age: 21, pos: "D (C)", posSlot: "CB", club: "FC Tokyo", nat: "Japan", natCode: "JPN", ca: 115, pa: "140–170", paSort: 155, paCeiling: 170, wageK: 0.45, tier: "bargain", roleFit: "Centre-Back", noteTag: "Expires Jun '27" },
  { id: "wk_kantonio", name: "Kyllian Antonio", age: 18, pos: "D (C)", posSlot: "CB", club: "RC Lens", nat: "France", natCode: "FRA", ca: 115, pa: "140–170", paSort: 155, paCeiling: 170, wageK: 2.48, tier: "bargain", roleFit: "Ball-Playing Centre-Back" },
  { id: "wk_holmes", name: "Holmes Júnior", age: 17, pos: "D (C)", posSlot: "CB", club: "Girona", nat: "Spain", natCode: "ESP", ca: 115, pa: "140–170", paSort: 155, paCeiling: 170, wageK: 4.12, tier: "bargain", roleFit: "Ball-Playing Centre-Back" },
  { id: "wk_attigah", name: "Quenten Attigah", age: 17, pos: "GK", posSlot: "GK", club: "AZ Alkmaar", nat: "Netherlands", natCode: "NED", ca: 105, pa: "140–170", paSort: 155, paCeiling: 170, wageK: 0, tier: "bargain", roleFit: "Ball-Playing Goalkeeper" },
  { id: "wk_sesteban", name: "Sergio Esteban", age: 19, pos: "ST (C)", posSlot: "ST", club: "Atlético Madrid C", clubAlias: "A. Madrid", nat: "Spain", natCode: "ESP", ca: 95, pa: "148", paSort: 148, paCeiling: 148, wageK: 1.20, tier: "bargain", roleFit: "Channel Forward", noteTag: "Sub-1M Asking Fee" },

  // --- Mid-Budget & Elite Academy Steals (Loan / Breakout / Mid-Tier Wage Contracts) ---
  { id: "wk_ngumoha", name: "Rio Ngumoha", age: 17, pos: "AM (L), AM (R)", posSlot: "AM_W", club: "Liverpool", isGiantClub: true, nat: "England", natCode: "ENG", ca: 135, pa: "160–190", paSort: 175, paCeiling: 190, wageK: 1.44, tier: "mid", roleFit: "Inside Winger", noteTag: "Loan Target" },
  { id: "wk_rwalsh", name: "Reggie Walsh", age: 17, pos: "DM, M (C), AM (C)", posSlot: "DM_CM", club: "Chelsea", isGiantClub: true, nat: "England", natCode: "ENG", ca: 112, pa: "160–190", paSort: 175, paCeiling: 190, wageK: 2.50, tier: "mid", roleFit: "Midfield Playmaker", noteTag: "Loan Target" },
  { id: "wk_lwbarnett", name: "Luca Williams-Barnett", age: 17, pos: "AM (C), AM (R), ST (C)", posSlot: "AM_W", club: "Tottenham", nat: "England", natCode: "ENG", ca: 105, pa: "160–190", paSort: 175, paCeiling: 190, wageK: 19.50, tier: "mid", roleFit: "Attacking Midfielder" },
  { id: "wk_jramon", name: "Jacobo Ramón", age: 21, pos: "D (C)", posSlot: "CB", club: "Como", clubAlias: "Lago", nat: "Spain", natCode: "ESP", ca: 147, pa: "169", paSort: 169, paCeiling: 169, wageK: 6.77, tier: "mid", roleFit: "Ball-Playing Centre-Back", noteTag: "CA 147 Low Wage" },
  { id: "wk_tunkara", name: "Ebrima Tunkara", age: 16, pos: "AM (C), AM (R)", posSlot: "AM_W", club: "Barcelona B", isGiantClub: true, nat: "Spain", natCode: "ESP", ca: 100, pa: "150–180", paSort: 165, paCeiling: 180, wageK: 1.98, tier: "mid", roleFit: "Inside Winger" },
  { id: "wk_nicoll", name: "Mahdi Nicoll-Jazuli", age: 16, pos: "AM (C), M (C)", posSlot: "AM_W", club: "Chelsea", isGiantClub: true, nat: "England", natCode: "ENG", ca: 105, pa: "150–180", paSort: 165, paCeiling: 180, wageK: 1.50, tier: "mid", roleFit: "Attacking Midfielder" },
  { id: "wk_jabe", name: "Joshua Abe", age: 15, pos: "AM (R)", posSlot: "AM_W", club: "Liverpool", isGiantClub: true, nat: "England", natCode: "ENG", ca: 80, pa: "150–180", paSort: 165, paCeiling: 180, wageK: 1.00, tier: "mid", roleFit: "Winger" },
  { id: "wk_heaven", name: "Ayden Heaven", age: 19, pos: "D (C)", posSlot: "CB", club: "Man Utd", isGiantClub: true, nat: "England", natCode: "ENG", ca: 143, pa: "165", paSort: 165, paCeiling: 165, wageK: 12.00, tier: "mid", roleFit: "Ball-Playing Centre-Back" },
  { id: "wk_ganiou", name: "Ismaëlo Ganiou", age: 21, pos: "D (C)", posSlot: "CB", club: "RC Lens", nat: "Burkina Faso", natCode: "BFA", ca: 139, pa: "165", paSort: 165, paCeiling: 165, wageK: 9.09, tier: "mid", roleFit: "Centre-Back" },
  { id: "wk_jking", name: "Josh King", age: 19, pos: "DM, M (C), AM (C)", posSlot: "DM_CM", club: "Fulham", nat: "England", natCode: "ENG", ca: 137, pa: "150–180", paSort: 165, paCeiling: 180, wageK: 12.00, tier: "mid", roleFit: "Box-to-Box Midfielder" },
  { id: "wk_banjaqui", name: "Daniel Banjaqui", age: 18, pos: "D (R), WB (R)", posSlot: "FB", club: "Benfica", nat: "Portugal", natCode: "POR", ca: 119, pa: "150–180", paSort: 165, paCeiling: 180, wageK: 15.89, tier: "mid", roleFit: "Wing-Back" },
  { id: "wk_mpalma", name: "Matteo Palma", age: 18, pos: "D (C), D (R)", posSlot: "CB", club: "Udinese", nat: "Germany", natCode: "GER", ca: 119, pa: "150–180", paSort: 165, paCeiling: 180, wageK: 12.22, tier: "mid", roleFit: "Centre-Back" },
  { id: "wk_satpayev", name: "Dastan Satpayev", age: 17, pos: "ST (C), AM (L)", posSlot: "ST", club: "Chelsea", isGiantClub: true, nat: "Kazakhstan", natCode: "KAZ", ca: 125, pa: "150–180", paSort: 165, paCeiling: 180, wageK: 20.00, tier: "mid", roleFit: "Channel Forward" },
  { id: "wk_madjo", name: "Brian Madjo", age: 17, pos: "ST (C)", posSlot: "ST", club: "Aston Villa", nat: "England", natCode: "ENG", ca: 113, pa: "150–180", paSort: 165, paCeiling: 180, wageK: 5.00, tier: "mid", roleFit: "Centre Forward" },
  { id: "wk_csullivan", name: "Cavan Sullivan", age: 16, pos: "AM (C), AM (R)", posSlot: "AM_W", club: "Philadelphia Union", nat: "United States", natCode: "USA", ca: 110, pa: "150–180", paSort: 165, paCeiling: 180, wageK: 8.76, tier: "mid", roleFit: "Advanced Playmaker" },
  { id: "wk_koukaba", name: "Axel Koukaba", age: 16, pos: "D (C), D (L)", posSlot: "CB", club: "PSG", isGiantClub: true, nat: "France", natCode: "FRA", ca: 97, pa: "150–180", paSort: 165, paCeiling: 180, wageK: 0, tier: "mid", roleFit: "Ball-Playing Centre-Back" },
  { id: "wk_danns", name: "Jayden Danns", age: 20, pos: "ST (C)", posSlot: "ST", club: "Liverpool", isGiantClub: true, nat: "England", natCode: "ENG", ca: 123, pa: "162", paSort: 162, paCeiling: 162, wageK: 5.00, tier: "mid", roleFit: "Centre Forward", noteTag: "Loan Target" },
  { id: "wk_risser", name: "Robin Risser", age: 21, pos: "GK", posSlot: "GK", club: "RC Lens", nat: "France", natCode: "FRA", ca: 140, pa: "162", paSort: 162, paCeiling: 162, wageK: 12.06, tier: "mid", roleFit: "Goalkeeper", noteTag: "Ready Starter GK" },
  { id: "wk_gread", name: "Givairo Read", age: 20, pos: "D (R), WB (R)", posSlot: "FB", club: "Feyenoord", nat: "Netherlands", natCode: "NED", ca: 140, pa: "140–170", paSort: 155, paCeiling: 170, wageK: 8.24, tier: "mid", roleFit: "Wing-Back" },
  { id: "wk_mmane", name: "Mateus Mané", age: 18, pos: "AM (R), ST (C)", posSlot: "AM_W", club: "Wolves", nat: "England", natCode: "ENG", ca: 140, pa: "140–170", paSort: 155, paCeiling: 170, wageK: 8.00, tier: "mid", roleFit: "Inside Forward", noteTag: "Expires Jun '27" },

  // --- World-Class Elite Wonderkids (PA 168–200) ---
  { id: "wk_yamal", name: "Lamine Yamal", age: 19, pos: "AM (R)", posSlot: "AM_W", club: "Barcelona", isGiantClub: true, nat: "Spain", natCode: "ESP", ca: 180, pa: "195", paSort: 195, paCeiling: 195, wageK: 343.6, tier: "elite", roleFit: "Inside Winger", noteTag: "#1 PA in FM27" },
  { id: "wk_cubarsi", name: "Pau Cubarsí", age: 19, pos: "D (C)", posSlot: "CB", club: "Barcelona", isGiantClub: true, nat: "Spain", natCode: "ESP", ca: 165, pa: "185", paSort: 185, paCeiling: 185, wageK: 111.7, tier: "elite", roleFit: "Ball-Playing Centre-Back" },
  { id: "wk_diomande", name: "Yan Diomandé", age: 19, pos: "AM (L), AM (R)", posSlot: "AM_W", club: "Real Madrid", clubAlias: "R. Madrid", isGiantClub: true, nat: "Ivory Coast", natCode: "CIV", ca: 156, pa: "185", paSort: 185, paCeiling: 185, wageK: 263.6, tier: "elite", roleFit: "Inside Forward" },
  { id: "wk_bouaddi", name: "Ayyoub Bouaddi", age: 18, pos: "DM, M (C)", posSlot: "DM_CM", club: "Man City", isGiantClub: true, nat: "Morocco", natCode: "MAR", ca: 143, pa: "170–200", paSort: 185, paCeiling: 200, wageK: 100.0, tier: "elite", roleFit: "Box-to-Box Midfielder" },
  { id: "wk_dowman", name: "Max Dowman", age: 16, pos: "AM (C), AM (R)", posSlot: "AM_W", club: "Arsenal", isGiantClub: true, nat: "England", natCode: "ENG", ca: 138, pa: "170–200", paSort: 185, paCeiling: 200, wageK: 10.0, tier: "elite", roleFit: "Attacking Midfielder" },
  { id: "wk_doue", name: "Désiré Doué", age: 21, pos: "AM (R), AM (C), AM (L)", posSlot: "AM_W", club: "PSG", isGiantClub: true, nat: "France", natCode: "FRA", ca: 164, pa: "184", paSort: 184, paCeiling: 184, wageK: 114.2, tier: "elite", roleFit: "Inside Winger" },
  { id: "wk_ardaguler", name: "Arda Güler", age: 21, pos: "AM (C), M (C), AM (R)", posSlot: "AM_W", club: "Real Madrid", clubAlias: "R. Madrid", isGiantClub: true, nat: "Türkiye", natCode: "TUR", ca: 158, pa: "183", paSort: 183, paCeiling: 183, wageK: 89.0, tier: "elite", roleFit: "Advanced Playmaker" },
  { id: "wk_jacquet", name: "Jérémy Jacquet", age: 21, pos: "D (C)", posSlot: "CB", club: "Liverpool", isGiantClub: true, nat: "France", natCode: "FRA", ca: 142, pa: "182", paSort: 182, paCeiling: 182, wageK: 150.0, tier: "elite", roleFit: "Ball-Playing Centre-Back" },
  { id: "wk_nicopaz", name: "Nico Paz", age: 21, pos: "AM (C)", posSlot: "AM_W", club: "Como", clubAlias: "Lago", nat: "Argentina", natCode: "ARG", ca: 163, pa: "181", paSort: 181, paCeiling: 181, wageK: 122.4, tier: "elite", roleFit: "Attacking Midfielder" },
  { id: "wk_vuskovic", name: "Luka Vušković", age: 19, pos: "D (C)", posSlot: "CB", club: "Brighton", nat: "Croatia", natCode: "CRO", ca: 142, pa: "178", paSort: 178, paCeiling: 178, wageK: 67.0, tier: "elite", roleFit: "Centre-Back" },
  { id: "wk_huijsen", name: "Dean Huijsen", age: 21, pos: "D (C)", posSlot: "CB", club: "Real Madrid", clubAlias: "R. Madrid", isGiantClub: true, nat: "Spain", natCode: "ESP", ca: 151, pa: "177", paSort: 177, paCeiling: 177, wageK: 148.3, tier: "elite", roleFit: "Ball-Playing Centre-Back" },
  { id: "wk_mainoo", name: "Kobbie Mainoo", age: 21, pos: "M (C), DM", posSlot: "DM_CM", club: "Man Utd", isGiantClub: true, nat: "England", natCode: "ENG", ca: 151, pa: "177", paSort: 177, paCeiling: 177, wageK: 135.0, tier: "elite", roleFit: "Central Midfielder" },
  { id: "wk_wze", name: "Warren Zaïre-Emery", age: 20, pos: "DM, M (C)", posSlot: "DM_CM", club: "PSG", isGiantClub: true, nat: "France", natCode: "FRA", ca: 154, pa: "160–190", paSort: 175, paCeiling: 190, wageK: 189.2, tier: "elite", roleFit: "Box-to-Box Midfielder" },
  { id: "wk_oreilly", name: "Nico O'Reilly", age: 21, pos: "D (L), M (C)", posSlot: "FB", club: "Man City", isGiantClub: true, nat: "England", natCode: "ENG", ca: 152, pa: "175", paSort: 175, paCeiling: 175, wageK: 66.0, tier: "elite", roleFit: "Inside Full-Back" },
  { id: "wk_mastantuono", name: "Franco Mastantuono", age: 18, pos: "AM (R), AM (C)", posSlot: "AM_W", club: "Real Madrid", clubAlias: "R. Madrid", isGiantClub: true, nat: "Argentina", natCode: "ARG", ca: 140, pa: "160–190", paSort: 175, paCeiling: 190, wageK: 103.2, tier: "elite", roleFit: "Inside Winger" },
  { id: "wk_estevao", name: "Estêvão", age: 19, pos: "AM (R), AM (C)", posSlot: "AM_W", club: "Chelsea", isGiantClub: true, nat: "Brazil", natCode: "BRA", ca: 138, pa: "160–190", paSort: 175, paCeiling: 190, wageK: 70.0, tier: "elite", roleFit: "Inside Winger" },
  { id: "wk_rmora", name: "Rodrigo Mora", age: 19, pos: "AM (C)", posSlot: "AM_W", club: "Roma", nat: "Portugal", natCode: "POR", ca: 138, pa: "160–190", paSort: 175, paCeiling: 190, wageK: 55.0, tier: "elite", roleFit: "Advanced Playmaker" },
  { id: "wk_jneves", name: "João Neves", age: 21, pos: "DM, M (C)", posSlot: "DM_CM", club: "PSG", isGiantClub: true, nat: "Portugal", natCode: "POR", ca: 164, pa: "174", paSort: 174, paCeiling: 174, wageK: 150.2, tier: "elite", roleFit: "Midfield Playmaker" },
  { id: "wk_mls", name: "Myles Lewis-Skelly", age: 19, pos: "DM, D (L)", posSlot: "DM_CM", club: "Arsenal", isGiantClub: true, nat: "England", natCode: "ENG", ca: 151, pa: "172", paSort: 172, paCeiling: 172, wageK: 70.0, tier: "elite", roleFit: "Inside Full-Back" },
  { id: "wk_prestianni", name: "Gianluca Prestianni", age: 20, pos: "AM (L), AM (C)", posSlot: "AM_W", club: "Benfica", nat: "Argentina", natCode: "ARG", ca: 150, pa: "172", paSort: 172, paCeiling: 172, wageK: 37.0, tier: "elite", roleFit: "Inside Winger" },
  { id: "wk_esposito", name: "Francesco Pio Esposito", age: 21, pos: "ST (C)", posSlot: "ST", club: "Inter", clubAlias: "Blu-neri", isGiantClub: true, nat: "Italy", natCode: "ITA", ca: 149, pa: "172", paSort: 172, paCeiling: 172, wageK: 82.4, tier: "elite", roleFit: "Centre Forward" },
  { id: "wk_bergvall", name: "Lucas Bergvall", age: 20, pos: "M (C), AM (C)", posSlot: "DM_CM", club: "Tottenham", nat: "Sweden", natCode: "SWE", ca: 140, pa: "171", paSort: 171, paCeiling: 171, wageK: 85.0, tier: "elite", roleFit: "Channel Midfielder" },
  { id: "wk_yildiz", name: "Kenan Yıldız", age: 21, pos: "AM (L), AM (C)", posSlot: "AM_W", club: "Juventus", isGiantClub: true, nat: "Türkiye", natCode: "TUR", ca: 158, pa: "170", paSort: 170, paCeiling: 170, wageK: 183.4, tier: "elite", roleFit: "Inside Forward" },
  { id: "wk_lhall", name: "Lewis Hall", age: 21, pos: "D (L), WB (L)", posSlot: "FB", club: "Newcastle", nat: "England", natCode: "ENG", ca: 153, pa: "170", paSort: 170, paCeiling: 170, wageK: 110.0, tier: "elite", roleFit: "Wing-Back" },
  { id: "wk_endrick", name: "Endrick", age: 19, pos: "ST (C), AM (R)", posSlot: "ST", club: "Real Madrid", clubAlias: "R. Madrid", isGiantClub: true, nat: "Brazil", natCode: "BRA", ca: 142, pa: "150–180", paSort: 165, paCeiling: 180, wageK: 68.7, tier: "elite", roleFit: "Channel Forward" },
  { id: "wk_seimen", name: "Dennis Seimen", age: 20, pos: "GK", posSlot: "GK", club: "VfB Stuttgart", nat: "Germany", natCode: "GER", ca: 132, pa: "168", paSort: 168, paCeiling: 168, wageK: 16.5, tier: "elite", roleFit: "Ball-Playing Goalkeeper" },
  { id: "wk_imaza", name: "Ibrahim Maza", age: 20, pos: "AM (C), M (C)", posSlot: "AM_W", club: "Bayer Leverkusen", nat: "Algeria", natCode: "ALG", ca: 146, pa: "168", paSort: 168, paCeiling: 168, wageK: 32.9, tier: "elite", roleFit: "Attacking Midfielder" },
  { id: "wk_canuzun", name: "Can Uzun", age: 20, pos: "AM (C)", posSlot: "AM_W", club: "Eintracht Frankfurt", nat: "Türkiye", natCode: "TUR", ca: 140, pa: "168", paSort: 168, paCeiling: 168, wageK: 32.9, tier: "elite", roleFit: "Second Striker" },
  { id: "wk_quenda", name: "Geovany Quenda", age: 19, pos: "AM (R), AM (L)", posSlot: "AM_W", club: "Chelsea", isGiantClub: true, nat: "Portugal", natCode: "POR", ca: 137, pa: "150–180", paSort: 165, paCeiling: 180, wageK: 60.0, tier: "elite", roleFit: "Winger" },
  { id: "wk_gadou", name: "Joane Gadou", age: 19, pos: "D (C)", posSlot: "CB", club: "Borussia Dortmund", nat: "France", natCode: "FRA", ca: 132, pa: "150–180", paSort: 165, paCeiling: 180, wageK: 41.2, tier: "elite", roleFit: "Ball-Playing Centre-Back" }
];

const hoydBands = (wwy: string, jpa: string, jpp: string) => [
  { label: "Working With Youngsters", shortLabel: "Youth Work", band: wwy, isPrimaryKey: true },
  { label: "Judging Player Ability", shortLabel: "Judge Ability", band: jpa, isPrimaryKey: true },
  { label: "Judging Player Potential", shortLabel: "Judge Potential", band: jpp, isPrimaryKey: true }
];

const scoutBands = (jpa: string, jpp: string, ada: string) => [
  { label: "Judging Player Ability", shortLabel: "Judge Ability", band: jpa, isPrimaryKey: true },
  { label: "Judging Player Potential", shortLabel: "Judge Potential", band: jpp, isPrimaryKey: true },
  { label: "Adaptability", shortLabel: "Adaptability", band: ada, isPrimaryKey: true }
];

const physioBands = (phys: string, sci?: string) =>
  sci
    ? [
        { label: "Physiotherapy (Key)", shortLabel: "Physiotherapy", band: phys, isPrimaryKey: true },
        { label: "Sports Science (Secondary)", shortLabel: "Sports Sci", band: sci, isPrimaryKey: false }
      ]
    : [{ label: "Physiotherapy (Key)", shortLabel: "Physiotherapy", band: phys, isPrimaryKey: true }];

const sciBands = (sci: string, phys?: string) =>
  phys
    ? [
        { label: "Sports Science (Key)", shortLabel: "Sports Sci", band: sci, isPrimaryKey: true },
        { label: "Physiotherapy (Secondary)", shortLabel: "Physiotherapy", band: phys, isPrimaryKey: false }
      ]
    : [{ label: "Sports Science (Key)", shortLabel: "Sports Sci", band: sci, isPrimaryKey: true }];

export const FM27_BACKROOM_STAFF: Fm27BackroomRecord[] = [
  // --- Verified Heads of Youth Development (HoYD) ---
  { id: "st_mertesacker", name: "Per Mertesacker", age: 41, dept: "hoyd", roleLabel: "HoYD", club: "Free Agent", isFree: true, nat: "Germany", natCode: "GER", keyBands: hoydBands("Elite", "Outstanding", "Elite"), personality: "Model Citizen", specialtyTag: "#1 Free-Agent HoYD", checkerRoleId: "hoyd", rankOrder: 1 },
  { id: "st_steiert", name: "Andreas Steiert", age: 46, dept: "hoyd", roleLabel: "HoYD", club: "SC Freiburg", isFree: false, nat: "Germany", natCode: "GER", keyBands: hoydBands("Elite", "Outstanding", "Elite"), personality: "Model Citizen", specialtyTag: "Model Citizen Academy Lead", checkerRoleId: "hoyd", rankOrder: 2 },
  { id: "st_blanco", name: "Pablo Blanco", age: 74, dept: "hoyd", roleLabel: "HoYD", club: "Sevilla", isFree: false, nat: "Spain", natCode: "ESP", keyBands: hoydBands("Elite", "Outstanding", "Elite"), personality: "Model Professional", specialtyTag: "Model Pro Intake Mentor", checkerRoleId: "hoyd", rankOrder: 3 },
  { id: "st_alexanko", name: "José Ramón Alexanko", age: 70, dept: "hoyd", roleLabel: "HoYD", club: "Barcelona", isFree: false, nat: "Spain", natCode: "ESP", keyBands: hoydBands("Elite", "Elite", "Elite"), personality: "Professional", specialtyTag: "Triple-Elite Benchmark", checkerRoleId: "hoyd", rankOrder: 4 },
  { id: "st_kersting", name: "Volker Kersting", age: 57, dept: "hoyd", roleLabel: "HoYD", club: "Mainz 05", isFree: false, nat: "Germany", natCode: "GER", keyBands: hoydBands("Elite", "Outstanding", "Elite"), personality: "Professional", specialtyTag: "High-Pro Youth Judge", checkerRoleId: "hoyd", rankOrder: 5 },
  { id: "st_baccin", name: "Dario Baccin", age: 49, dept: "hoyd", roleLabel: "HoYD", club: "Inter", clubAlias: "Blu-neri", isFree: false, nat: "Italy", natCode: "ITA", keyBands: hoydBands("Elite", "Very Good", "Elite"), personality: "Resolute", specialtyTag: "Resolute Intake Trait", checkerRoleId: "hoyd", rankOrder: 6 },
  { id: "st_merieux", name: "Jean-Sébastien Mérieux", age: 56, dept: "hoyd", roleLabel: "HoYD", club: "Free Agent", isFree: true, nat: "France", natCode: "FRA", keyBands: hoydBands("Elite", "Very Good", "Very Good"), personality: "Model Citizen", specialtyTag: "Free Model Citizen HoYD", checkerRoleId: "hoyd", rankOrder: 7 },
  { id: "st_vandamme", name: "Jean-Michel Vandamme", age: 66, dept: "hoyd", roleLabel: "HoYD", club: "Free Agent", isFree: true, nat: "France", natCode: "FRA", keyBands: hoydBands("Outstanding", "Very Good", "Very Good"), personality: "Model Citizen", specialtyTag: "Free Model Citizen HoYD", checkerRoleId: "hoyd", rankOrder: 8 },
  { id: "st_paolorossi", name: "Ariel Paolorossi", age: 62, dept: "hoyd", roleLabel: "HoYD", club: "Free Agent", isFree: true, nat: "Argentina", natCode: "ARG", keyBands: hoydBands("Elite", "Outstanding", "Outstanding"), personality: "Fairly Determined", specialtyTag: "Free South America HoYD", checkerRoleId: "hoyd", rankOrder: 9 },
  { id: "st_bianchessi", name: "Mauro Bianchessi", age: 62, dept: "hoyd", roleLabel: "HoYD", club: "Free Agent", isFree: true, nat: "Italy", natCode: "ITA", keyBands: hoydBands("Outstanding", "Very Good", "Outstanding"), personality: "Professional", specialtyTag: "Free Professional HoYD", checkerRoleId: "hoyd", rankOrder: 10 },
  { id: "st_perdomo", name: "Abian Perdomo", age: 45, dept: "hoyd", roleLabel: "HoYD", club: "Free Agent", isFree: true, nat: "Spain", natCode: "ESP", keyBands: hoydBands("Outstanding", "Very Good", "Outstanding"), personality: "Resolute", specialtyTag: "Free Resolute HoYD", checkerRoleId: "hoyd", rankOrder: 11 },
  { id: "st_ashworth", name: "Dan Ashworth", age: 55, dept: "hoyd", roleLabel: "DoF (HoYD Fit)", club: "Free Agent", isFree: true, nat: "England", natCode: "ENG", keyBands: hoydBands("Very Good", "Very Good", "Elite"), personality: "Resolute", specialtyTag: "Free DoF / HoYD Convert", checkerRoleId: "hoyd", rankOrder: 12 },
  { id: "st_perezrojo", name: "Juan Carlos Pérez Rojo", age: 66, dept: "hoyd", roleLabel: "HoYD", club: "Barcelona", isFree: false, nat: "Spain", natCode: "ESP", keyBands: hoydBands("Outstanding", "Outstanding", "Elite"), personality: "Perfectionist", specialtyTag: "Perfectionist Intake", checkerRoleId: "hoyd", rankOrder: 13 },
  { id: "st_pait", name: "Sebastián Pait", age: 50, dept: "hoyd", roleLabel: "HoYD", club: "Vélez Sarsfield", isFree: false, nat: "Argentina", natCode: "ARG", keyBands: hoydBands("Elite", "Very Good", "Outstanding"), personality: "Perfectionist", specialtyTag: "Perfectionist Academy", checkerRoleId: "hoyd", rankOrder: 14 },
  { id: "st_kindermans", name: "Jean Kindermans", age: 61, dept: "hoyd", roleLabel: "HoYD", club: "Anderlecht", isFree: false, nat: "Belgium", natCode: "BEL", keyBands: hoydBands("Outstanding", "Very Good", "Outstanding"), personality: "Perfectionist", specialtyTag: "Belgian Academy Architect", checkerRoleId: "hoyd", rankOrder: 15 },
  { id: "st_freund", name: "Christoph Freund", age: 49, dept: "hoyd", roleLabel: "DoF (HoYD Fit)", club: "Bayern München", isFree: false, nat: "Austria", natCode: "AUT", keyBands: hoydBands("Outstanding", "Outstanding", "Elite"), personality: "Professional", specialtyTag: "Elite Potential Eye", checkerRoleId: "hoyd", rankOrder: 16 },
  { id: "st_samaden", name: "Roberto Samaden", age: 60, dept: "hoyd", roleLabel: "HoYD", club: "Atalanta", clubAlias: "Bergamo", isFree: false, nat: "Italy", natCode: "ITA", keyBands: hoydBands("Elite", "Outstanding", "Elite"), personality: "Determined", specialtyTag: "Serie A Academy Benchmark", checkerRoleId: "hoyd", rankOrder: 17 },
  { id: "st_wiesinger", name: "Michael Wiesinger", age: 53, dept: "hoyd", roleLabel: "HoYD", club: "Bayern München", isFree: false, nat: "Germany", natCode: "GER", keyBands: hoydBands("Elite", "Outstanding", "Elite"), personality: "Fairly Professional", specialtyTag: "Bayern Academy Director", checkerRoleId: "hoyd", rankOrder: 18 },
  { id: "st_elgert", name: "Norbert Elgert", age: 69, dept: "hoyd", roleLabel: "HoYD", club: "Schalke 04 U19", isFree: false, nat: "Germany", natCode: "GER", keyBands: hoydBands("Elite", "Very Good", "Outstanding"), personality: "Professional", specialtyTag: "Knappenschmiede Mentor", checkerRoleId: "hoyd", rankOrder: 19 },
  { id: "st_wilcox", name: "Jason Wilcox", age: 54, dept: "hoyd", roleLabel: "DoF (HoYD Fit)", club: "Man Utd", isFree: false, nat: "England", natCode: "ENG", keyBands: hoydBands("Elite", "Very Good", "Outstanding"), personality: "Resolute", specialtyTag: "Technical Dir / HoYD Fit", checkerRoleId: "hoyd", rankOrder: 20 },

  // --- Verified Scouts & Chief Scouts ---
  { id: "sc_pecini", name: "Riccardo Pecini", age: 48, dept: "scout", roleLabel: "Chief Scout", club: "Free Agent", isFree: true, nat: "Italy", natCode: "ITA", keyBands: scoutBands("Elite", "Elite", "Elite"), specialtyTag: "Triple-Elite Global Scout", checkerRoleId: "scout", rankOrder: 1 },
  { id: "sc_kyte", name: "Jamie Kyte", age: 35, dept: "scout", roleLabel: "Scout", club: "Free Agent", isFree: true, nat: "England", natCode: "ENG", keyBands: scoutBands("Outstanding", "Elite", "Very Good"), specialtyTag: "Free Wonderkid Judge", checkerRoleId: "scout", rankOrder: 2 },
  { id: "sc_boada", name: "Pep Boada", age: 64, dept: "scout", roleLabel: "Chief Scout", club: "Free Agent", isFree: true, nat: "Spain", natCode: "ESP", keyBands: scoutBands("Outstanding", "Elite", "Very Good"), specialtyTag: "Free Iberia & LatAm Eye", checkerRoleId: "scout", rankOrder: 3 },
  { id: "sc_ebberson", name: "David Ebberson", age: 39, dept: "scout", roleLabel: "Scout", club: "Free Agent", isFree: true, nat: "England", natCode: "ENG", keyBands: scoutBands("Elite", "Very Good", "Good"), specialtyTag: "Free Current-Ability Eye", checkerRoleId: "scout", rankOrder: 4 },
  { id: "sc_tcruz", name: "Toninho Cruz", age: 52, dept: "scout", roleLabel: "Roaming Scout", club: "Free Agent", isFree: true, nat: "Portugal", natCode: "POR", keyBands: scoutBands("Very Good", "Outstanding", "Elite"), specialtyTag: "Free Elite Roaming Scout", checkerRoleId: "scout", rankOrder: 5 },
  { id: "sc_gruiz", name: "Gaby Ruiz", age: 54, dept: "scout", roleLabel: "Roaming Scout", club: "Free Agent", isFree: true, nat: "Spain", natCode: "ESP", keyBands: scoutBands("Outstanding", "Very Good", "Outstanding"), specialtyTag: "Free International Scout", checkerRoleId: "scout", rankOrder: 6 },
  { id: "sc_swells", name: "Simon Wells", age: 49, dept: "scout", roleLabel: "Scout", club: "Free Agent", isFree: true, nat: "England", natCode: "ENG", keyBands: scoutBands("Outstanding", "Outstanding", "Good"), specialtyTag: "Free All-Round Judge", checkerRoleId: "scout", rankOrder: 7 },
  { id: "sc_pilawa", name: "Markus Pilawa", age: 48, dept: "scout", roleLabel: "Chief Scout", club: "Free Agent", isFree: true, nat: "Germany", natCode: "GER", keyBands: scoutBands("Outstanding", "Outstanding", "Competent"), specialtyTag: "Free Central Europe Chief", checkerRoleId: "scout", rankOrder: 8 },
  { id: "sc_emert", name: "Eren Mert", age: 43, dept: "scout", roleLabel: "Scout", club: "Free Agent", isFree: true, nat: "Türkiye", natCode: "TUR", keyBands: scoutBands("Outstanding", "Outstanding", "Average"), specialtyTag: "Free Türkiye & East Europe", checkerRoleId: "scout", rankOrder: 9 },
  { id: "sc_apardo", name: "Andrés Pardo", age: 47, dept: "scout", roleLabel: "Scout", club: "Free Agent", isFree: true, nat: "Spain", natCode: "ESP", keyBands: scoutBands("Outstanding", "Very Good", "Very Good"), specialtyTag: "Free Spain & South America", checkerRoleId: "scout", rankOrder: 10 },
  { id: "sc_afernandez", name: "Antonio Fernández", age: 55, dept: "scout", roleLabel: "Roaming Scout", club: "Free Agent", isFree: true, nat: "Spain", natCode: "ESP", keyBands: scoutBands("Very Good", "Very Good", "Elite"), specialtyTag: "Free Fast Nation Knowledge", checkerRoleId: "scout", rankOrder: 11 },
  { id: "sc_rnewman", name: "Rob Newman", age: 62, dept: "scout", roleLabel: "Chief Scout", club: "Free Agent", isFree: true, nat: "England", natCode: "ENG", keyBands: scoutBands("Very Good", "Very Good", "Very Good"), specialtyTag: "Free Balanced Chief Scout", checkerRoleId: "scout", rankOrder: 12 },
  { id: "sc_amaral", name: "João Amaral", age: 40, dept: "scout", roleLabel: "Chief Scout", club: "Barcelona", isFree: false, nat: "Portugal", natCode: "POR", keyBands: scoutBands("Outstanding", "Elite", "Elite"), specialtyTag: "Elite Global Roaming", checkerRoleId: "scout", rankOrder: 13 },
  { id: "sc_lainz", name: "Lluís Lainz", age: 72, dept: "scout", roleLabel: "Scout", club: "Barcelona", isFree: false, nat: "Spain", natCode: "ESP", keyBands: scoutBands("Elite", "Very Good", "Good"), specialtyTag: "Elite Domestic Judge", checkerRoleId: "scout", rankOrder: 14 },
  { id: "sc_jewell", name: "Sam Jewell", age: 36, dept: "scout", roleLabel: "Roaming Scout", club: "Chelsea", isFree: false, nat: "England", natCode: "ENG", keyBands: scoutBands("Very Good", "Outstanding", "Elite"), specialtyTag: "South America Wonderkids", checkerRoleId: "scout", rankOrder: 15 },
  { id: "sc_mcurtis", name: "Mark Curtis", age: 41, dept: "scout", roleLabel: "Roaming Scout", club: "Arsenal", isFree: false, nat: "England", natCode: "ENG", keyBands: scoutBands("Very Good", "Outstanding", "Elite"), specialtyTag: "Elite Roaming Adaptability", checkerRoleId: "scout", rankOrder: 16 },
  { id: "sc_cagigao", name: "Francis Cagigao", age: 56, dept: "scout", roleLabel: "Chief Scout", club: "Spartak Moscow", isFree: false, nat: "Spain", natCode: "ESP", keyBands: scoutBands("Outstanding", "Outstanding", "Outstanding"), specialtyTag: "Multi-Continent Chief", checkerRoleId: "scout", rankOrder: 17 },
  { id: "sc_jsmith", name: "James Smith", age: 55, dept: "scout", roleLabel: "Chief Scout", club: "Everton", isFree: false, nat: "England", natCode: "ENG", keyBands: scoutBands("Outstanding", "Outstanding", "Outstanding"), specialtyTag: "Triple-Outstanding Chief", checkerRoleId: "scout", rankOrder: 18 },
  { id: "sc_rmarta", name: "Roberto Marta", age: 55, dept: "scout", roleLabel: "Scout", club: "Atalanta", clubAlias: "Bergamo", isFree: false, nat: "Italy", natCode: "ITA", keyBands: scoutBands("Outstanding", "Outstanding", "Outstanding"), specialtyTag: "Multi-Market Specialist", checkerRoleId: "scout", rankOrder: 19 },
  { id: "sc_pbraund", name: "Peter Braund", age: 59, dept: "scout", roleLabel: "Scout", club: "Ipswich Town", isFree: false, nat: "England", natCode: "ENG", keyBands: scoutBands("Outstanding", "Outstanding", "Very Good"), specialtyTag: "Low-Wage Contracted Steal", checkerRoleId: "scout", rankOrder: 20 },

  // --- Verified Physiotherapists & Sports Scientists ---
  { id: "md_maesschalck", name: "Lieven Maesschalck", age: 56, dept: "medical", medSub: "physio", roleLabel: "Head Physio", club: "Free Agent", isFree: true, nat: "Belgium", natCode: "BEL", keyBands: physioBands("Elite", "Outstanding"), specialtyTag: "#1 Free Head Physio", checkerRoleId: "physio", rankOrder: 1 },
  { id: "md_liesbrock", name: "Maik Liesbrock", age: 42, dept: "medical", medSub: "physio", roleLabel: "Head Physio", club: "Free Agent", isFree: true, nat: "Germany", natCode: "GER", keyBands: physioBands("Elite", "Outstanding"), specialtyTag: "Free Dual Medical Lead", checkerRoleId: "physio", rankOrder: 2 },
  { id: "md_marshall", name: "Robert Percy Marshall", age: 42, dept: "medical", medSub: "scientist", roleLabel: "Sports Sci Lead", club: "Bournemouth", isFree: false, nat: "England", natCode: "ENG", keyBands: sciBands("Elite", "Very Good"), specialtyTag: "#1 Head of Sports Science", checkerRoleId: "scientist", rankOrder: 3 },
  { id: "md_charles", name: "Charles de Oliveira Costa", age: 45, dept: "medical", medSub: "physio", roleLabel: "Physio", club: "Free Agent", isFree: true, nat: "Brazil", natCode: "BRA", keyBands: physioBands("Elite", "Outstanding"), specialtyTag: "Free Elite Rehab", checkerRoleId: "physio", rankOrder: 4 },
  { id: "md_riepenhof", name: "Helge Riepenhof", age: 48, dept: "medical", medSub: "scientist", roleLabel: "Sports Scientist", club: "Free Agent", isFree: true, nat: "Germany", natCode: "GER", keyBands: sciBands("Outstanding", "Very Good"), specialtyTag: "#1 Free Sports Scientist", checkerRoleId: "scientist", rankOrder: 5 },
  { id: "md_jfearn", name: "Jon Fearn", age: 50, dept: "medical", medSub: "physio", roleLabel: "Head Physio", club: "Free Agent", isFree: true, nat: "England", natCode: "ENG", keyBands: physioBands("Elite"), specialtyTag: "Free Premier League Vet", checkerRoleId: "physio", rankOrder: 6 },
  { id: "md_ricart", name: "Emili Ricart", age: 64, dept: "medical", medSub: "physio", roleLabel: "Physio", club: "Free Agent", isFree: true, nat: "Spain", natCode: "ESP", keyBands: physioBands("Elite"), specialtyTag: "Free Elite Recovery", checkerRoleId: "physio", rankOrder: 7 },
  { id: "md_rathbone", name: "Mick Rathbone", age: 67, dept: "medical", medSub: "physio", roleLabel: "Physio", club: "Free Agent", isFree: true, nat: "England", natCode: "ENG", keyBands: physioBands("Elite"), specialtyTag: "Free Veteran Physio", checkerRoleId: "physio", rankOrder: 8 },
  { id: "md_baixauli", name: "José María Baixaulí", age: 55, dept: "medical", medSub: "physio", roleLabel: "Physio", club: "Free Agent", isFree: true, nat: "Spain", natCode: "ESP", keyBands: physioBands("Elite"), specialtyTag: "Free Elite Physiotherapy", checkerRoleId: "physio", rankOrder: 9 },
  { id: "md_dahan", name: "Rickard Dahan", age: 58, dept: "medical", medSub: "physio", roleLabel: "Physio", club: "Free Agent", isFree: true, nat: "Sweden", natCode: "SWE", keyBands: physioBands("Elite"), specialtyTag: "Free Elite Physiotherapy", checkerRoleId: "physio", rankOrder: 10 },
  { id: "md_hazard", name: "Clément Hazard", age: 38, dept: "medical", medSub: "physio", roleLabel: "Physio", club: "Free Agent", isFree: true, nat: "France", natCode: "FRA", keyBands: physioBands("Elite"), specialtyTag: "Free Long-Term Physio", checkerRoleId: "physio", rankOrder: 11 },
  { id: "md_sweiss", name: "Sascha Weiß", age: 50, dept: "medical", medSub: "physio", roleLabel: "Head Physio", club: "VfL Wolfsburg", isFree: false, nat: "Germany", natCode: "GER", keyBands: physioBands("Elite", "Outstanding"), specialtyTag: "Low-Wage Bundesliga Lead", checkerRoleId: "physio", rankOrder: 12 },
  { id: "md_dellacasa", name: "Marco Dellacasa", age: 52, dept: "medical", medSub: "physio", roleLabel: "Head Physio", club: "Inter", clubAlias: "Blu-neri", isFree: false, nat: "Italy", natCode: "ITA", keyBands: physioBands("Elite", "Outstanding"), specialtyTag: "Elite Dual Medical", checkerRoleId: "physio", rankOrder: 13 },
  { id: "md_baldwin", name: "James Baldwin", age: 51, dept: "medical", medSub: "physio", roleLabel: "Head Physio", club: "Man City", isFree: false, nat: "England", natCode: "ENG", keyBands: physioBands("Elite", "Very Good"), specialtyTag: "Elite Rehab Specialist", checkerRoleId: "physio", rankOrder: 14 },
  { id: "md_borri", name: "Fabrizio Borri", age: 40, dept: "medical", medSub: "scientist", roleLabel: "Sports Scientist", club: "Juventus", isFree: false, nat: "Italy", natCode: "ITA", keyBands: sciBands("Outstanding", "Good"), specialtyTag: "Low-Wage Conditioning Pro", checkerRoleId: "scientist", rankOrder: 15 }
];
