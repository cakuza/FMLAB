import { describe, expect, it } from "vitest";
import { readFileSync } from "fs";
import { resolve } from "path";
import {
  MEDIA_HANDLING_STYLES,
  parseYouthIntakeHtmlOrTsv,
  SAMPLE_YOUTH_INTAKE_TSV,
  solvePersonalityAndMedia
} from "@/lib/fm27PersonalitySolver";
import {
  ATTR_ORDER_12,
  buildCoachCalculatorHash,
  buildImportedStaffMember,
  buildStaffMemberFromDbCoach,
  calcExactNumericCategory,
  CALCULATOR_COACH_INDEX,
  classifyStaffJobEligibility,
  compareTwoCoachProfiles,
  parseCoachCalculatorHash,
  parseCoachOcrText,
  parseFmStaffHtmlOrTsv,
  QUICK_COACH_INDEX,
  SAMPLE_CLUB_HTML_TSV,
  solveOptimalStaffAssignments
} from "@/lib/fm27StaffOptimizer";
import {
  BACKROOM_ATTR_LABELS,
  type BackroomAttrKey,
  compareTwoBackroomCandidates,
  evaluateAllBackroomRoles,
  HOYD_PERSONALITIES,
  parseBackroomOcrText
} from "@/lib/fm27BackroomRoles";
import { FM27_RAW_PAYLOAD } from "@/lib/fm27StaffData";
import {
  FM27_DUAL_ROLES,
  GK_TECH_KEYS,
  MENTAL_PLAYER_KEYS,
  OUTFIELD_TECH_KEYS,
  parsePastedPlayerAttributes,
  parseSquadHtmlPlayers,
  PHYSICAL_PLAYER_KEYS,
  PLAYER_ATTR_LABELS,
  type PlayerAttrKey,
  scoreBestAcrossAllPositions,
  scorePlayerRoles
} from "@/lib/fm27PlayerRoles";
import { trainingCategories } from "@/lib/trainingCategories";
import { attributeLevels, createDefaultSelections, type AttributeKey } from "@/lib/attributeLevels";
import { calculateRating } from "@/lib/ratingFormula";
import { FM27_FLAGS_SVG } from "@/lib/fm27Flags";
import {
  FM27_BACKROOM_STAFF,
  FM27_FREE_AGENTS,
  FM27_WONDERKIDS
} from "@/lib/fm27RecruitmentData";
import { buildClubSaveRecommendations, FM27_SAVE_CLUBS, localizeCurrencyText } from "@/lib/fm27ClubPlannerData";
import {
  FM27_LEGACY_ROLE_MAP,
  FM27_TACTICS,
  formatTacticClipboardSummary,
  resolveTacticRole,
  shortRoleLabel
} from "@/lib/fm27TacticsData";
import {
  classifyCommandPaletteHref,
  classifyCopyFormat,
  classifyFileImportAction,
  emitFm27Event,
  handleWorkspaceClickCapture,
  normalizeButtonActionLabel,
  resolveRouteToolId,
  sanitizeEventProps,
  trackClubSelect,
  trackCommandPaletteSelect,
  trackCrossToolJump,
  trackNavSwitch,
  trackShareCopy,
  trackShortlistSave,
  trackToolInteract
} from "@/lib/fm27Analytics";

describe("FM27 Suite (Phases 1–5) Deterministic Anti-Hallucination Contract Tests", () => {
  it("Phase 1: Spirited + Evasive + Unflappable pins Temperament to exact 15 without redundant 15–15 text", () => {
    const res = solvePersonalityAndMedia({
      personalityId: "spirited",
      mediaStyles: ["evasive", "unflappable"],
      age23Plus: false,
      isNewgen: true,
      detRange: [16, 16]
    });
    expect(res.valid).toBe(true);
    expect(res.ranges.temperament).toEqual([15, 15]);
    expect(res.ranges.pressure).toEqual([15, 16]);
    expect(res.ranges.professionalism).toEqual([15, 17]);
    expect(res.ranges.controversy).toEqual([6, 14]);
    expect(res.dressingRoomNote).toContain("Temperament 15 ");
    expect(res.dressingRoomNote).not.toContain("15–15");
  });

  it("Phase 1: Model Citizen enforces 15+ Pro/Loy/Spo/Tem, requires verified non-Outspoken media for Ideal Mentor, and guards U23", () => {
    const unverifiedMedia = solvePersonalityAndMedia({
      personalityId: "model_citizen",
      mediaStyles: [],
      age23Plus: true,
      isNewgen: false
    });
    expect(unverifiedMedia.valid).toBe(true);
    expect(unverifiedMedia.ranges.professionalism).toEqual([15, 20]);
    expect(unverifiedMedia.ranges.loyalty).toEqual([15, 20]);
    expect(unverifiedMedia.ranges.temperament).toEqual([15, 20]);
    expect(unverifiedMedia.ranges.determination).toEqual([14, 20]);
    expect(unverifiedMedia.mentorVerdict).toBe("Strong Mentor (Check Media Style)");

    const verifiedReserved = solvePersonalityAndMedia({
      personalityId: "model_citizen",
      mediaStyles: ["reserved"],
      age23Plus: true,
      isNewgen: false
    });
    expect(verifiedReserved.mentorVerdict).toBe("Ideal Mentor");

    const outspokenModelCitizen = solvePersonalityAndMedia({
      personalityId: "model_citizen",
      mediaStyles: ["outspoken"],
      age23Plus: true,
      isNewgen: false
    });
    expect(outspokenModelCitizen.mentorVerdict).toBe("Keep Out of Mentoring");

    const u23 = solvePersonalityAndMedia({
      personalityId: "model_citizen",
      mediaStyles: ["reserved"],
      age23Plus: false,
      isNewgen: true
    });
    expect(u23.mentorVerdict).toBe("High-Pro U23 (Future Mentor)");
  });

  it("Phase 1: Fickle + Evasive proves hidden Professionalism is 15+ despite warning personality", () => {
    const res = solvePersonalityAndMedia({
      personalityId: "fickle",
      mediaStyles: ["evasive"],
      age23Plus: false,
      isNewgen: true
    });
    expect(res.valid).toBe(true);
    expect(res.ranges.loyalty).toEqual([4, 6]);
    expect(res.ranges.ambition).toEqual([16, 20]);
    expect(res.ranges.professionalism[0]).toBeGreaterThanOrEqual(15);
  });

  it("Phase 1: Batch Youth Intake decoder sorts regens by hidden Professionalism floor and exposes Ambition & Pressure", () => {
    const intake = parseYouthIntakeHtmlOrTsv(SAMPLE_YOUTH_INTAKE_TSV);
    expect(intake.error).toBeUndefined();
    expect(intake.rows.length).toBe(5);
    expect(intake.rows[0].proRange[0]).toBeGreaterThanOrEqual(15);
    expect(intake.rows[0].ambRange.length).toBe(2);
    expect(intake.rows[0].preRange.length).toBe(2);
    expect(intake.rows[intake.rows.length - 1].personalityLabel).toBe("Casual");
  });

  it("Phase 2: 20-word Fuzzy OCR matcher repairs noisy OCR typos like 0utst4nding and Vcry G00d", () => {
    const noisy = [
      "Attacking Vcry G00d",
      "Technical Elite",
      "Auth0rity G00d",
      "Determination 0utst4nding",
      "Motivating Compctcnt",
      "Tactical Knowledge Average"
    ].join("\n");
    const parsed = parseCoachOcrText(noisy);
    expect(parsed.matchedCount).toBe(6);
    expect(parsed.levels.attacking).toBe(5);
    expect(parsed.levels.technical).toBe(7);
    expect(parsed.levels.discipline).toBe(4);
    expect(parsed.levels.determination).toBe(6);
    expect(parsed.levels.motivating).toBe(2);
  });

  it("Phase 2: Coach Quick Search index never fabricates a12 for star-only coaches and calcExactNumericCategory is strictly monotonic", () => {
    expect(QUICK_COACH_INDEX.length).toBe(330);
    expect(CALCULATOR_COACH_INDEX.length).toBe(33);
    const starOnly = QUICK_COACH_INDEX.find((c) => c.normName === "holger broich")!;
    expect(starOnly.a12).toBeNull();
    const builtStarOnly = buildStaffMemberFromDbCoach(starOnly);
    expect(builtStarOnly.nums).toBeNull();
    expect(builtStarOnly.ratings.fitness.stars).toBe(5.0);

    // Monotonicity proof: increasing ANY attribute from v -> v+1 NEVER lowers stars on ANY category!
    const baseline: Record<AttributeKey, number> = {
      attacking: 11,
      defending: 11,
      fitness: 11,
      goalkeeping: 11,
      possession: 11,
      setPieces: 11,
      tactical: 11,
      technical: 11,
      discipline: 11,
      determination: 11,
      motivating: 11,
      tacticalKnowledge: 11
    };
    for (const cat of trainingCategories) {
      for (const k of ATTR_ORDER_12) {
        let prevStars = 0;
        for (let val = 1; val <= 20; val++) {
          const cur = calcExactNumericCategory(cat.id, { ...baseline, [k]: val }).stars;
          expect(cur).toBeGreaterThanOrEqual(prevStars);
          prevStars = cur;
        }
      }
    }
  });

  it("Phase 2: Optimizer auto-excludes U21 & Physiotherapists, enforces GK/Fitness role locks, and handles empty input gracefully", () => {
    expect(classifyStaffJobEligibility("Physiotherapist").isYouthOrNonCoach).toBe(true);
    expect(classifyStaffJobEligibility("Head Physiotherapist").isYouthOrNonCoach).toBe(true);
    expect(classifyStaffJobEligibility("Performance Analyst").isYouthOrNonCoach).toBe(true);
    expect(parseFmStaffHtmlOrTsv("").error).toBeUndefined();

    const parsed = parseFmStaffHtmlOrTsv(SAMPLE_CLUB_HTML_TSV);
    expect(parsed.error).toBeUndefined();
    expect(parsed.coaches.length).toBe(9);
    const opt = solveOptimalStaffAssignments(parsed.coaches, {
      seniorOnly: true,
      enforceJobLocks: true,
      includeAssMan: true
    });
    expect(opt.excludedYouthOrNonCoaches.length).toBe(1);
    expect(opt.excludedYouthOrNonCoaches[0].job).toContain("U21");
    expect(opt.slots.length).toBe(9);
    expect(opt.slots.filter((s) => s.assignedCoach !== null).length).toBe(8);

    const gkSlot = opt.slots.find((s) => s.categoryId === "goalkeeping");
    const fitSlot = opt.slots.find((s) => s.categoryId === "fitness");
    expect(gkSlot?.assignedCoach?.job).toBe("GK Coach");
    expect(fitSlot?.assignedCoach?.job).toBe("Fitness Coach");

    const allRecNames = opt.slots.flatMap((s) => s.recommendedFreeAgents.map((f) => f.name));
    expect(allRecNames).not.toContain("Rodolfo Borrell");

    const fit1 = buildImportedStaffMember("f1", "Fit One", "Fitness Coach", { fitness: 20, attacking: 20, technical: 20, discipline: 20, determination: 20, motivating: 20 });
    const fit2 = buildImportedStaffMember("f2", "Fit Two", "Fitness Coach", { fitness: 19, attacking: 19, technical: 19, discipline: 19, determination: 19, motivating: 19 });
    const locked = solveOptimalStaffAssignments([fit1, fit2], { enforceJobLocks: true });
    expect(locked.slots.filter((s) => s.assignedCoach !== null).length).toBe(1);
  });

  it("Phase 3: Backroom Staff Checker enforces FM27 word-band floors, Analyst Performance/Recruitment split & Loan Manager 4 Keys", () => {
    const nums = {} as Record<BackroomAttrKey, number>;
    const lvls = {} as Record<BackroomAttrKey, number>;
    (Object.keys(BACKROOM_ATTR_LABELS) as BackroomAttrKey[]).forEach((k) => {
      nums[k] = 18;
      lvls[k] = 6;
    });
    nums.adaptability = 2;
    lvls.adaptability = 0;

    const foreignScout = evaluateAllBackroomRoles(nums, "nums", lvls, "model_citizen", "foreign").find(
      (e) => e.role.id === "scout"
    )!;
    const domesticScout = evaluateAllBackroomRoles(nums, "nums", lvls, "model_citizen", "domestic").find(
      (e) => e.role.id === "scout"
    )!;
    expect(foreignScout.verdict).toBe("Avoid — Weak Key Stats");
    expect(domesticScout.verdict).toBe("World-Class Hire");
    expect(foreignScout.activeKeyKeys).toContain("adaptability");
    expect(domesticScout.activeKeyKeys).not.toContain("adaptability");

    // Performance Analyst ignores low JPA; Recruitment Analyst checks JPA!
    const lowJpaNums = { ...nums, adaptability: 18, jpa: 8 };
    const perfAnalyst = evaluateAllBackroomRoles(lowJpaNums, "nums", lvls, "model_citizen", "foreign", true, "performance").find(
      (e) => e.role.id === "analyst"
    )!;
    const recAnalyst = evaluateAllBackroomRoles(lowJpaNums, "nums", lvls, "model_citizen", "foreign", true, "recruitment").find(
      (e) => e.role.id === "analyst"
    )!;
    expect(perfAnalyst.verdict).toBe("World-Class Hire");
    expect(recAnalyst.verdict).toBe("Avoid — Weak Key Stats");

    const loanMgr = evaluateAllBackroomRoles(nums, "nums", lvls, "model_citizen").find(
      (e) => e.role.id === "loan_manager"
    )!;
    expect(loanMgr.activeKeyKeys).toEqual(["jpa", "jpp", "peopleManagement", "analyzingData"]);

    const ocr = parseBackroomOcrText("Judging Player Potential Outstanding\nPhysiotherapy Elite");
    expect(ocr.matchedCount).toBe(2);
    expect(ocr.levels.jpp).toBe(6);
    expect(ocr.levels.physiotherapy).toBe(7);

    const hoydTrap = evaluateAllBackroomRoles(nums, "nums", lvls, "poor", "foreign", true).find(
      (e) => e.role.id === "hoyd"
    )!;
    expect(hoydTrap.verdict).toBe("Avoid — HoYD Personality Trap");
  });

  it("Phase 5: Dual-Phase Role Calculator uses 1–20 scale (zero %), includes Channel Midfielder at MC, and fixes specialist OOP Key arrays", () => {
    expect(OUTFIELD_TECH_KEYS[0]).toBe("corners");
    expect(OUTFIELD_TECH_KEYS[OUTFIELD_TECH_KEYS.length - 1]).toBe("technique");
    expect(OUTFIELD_TECH_KEYS.length + MENTAL_PLAYER_KEYS.length + PHYSICAL_PLAYER_KEYS.length).toBe(36);
    expect(GK_TECH_KEYS.length + MENTAL_PLAYER_KEYS.length + PHYSICAL_PLAYER_KEYS.length).toBe(36);

    expect(FM27_DUAL_ROLES.length).toBe(82);
    expect(FM27_DUAL_ROLES.find((r) => r.id === "cm_ip_chm")).toBeDefined();
    expect(FM27_DUAL_ROLES.find((r) => r.id === "cb_oop_cov")?.key).toEqual(["anticipation", "pace", "marking"]);
    expect(FM27_DUAL_ROLES.find((r) => r.id === "cb_ip_bpcb")?.key).toContain("composure");

    const attrs = {} as Record<PlayerAttrKey, number>;
    (Object.keys(PLAYER_ATTR_LABELS) as PlayerAttrKey[]).forEach((k) => {
      attrs[k] = 12;
    });
    attrs.dribbling = 19;
    attrs.acceleration = 19;
    attrs.pace = 19;
    attrs.agility = 18;
    attrs.crossing = 17;

    const { ipRanked, oopRanked } = scorePlayerRoles("w", attrs);
    expect(ipRanked.length).toBe(6);
    expect(oopRanked.length).toBe(7);
    expect(ipRanked[0].score20).toBeLessThanOrEqual(20);
    expect(ipRanked[0].score20).toBeGreaterThan(12);

    const across = scoreBestAcrossAllPositions(attrs);
    expect(across.length).toBe(7);
    expect(across[0].pairScore20).toBeGreaterThanOrEqual(across[6].pairScore20);

    const singleTsv = parsePastedPlayerAttributes("Name\tDri\tPac\tAcc\tFin\nKenan Yildiz\t17\t17\t18\t15");
    expect(singleTsv.matched).toBe(4);
    expect(singleTsv.patch.acceleration).toBe(18);

    const multiPlayers = parseSquadHtmlPlayers(
      "Name\tDri\tPac\tAcc\tFin\nKenan Yildiz\t17\t17\t18\t15\nArda Guler\t18\t14\t15\t15"
    );
    expect(multiPlayers.length).toBe(2);
  });

  it("SEO & Anti-Hallucination Source Gate: zero false Ctrl+P claims or fabricated 446,000 numbers in FM27 pages", () => {
    const newPages = [
      "app/fm27-personality-calculator/page.tsx",
      "app/fm27-staff-optimizer/page.tsx",
      "app/fm27-staff-calculator/page.tsx",
      "app/fm27-research-lab/page.tsx",
      "app/fm27-role-calculator/page.tsx"
    ];
    for (const relPath of newPages) {
      const src = readFileSync(resolve(process.cwd(), relPath), "utf8");
      expect(src).toContain('"@type": "WebApplication"');
      expect(src).toContain('"@type": "BreadcrumbList"');
      expect(src).toContain("buildFaqJsonLd(FAQS)");
      expect(src).toContain("<Fm27SeoGuide");
      expect(src).not.toContain("Ctrl+P");
      expect(src).not.toContain("446,000");
      expect(src).not.toContain("446k");
      expect(src).not.toContain("clusterLinks=");
    }
  });

  it("Design, Copy & Light-Mode Contrast Gate: zero stale 92-legend counts, zero promo kickers, and zero hardcoded low-contrast dark hex in FM27 components", () => {
    const staleCheckFiles = [
      "components/LayoutChrome.tsx",
      "app/about/page.tsx",
      "lib/siteMetadata.ts",
      "public/llms.txt",
      "components/fm27/Fm27SeoGuide.tsx"
    ];
    for (const relPath of staleCheckFiles) {
      const src = readFileSync(resolve(process.cwd(), relPath), "utf8");
      expect(src).not.toContain("Legends (92)");
      expect(src).not.toContain("92 football legends");
      expect(src).not.toContain("92 signable");
      expect(src).not.toContain("92 iconic");
    }

    const seoGuideSrc = readFileSync(resolve(process.cwd(), "components/fm27/Fm27SeoGuide.tsx"), "utf8");
    expect(seoGuideSrc).not.toContain("Sparkles");
    expect(seoGuideSrc).not.toContain("iw-seo-cluster-grid");

    const clientFiles = [
      "components/fm27/Fm27CalculatorClient.tsx",
      "components/fm27/Fm27CoachesClient.tsx",
      "components/fm27/Fm27OptimizerClient.tsx",
      "components/fm27/Fm27BackroomClient.tsx",
      "components/fm27/Fm27PersonalityClient.tsx",
      "components/fm27/Fm27PlayerRoleClient.tsx",
      "components/fm27/Fm27ResearchLabClient.tsx",
      "components/fm27/Fm27RecruitmentClient.tsx",
      "components/fm27/Fm27ClubPlannerClient.tsx",
      "components/fm27/Fm27CommandPalette.tsx"
    ];
    const forbiddenInlineHex = ["#93c5fd", "#fbbf24", "#fca5a5", "#f87171", "#60a5fa"];
    for (const relPath of clientFiles) {
      const src = readFileSync(resolve(process.cwd(), relPath), "utf8");
      for (const hex of forbiddenInlineHex) {
        expect(src).not.toContain(hex);
      }
      expect(src).not.toContain("Automatic DP solver");
      expect(src).not.toContain("$0 API cost");
      expect(src).not.toContain("Exact 1–20 star formula");
      expect(src).not.toContain("Classic 300-pt");
      expect(src).not.toContain("3× Key + 1× Pref");
      expect(src).not.toContain("9 Roles + OCR");
      expect(src).not.toContain("Whole Squad (Study 01)");
      expect(src).not.toContain("Within ±0.03 noise");
      expect(src).not.toContain("Fuzzy FM Dictionary");
    }

    const persPageSrc = readFileSync(resolve(process.cwd(), "app/fm27-personality-calculator/page.tsx"), "utf8");
    expect(persPageSrc).not.toContain("priority cascade");
    expect(persPageSrc).not.toContain("boolean thresholds");
  });

  it("Phase 6: Recruitment Directories (228 records) enforce 100% real FM27 IP role names, canonical 8-level word bands, valid SVG flags, fee/wage ranges, and cross-hub ID consistency", () => {
    expect(FM27_FREE_AGENTS.length).toBe(82);
    expect(FM27_WONDERKIDS.length).toBe(91);
    expect(FM27_BACKROOM_STAFF.length).toBe(55);

    expect(new Set(FM27_FREE_AGENTS.map((x) => x.id)).size).toBe(82);
    expect(new Set(FM27_WONDERKIDS.map((x) => x.id)).size).toBe(91);
    expect(new Set(FM27_BACKROOM_STAFF.map((x) => x.id)).size).toBe(55);

    // Every player appearing in both Free Agents and Wonderkids shares the exact same canonical ID for unified bookmarking
    const faByName = new Map(FM27_FREE_AGENTS.map((x) => [x.name, x.id]));
    for (const wk of FM27_WONDERKIDS) {
      const sharedFaId = faByName.get(wk.name);
      if (sharedFaId) {
        expect(wk.id, `Shared player ${wk.name} must share canonical ID across hubs`).toBe(sharedFaId);
      }
    }

    // Verify zero misclassified contracted players in Free Agent pools and Pecini's exact Average Adaptability
    const freeAgentNames = new Set(
      FM27_FREE_AGENTS.filter((x) => x.club === "Free Agent").map((x) => x.name)
    );
    expect(freeAgentNames.has("Thomas Müller")).toBe(false);
    expect(freeAgentNames.has("Alexis Sánchez")).toBe(false);
    expect(freeAgentNames.has("Däulet Orynbasar")).toBe(false);
    expect(freeAgentNames.has("Matteo Cocchi")).toBe(false);
    expect(
      FM27_FREE_AGENTS.filter((x) => x.club === "Free Agent" && x.posSlot === "GK").length
    ).toBeGreaterThanOrEqual(5);

    const pecini = FM27_BACKROOM_STAFF.find((s) => s.id === "sc_pecini")!;
    expect(pecini.keyBands.find((b) => b.shortLabel === "Adaptability")?.band).toBe("Average");

    const validIpRoleNames = new Set(
      FM27_DUAL_ROLES.filter((r) => r.phase === "ip").map((r) => r.name)
    );
    const validWordBands = new Set(attributeLevels.map((l) => l.label));
    const forbiddenRawAcronyms = new Set(["WWY", "JPA", "JPP", "ADA"]);

    for (const p of FM27_FREE_AGENTS) {
      expect(validIpRoleNames.has(p.roleFit), `Invalid FM27 IP role on Free Agent ${p.name}: ${p.roleFit}`).toBe(true);
      expect(FM27_FLAGS_SVG[p.natCode], `Missing SVG flag for ${p.name}: ${p.natCode}`).toBeDefined();
      expect(["Right", "Left", "Either"]).toContain(p.foot);
      expect(p.scoutNote.length).toBeGreaterThan(20);
      expect(p.paCeiling).toBeGreaterThanOrEqual(p.paSort);
      expect(p.ca).toBeLessThanOrEqual(p.paCeiling);
    }

    for (const p of FM27_WONDERKIDS) {
      expect(validIpRoleNames.has(p.roleFit), `Invalid FM27 IP role on Wonderkid ${p.name}: ${p.roleFit}`).toBe(true);
      expect(FM27_FLAGS_SVG[p.natCode], `Missing SVG flag for ${p.name}: ${p.natCode}`).toBeDefined();
      expect(["Right", "Left", "Either"]).toContain(p.foot);
      expect(p.askMaxM).toBeGreaterThanOrEqual(p.askMinM);
      expect(p.scoutNote.length).toBeGreaterThan(20);
      expect(p.paCeiling).toBeGreaterThanOrEqual(p.paSort);
      expect(p.ca).toBeLessThanOrEqual(p.paCeiling);
    }

    for (const s of FM27_BACKROOM_STAFF) {
      expect(FM27_FLAGS_SVG[s.natCode], `Missing SVG flag for ${s.name}: ${s.natCode}`).toBeDefined();
      expect(["hoyd", "scout", "physio", "scientist"]).toContain(s.checkerRoleId);
      expect(s.scoutNote.length).toBeGreaterThan(20);
      for (const kb of s.keyBands) {
        expect(validWordBands.has(kb.band), `Non-canonical FM27 word band on ${s.name}: ${kb.band}`).toBe(true);
        expect(forbiddenRawAcronyms.has(kb.shortLabel), `Raw acronym shortLabel on ${s.name}: ${kb.shortLabel}`).toBe(false);
      }
    }
  });

  it("Phase 7: Blind-panel regression guards — monotonic word-band stars, unified 0–100 optimizer scores, scout JPA/JPP truth & zero ghost legends/counts", () => {
    // 1. Exact Sonnet 5.5 counterexample: Possession·Technical with Possession + 3 mentals at Very Good must be strictly monotonic as Technical steps Unsuited -> Elite
    const baseVG = {
      ...createDefaultSelections(),
      possession: "very-good" as const,
      discipline: "very-good" as const,
      determination: "very-good" as const,
      motivating: "very-good" as const
    };
    let prevStars = 0;
    for (const lvl of attributeLevels) {
      const r = calculateRating("possessionTechnical", { ...baseVG, technical: lvl.id });
      expect(r.stars, `Non-monotonic possessionTechnical at Technical=${lvl.id}`).toBeGreaterThanOrEqual(prevStars);
      prevStars = r.stars;
    }

    // Sweep every attribute across all 9 categories from Very Good & Competent baselines
    for (const baselineId of ["competent", "very-good"] as const) {
      const base = createDefaultSelections();
      for (const k of ATTR_ORDER_12) base[k] = baselineId;
      for (const cat of trainingCategories) {
        for (const k of ATTR_ORDER_12) {
          let last = 0;
          for (const lvl of attributeLevels) {
            const st = calculateRating(cat.id, { ...base, [k]: lvl.id }).stars;
            expect(st, `Non-monotonic ${cat.id} sweeping ${k} at ${lvl.id}`).toBeGreaterThanOrEqual(last);
            last = st;
          }
        }
      }
    }

    // 2. Unified 0–100 tie-break score scale across word, 1–20 numeric, and DB coaches
    const numCoach = buildImportedStaffMember("n1", "Num", "Coach", { attacking: 20, tactical: 20, discipline: 20, determination: 20, motivating: 20 });
    const wordCoach = buildImportedStaffMember("w1", "Wrd", "Coach", { attacking: "Elite", tactical: "Elite", discipline: "Elite", determination: "Elite", motivating: "Elite" });
    const dbCoach = buildStaffMemberFromDbCoach(QUICK_COACH_INDEX[0]);
    expect(numCoach.ratings.attackingTactical.score).toBeLessThanOrEqual(100);
    expect(wordCoach.ratings.attackingTactical.score).toBeLessThanOrEqual(100);
    expect(dbCoach.ratings[dbCoach.bestRole].score).toBeLessThanOrEqual(100);

    // 3. Scout JPA/JPP order & Medical staff ages
    const amaral = FM27_BACKROOM_STAFF.find((s) => s.id === "sc_amaral")!;
    expect(amaral.keyBands[0].band).toBe("Outstanding");
    expect(amaral.keyBands[1].band).toBe("Elite");
    const gruiz = FM27_BACKROOM_STAFF.find((s) => s.id === "sc_gruiz")!;
    expect(gruiz.keyBands[0].band).toBe("Outstanding");
    expect(gruiz.keyBands[1].band).toBe("Very Good");
    expect(FM27_BACKROOM_STAFF.find((s) => s.id === "md_hazard")!.age).toBe(43);
    expect(FM27_BACKROOM_STAFF.find((s) => s.id === "md_dellacasa")!.age).toBe(50);
    expect(FM27_BACKROOM_STAFF.find((s) => s.id === "md_marshall")!.age).toBe(46);

    // 4. Zero stale Wonderkids (85), corporate "Back to Workspace", or ghost legends
    const seoGuideSrc = readFileSync(resolve(process.cwd(), "components/fm27/Fm27SeoGuide.tsx"), "utf8");
    const chromeSrc = readFileSync(resolve(process.cwd(), "components/LayoutChrome.tsx"), "utf8");
    const legendsPageSrc = readFileSync(resolve(process.cwd(), "app/fm27-football-legends/page.tsx"), "utf8");
    expect(seoGuideSrc).not.toContain("Wonderkids (85)");
    expect(chromeSrc).not.toContain("Wonderkids (85)");
    expect(chromeSrc).not.toContain("Back to Workspace");
    expect(legendsPageSrc).not.toContain("Henrik Larsson");
    expect(legendsPageSrc).not.toContain("Miroslav Klose");
  });

  it("Phase 8: Pre-panel transitive multi-dimensional monotonicity, a12 best-role parity, and cross-page SSR truth guards", () => {
    // 1. Exact 5D counterexample in defendingTactical across the 7..8 mentalAverage gap must be strictly non-decreasing
    const defTacLow = {
      ...createDefaultSelections(),
      defending: "reasonable" as const,
      tactical: "very-good" as const,
      determination: "reasonable" as const,
      discipline: "competent" as const,
      motivating: "very-good" as const
    };
    const defTacHigh = { ...defTacLow, determination: "competent" as const };
    expect(calculateRating("defendingTactical", defTacHigh).stars).toBeGreaterThanOrEqual(
      calculateRating("defendingTactical", defTacLow).stars
    );

    // 2. All 33 verified 1–20 (a12) coaches & legends match their listed bestRole star rating in 1–20 Numbers mode
    for (const c of CALCULATOR_COACH_INDEX) {
      const nums = {} as Record<AttributeKey, number>;
      ATTR_ORDER_12.forEach((k, idx) => {
        nums[k] = c.a12[idx];
      });
      const exactBest = calcExactNumericCategory(c.bestRole, nums).stars;
      expect(exactBest, `${c.name} bestRole ${c.bestRole} 1–20 stars (${exactBest}) != maxStars (${c.maxStars})`).toBe(
        c.maxStars
      );
    }

    // 3. David Ebberson JPP band matches 17 (Very Good), About lists 11 tools, Privacy discloses all 4 localStorage keys, zero ghost Kyle Macaulay
    const ebberson = FM27_BACKROOM_STAFF.find((s) => s.id === "sc_ebberson")!;
    expect(ebberson.keyBands[1].band).toBe("Very Good");

    const aboutSrc = readFileSync(resolve(process.cwd(), "app/about/page.tsx"), "utf8");
    const privacySrc = readFileSync(resolve(process.cwd(), "app/privacy/page.tsx"), "utf8");
    const hoydGuideSrc = readFileSync(resolve(process.cwd(), "app/fm27-hoyd-youth-intake-scouting-guide/page.tsx"), "utf8");
    const persPageSrc = readFileSync(resolve(process.cwd(), "app/fm27-personality-calculator/page.tsx"), "utf8");

    expect(aboutSrc).toContain("fourteen integrated tools and databases");
    expect(privacySrc).toContain("fmwb_fm27_rec_saved_v1");
    expect(privacySrc).toContain("fmwb_fm27_opt_squad_v1");
    expect(hoydGuideSrc).not.toContain("Kyle Macaulay");
    expect(persPageSrc).toContain("10 – 14 Tem");
  });

  it("Phase 9: Sonnet v2 panel guards — r9 off-role parity, OCR 3-letter & indented lines, 82 free agents sync, URL bookmarkability & AA tokens", () => {
    // 1. Every a12 coach's non-specialist (off-role) r9 entries match calcExactNumericCategory
    const rawToCat = {
      def_tac: "defendingTactical",
      def_tech: "defendingTechnical",
      poss_tac: "possessionTactical",
      poss_tech: "possessionTechnical",
      att_tac: "attackingTactical",
      att_tech: "attackingTechnical",
      gk: "goalkeeping",
      fitness: "fitness",
      set_pieces: "setPieces"
    } as const;
    for (const c of FM27_RAW_PAYLOAD.coaches) {
      if (!Array.isArray(c.a12) || !c.r9) continue;
      const nums = {} as Record<AttributeKey, number>;
      ATTR_ORDER_12.forEach((k, idx) => {
        nums[k] = c.a12![idx];
      });
      for (const [rk, rv] of Object.entries(c.r9) as [keyof typeof rawToCat, number][]) {
        if (c.r && rk in c.r) continue;
        expect(rv, `${c.n} off-role ${rk} r9 (${rv}) != calcExactNumericCategory`).toBe(
          calcExactNumericCategory(rawToCat[rk], nums).stars
        );
      }
    }

    // 2. OCR parser handles indented/bulleted lines and 3-letter integer abbreviations
    const ocrRes = parseCoachOcrText("  • Tactical 17\nAtt 18\nTac 16\nDet 19\nMot 15");
    expect(ocrRes.nums.attacking).toBe(18);
    expect(ocrRes.nums.tactical).toBe(17);
    expect(ocrRes.nums.determination).toBe(19);
    expect(ocrRes.nums.motivating).toBe(15);

    // 3. Recruitment & solver consistency (Katongo + Sam Rak-Sakyi + Data: 27.1-verified Sow/Khaled synced between Free Agents & Wonderkids)
    expect(FM27_FREE_AGENTS.some((f) => f.id === "wk_katongo")).toBe(true);
    expect(FM27_FREE_AGENTS.some((f) => f.id === "wk_raksakyi")).toBe(true);
    const msowWk = FM27_WONDERKIDS.find((w) => w.id === "fa_msow")!;
    expect(msowWk.club).toBe("Free Agent");
    expect(msowWk.scoutNote).toContain("Data: 27.1");
    expect(FM27_FREE_AGENTS.some((f) => f.id === "fa_msow")).toBe(true);
    expect(FM27_FREE_AGENTS.some((f) => f.id === "fa_akhaled")).toBe(true);
    const lvlHeaded = MEDIA_HANDLING_STYLES.find((m) => m.id === "level_headed")!;
    expect(lvlHeaded.hint).toContain("Controversy ≤14");
    const poorHoyd = HOYD_PERSONALITIES.find((h) => h.id === "poor")!;
    expect(poorHoyd.label).not.toContain("Casual");
    expect(poorHoyd.label).not.toContain("Mercenary");

    // 4. URL #hash bookmarkability, pre-paint theme script, unified H1s, AA tokens & zero stale "80" Free Agents counts
    const calcSrc = readFileSync(resolve(process.cwd(), "components/fm27/Fm27CalculatorClient.tsx"), "utf8");
    const optSrc = readFileSync(resolve(process.cwd(), "components/fm27/Fm27OptimizerClient.tsx"), "utf8");
    const backSrc = readFileSync(resolve(process.cwd(), "components/fm27/Fm27BackroomClient.tsx"), "utf8");
    const persSrc = readFileSync(resolve(process.cwd(), "components/fm27/Fm27PersonalityClient.tsx"), "utf8");
    const roleSrc = readFileSync(resolve(process.cwd(), "components/fm27/Fm27PlayerRoleClient.tsx"), "utf8");
    const recSrc = readFileSync(resolve(process.cwd(), "components/fm27/Fm27RecruitmentClient.tsx"), "utf8");
    const layoutSrc = readFileSync(resolve(process.cwd(), "app/layout.tsx"), "utf8");
    const cssSrc = readFileSync(resolve(process.cwd(), "app/fm27-intelligent.css"), "utf8");
    const llmsSrc = readFileSync(resolve(process.cwd(), "public/llms.txt"), "utf8");
    const wkPageSrc = readFileSync(resolve(process.cwd(), "app/fm27-wonderkids/page.tsx"), "utf8");

    expect(calcSrc).not.toContain("Exact 1–20 point formula");
    expect(calcSrc).toContain("sendCurrentToAutoAssign");
    expect(optSrc).toContain("FM27 Auto-Assign Staff");
    expect(optSrc).toContain("importShortlistedCoaches");
    expect(backSrc).toContain("FM27 Staff Hiring Checker");
    for (const s of [calcSrc, backSrc, persSrc, roleSrc, recSrc]) {
      expect(s).toContain("window.history.replaceState");
    }
    expect(layoutSrc).toContain("prePaintPrefsScript");
    expect(cssSrc).toContain("--ink-4: #949494");
    expect(cssSrc).toContain("--accent: #0b7d61");
    expect(llmsSrc).toContain("82 verified players");
    expect(wkPageSrc).toContain("sub-£3.5M bargains");
  });

  it("Phase 10: Vercel Web Analytics is wired in package/layout/privacy and /fm27-best-coaches caps initial SSR table rows", () => {
    const pkg = JSON.parse(readFileSync(resolve(process.cwd(), "package.json"), "utf8"));
    const layoutSrc = readFileSync(resolve(process.cwd(), "app/layout.tsx"), "utf8");
    const privacySrc = readFileSync(resolve(process.cwd(), "app/privacy/page.tsx"), "utf8");
    const coachesSrc = readFileSync(resolve(process.cwd(), "components/fm27/Fm27CoachesClient.tsx"), "utf8");

    expect(pkg.dependencies["@vercel/analytics"]).toBeDefined();
    expect(layoutSrc).toContain("@vercel/analytics");
    expect(layoutSrc).toContain("<Analytics");
    expect(layoutSrc).toContain("NEXT_PUBLIC_CLARITY_ID");
    expect(privacySrc).toContain("Vercel Web Analytics");

    const limitMatch = coachesSrc.match(/INITIAL_VISIBLE_COACHES\s*=\s*(\d+)/);
    expect(limitMatch).not.toBeNull();
    expect(Number(limitMatch![1])).toBeLessThanOrEqual(80);
    expect(coachesSrc).toContain("hasActiveCoachFilter");
    expect(coachesSrc).toContain("Show All {filteredCoaches.length} Coaches");
  });

  it("Phase 11: Teams to Manage (34 clubs) enforces 2026–27 data truth, flag/role validity, budget-strict target filtering & hash sync", () => {
    expect(FM27_SAVE_CLUBS.length).toBe(34);
    expect(new Set(FM27_SAVE_CLUBS.map((c) => c.id)).size).toBe(34);
    expect(FM27_SAVE_CLUBS.some((c) => c.name.includes("Altınordu"))).toBe(false);

    const bucaspor = FM27_SAVE_CLUBS.find((c) => c.id === "cl_bucaspor")!;
    expect(bucaspor.playableOutOfBox).toBe(false);
    expect(bucaspor.league).toBe("TFF 3. Lig");

    const bursaspor = FM27_SAVE_CLUBS.find((c) => c.id === "cl_bursaspor")!;
    expect(buildClubSaveRecommendations(bursaspor).inHouseWonderkids.some((w) => w.name === "Kerem Matışlı")).toBe(true);

    const como = FM27_SAVE_CLUBS.find((c) => c.id === "cl_como")!;
    expect(buildClubSaveRecommendations(como).inHouseWonderkids.some((w) => w.name === "Nico Paz")).toBe(true);

    for (const c of FM27_SAVE_CLUBS) {
      expect(FM27_FLAGS_SVG[c.natCode], `Missing SVG flag for club ${c.name}: ${c.natCode}`).toBeDefined();
      expect(c.budgetM).toBeGreaterThanOrEqual(0);
      expect(c.whyManage.length).toBeGreaterThan(20);
      expect(c.threeYearGoal.length).toBeGreaterThan(15);
      expect(c.day1Priority.length).toBeGreaterThan(15);

      const bundle = buildClubSaveRecommendations(c);
      expect(bundle.tactical.rolePairs.length).toBeGreaterThanOrEqual(2);
      for (const rp of bundle.tactical.rolePairs) {
        expect(rp.ipRole.phase).toBe("ip");
        expect(rp.oopRole.phase).toBe("oop");
      }
      for (const wt of bundle.wonderkidTargets) {
        if (c.budgetM === 0) expect(wt.askMaxM).toBe(0);
        else expect(wt.askMaxM, `${wt.name} exceeds ${c.name} budget`).toBeLessThanOrEqual(c.budgetM);
      }
    }

    const clientSrc = readFileSync(resolve(process.cwd(), "components/fm27/Fm27ClubPlannerClient.tsx"), "utf8");
    const routeSrc = readFileSync(resolve(process.cwd(), "app/fm27-teams-to-manage/page.tsx"), "utf8");
    expect(clientSrc).toContain("window.history.replaceState");
    expect(routeSrc).toContain('"@type": "Dataset"');
    expect(routeSrc).not.toContain("noindex");
  });

  it("Phase 12: Vercel Pro custom event telemetry enforces <=2 flat properties, SSR safety, anti-spam cooldowns & cross-tool wiring", () => {
    // 1. SSR safety in pure Node (window === undefined)
    expect(typeof window).toBe("undefined");
    expect(emitFm27Event("tool_interact", { tool: "calculator", action: "ssr_probe" }, 0)).toBe(false);
    expect(trackToolInteract("calculator", "ssr_probe", 0)).toBe(false);

    // 2. 2-property Vercel Pro enforcement & flat sanitization
    const capped = sanitizeEventProps({ a: "  hello\nworld  ", b: 2, c: true, nul: null });
    expect(Object.keys(capped).length).toBe(2);
    expect(capped).toEqual({ a: "hello world", b: 2 });

    // 3. Pure classifiers
    expect(normalizeButtonActionLabel("Very Good")).toBe("attr_change");
    expect(normalizeButtonActionLabel("17")).toBe("attr_change");
    expect(normalizeButtonActionLabel("Increase Determination")).toBe("attr_change");
    expect(normalizeButtonActionLabel("Show All 321 Coaches")).toBe("Show All Coaches");
    expect(normalizeButtonActionLabel("Fallen Giants (10)")).toBe("Fallen Giants");
    expect(normalizeButtonActionLabel("zone:All 34 Clubs")).toBe("zone:All Clubs");
    expect(normalizeButtonActionLabel("Save to shortlist")).toBeNull();
    expect(normalizeButtonActionLabel("Copy Link")).toBeNull();
    expect(normalizeButtonActionLabel("Hide quick steps")).toBeNull();
    expect(normalizeButtonActionLabel("Dark")).toBe("pref_toggle");
    expect(normalizeButtonActionLabel("Clear search")).toBe("clear_search");
    expect(normalizeButtonActionLabel("Select 1 to 20 value for Concentration")).toBe("attr_change");
    expect(normalizeButtonActionLabel("Player A (67 Meta · ~122 CA)")).toBe("Player A");
    expect(normalizeButtonActionLabel("Player B (50 Meta · ~155 CA)")).toBe("Player B");

    expect(resolveRouteToolId("/fm27-ca-calculator")).toBe("cacalc");
    expect(resolveRouteToolId("/fm27-ca-calculator?pos=st")).toBe("cacalc");
    expect(resolveRouteToolId("/guides")).toBe("guides");
    expect(resolveRouteToolId("/fm27-wonderkid-bargains-pa-brackets-guide")).toBe("wonderkidstudy");
    expect(resolveRouteToolId("/fm27-bosman-expiring-contracts-calendar-guide")).toBe("bosmanstudy");
    expect(resolveRouteToolId("/fm27-day-one-club-rebuild-budgets-guide")).toBe("rebuildstudy");
    expect(resolveRouteToolId("/terms")).toBe("terms");

    expect(classifyFileImportAction("image/*")).toBe("screenshot_ocr");
    expect(classifyFileImportAction(".html,.htm,.txt")).toBe("staff_table_import");
    expect(classifyFileImportAction(".json")).toBe("file_import");

    expect(classifyCopyFormat("https://www.fmworkbench.com/#role=fitness")).toBe("share_url");
    expect(classifyCopyFormat("Line 1\nLine 2")).toBe("export_list");
    expect(classifyCopyFormat("Parma")).toBe("fm_search_name");

    expect(classifyCommandPaletteHref("/fm27-teams-to-manage#club=cl_parma")).toEqual({
      kind: "club",
      target: "cl_parma"
    });
    expect(classifyCommandPaletteHref("/fm27-wonderkids#q=Lamine%20Yamal")).toEqual({
      kind: "wonderkid",
      target: "Lamine Yamal"
    });
    expect(classifyCommandPaletteHref("/fm27-best-free-agents#q=Karim%20Benzema")).toEqual({
      kind: "free_agent",
      target: "Karim Benzema"
    });
    expect(classifyCommandPaletteHref("/fm27-best-hoyd-scouts-physios#q=Per%20Mertesacker")).toEqual({
      kind: "staff",
      target: "Per Mertesacker"
    });
    expect(classifyCommandPaletteHref("/#attrs=18,16&role=fitness&name=Abel%20Ferreira")).toEqual({
      kind: "coach",
      target: "Abel Ferreira"
    });
    expect(classifyCommandPaletteHref("/fm27-role-calculator#pos=st&role=af&phase=ip")).toEqual({
      kind: "role",
      target: "af"
    });
    expect(classifyCommandPaletteHref("/fm27-personality-calculator#pers=model_citizen")).toEqual({
      kind: "personality",
      target: "model_citizen"
    });
    expect(classifyCommandPaletteHref("/fm27-research-lab")).toEqual({
      kind: "tool",
      target: "research"
    });
    expect(classifyCommandPaletteHref("/fm27-ca-calculator")).toEqual({
      kind: "tool",
      target: "cacalc"
    });

    const researchLabSrc = readFileSync(
      resolve(process.cwd(), "components/fm27/Fm27ResearchLabClient.tsx"),
      "utf8"
    );
    expect(researchLabSrc).toContain('trackToolInteract("research", "ai_md_download"');
    expect(researchLabSrc).toContain('trackToolInteract("research", "ai_prompt_copy"');

    const mentoringSimSrc = readFileSync(
      resolve(process.cwd(), "components/fm27/Fm27MentoringSimulator.tsx"),
      "utf8"
    );
    expect(mentoringSimSrc).toContain('name="mentor_personality"');
    expect(mentoringSimSrc).toContain("name={`mentee_${idx + 1}_role`}");

    // 4. End-to-end @vercel/analytics track() dispatch & anti-spam cooldown via temporary window mock
    const emitted: { kind: string; payload: { name: string; data?: Record<string, unknown> } }[] = [];
    const g = globalThis as { window?: unknown };
    const hadWindow = Object.prototype.hasOwnProperty.call(g, "window");
    const prevWindow = g.window;

    try {
      g.window = {
        va: (kind: string, payload: { name: string; data?: Record<string, unknown> }) => {
          emitted.push({ kind, payload });
        }
      };

      // 12 rapid attr_change calls at t=1000..1100 on calculator emit only 1 event
      for (let i = 0; i < 12; i += 1) {
        trackToolInteract("calculator", "attr_change", 10_000, 1000 + i * 10);
      }
      expect(emitted.length).toBe(1);
      expect(emitted[0].payload.name).toBe("tool_interact");
      expect(emitted[0].payload.data).toEqual({ tool: "calculator", action: "attr_change" });

      // Another tool emits independently at t=1050, and calculator re-emits after cooldown at t=12_000
      expect(trackToolInteract("staffcalc", "attr_change", 10_000, 1050)).toBe(true);
      expect(trackToolInteract("calculator", "attr_change", 10_000, 12_000)).toBe(true);
      expect(emitted.length).toBe(3);

      // All domain helpers emit with <= 2 flat properties
      expect(trackClubSelect("Parma", "top5_underdog", "pick", 20_000)).toBe(true);
      expect(trackShortlistSave("coach", 3, 20_000)).toBe(true);
      expect(trackShareCopy("https://www.fmworkbench.com/#role=fitness", "calculator", 20_000)).toBe(true);
      expect(trackCommandPaletteSelect("/fm27-teams-to-manage#club=cl_parma", 20_000)).toBe(true);
      expect(trackCrossToolJump("saves", "rolecalc", 20_000)).toBe(true);
      expect(trackNavSwitch("rail", "/fm27-wonderkids", "calculator", 20_000)).toBe(true);
      // Same-nav / same-tool jump is suppressed
      expect(trackCrossToolJump("saves", "saves", 20_000)).toBe(false);
      expect(trackNavSwitch("rail", "/fm27-wonderkids", "wonderkids", 20_000)).toBe(false);

      expect(emitted.length).toBe(9);
      for (const ev of emitted) {
        expect(ev.kind).toBe("event");
        const keys = Object.keys(ev.payload.data || {});
        expect(keys.length).toBeGreaterThan(0);
        expect(keys.length).toBeLessThanOrEqual(2);
      }

      // Download anchor emits tool_interact(file_download) rather than cross_tool_jump
      const downloadAnchor = {
        closest: (sel: string) => (sel === "a[href]" ? downloadAnchor : null),
        hasAttribute: (attr: string) => attr === "download",
        getAttribute: (attr: string) => (attr === "href" ? "/fm27-ai-comanager.md" : null)
      };
      handleWorkspaceClickCapture(downloadAnchor as unknown as EventTarget, "research");
      expect(emitted.length).toBe(10);
      expect(emitted[9].payload.name).toBe("tool_interact");
      expect(emitted[9].payload.data).toEqual({ tool: "research", action: "file_download" });
    } finally {
      if (!hadWindow) delete g.window;
      else g.window = prevWindow;
    }

    // 5. Source wiring checks across Shell, CommandPalette, ClubPlanner, and Privacy
    const shellSrc = readFileSync(resolve(process.cwd(), "components/fm27/Fm27Shell.tsx"), "utf8");
    const cmdkSrc = readFileSync(resolve(process.cwd(), "components/fm27/Fm27CommandPalette.tsx"), "utf8");
    const clubSrc = readFileSync(resolve(process.cwd(), "components/fm27/Fm27ClubPlannerClient.tsx"), "utf8");
    const privacySrc = readFileSync(resolve(process.cwd(), "app/privacy/page.tsx"), "utf8");

    expect(shellSrc).toContain("handleWorkspaceClickCapture");
    expect(shellSrc).toContain("handleWorkspaceChangeCapture");
    expect(shellSrc).toContain("trackNavSwitch");
    expect(shellSrc).toContain("trackShortlistSave");
    expect(shellSrc).toContain("trackShareCopy");
    expect(cmdkSrc).toContain("trackCommandPaletteSelect");
    expect(clubSrc).toContain("trackClubSelect");
    expect(clubSrc).toContain('data-fm-track="skip"');
    expect(privacySrc.replace(/\s+/g, " ")).toContain("anonymous tool interaction counts");
  });

  it("Phase 13: FM27 Best Tactics (8 blueprints + 16 role conversions) obeys shapeLock constraints, Self-Shell LayoutChrome parity, and zero noindex", () => {
    expect(FM27_TACTICS.length).toBe(8);
    expect(new Set(FM27_TACTICS.map((t) => t.id)).size).toBe(8);
    expect(FM27_LEGACY_ROLE_MAP.length).toBe(16);

    const validClubIds = new Set(FM27_SAVE_CLUBS.map((c) => c.id));
    for (const tac of FM27_TACTICS) {
      expect(tac.slots.length).toBe(11);
      expect(tac.slots.filter((s) => s.pos === "gk").length).toBe(1);
      expect(tac.ipInstructions.length).toBeGreaterThanOrEqual(5);
      expect(tac.oopInstructions.length).toBeGreaterThanOrEqual(5);
      for (const cid of tac.recommendedClubIds) {
        expect(validClubIds.has(cid), `Unknown club ${cid} in ${tac.id}`).toBe(true);
      }

      const posCounts = new Map<string, number>();
      for (const s of tac.slots) {
        posCounts.set(s.pos, (posCounts.get(s.pos) ?? 0) + 1);
      }

      for (const s of tac.slots) {
        expect(s.ipX).toBeGreaterThanOrEqual(4);
        expect(s.ipX).toBeLessThanOrEqual(96);
        expect(s.ipY).toBeGreaterThanOrEqual(4);
        expect(s.ipY).toBeLessThanOrEqual(96);
        expect(s.oopX).toBeGreaterThanOrEqual(4);
        expect(s.oopX).toBeLessThanOrEqual(96);
        expect(s.oopY).toBeGreaterThanOrEqual(4);
        expect(s.oopY).toBeLessThanOrEqual(96);

        const ipRole = resolveTacticRole(s.ipRoleId);
        const oopRole = resolveTacticRole(s.oopRoleId);
        expect(ipRole.phase).toBe("ip");
        expect(oopRole.phase).toBe("oop");
        expect(ipRole.pos).toBe(s.pos);
        expect(oopRole.pos).toBe(s.pos);

        for (const r of [ipRole, oopRole]) {
          if (r.shapeLock === "Back-3") {
            expect(posCounts.get("cb"), `${tac.id} ${r.name} requires 3 CBs`).toBe(3);
          } else if (r.shapeLock === "2 DMs") {
            expect(posCounts.get("dm"), `${tac.id} ${r.name} requires 2 DMs`).toBe(2);
          } else if (r.shapeLock === "2 AMCs") {
            expect(posCounts.get("am"), `${tac.id} ${r.name} requires 2 AMCs`).toBe(2);
          } else if (r.shapeLock === "2 STs") {
            expect(posCounts.get("st"), `${tac.id} ${r.name} requires 2 STs`).toBe(2);
          }
        }
      }

      const clip = formatTacticClipboardSummary(tac);
      expect(clip).toContain(tac.ipShape);
      expect(clip).toContain(tac.oopShape);
    }

    for (const m of FM27_LEGACY_ROLE_MAP) {
      const ipRole = resolveTacticRole(m.ipRoleId);
      const oopRole = resolveTacticRole(m.oopRoleId);
      expect(ipRole.phase).toBe("ip");
      expect(oopRole.phase).toBe("oop");
      expect(ipRole.pos).toBe(m.pos);
      expect(oopRole.pos).toBe(m.pos);
    }

    const chromeSrc = readFileSync(resolve(process.cwd(), "components/LayoutChrome.tsx"), "utf8");
    for (const selfRoute of [
      "\"/\"",
      "\"/fm27-best-coaches\"",
      "\"/fm27-football-legends\"",
      "\"/fm27-best-hoyd-scouts-physios\"",
      "\"/fm27-best-free-agents\"",
      "\"/fm27-wonderkids\"",
      "\"/fm27-teams-to-manage\"",
      "\"/fm27-best-tactics\"",
      "\"/fm27-personality-calculator\"",
      "\"/fm27-staff-optimizer\"",
      "\"/fm27-staff-calculator\"",
      "\"/fm27-role-calculator\"",
      "\"/fm27-research-lab\""
    ]) {
      expect(chromeSrc).toContain(selfRoute);
    }

    const tacticsClientSrc = readFileSync(
      resolve(process.cwd(), "components/fm27/Fm27TacticsClient.tsx"),
      "utf8"
    );
    const tacticsRouteSrc = readFileSync(
      resolve(process.cwd(), "app/fm27-best-tactics/page.tsx"),
      "utf8"
    );
    expect(tacticsClientSrc).toContain("window.history.replaceState");
    expect(tacticsRouteSrc).toContain('"@type": "WebApplication"');
    expect(tacticsRouteSrc).toContain('"@type": "Dataset"');
    expect(tacticsRouteSrc).toContain('"@type": "BreadcrumbList"');
    expect(tacticsRouteSrc).toContain("buildFaqJsonLd");
    expect(tacticsRouteSrc).not.toContain("noindex");
  });

  it("Phase 14: Remediated pitch label lengths, non-colliding IP/OOP spacing, instruction truth, EUR prose localization & role deep-link fixes hold", () => {
    for (const role of FM27_DUAL_ROLES) {
      const compact = shortRoleLabel(role);
      expect(compact.length, `${role.name} -> "${compact}" exceeds 14 chars`).toBeLessThanOrEqual(14);
      expect(compact).not.toContain("…");
    }

    for (const tac of FM27_TACTICS) {
      for (let i = 0; i < tac.slots.length; i += 1) {
        const a = tac.slots[i];
        expect(a.ipX, `${tac.id} ${a.slotCode} ipX`).toBeGreaterThanOrEqual(16);
        expect(a.ipX, `${tac.id} ${a.slotCode} ipX`).toBeLessThanOrEqual(84);
        expect(a.oopX, `${tac.id} ${a.slotCode} oopX`).toBeGreaterThanOrEqual(16);
        expect(a.oopX, `${tac.id} ${a.slotCode} oopX`).toBeLessThanOrEqual(84);
        expect(a.ipY, `${tac.id} ${a.slotCode} ipY`).toBeGreaterThanOrEqual(13);
        expect(a.ipY, `${tac.id} ${a.slotCode} ipY`).toBeLessThanOrEqual(91);
        expect(a.oopY, `${tac.id} ${a.slotCode} oopY`).toBeGreaterThanOrEqual(13);
        expect(a.oopY, `${tac.id} ${a.slotCode} oopY`).toBeLessThanOrEqual(91);

        for (let j = i + 1; j < tac.slots.length; j += 1) {
          const b = tac.slots[j];
          const ipSeparated = Math.abs(a.ipX - b.ipX) >= 22 || Math.abs(a.ipY - b.ipY) >= 9;
          const oopSeparated = Math.abs(a.oopX - b.oopX) >= 22 || Math.abs(a.oopY - b.oopY) >= 9;
          expect(ipSeparated, `${tac.id} IP collision: ${a.slotCode} vs ${b.slotCode}`).toBe(true);
          expect(oopSeparated, `${tac.id} OOP collision: ${a.slotCode} vs ${b.slotCode}`).toBe(true);
        }
      }

      for (const inst of [...tac.ipInstructions, ...tac.oopInstructions]) {
        expect(inst.tile).not.toBe(inst.setting);
        if (inst.tile === "Passing Directness") {
          expect(inst.setting).not.toBe("Balanced");
        }
      }
      expect(tac.weaknessAndFix).not.toContain("Passing Trap");
    }

    // Verified real FM27 rules that must stay intact
    const diamond = FM27_TACTICS.find((t) => t.id === "tac_442_diamond")!;
    expect(diamond.ipInstructions.find((i) => i.tile === "Pass Reception")?.setting).toBe("Balanced");
    const gegenpress = FM27_TACTICS.find((t) => t.id === "tac_4231_gegenpress")!;
    expect(gegenpress.oopInstructions.find((i) => i.tile === "Short Goalkeeper Distribution")?.setting).toBe("Yes");
    const control = FM27_TACTICS.find((t) => t.id === "tac_433_control")!;
    expect(control.ipInstructions.find((i) => i.tile === "Patience")?.setting).toBe("Work Ball Into Box");

    // EUR prose conversion parity
    expect(localizeCurrencyText("£0", "EUR")).toBe("€0");
    expect(localizeCurrencyText("£25.8M", "EUR")).toBe("€30.2M");
    expect(localizeCurrencyText("~£860k", "EUR")).toBe("~€1.01M");
    expect(localizeCurrencyText("£10k–£25k/wk", "EUR")).toBe("€12k–€29k/wk");
    expect(localizeCurrencyText("£20M – £153M", "EUR")).toBe("€23M – €179M");
    expect(localizeCurrencyText("£25.8M", "GBP")).toBe("£25.8M");

    const cmdkSrc = readFileSync(resolve(process.cwd(), "components/fm27/Fm27CommandPalette.tsx"), "utf8");
    const tacticsClientSrc = readFileSync(resolve(process.cwd(), "components/fm27/Fm27TacticsClient.tsx"), "utf8");
    const tacticsRouteSrc2 = readFileSync(resolve(process.cwd(), "app/fm27-best-tactics/page.tsx"), "utf8");
    const clubsRouteSrc = readFileSync(resolve(process.cwd(), "app/fm27-teams-to-manage/page.tsx"), "utf8");
    const clubsClientSrc = readFileSync(resolve(process.cwd(), "components/fm27/Fm27ClubPlannerClient.tsx"), "utf8");

    expect(cmdkSrc).toContain('"79 Roles"');
    expect(cmdkSrc).not.toContain("${FM27_DUAL_ROLES.length} Roles");
    expect(tacticsRouteSrc2).not.toContain("creativecommons.org");
    expect(clubsRouteSrc).not.toContain("creativecommons.org");
    expect(tacticsClientSrc).toContain('viewBox="0 0 100 125"');
    expect(tacticsClientSrc).toContain("activeTactic.id");
    expect(clubsClientSrc).toContain("localizeCurrencyText");
    expect(clubsClientSrc).not.toContain('.replaceAll("£", "€")');
  });
});

describe("Coach A vs Coach B Comparison & Hash Round-Trip (Patch 27.2)", () => {
  const tupleToNums = (a12: number[]) =>
    Object.fromEntries(ATTR_ORDER_12.map((k, idx) => [k, a12[idx]])) as Record<
      AttributeKey,
      number
    >;

  const numsToLevelIdx = (nums: Record<AttributeKey, number>) => {
    const out = {} as Record<AttributeKey, number>;
    for (const k of ATTR_ORDER_12) {
      const idx = attributeLevels.findIndex((l) => nums[k] <= l.maxValue);
      out[k] = idx >= 0 ? idx : attributeLevels.length - 1;
    }
    return out;
  };

  // Verified preset tuples from Fm27CalculatorClient (Pepe & Rodolfo Borrell)
  const pepeNums = tupleToNums([5, 20, 11, 2, 16, 5, 19, 2, 20, 19, 16, 13]);
  const pepeLevels = numsToLevelIdx(pepeNums);
  const borrellNums = tupleToNums([16, 13, 10, 5, 13, 10, 13, 19, 13, 16, 16, 13]);
  const borrellLevels = numsToLevelIdx(borrellNums);

  it("evaluates Pepe vs Rodolfo Borrell deterministically in both nums and words modes", () => {
    for (const scale of ["nums", "words"] as const) {
      const cmp = compareTwoCoachProfiles(
        { name: "Pepe", scale, nums: pepeNums, levels: pepeLevels },
        { name: "Rodolfo Borrell", scale, nums: borrellNums, levels: borrellLevels }
      );

      expect(cmp.rows).toHaveLength(9);
      expect(cmp.aWins + cmp.bWins + cmp.ties).toBe(9);
      expect(cmp.byId.defendingTactical.winner).toBe("A");
      expect(cmp.byId.defendingTactical.deltaStars).toBeGreaterThan(0);
      expect(cmp.byId.attackingTechnical.winner).toBe("B");
      expect(cmp.byId.attackingTechnical.deltaStars).toBeLessThan(0);
      expect(cmp.bestSplitPair.roleA).not.toBe(cmp.bestSplitPair.roleB);
      expect(cmp.bestSplitPair.roleA).toBe("defendingTactical");
      expect(cmp.bestSplitPair.roleB).toBe("attackingTechnical");
      expect(cmp.bestSplitPair.combinedStars).toBeCloseTo(
        cmp.byId[cmp.bestSplitPair.roleA].starsA +
          cmp.byId[cmp.bestSplitPair.roleB].starsB,
        1
      );
    }
  });

  it("reports 9 ties and zero deltas for identical coach profiles", () => {
    const cmp = compareTwoCoachProfiles(
      { name: "Coach A", scale: "nums", nums: pepeNums, levels: pepeLevels },
      { name: "Coach B", scale: "nums", nums: pepeNums, levels: pepeLevels }
    );

    expect(cmp.ties).toBe(9);
    expect(cmp.aWins).toBe(0);
    expect(cmp.bWins).toBe(0);
    for (const row of cmp.rows) {
      expect(row.winner).toBe("tie");
      expect(row.deltaStars).toBe(0);
    }
  });

  it("round-trips single-coach and comparison URL hashes safely", () => {
    const singleHash = buildCoachCalculatorHash({
      scale: "nums",
      role: "defendingTactical",
      numsA: pepeNums,
      levelsA: pepeLevels,
      nameA: "Pepe",
      compareMode: false
    });
    const parsedSingle = parseCoachCalculatorHash(singleHash);
    expect(parsedSingle).not.toBeNull();
    expect(parsedSingle?.compareMode).toBe(false);
    expect(parsedSingle?.attrsB).toBeNull();
    expect(parsedSingle?.nameA).toBe("Pepe");
    expect(parsedSingle?.role).toBe("defendingTactical");
    expect(parsedSingle?.scale).toBe("nums");
    expect(parsedSingle?.attrsA).toEqual([5, 20, 11, 2, 16, 5, 19, 2, 20, 19, 16, 13]);

    const compareHash = buildCoachCalculatorHash({
      scale: "nums",
      role: "attackingTechnical",
      numsA: pepeNums,
      levelsA: pepeLevels,
      nameA: "Pepe",
      compareMode: true,
      numsB: borrellNums,
      levelsB: borrellLevels,
      nameB: "Rodolfo Borrell"
    });
    const parsedCompare = parseCoachCalculatorHash(compareHash);
    expect(parsedCompare).not.toBeNull();
    expect(parsedCompare?.compareMode).toBe(true);
    expect(parsedCompare?.nameA).toBe("Pepe");
    expect(parsedCompare?.nameB).toBe("Rodolfo Borrell");
    expect(parsedCompare?.attrsB).toEqual([16, 13, 10, 5, 13, 10, 13, 19, 13, 16, 16, 13]);

    // Rejects malformed hashes safely without throwing
    expect(parseCoachCalculatorHash("")).toBeNull();
    expect(parseCoachCalculatorHash("#attrs=1,2,3")).toBeNull();
    expect(parseCoachCalculatorHash("#attrs=25,20,11,2,16,5,19,2,20,19,16,13")).toBeNull();

    // Malformed b_attrs falls back to single-coach mode
    const badB = parseCoachCalculatorHash(
      "#attrs=5,20,11,2,16,5,19,2,20,19,16,13&b_attrs=99,1,2&role=fitness"
    );
    expect(badB?.compareMode).toBe(false);
    expect(badB?.attrsB).toBeNull();
    expect(badB?.role).toBe("fitness");
  });
});

describe("Phase 2: Backroom Candidate A vs B & Patch 27.2 Training Verification", () => {
  const mkNums = (overrides: Partial<Record<BackroomAttrKey, number>>): Record<BackroomAttrKey, number> => ({
    jpa: 13,
    jpp: 13,
    adaptability: 13,
    wwy: 13,
    physiotherapy: 13,
    sportsScience: 13,
    analyzingData: 13,
    peopleManagement: 13,
    tacticalKnowledge: 13,
    determination: 13,
    motivating: 13,
    ...overrides
  });

  const toLevels = (nums: Record<BackroomAttrKey, number>): Record<BackroomAttrKey, number> => {
    const out = {} as Record<BackroomAttrKey, number>;
    for (const k of Object.keys(BACKROOM_ATTR_LABELS) as BackroomAttrKey[]) {
      const idx = attributeLevels.findIndex((l) => nums[k] <= l.maxValue);
      out[k] = idx >= 0 ? idx : 7;
    }
    return out;
  };

  it("flips Scout winner between domestic and foreign assignments based on Adaptability", () => {
    const numsA = mkNums({ jpa: 18, jpp: 18, adaptability: 8 });
    const numsB = mkNums({ jpa: 15, jpp: 15, adaptability: 19 });
    const candA = {
      name: "Domestic Specialist",
      scale: "nums" as const,
      nums: numsA,
      levels: toLevels(numsA),
      hoydPers: "model_citizen" as const,
      hoydFormationMatch: true
    };
    const candB = {
      name: "Roaming Scout",
      scale: "nums" as const,
      nums: numsB,
      levels: toLevels(numsB),
      hoydPers: "model_citizen" as const,
      hoydFormationMatch: true
    };

    const domestic = compareTwoBackroomCandidates(candA, candB, "domestic", "performance");
    expect(domestic.byRole.scout.winner).toBe("A");

    const foreign = compareTwoBackroomCandidates(candA, candB, "foreign", "performance");
    expect(foreign.byRole.scout.winner).toBe("B");
  });

  it("penalizes Elite stats with poor HoYD personality trap beneath Very Good Model Citizen", () => {
    const numsA = mkNums({ wwy: 20, jpp: 20, jpa: 20 });
    const numsB = mkNums({ wwy: 16, jpp: 16, jpa: 16 });
    const res = compareTwoBackroomCandidates(
      {
        name: "Trap HoYD",
        scale: "nums",
        nums: numsA,
        levels: toLevels(numsA),
        hoydPers: "poor",
        hoydFormationMatch: true
      },
      {
        name: "Safe HoYD",
        scale: "nums",
        nums: numsB,
        levels: toLevels(numsB),
        hoydPers: "model_citizen",
        hoydFormationMatch: true
      }
    );

    expect(res.byRole.hoyd.winner).toBe("B");
    expect(res.byRole.hoyd.evalA.verdict).toBe("Avoid — HoYD Personality Trap");
    expect(res.byRole.hoyd.reasonLine).toContain("negative HoYD personality");

    const bothTraps = compareTwoBackroomCandidates(
      { name: "Trap A", scale: "nums", nums: numsA, levels: toLevels(numsA), hoydPers: "poor", hoydFormationMatch: true },
      { name: "Trap B", scale: "nums", nums: numsB, levels: toLevels(numsB), hoydPers: "poor", hoydFormationMatch: true }
    );
    expect(bothTraps.byRole.hoyd.winner).toBe("tie");
    expect(bothTraps.byRole.hoyd.reasonLine).toContain("avoid both");
  });

  it("breaks Key-stat ties using secondary tie-breakers and ties on identical profiles", () => {
    const numsA = mkNums({ physiotherapy: 19, peopleManagement: 18, determination: 16 });
    const numsB = mkNums({ physiotherapy: 19, peopleManagement: 12, determination: 12 });
    const tiedKey = compareTwoBackroomCandidates(
      { name: "Physio A", scale: "nums", nums: numsA, levels: toLevels(numsA), hoydPers: "professional", hoydFormationMatch: true },
      { name: "Physio B", scale: "nums", nums: numsB, levels: toLevels(numsB), hoydPers: "professional", hoydFormationMatch: true }
    );
    expect(tiedKey.byRole.physio.winner).toBe("A");
    expect(tiedKey.byRole.physio.reasonLine).toContain("tie-breaker");

    const identical = compareTwoBackroomCandidates(
      { name: "A", scale: "words", nums: numsA, levels: toLevels(numsA), hoydPers: "professional", hoydFormationMatch: true },
      { name: "B", scale: "words", nums: numsA, levels: toLevels(numsA), hoydPers: "professional", hoydFormationMatch: true }
    );
    expect(identical.ties).toBe(6);
    expect(identical.aWins).toBe(0);
    expect(identical.bWins).toBe(0);
  });

  it("replaces legacy FM24 Match Practice text with verified FM27 Patch 27.2 session groups", () => {
    const labSrc = readFileSync(
      resolve(process.cwd(), "components/fm27/Fm27ResearchLabClient.tsx"),
      "utf8"
    );
    expect(labSrc).not.toContain("Match Practice");
    expect(labSrc).toContain("Patch 27.2");
    for (const sessionName of [
      "In Possession Shape",
      "Press Avoidance",
      "Individual Development",
      "Light Conditioning",
      "Team Bonding"
    ]) {
      expect(labSrc).toContain(sessionName);
    }
  });
});
