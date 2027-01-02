// Verified FM27 (27.1.0 / 27.1.1) 2026–27 Season Teams to Manage, Save Ideas & Day-1 Club Planner
// Starting transfer budgets & divisions cross-checked against FM27 27.1 DBs and 2026–27 league tables.
// Recommendations are resolved deterministically from live Wonderkids (91), Free Agents (82), Backroom (55), and Coaches (321+32) datasets.

import { FM27_DUAL_ROLES, type DualRoleDef, type PlayerPosGroup } from "./fm27PlayerRoles";
import {
  FM27_BACKROOM_STAFF,
  FM27_FREE_AGENTS,
  FM27_WONDERKIDS,
  type Fm27BackroomRecord,
  type Fm27FreeAgentRecord,
  type Fm27WonderkidRecord
} from "./fm27RecruitmentData";
import { QUICK_COACH_INDEX, type QuickCoachEntry, stripAccents } from "./fm27StaffOptimizer";
import { FM27_TACTICS } from "./fm27TacticsData";

export type ClubBudgetTierId =
  | "elite_giant"
  | "continental_moneyball"
  | "topflight_tight"
  | "second_tier_climb"
  | "lower_league_youth";

export type ClubStoryArchetype =
  | "fallen_giant"
  | "youth_factory"
  | "rivalry_tycoon"
  | "promoted_survival"
  | "elite_rebuild";

export interface TacticalPairBlueprint {
  label: string;
  pos: PlayerPosGroup;
  ipRoleId: string;
  oopRoleId: string;
}

export interface ClubTierPlaybook {
  id: ClubBudgetTierId;
  name: string;
  shortName: string;
  budgetBandLabel: string;
  defaultBudgetM: number;
  maxWageK: number;
  allowedRepAccess: Fm27BackroomRecord["repAccess"][];
  day1Checklist: [string, string, string, string];
  tacticalBlueprint: {
    formation: string;
    styleLabel: string;
    summary: string;
    rolePairs: TacticalPairBlueprint[];
  };
}

export interface Fm27SaveClubRecord {
  id: string;
  name: string;
  clubAlias?: string;
  natCode: string;
  country: string;
  league: string;
  tierLevel: 1 | 2 | 3 | 4;
  playableOutOfBox: boolean;
  customDbNote?: string;
  tier: ClubBudgetTierId;
  story: ClubStoryArchetype;
  storyTag: string;
  budgetM: number;
  budgetVerifiedExact?: boolean;
  whyManage: string;
  threeYearGoal: string;
  day1Priority: string;
  restrictionNote?: string;
  tacticalOverride?: {
    formation: string;
    styleLabel: string;
    summary: string;
    rolePairs: TacticalPairBlueprint[];
  };
}

const ROLE_BY_ID = new Map<string, DualRoleDef>(
  FM27_DUAL_ROLES.map((r) => [r.id, r])
);

export const STORY_ARCHETYPES: { id: "all" | ClubStoryArchetype; label: string }[] = [
  { id: "all", label: "All Stories" },
  { id: "fallen_giant", label: "Fallen Giants" },
  { id: "youth_factory", label: "Youth Factories" },
  { id: "rivalry_tycoon", label: "Rivals & Owners" },
  { id: "promoted_survival", label: "Promoted & PSR Squeeze" },
  { id: "elite_rebuild", label: "War Chests" }
];

const GBP_TO_EUR_RATE = 1.17;

/** Convert £ amounts inside copy, tier bands, and checklists cleanly into € when EUR is selected. */
export function localizeCurrencyText(text: string, curr: "GBP" | "EUR"): string {
  if (curr === "GBP" || !text) return text;
  return text
    .replace(/\s*\(~?€[\d.,]+[Mk]?\)/g, "")
    .replace(/£(\d+(?:\.\d+)?)(M|k)?/g, (_match, amountStr: string, unit?: string) => {
      const num = Number(amountStr);
      if (!Number.isFinite(num)) return _match;
      if (num === 0) return `€0${unit || ""}`;
      const v = num * GBP_TO_EUR_RATE;
      if (unit === "M") {
        if (amountStr.includes(".")) {
          return `€${v.toFixed(1).replace(/\.0$/, "")}M`;
        }
        return v >= 10 ? `€${Math.round(v)}M` : `€${v.toFixed(1).replace(/\.0$/, "")}M`;
      }
      if (unit === "k") {
        if (v >= 1000) {
          return `€${(v / 1000)
            .toFixed(2)
            .replace(/\.00$/, "")
            .replace(/(\.\d)0$/, "$1")}M`;
        }
        return `€${Math.round(v)}k`;
      }
      return `€${Math.round(v)}`;
    });
}

export const CLUB_TIER_PLAYBOOKS: ClubTierPlaybook[] = [
  {
    id: "elite_giant",
    name: "Elite Giants & War Chests",
    shortName: "Elite Giants",
    budgetBandLabel: "£20M – £153M",
    defaultBudgetM: 50,
    maxWageK: 140,
    allowedRepAccess: ["Lower / Mid-Table OK", "Top-Flight / Upper Tier", "Elite Clubs Only"],
    day1Checklist: [
      "Audit bloated U21 & fringe wages immediately via TransferRoom and move non-first-team earners to free PSR headroom.",
      "Replace sub-4.0★ coaches using free-agent 4.5★–5.0★ specialists in Auto-Assign Staff before Day 1 training locks.",
      "Lock a Model Citizen / Resolute Head of Youth Development so your massive academy investment yields high-Professionalism intakes.",
      "Target Dec 31, 2026 calendar-year expiries on Day 1 and prepare Jan 1, 2027 Bosman pre-contracts on high-CA stars and U20 prospects."
    ],
    tacticalBlueprint: {
      formation: "4-2-3-1 DM Wide",
      styleLabel: "Front-Foot Control & High Press",
      summary: "Pair an Inside Full-Back into a rest-defense back 3 while wide forwards attack half-spaces behind a mobile Channel Forward.",
      rolePairs: [
        { label: "Wide Attacker", pos: "w", ipRoleId: "w_ip_if", oopRoleId: "w_oop_iow" },
        { label: "Full-Back Balance", pos: "fb", ipRoleId: "fb_ip_ifb", oopRoleId: "fb_oop_pfb" },
        { label: "Holding Tempo", pos: "dm", ipRoleId: "dm_ip_dlp", oopRoleId: "dm_oop_sdm" }
      ]
    }
  },
  {
    id: "continental_moneyball",
    name: "European & Smart Moneyball",
    shortName: "Moneyball",
    budgetBandLabel: "£3.5M – £26M",
    defaultBudgetM: 12,
    maxWageK: 55,
    allowedRepAccess: ["Lower / Mid-Table OK", "Top-Flight / Upper Tier"],
    day1Checklist: [
      "Identify 2–3 high-reputation starters approaching 29+ to sell high and reinvest into sub-£8M high-PA wonderkids.",
      "Set up Day-1 scouting assignments across South America, Scandinavia, and Iberia using Very Good+ JPP Scouts.",
      "Monitor Dec 31, 2026 calendar-year expiries (Brazil, MLS, Scandinavia) and sign zero-fee Day-1 free agents under £45k/wk.",
      "Tune weekly training schedules and assign 1-to-1 specialist coaches to reach 4.0★+ across all 9 pitch zones."
    ],
    tacticalBlueprint: {
      formation: "4-3-3 DM Wide",
      styleLabel: "Vertical Transitions & Asymmetric Width",
      summary: "Use a Playmaking Winger or Inside Winger paired with an overlapping Wing-Back and an industrious Channel Midfielder.",
      rolePairs: [
        { label: "Midfield Engine", pos: "cm", ipRoleId: "cm_ip_chm", oopRoleId: "cm_oop_pcm" },
        { label: "Ball Progression", pos: "cb", ipRoleId: "cb_ip_bpcb", oopRoleId: "cb_oop_cov" },
        { label: "Spearhead", pos: "st", ipRoleId: "st_ip_chf", oopRoleId: "st_oop_cf" }
      ]
    }
  },
  {
    id: "topflight_tight",
    name: "Tight Top-Flight & Promoted",
    shortName: "Tight Top-Flight",
    budgetBandLabel: "£0 – £11M",
    defaultBudgetM: 4,
    maxWageK: 28,
    allowedRepAccess: ["Lower / Mid-Table OK", "Top-Flight / Upper Tier"],
    day1Checklist: [
      "Slide any unused transfer funds toward wage budget on Day 1 if you plan to target unattached free agents (£10k–£25k/wk).",
      "Scout PL/Big-5 U21 squads for zero-fee season-long loan cover rather than spending £3M on average backups.",
      "Prioritize Pace and Acceleration across wide and central defensive slots to survive high-line top-flight transitions.",
      "Upgrade your Physios and Head Physio to Outstanding+ early — keeping your best 14 starters fit prevents soft relegation slumps."
    ],
    tacticalBlueprint: {
      formation: "4-2-3-1 DM Wide / 4-4-2",
      styleLabel: "Compact Mid-Block & Fast Counters",
      summary: "Protect central zones out of possession with a Screening DM, then release rapid Wide Forwards into space on turnovers.",
      rolePairs: [
        { label: "Screen Pivot", pos: "dm", ipRoleId: "dm_ip_dm", oopRoleId: "dm_oop_sdm" },
        { label: "Counter Threat", pos: "w", ipRoleId: "w_ip_wf", oopRoleId: "w_oop_wow" },
        { label: "Defensive Anchor", pos: "cb", ipRoleId: "cb_ip_cb", oopRoleId: "cb_oop_stop" }
      ]
    }
  },
  {
    id: "second_tier_climb",
    name: "2nd-Tier Fallen Giants & Promotion",
    shortName: "2nd-Tier Climb",
    budgetBandLabel: "£0.8M – £25M",
    defaultBudgetM: 3.5,
    maxWageK: 16,
    allowedRepAccess: ["Lower / Mid-Table OK"],
    day1Checklist: [
      "Trim high top-flight relegation wages before August 31 so wage structure matches promotion-push sustainability.",
      "Build a core spine from Day-1 Free Agents (£6k–£16k/wk) and zero-fee U23 academy releases from Big-5 clubs.",
      "Install dedicated Set Piece & Fitness 4.0★+ free-agent coaches — dead balls decide tight 46-game promotion races.",
      "Run senior-club affiliate / loan sweeps early in July before Championship & Serie B rivals lock up top teenage loans."
    ],
    tacticalBlueprint: {
      formation: "4-2-3-1 DM Wide",
      styleLabel: "Front-Foot Promotion Football",
      summary: "Dominate weaker bottom-half defenses with overlapping full-backs and a clinical Poacher or Channel Forward in the box.",
      rolePairs: [
        { label: "Finishing Focus", pos: "st", ipRoleId: "st_ip_poa", oopRoleId: "st_oop_cocf" },
        { label: "Flank Delivery", pos: "fb", ipRoleId: "fb_ip_wb", oopRoleId: "fb_oop_wb" },
        { label: "Creator #10", pos: "am", ipRoleId: "am_ip_ap", oopRoleId: "am_oop_tam" }
      ]
    }
  },
  {
    id: "lower_league_youth",
    name: "3rd-Tier / Lower-League & Youth",
    shortName: "Lower-League / Youth",
    budgetBandLabel: "£0 – £0.8M",
    defaultBudgetM: 0,
    maxWageK: 6,
    allowedRepAccess: ["Lower / Mid-Table OK"],
    day1Checklist: [
      "Keep £0 transfer fee discipline: build exclusively through trials, uncontracted U23 releases, and senior-club loans (0% wage).",
      "Ignore flashy technical stats below Tier 2 — prioritize Acceleration, Pace, Stamina, Jumping Reach, and Determination.",
      "Hire 100% Free-Agent coaches & Medical staff; never pay compensation fees when funds are zero.",
      "Negotiate 50% sell-on clauses when selling your best academy breakthrough to fund stadium & youth coaching upgrades."
    ],
    tacticalBlueprint: {
      formation: "4-4-2 / 4-3-3 DM Wide",
      styleLabel: "Direct Physicality & Set-Piece Edge",
      summary: "Use a physical Target Forward paired with a fast runner, No-Nonsense defending, and disciplined Tracking Wingers.",
      rolePairs: [
        { label: "Aerial Focal Point", pos: "st", ipRoleId: "st_ip_tf", oopRoleId: "st_oop_cf" },
        { label: "No-Frills Defense", pos: "cb", ipRoleId: "cb_ip_nncb", oopRoleId: "cb_oop_cb" },
        { label: "Touchline Runner", pos: "w", ipRoleId: "w_ip_w", oopRoleId: "w_oop_tw" }
      ]
    }
  }
];

export const CLUB_TIER_MAP = new Map<ClubBudgetTierId, ClubTierPlaybook>(
  CLUB_TIER_PLAYBOOKS.map((t) => [t.id, t])
);

export const FM27_SAVE_CLUBS: Fm27SaveClubRecord[] = [
  // ── 1. Fallen Giants (10) ──
  {
    id: "cl_leicester",
    name: "Leicester City",
    natCode: "ENG",
    country: "England",
    league: "EFL League One",
    tierLevel: 3,
    playableOutOfBox: true,
    tier: "lower_league_youth",
    story: "fallen_giant",
    storyTag: "3rd-Tier Rescue",
    budgetM: 0.5,
    whyManage: "One decade after lifting the Premier League trophy, points deductions and consecutive drops land Leicester in EFL League One with Premier League facilities and squad talent (Will Smallbone, Emil Riis, Stephy Mavididi).",
    threeYearGoal: "Win back-to-back promotions out of League One & the Championship to re-establish Premier League status.",
    day1Priority: "Offload unsustainable legacy earners immediately, lean on unattached English freebies, and restore dressing-room morale.",
    tacticalOverride: {
      formation: "4-2-3-1 DM Wide",
      styleLabel: "Tier-1 Firepower in League One",
      summary: "Play on the front foot against deep League One blocks with an Inside Winger on the left and a mobile Channel Forward.",
      rolePairs: [
        { label: "Left Threat", pos: "w", ipRoleId: "w_ip_iw", oopRoleId: "w_oop_iow" },
        { label: "Channel Runner", pos: "st", ipRoleId: "st_ip_chf", oopRoleId: "st_oop_cf" }
      ]
    }
  },
  {
    id: "cl_sheff_wed",
    name: "Sheffield Wednesday",
    natCode: "ENG",
    country: "England",
    league: "EFL League One",
    tierLevel: 3,
    playableOutOfBox: true,
    tier: "lower_league_youth",
    story: "fallen_giant",
    storyTag: "£0 Hillsborough Rebuild",
    budgetM: 0,
    budgetVerifiedExact: true,
    whyManage: "Four-time English champions starting FM27 in EFL League One with £0 transfer cash after administration/ownership upheaval inside historic 39,000-capacity Hillsborough.",
    threeYearGoal: "Stabilize finances on £0 net spend, escape League One, and bring the Steel City derby back to the top flight.",
    day1Priority: "Invite uncontracted U23 English releases on trial immediately and fill open backroom slots purely with free-agent staff."
  },
  {
    id: "cl_bursaspor",
    name: "Bursaspor",
    natCode: "TUR",
    country: "Türkiye",
    league: "TFF 1. Lig",
    tierLevel: 2,
    playableOutOfBox: true,
    tier: "second_tier_climb",
    story: "fallen_giant",
    storyTag: "2010 Champions Comeback",
    budgetM: 0.8,
    whyManage: "The 2010 Süper Lig champions have climbed back into TFF 1. Lig for 2026–27 with 43,000-seat Timsah Arena, marquee veterans (Kelechi Iheanacho, Halil Akbunar), and top-tier Turkish wonderkid Kerem Matışlı.",
    threeYearGoal: "Promote immediately back to the Süper Lig, protect Kerem Matışlı, and break the Istanbul Big-3 monopoly.",
    day1Priority: "Tie down Kerem Matışlı on a long contract with a high release clause and lock down TFF 1. Lig foreign-slot rules before August."
  },
  {
    id: "cl_adana_demir",
    name: "Adana Demirspor",
    natCode: "TUR",
    country: "Türkiye",
    league: "TFF 2. Lig",
    tierLevel: 3,
    playableOutOfBox: true,
    tier: "lower_league_youth",
    story: "fallen_giant",
    storyTag: "Financial Survival",
    budgetM: 0,
    whyManage: "From UEFA Conference League nights to TFF 2. Lig after severe financial turbulence — one of the most dramatic multi-tier rescue arcs in Türkiye.",
    threeYearGoal: "Clear debt obligations via youth promotion and zero-fee Turkish domestic signings to climb from 2. Lig back to the Süper Lig.",
    day1Priority: "Check active transfer restrictions/debt ratios on Day 1 and rely on loans from Süper Lig academies plus free Turkish youngsters."
  },
  {
    id: "cl_nantes",
    name: "FC Nantes",
    natCode: "FRA",
    country: "France",
    league: "Ligue 2",
    tierLevel: 2,
    playableOutOfBox: true,
    tier: "second_tier_climb",
    story: "fallen_giant",
    storyTag: "8x Champions · La Jonelière",
    budgetM: 1.0,
    whyManage: "Eight-time French champions dropped into Ligue 2 for 2026–27 while retaining one of France's richest youth academy traditions at La Jonelière.",
    threeYearGoal: "Bounce straight back to Ligue 1 behind academy graduates and restore European football at Stade de la Beaujoire.",
    day1Priority: "Hire a Resolute/Model Citizen HoYD to supercharge French newgens and target EU U21 free agents for immediate Ligue 2 profit."
  },
  {
    id: "cl_saint_etienne",
    name: "AS Saint-Étienne",
    natCode: "FRA",
    country: "France",
    league: "Ligue 2",
    tierLevel: 2,
    playableOutOfBox: true,
    tier: "second_tier_climb",
    story: "fallen_giant",
    storyTag: "10x Ligue 1 Pedigree",
    budgetM: 2.0,
    whyManage: "France's storied 10-time champions remain trapped in Ligue 2 for 2026–27 with the roaring Chaudron crowd demanding an end to years of yoyo instability.",
    threeYearGoal: "Win Ligue 2 and re-ignite the Derby du Rhône rivalry against Lyon in the top five of Ligue 1.",
    day1Priority: "Fix set-piece defensive organization and use your £2M budget strictly on high-resale EU Bosman & sub-£2M signings."
  },
  {
    id: "cl_sampdoria",
    name: "UC Sampdoria",
    natCode: "ITA",
    country: "Italy",
    league: "Serie B",
    tierLevel: 2,
    playableOutOfBox: true,
    tier: "second_tier_climb",
    story: "fallen_giant",
    storyTag: "1991 Scudetto Nostalgia",
    budgetM: 3.6,
    budgetVerifiedExact: true,
    whyManage: "Iconic 1991 Serie A champions fighting through Serie B with ~£3.6M starting cash and intense Derby della Lanterna pride waiting back in Serie A.",
    threeYearGoal: "Escort Sampdoria back to Serie A, outfinish Genoa in the derby, and return to European competition.",
    day1Priority: "Exploit Italian U23 squad bargains (Inter U23 / Atalanta U23 loan-to-buy options) alongside zero-fee EU free agents."
  },
  {
    id: "cl_hertha",
    name: "Hertha BSC",
    natCode: "GER",
    country: "Germany",
    league: "2. Bundesliga",
    tierLevel: 2,
    playableOutOfBox: true,
    tier: "second_tier_climb",
    story: "fallen_giant",
    storyTag: "74,000-Seat Capital Club",
    budgetM: 2.5,
    budgetVerifiedExact: true,
    whyManage: "Berlin's flagship 74,000-seat club begins 2026–27 in 2. Bundesliga with elite German youth facilities and tight ~£2.5M starting transfer liquidity.",
    threeYearGoal: "Promote Berlin back to the Bundesliga and turn Hertha's renowned academy into Germany's capital powerhouse.",
    day1Priority: "Trim surplus high earners and deploy free-agent German/Central European Bosman signings to stretch every euro."
  },
  {
    id: "cl_zaragoza",
    name: "Real Zaragoza",
    natCode: "ESP",
    country: "Spain",
    league: "Primera Federación",
    tierLevel: 3,
    playableOutOfBox: true,
    tier: "lower_league_youth",
    story: "fallen_giant",
    storyTag: "1995 Cup Winners' Cup Giants",
    budgetM: 0.4,
    whyManage: "Six-time Copa del Rey winners now enduring Primera Federación (Spanish 3rd tier) — one of Europe's biggest cities never to give up on returning to La Liga.",
    threeYearGoal: "Escape Primera Federación, survive La Liga 2 salary caps, and bring La Romareda back to La Liga.",
    day1Priority: "Respect strict Spanish lower-tier registration rules and raid La Liga B-team loans & unattached Spanish U23s."
  },
  {
    id: "cl_pro_vercelli",
    name: "FC Pro Vercelli",
    natCode: "ITA",
    country: "Italy",
    league: "Serie C",
    tierLevel: 3,
    playableOutOfBox: true,
    tier: "lower_league_youth",
    story: "fallen_giant",
    storyTag: "7x Scudetti (Pre-1922)",
    budgetM: 0.1,
    whyManage: "Italy's original dynasty won 7 Serie A Scudetti between 1908 and 1922 before spending a century away from the trophy — the ultimate FM hipster resurrection in Serie C.",
    threeYearGoal: "Reach Serie A within 4–5 seasons and chase an unprecedented 8th Italian title over 100 years after the 7th.",
    day1Priority: "Keep total wage spend razor-thin, grab free Serie A academy releases on trial, and grind 1-0 wins via set pieces."
  },

  // ── 2. Youth & Wonderkid Factories (7) ──
  {
    id: "cl_bucaspor",
    name: "Bucaspor 1928",
    natCode: "TUR",
    country: "Türkiye",
    league: "TFF 3. Lig",
    tierLevel: 4,
    playableOutOfBox: false,
    customDbNote: "Requires Türkiye Tier-4 lower-league DB add-on in FM27",
    tier: "lower_league_youth",
    story: "youth_factory",
    storyTag: "İzmir Youth Factory",
    budgetM: 0,
    whyManage: "İzmir's historic academy hotbed competes in TFF 3. Lig in 2026–27 (after Altınordu stepped away from pro divisions), offering a pure grassroots Turkish wonderkid rebuild.",
    threeYearGoal: "Climb through TFF 2. Lig and 1. Lig using İzmir-born academy teenagers and return Bucaspor to Süper Lig contention.",
    day1Priority: "Note: load a Türkiye 4th-tier database pack before starting; then maximize Junior Coaching and trial released Süper Lig U19s."
  },
  {
    id: "cl_athletic",
    name: "Athletic Club",
    natCode: "ESP",
    country: "Spain",
    league: "La Liga",
    tierLevel: 1,
    playableOutOfBox: true,
    tier: "elite_giant",
    story: "youth_factory",
    storyTag: "Basque-Only Recruitment",
    budgetM: 20.3,
    budgetVerifiedExact: true,
    restrictionNote: "Basque-only recruitment rule in FM27: external non-Basque players in global Wonderkid/Free Agent pools cannot be signed. Invest in Lezama intakes & Basque scouting.",
    whyManage: "Armed with £20.3M cash and one of football's strictest save rules, you can ONLY sign Basque-eligible players — making Lezama's youth intake everything.",
    threeYearGoal: "Challenge Real Madrid & Barcelona for La Liga and win European silverware using 100% Basque homegrown talent.",
    day1Priority: "Appoint a Model Citizen Basque-scouting HoYD immediately and sweep Osasuna, Real Sociedad, Alavés & Eibar U19s."
  },
  {
    id: "cl_ajax",
    name: "AFC Ajax",
    natCode: "NED",
    country: "Netherlands",
    league: "Eredivisie",
    tierLevel: 1,
    playableOutOfBox: true,
    tier: "continental_moneyball",
    story: "youth_factory",
    storyTag: "De Toekomst Wonderkids",
    budgetM: 8.5,
    budgetVerifiedExact: true,
    whyManage: "Starting with ~£8.5M and elite PA 160–190 academy prodigy Abdellah Ouazane, Ajax blends youth-first Cruyffian football with Champions League ambition.",
    threeYearGoal: "Dominate the Eredivisie with a U23 core and reach a Champions League semi-final via De Toekomst graduates + smart U19 steals.",
    day1Priority: "Lock down Abdellah Ouazane's senior pathway and pair Ajax's coaching setup with elite South American & Scandinavian scouting.",
    tacticalOverride: {
      formation: "4-3-3 DM Wide",
      styleLabel: "Total Football & Inverted Wing-Play",
      summary: "Maintain possession triangles around an Inside Wing-Back and Midfield Playmaker while Inside Wingers cut inside.",
      rolePairs: [
        { label: "Inverted Control", pos: "fb", ipRoleId: "fb_ip_iwb", oopRoleId: "fb_oop_hfb" },
        { label: "Creative Hub", pos: "cm", ipRoleId: "cm_ip_mp", oopRoleId: "cm_oop_pcm" }
      ]
    }
  },
  {
    id: "cl_nordsjaelland",
    name: "FC Nordsjælland",
    natCode: "DEN",
    country: "Denmark",
    league: "3F Superliga",
    tierLevel: 1,
    playableOutOfBox: true,
    tier: "continental_moneyball",
    story: "youth_factory",
    storyTag: "Right to Dream Academy",
    budgetM: 3.5,
    whyManage: "Backed by the Right to Dream academy pipeline and featuring young stars like Alexander Lind, Nordsjælland is FM's premier young-squad player-trading challenge.",
    threeYearGoal: "Win the 3F Superliga with the league's youngest XI and build a £50M+ bank balance through Right to Dream exports.",
    day1Priority: "Upgrade Scouting JPP/Adaptability for West Africa & Scandinavia and deploy high-tempo pressing suited to nimble teenagers."
  },
  {
    id: "cl_lens",
    name: "RC Lens",
    natCode: "FRA",
    country: "France",
    league: "Ligue 1",
    tierLevel: 1,
    playableOutOfBox: true,
    tier: "continental_moneyball",
    story: "youth_factory",
    storyTag: "Bollaert + 3 Homegrown Gems",
    budgetM: 8.0,
    whyManage: "Boasting three tracked FM27 wonderkids in-house (Ismaëlo Ganiou, Robin Risser, and 17-year-old Kyllian Antonio) plus electric Bollaert-Delelis support.",
    threeYearGoal: "Develop your homegrown core into Champions League regulars and topple PSG & Marseille in Ligue 1.",
    day1Priority: "Build around Risser in goal and Ganiou at centre-back while adding sub-£6M Ligue 2/South American bargains."
  },
  {
    id: "cl_cruzeiro",
    name: "Cruzeiro",
    natCode: "BRA",
    country: "Brazil",
    league: "Brasileirão Série A",
    tierLevel: 1,
    playableOutOfBox: true,
    tier: "continental_moneyball",
    story: "youth_factory",
    storyTag: "Zé Lucas & Kauã Moraes",
    budgetM: 9.0,
    whyManage: "Home to PA 150–180 midfield jewel Zé Lucas and dynamic right-back Kauã Moraes — conquer South America outside Europe before European giants trigger clauses.",
    threeYearGoal: "Win the Brasileirão and Copa Libertadores with a Brazilian wonderkid core while turning £100M+ in European sales.",
    day1Priority: "Renegotiate foreign release clauses on Zé Lucas & Kauã Moraes immediately before July bids arrive from Europe."
  },
  {
    id: "cl_barcelona",
    name: "FC Barcelona",
    natCode: "ESP",
    country: "Spain",
    league: "La Liga",
    tierLevel: 1,
    playableOutOfBox: true,
    tier: "elite_giant",
    story: "youth_factory",
    storyTag: "Yamal (195 PA) & La Masia",
    budgetM: 21.5,
    budgetVerifiedExact: true,
    whyManage: "Just £21.5M cash due to wage-cap scrutiny, yet you inherit the highest-PA core in FM27: Lamine Yamal (195 PA), Pau Cubarsí (185 PA), and Ebrima Tunkara.",
    threeYearGoal: "Balance La Liga wage registration rules around La Masia to reclaim the UEFA Champions League trophy.",
    day1Priority: "Clear non-essential fringe wages to stay cleanly inside La Liga registration limits and rotate Yamal/Cubarsí carefully.",
    tacticalOverride: {
      formation: "4-3-3 DM Wide",
      styleLabel: "La Masia Technical Overload",
      summary: "Feed Inside Forward Lamine Yamal isolated 1v1s via Ball-Playing CB progression and False Nine drop-ins.",
      rolePairs: [
        { label: "Inside Wing Star", pos: "w", ipRoleId: "w_ip_if", oopRoleId: "w_oop_iow" },
        { label: "La Masia Defender", pos: "cb", ipRoleId: "cb_ip_bpcb", oopRoleId: "cb_oop_cov" }
      ]
    }
  },

  // ── 3. Rivals & Ambitious Owners (6) ──
  {
    id: "cl_paris_fc",
    name: "Paris FC",
    natCode: "FRA",
    country: "France",
    league: "Ligue 1",
    tierLevel: 1,
    playableOutOfBox: true,
    tier: "topflight_tight",
    story: "rivalry_tycoon",
    storyTag: "The Other Side of Paris",
    budgetM: 4.3,
    budgetVerifiedExact: true,
    whyManage: "In Ligue 1 for 2026–27 with wealthy corporate backing (~£68M in the bank!) and modest £4.3M opening transfer kitty, your stadium sits steps away from PSG.",
    threeYearGoal: "Ask the board for extra funds, recruit smart free/Bosman upgrades, and beat PSG in the Paris Derby.",
    day1Priority: "Request facility/transfer reinvestment once morale rises and raid Ligue 1/2 bargains plus £0 uncontracted French prospects."
  },
  {
    id: "cl_como",
    name: "Como 1907",
    natCode: "ITA",
    country: "Italy",
    league: "Serie A",
    tierLevel: 1,
    playableOutOfBox: true,
    tier: "continental_moneyball",
    story: "rivalry_tycoon",
    storyTag: "#1 Serie A Budget + Nico Paz",
    budgetM: 25.8,
    budgetVerifiedExact: true,
    whyManage: "Backed by ambitious ownership and boasting the biggest starting budget in Serie A (£25.8M) alongside Nico Paz (PA 181), Jacobo Ramón, and Trevoh Chalobah.",
    threeYearGoal: "Turn picturesque Como into a Serie A Champions League qualifier and break into Italy's traditional top four.",
    day1Priority: "Protect Nico Paz from Real Madrid buy-back/bids and add 2–3 sub-£10M Serie A starters or Bosman veterans.",
    tacticalOverride: {
      formation: "4-2-3-1 DM Wide",
      styleLabel: "Lake Como Technical Attack",
      summary: "Center everything around Nico Paz in the #10 pocket with two-way energy behind a fast striker.",
      rolePairs: [
        { label: "Marquee #10", pos: "am", ipRoleId: "am_ip_ap", oopRoleId: "am_oop_coam" },
        { label: "Young CB Anchor", pos: "cb", ipRoleId: "cb_ip_bpcb", oopRoleId: "cb_oop_cb" }
      ]
    }
  },
  {
    id: "cl_wrexham",
    name: "Wrexham AFC",
    natCode: "WAL",
    country: "Wales / England",
    league: "EFL Championship",
    tierLevel: 2,
    playableOutOfBox: true,
    tier: "second_tier_climb",
    story: "rivalry_tycoon",
    storyTag: "Hollywood to Premier League",
    budgetM: 1.0,
    budgetVerifiedExact: true,
    whyManage: "Freshly competing in the grueling 46-game EFL Championship with just £1M opening transfer cash — the final brutal hurdle before Premier League riches.",
    threeYearGoal: "Survive the Championship jump, upgrade Championship-level training facilities, and take Wrexham into the Premier League.",
    day1Priority: "Lean heavily on Premier League U21 free loans and homegrown English free agents like Jadel Katongo & Sam Rak-Sakyi."
  },
  {
    id: "cl_birmingham",
    name: "Birmingham City",
    natCode: "ENG",
    country: "England",
    league: "EFL Championship",
    tierLevel: 2,
    playableOutOfBox: true,
    tier: "second_tier_climb",
    story: "rivalry_tycoon",
    storyTag: "Ambitious Midlands Project",
    budgetM: 4.5,
    budgetVerifiedExact: true,
    whyManage: "Backed by high-ambition US ownership in the EFL Championship with ~£4.5M cash to bridge the gap toward top-flight Midlands derbies against Aston Villa.",
    threeYearGoal: "Earn Championship promotion inside two seasons and establish Birmingham as a top-half Premier League rival to Villa.",
    day1Priority: "Blend high-ceiling sub-£4.5M EFL/European bargains with Championship-ready Day-1 free agents."
  },
  {
    id: "cl_palermo",
    name: "Palermo",
    natCode: "ITA",
    country: "Italy",
    league: "Serie B",
    tierLevel: 2,
    playableOutOfBox: true,
    tier: "second_tier_climb",
    story: "rivalry_tycoon",
    storyTag: "Southern Giant · Never Won Serie A",
    budgetM: 3.5,
    budgetVerifiedExact: true,
    whyManage: "Part of the City Football Group network in Serie B (~£3.5M budget): one of Italy's greatest football cities has NEVER won the Scudetto.",
    threeYearGoal: "Win Serie B, break northern Italy's stranglehold, and bring Sicily's first-ever Serie A championship to Stadio Renzo Barbera.",
    day1Priority: "Leverage Italian U23 affiliate/free loans and add elite set-piece coaching to dominate Serie B.",
    tacticalOverride: {
      formation: "3-4-2-1 DM AM",
      styleLabel: "Sicilian Back-3 Pressure",
      summary: "Unleash Aggressive Wing-Backs outside Wide Centre-Backs and duel Inside Attacking Midfielders.",
      rolePairs: [
        { label: "Wing-Back Width", pos: "fb", ipRoleId: "fb_ip_awb", oopRoleId: "fb_oop_pwb" },
        { label: "Back-3 Outer DC", pos: "cb", ipRoleId: "cb_ip_wcb", oopRoleId: "cb_oop_stopw" }
      ]
    }
  },
  {
    id: "cl_goztepe",
    name: "Göztepe",
    natCode: "TUR",
    country: "Türkiye",
    league: "Süper Lig",
    tierLevel: 1,
    playableOutOfBox: true,
    tier: "topflight_tight",
    story: "rivalry_tycoon",
    storyTag: "Data-Led Süper Lig Disruptor",
    budgetM: 3.5,
    whyManage: "İzmir's Gürsel Aksel atmosphere paired with data-driven Sport Republic ownership and exciting young core (Juan Santos, Arda Okan Kurtulan, Taha Altıkardeş, Malcom Bokélé).",
    threeYearGoal: "Turn İzmir's data project into a consistent European qualifier and Türkiye's fourth title contender.",
    day1Priority: "Play high-tempo vertical football suited to Armstrong & Juan and exploit sub-£3M wonderkids plus Süper Lig Bosman deals."
  },

  // ── 4. Newly Promoted & £0 PSR (5) ──
  {
    id: "cl_deportivo",
    name: "Deportivo La Coruña",
    natCode: "ESP",
    country: "Spain",
    league: "La Liga",
    tierLevel: 1,
    playableOutOfBox: true,
    tier: "topflight_tight",
    story: "promoted_survival",
    storyTag: "Super Depor Back in La Liga",
    budgetM: 3.0,
    whyManage: "Promoted back to La Liga for 2026–27 with beloved Galician academy wingers Yeremay Hernández & David Mella, goalkeeper Leo Román, and veteran Pierre-Emerick Aubameyang.",
    threeYearGoal: "Consolidate top-flight survival around Yeremay & Mella and awaken the spirit of 2000s Super Depor in Europe.",
    day1Priority: "Protect Yeremay & Mella from release-clause raids and use compact mid-block counter transitions."
  },
  {
    id: "cl_schalke",
    name: "FC Schalke 04",
    natCode: "GER",
    country: "Germany",
    league: "Bundesliga",
    tierLevel: 1,
    playableOutOfBox: true,
    tier: "topflight_tight",
    story: "promoted_survival",
    storyTag: "Back in Bundesliga · Tight Debt",
    budgetM: 2.5,
    budgetVerifiedExact: true,
    whyManage: "Schalke has fought back into the Bundesliga for 2026–27, but strict financial recovery leaves just ~£2.5M transfer funds inside 62,000-capacity Veltins-Arena.",
    threeYearGoal: "Stay in the Bundesliga without breaking wage sanity, clear debt, and make Revierderby matches against Dortmund competitive again.",
    day1Priority: "Target free Bundesliga-level veterans and 1-year Premier League loans rather than burning £2.5M on fees."
  },
  {
    id: "cl_sunderland",
    name: "Sunderland",
    natCode: "ENG",
    country: "England",
    league: "Premier League",
    tierLevel: 1,
    playableOutOfBox: true,
    tier: "topflight_tight",
    story: "promoted_survival",
    storyTag: "Black Cats Premier League",
    budgetM: 10.8,
    budgetVerifiedExact: true,
    whyManage: "Established back in the Premier League with ~£10.8M cash, ~£70k/wk wage room, and an electric young attack featuring Brian Brobbey, Enzo Le Fée, and Malick Fofana.",
    threeYearGoal: "Push from survival into top-10 Premier League finishes and outlast Newcastle in the Tyne-Wear derby.",
    day1Priority: "Add physical depth at full-back/centre-back under £10M and scoop Premier League-grade free agents."
  },
  {
    id: "cl_aston_villa",
    name: "Aston Villa",
    natCode: "ENG",
    country: "England",
    league: "Premier League",
    tierLevel: 1,
    playableOutOfBox: true,
    tier: "topflight_tight",
    story: "promoted_survival",
    storyTag: "Premier League PSR Squeeze",
    budgetM: 0.86,
    budgetVerifiedExact: true,
    whyManage: "A uniquely tactical Premier League challenge: European expectations with just ~£860k starting cash due to heavy PSR constraints (yet strong youth talent like Brian Madjo).",
    threeYearGoal: "Sell smart to stay cleanly compliant with PSR while qualifying for the Champions League and pushing for silverware.",
    day1Priority: "Target zero-fee Jun 2027 Bosman stars from January 1 and develop Brian Madjo into a £60M+ asset."
  },
  {
    id: "cl_leeds",
    name: "Leeds United",
    natCode: "ENG",
    country: "England",
    league: "Premier League",
    tierLevel: 1,
    playableOutOfBox: true,
    tier: "topflight_tight",
    story: "promoted_survival",
    storyTag: "£0 Premier League Survival",
    budgetM: 0,
    budgetVerifiedExact: true,
    whyManage: "Top-flight football at Elland Road with literally £0 opening transfer budget — zero margin for panic buys when facing £150M Premier League rivals.",
    threeYearGoal: "Survive Year 1 on £0 transfer spend, cash in Premier League TV millions in Year 2, and target top-8 stability.",
    day1Priority: "Move early on Day-1 free agents (Oleksandr Zinchenko / Simon Mignolet / Adam Webster) and Big-6 U21 loans."
  },

  // ── 5. War Chests & Big Rebuilds (6) ──
  {
    id: "cl_arsenal",
    name: "Arsenal",
    natCode: "ENG",
    country: "England",
    league: "Premier League",
    tierLevel: 1,
    playableOutOfBox: true,
    tier: "elite_giant",
    story: "elite_rebuild",
    storyTag: "#1 Global War Chest + Hale End",
    budgetM: 152.7,
    budgetVerifiedExact: true,
    whyManage: "Highest starting transfer budget in FM27 (£152.7M) paired with Hale End generational stars Max Dowman (170–200 PA) and Myles Lewis-Skelly (172 PA).",
    threeYearGoal: "Win the Premier League and Champions League double while rotating Max Dowman into a world-beating #10.",
    day1Priority: "Upgrade any sub-4.5★ coaching roles immediately and sign one final difference-maker without blocking Dowman's minutes."
  },
  {
    id: "cl_brighton",
    name: "Brighton & Hove Albion",
    natCode: "ENG",
    country: "England",
    league: "Premier League",
    tierLevel: 1,
    playableOutOfBox: true,
    tier: "elite_giant",
    story: "elite_rebuild",
    storyTag: "#2 Global War Chest + Vušković",
    budgetM: 67.7,
    budgetVerifiedExact: true,
    whyManage: "Sporting the second-highest starting cash in the Premier League (£67.7M) plus elite Croatian defender Luka Vušković (178 PA) in Tony Bloom's analytics machine.",
    threeYearGoal: "Convert Brighton's £67.7M war chest and scouting superiority into a maiden Premier League top-4 & cup trophy.",
    day1Priority: "Deploy Elite JPP South American/Central European scouts and preserve the data-led buy-young, sell-peak pipeline."
  },
  {
    id: "cl_man_utd",
    name: "Manchester United",
    clubAlias: "Manchester UFC",
    natCode: "ENG",
    country: "England",
    league: "Premier League",
    tierLevel: 1,
    playableOutOfBox: true,
    tier: "continental_moneyball",
    story: "elite_rebuild",
    storyTag: "Old Trafford Amortisation Reset",
    budgetM: 14.4,
    budgetVerifiedExact: true,
    whyManage: "Despite sky-high expectations at Manchester UFC, active Day-1 transfer cash opens at ~£14.4M due to heavy prior amortizations — build around Kobbie Mainoo (177 PA) and Ayden Heaven (165 PA).",
    threeYearGoal: "Clear deadwood wages over two windows, fix Old Trafford's midfield balance, and end the Premier League title drought.",
    day1Priority: "List overpaid fringe contracts on TransferRoom immediately and focus on Jan 1 / Jun 2027 elite Bosman targets."
  },
  {
    id: "cl_west_ham",
    name: "West Ham United",
    natCode: "ENG",
    country: "England",
    league: "EFL Championship",
    tierLevel: 2,
    playableOutOfBox: true,
    tier: "second_tier_climb",
    story: "elite_rebuild",
    storyTag: "#1 2nd-Tier War Chest",
    budgetM: 25.0,
    budgetVerifiedExact: true,
    whyManage: "Following relegation, West Ham holds £25.0M starting cash — the biggest budget anywhere outside Europe's top tiers — turning East London into an instant super-rebuild.",
    threeYearGoal: "Smash the Championship points record, keep a young core together, and push straight into Premier League Europe.",
    day1Priority: "Don't waste £25M on aging names: poach high-PA sub-£8M wonderkids who grow alongside you into the Premier League."
  },
  {
    id: "cl_galatasaray",
    name: "Galatasaray",
    natCode: "TUR",
    country: "Türkiye",
    league: "Süper Lig",
    tierLevel: 1,
    playableOutOfBox: true,
    tier: "continental_moneyball",
    story: "elite_rebuild",
    storyTag: "RAMS Park European Push",
    budgetM: 8.5,
    budgetVerifiedExact: true,
    whyManage: "Armed with ~£8.5M cash and a fierce Süper Lig wage budget, challenge Türkiye's domestic rivals while hunting a deep UEFA Champions League knockout run.",
    threeYearGoal: "Achieve four-in-a-row domestic dominance and reach a UEFA Champions League / Europa League final.",
    day1Priority: "Mind Süper Lig foreign-registration caps, hire a Turkish/International Model Citizen HoYD, and pounce on Jan 1 Bosman stars."
  },
  {
    id: "cl_fenerbahce",
    name: "Fenerbahçe",
    natCode: "TUR",
    country: "Türkiye",
    league: "Süper Lig",
    tierLevel: 1,
    playableOutOfBox: true,
    tier: "continental_moneyball",
    story: "elite_rebuild",
    storyTag: "Kadıköy Title Hunt + Fettahoğlu",
    budgetM: 7.5,
    whyManage: "End the Süper Lig championship wait at Kadıköy while mentoring homegrown PA 130–160 (-8) steal Adnan Efe Fettahoğlu alongside high-stakes Champions League nights.",
    threeYearGoal: "Deliver the long-awaited Süper Lig championship in Year 1 and sustain European knockout pedigree with Turkish youth.",
    day1Priority: "Promote or loan-develop Adnan Efe Fettahoğlu cleanly and use ~£7.5M plus Bosman windows on decisive prime starters."
  }
];

function clubMatchesWonderkid(club: Fm27SaveClubRecord, wkClub: string): boolean {
  const cNorm = stripAccents(club.name);
  const wNorm = stripAccents(wkClub);
  if (cNorm === wNorm) return true;
  if (club.id === "cl_man_utd" && wNorm === "man utd") return true;
  if (club.id === "cl_ajax" && wNorm === "ajax") return true;
  if (club.id === "cl_barcelona" && (wNorm === "barcelona" || wNorm === "barcelona b")) return true;
  if (club.id === "cl_como" && wNorm === "como") return true;
  return false;
}

export interface ResolvedRolePair {
  label: string;
  pos: PlayerPosGroup;
  ipRole: DualRoleDef;
  oopRole: DualRoleDef;
}

export interface ClubSaveRecommendationBundle {
  playbook: ClubTierPlaybook;
  effectiveBudgetM: number;
  inHouseWonderkids: Fm27WonderkidRecord[];
  wonderkidTargets: Fm27WonderkidRecord[];
  freeAgentTargets: Fm27FreeAgentRecord[];
  freeCoachTargets: QuickCoachEntry[];
  backroomTargets: Fm27BackroomRecord[];
  tactical: {
    formation: string;
    styleLabel: string;
    summary: string;
    rolePairs: ResolvedRolePair[];
  };
}

export function buildClubSaveRecommendations(
  club: Fm27SaveClubRecord | null,
  fallbackTier: ClubBudgetTierId = "second_tier_climb"
): ClubSaveRecommendationBundle {
  const tierId = club?.tier ?? fallbackTier;
  const playbook = CLUB_TIER_MAP.get(tierId) ?? CLUB_TIER_PLAYBOOKS[0];
  const effectiveBudgetM = club ? club.budgetM : playbook.defaultBudgetM;

  const inHouseWonderkids = club
    ? FM27_WONDERKIDS.filter((w) => clubMatchesWonderkid(club, w.club)).sort(
        (a, b) => b.paCeiling - a.paCeiling || b.ca - a.ca
      )
    : [];

  const inHouseIds = new Set(inHouseWonderkids.map((w) => w.id));

  // Athletic Club Basque restriction: omit external non-Basque market lists honestly
  const wonderkidTargets: Fm27WonderkidRecord[] =
    club?.id === "cl_athletic"
      ? []
      : FM27_WONDERKIDS.filter((w) => {
          if (inHouseIds.has(w.id)) return false;
          if (effectiveBudgetM <= 0) return w.askMaxM === 0;
          return w.askMaxM <= effectiveBudgetM;
        })
          .sort((a, b) => {
            if (effectiveBudgetM <= 4 && a.askMaxM !== b.askMaxM) {
              return a.askMaxM - b.askMaxM || b.paCeiling - a.paCeiling;
            }
            return b.paCeiling - a.paCeiling || a.askMaxM - b.askMaxM;
          })
          .slice(0, 4);

  const freeAgentTargets: Fm27FreeAgentRecord[] =
    club?.id === "cl_athletic"
      ? []
      : FM27_FREE_AGENTS.filter((f) => {
          if (club && stripAccents(f.club) === stripAccents(club.name)) return false;
          if (tierId === "lower_league_youth") {
            return f.window === "young_free" || (f.club === "Free Agent" && (f.estWageMaxK ?? 99) <= 8);
          }
          if (tierId === "second_tier_climb") {
            return f.club === "Free Agent" && (f.estWageMaxK ?? 99) <= 22;
          }
          if (tierId === "topflight_tight") {
            return f.club === "Free Agent" && (f.estWageMaxK ?? 99) <= 32;
          }
          if (tierId === "continental_moneyball") {
            return (
              (f.club === "Free Agent" && (f.estWageMaxK ?? 99) <= 65) ||
              (f.window === "dec_2026" && f.ca >= 136)
            );
          }
          return (
            (f.club === "Free Agent" && f.ca >= 141) ||
            (f.window === "jun_2027" && f.ca >= 175)
          );
        })
          .sort((a, b) => b.ca - a.ca || b.paCeiling - a.paCeiling)
          .slice(0, 4);

  const freeCoachTargets = QUICK_COACH_INDEX.filter((c) => {
    if (!c.isFree) return false;
    if (tierId === "lower_league_youth") return !c.isLegend && c.maxStars <= 4.5;
    if (tierId === "second_tier_climb") return c.maxStars >= 4.0;
    return c.maxStars >= 4.5;
  })
    .sort((a, b) => b.maxStars - a.maxStars || a.age - b.age)
    .slice(0, 3);

  const allowedSet = new Set(playbook.allowedRepAccess);
  const backroomTargets = FM27_BACKROOM_STAFF.filter((b) => allowedSet.has(b.repAccess))
    .sort((a, b) => {
      if (effectiveBudgetM <= 4 && a.isFree !== b.isFree) return a.isFree ? -1 : 1;
      return a.rankOrder - b.rankOrder;
    })
    .slice(0, 3);

  const rawTactical = club?.tacticalOverride ?? playbook.tacticalBlueprint;
  const resolvedPairs: ResolvedRolePair[] = rawTactical.rolePairs
    .map((rp) => {
      const ipRole = ROLE_BY_ID.get(rp.ipRoleId);
      const oopRole = ROLE_BY_ID.get(rp.oopRoleId);
      if (!ipRole || !oopRole) return null;
      return {
        label: rp.label,
        pos: rp.pos,
        ipRole,
        oopRole
      };
    })
    .filter((x): x is ResolvedRolePair => Boolean(x));

  return {
    playbook,
    effectiveBudgetM,
    inHouseWonderkids,
    wonderkidTargets,
    freeAgentTargets,
    freeCoachTargets,
    backroomTargets,
    tactical: {
      formation: rawTactical.formation,
      styleLabel: rawTactical.styleLabel,
      summary: rawTactical.summary,
      rolePairs: resolvedPairs
    }
  };
}

/**
 * Resolves a curated FM27 club save record to a matching 11-slot dual-phase tactic ID
 * inside FM27_TACTICS (direct recommendedClubIds match -> formation prefix -> tier fallback).
 */
export function findMatchingTacticIdForClub(club: Fm27SaveClubRecord): string {
  const direct = FM27_TACTICS.find((t) => t.recommendedClubIds.includes(club.id));
  if (direct) return direct.id;

  const playbook =
    CLUB_TIER_PLAYBOOKS.find((p) => p.id === club.tier) ?? CLUB_TIER_PLAYBOOKS[0];
  const form = (club.tacticalOverride?.formation ?? playbook.tacticalBlueprint.formation).toLowerCase();

  if (form.includes("3-4-2-1")) return "tac_3421_box";
  if (form.includes("5-1-2-2") || form.includes("3-5-2")) return "tac_5122_aerial";
  if (form.includes("diamond")) return "tac_442_diamond";
  if (form.includes("4-4-2")) return "tac_442_underdog";
  if (form.includes("4-2-4")) return "tac_424_overload";
  if (form.includes("4-3-3")) {
    return club.tier === "topflight_tight" ||
      club.tier === "second_tier_climb" ||
      club.tier === "lower_league_youth"
      ? "tac_433_away_lock"
      : "tac_433_control";
  }
  return "tac_4231_gegenpress";
}
