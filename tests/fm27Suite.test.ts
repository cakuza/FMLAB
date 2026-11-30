import { describe, expect, it } from "vitest";
import { readFileSync } from "fs";
import { resolve } from "path";
import {
  parseYouthIntakeHtmlOrTsv,
  SAMPLE_YOUTH_INTAKE_TSV,
  solvePersonalityAndMedia
} from "@/lib/fm27PersonalitySolver";
import {
  buildImportedStaffMember,
  parseCoachOcrText,
  parseFmStaffHtmlOrTsv,
  QUICK_COACH_INDEX,
  SAMPLE_CLUB_HTML_TSV,
  solveOptimalStaffAssignments
} from "@/lib/fm27StaffOptimizer";
import {
  BACKROOM_ATTR_LABELS,
  type BackroomAttrKey,
  evaluateAllBackroomRoles,
  parseBackroomOcrText
} from "@/lib/fm27BackroomRoles";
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

describe("FM27 Suite (Phases 1–5) Deterministic Contract Tests", () => {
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

  it("Phase 1: Model Citizen enforces 15+ Pro/Loy/Spo/Tem and 14+ Det/Pre", () => {
    const res = solvePersonalityAndMedia({
      personalityId: "model_citizen",
      mediaStyles: [],
      age23Plus: true,
      isNewgen: false
    });
    expect(res.valid).toBe(true);
    expect(res.ranges.professionalism).toEqual([15, 20]);
    expect(res.ranges.loyalty).toEqual([15, 20]);
    expect(res.ranges.temperament).toEqual([15, 20]);
    expect(res.ranges.determination).toEqual([14, 20]);
    expect(res.devTier).toBe("Elite Rocket");
    expect(res.mentorVerdict).toBe("Ideal Mentor");

    // Under-23 players cannot mentor in FM — must not be labeled Ideal Mentor!
    const u23 = solvePersonalityAndMedia({
      personalityId: "model_citizen",
      mediaStyles: [],
      age23Plus: false,
      isNewgen: true
    });
    expect(u23.mentorVerdict).toBe("Self-Starter (Future Mentor)");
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

  it("Phase 1: Batch Youth Intake decoder sorts regens by hidden Professionalism floor", () => {
    const intake = parseYouthIntakeHtmlOrTsv(SAMPLE_YOUTH_INTAKE_TSV);
    expect(intake.error).toBeUndefined();
    expect(intake.rows.length).toBe(5);
    expect(intake.rows[0].proRange[0]).toBeGreaterThanOrEqual(15);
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

  it("Phase 2: 413-Coach Quick Search index deduplicates and strips accents", () => {
    expect(QUICK_COACH_INDEX.length).toBeGreaterThan(380);
    const hafelinger = QUICK_COACH_INDEX.find((c) => c.normName.includes("hafelinger"));
    expect(hafelinger).toBeDefined();
    expect(hafelinger?.maxStars).toBe(5.0);
  });

  it("Phase 2: Optimizer auto-excludes U21 staff, enforces GK/Fitness role locks, and filters owned Free Agents", () => {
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
    const filled = opt.slots.filter((s) => s.assignedCoach !== null);
    expect(filled.length).toBe(8);

    // GK Coach only assigned to Goalkeeping, Fitness Coach only to Fitness
    const gkSlot = opt.slots.find((s) => s.categoryId === "goalkeeping");
    const fitSlot = opt.slots.find((s) => s.categoryId === "fitness");
    expect(gkSlot?.assignedCoach?.job).toBe("GK Coach");
    expect(fitSlot?.assignedCoach?.job).toBe("Fitness Coach");

    // Rodolfo Borrell is already in SAMPLE_CLUB_HTML_TSV, so never recommended as Free Agent
    const allRecNames = opt.slots.flatMap((s) => s.recommendedFreeAgents.map((f) => f.name));
    expect(allRecNames).not.toContain("Rodolfo Borrell");

    // Two Fitness Coaches cannot steal non-Fitness slots when enforceJobLocks is true
    const fit1 = buildImportedStaffMember("f1", "Fit One", "Fitness Coach", { fitness: 20, attacking: 20, technical: 20, discipline: 20, determination: 20, motivating: 20 });
    const fit2 = buildImportedStaffMember("f2", "Fit Two", "Fitness Coach", { fitness: 19, attacking: 19, technical: 19, discipline: 19, determination: 19, motivating: 19 });
    const locked = solveOptimalStaffAssignments([fit1, fit2], { enforceJobLocks: true });
    expect(locked.slots.filter((s) => s.assignedCoach !== null).length).toBe(1);
    expect(locked.slots.find((s) => s.categoryId === "fitness")?.assignedCoach).not.toBeNull();
  });

  it("Phase 3: Backroom Staff Calculator supports Domestic vs Foreign Scout Adaptability & OCR", () => {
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
    expect(domesticScout.keyAvg).toBeGreaterThan(foreignScout.keyAvg);
    expect(domesticScout.verdict).toBe("World-Class Hire");
    expect(foreignScout.activeKeyKeys).toContain("adaptability");
    expect(domesticScout.activeKeyKeys).not.toContain("adaptability");

    const ocr = parseBackroomOcrText("Judging Player Potential Outstanding\nPhysiotherapy Elite");
    expect(ocr.matchedCount).toBe(2);
    expect(ocr.levels.jpp).toBe(6);
    expect(ocr.levels.physiotherapy).toBe(7);

    const hoydMatch = evaluateAllBackroomRoles(nums, "nums", lvls, "model_citizen", "foreign", true).find(
      (e) => e.role.id === "hoyd"
    )!;
    const hoydMismatch = evaluateAllBackroomRoles(nums, "nums", lvls, "model_citizen", "foreign", false).find(
      (e) => e.role.id === "hoyd"
    )!;
    expect(hoydMatch.keyAvg).toBeGreaterThan(hoydMismatch.keyAvg);
    const hoydTrap = evaluateAllBackroomRoles(nums, "nums", lvls, "poor", "foreign", true).find(
      (e) => e.role.id === "hoyd"
    )!;
    expect(hoydTrap.verdict).toBe("Avoid — HoYD Personality Trap");

    // Accuracy Check: 20 Physiotherapy Physio with average (10) mentals must still be World-Class Hire!
    const physioNums = { ...nums, physiotherapy: 20, sportsScience: 10, determination: 10, motivating: 10, authority: 10 };
    const physioEval = evaluateAllBackroomRoles(physioNums, "nums", lvls, "balanced", "foreign", true).find(
      (e) => e.role.id === "physio"
    )!;
    expect(physioEval.verdict).toBe("World-Class Hire");
    expect(physioEval.activeKeyKeys).toEqual(["physiotherapy"]);
  });

  it("Phase 5: Dual-Phase Role Calculator uses A–Z order, Words/HTML import, and Cross-Position Retrain Finder", () => {
    // Strict alphabetical Technical order starting with Corners, and exact 36 stats for both Outfield and GK!
    expect(OUTFIELD_TECH_KEYS[0]).toBe("corners");
    expect(OUTFIELD_TECH_KEYS[OUTFIELD_TECH_KEYS.length - 1]).toBe("technique");
    expect(OUTFIELD_TECH_KEYS.length + MENTAL_PLAYER_KEYS.length + PHYSICAL_PLAYER_KEYS.length).toBe(36);
    expect(GK_TECH_KEYS.length + MENTAL_PLAYER_KEYS.length + PHYSICAL_PLAYER_KEYS.length).toBe(36);
    expect(GK_TECH_KEYS).toContain("punching");
    expect(GK_TECH_KEYS).toContain("rushingOut");

    const attrs = {} as Record<PlayerAttrKey, number>;
    (Object.keys(PLAYER_ATTR_LABELS) as PlayerAttrKey[]).forEach((k) => {
      attrs[k] = 12;
    });
    attrs.dribbling = 19;
    attrs.acceleration = 19;
    attrs.pace = 19;
    attrs.agility = 18;
    attrs.crossing = 17;

    const { ipRanked, oopRanked } = scorePlayerRoles("w", attrs, false);
    expect(FM27_DUAL_ROLES.length).toBeGreaterThanOrEqual(79);
    expect(ipRanked.length).toBe(6);
    expect(oopRanked.length).toBe(7);

    const across = scoreBestAcrossAllPositions(attrs, false);
    expect(across.length).toBe(7);
    expect(across[0].synergy).toBeGreaterThanOrEqual(across[6].synergy);

    const wordImport = parsePastedPlayerAttributes("Dribbling Elite\nPace Outstanding\nFirst Touch Very Good");
    expect(wordImport.matched).toBe(3);
    expect(wordImport.levelsPatch.dribbling).toBe(7);
    expect(wordImport.levelsPatch.pace).toBe(6);

    const multiPlayers = parseSquadHtmlPlayers(
      "Name\tDri\tPac\tAcc\tFin\nKenan Yildiz\t17\t17\t18\t15\nArda Guler\t18\t14\t15\t15"
    );
    expect(multiPlayers.length).toBe(2);
    expect(multiPlayers[0].name).toBe("Kenan Yildiz");
    expect(multiPlayers[1].patch.dribbling).toBe(18);
  });

  it("SEO & Structured Data: all 5 new FM27 tool pages emit WebApplication, BreadcrumbList & synced FAQPage JSON-LD", () => {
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
    }
  });
});
