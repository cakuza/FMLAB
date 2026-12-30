import { describe, expect, it } from "vitest";
import { attributeLevels, type AttributeKey, type AttributeLevelId } from "@/lib/attributeLevels";
import { calculateRating } from "@/lib/ratingFormula";
import { trainingCategories } from "@/lib/trainingCategories";
import { parseYouthIntakeHtmlOrTsv, solvePersonalityAndMedia } from "@/lib/fm27PersonalitySolver";
import {
  buildImportedStaffMember,
  CALCULATOR_COACH_INDEX,
  classifyStaffJobEligibility,
  parseCoachOcrText,
  parseFmStaffHtmlOrTsv,
  QUICK_COACH_INDEX,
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
  parsePastedPlayerAttributes,
  parseSquadHtmlPlayers,
  PLAYER_ATTR_LABELS,
  type PlayerAttrKey,
  scoreBestAcrossAllPositions,
  scorePlayerRoles
} from "@/lib/fm27PlayerRoles";
import { FM27_RAW_PAYLOAD } from "@/lib/fm27StaffData";

function mkBackroom(val: number, lvl: number) {
  const nums = {} as Record<BackroomAttrKey, number>;
  const lvls = {} as Record<BackroomAttrKey, number>;
  (Object.keys(BACKROOM_ATTR_LABELS) as BackroomAttrKey[]).forEach((k) => {
    nums[k] = val;
    lvls[k] = lvl;
  });
  return { nums, lvls };
}

function mkPlayer(val: number) {
  const p = {} as Record<PlayerAttrKey, number>;
  (Object.keys(PLAYER_ATTR_LABELS) as PlayerAttrKey[]).forEach((k) => {
    p[k] = val;
  });
  return p;
}

describe("50 Golden FM27 Game-Truth Scenarios", () => {
  // ── 1–10: PERSONALITY + MEDIA HANDLING SOLVER ──
  it("01. Model Citizen U23 + Reserved -> High-Pro U23 (not Ideal Mentor yet)", () => {
    const r = solvePersonalityAndMedia({ personalityId: "model_citizen", mediaStyles: ["reserved"], age23Plus: false, isNewgen: true });
    expect(r.valid).toBe(true);
    expect(r.ranges.professionalism).toEqual([15, 20]);
    expect(r.mentorVerdict).toBe("High-Pro U23 (Future Mentor)");
  });

  it("02. Model Citizen 23+ with unknown Media Style -> Strong Mentor (Check Media Style)", () => {
    const r = solvePersonalityAndMedia({ personalityId: "model_citizen", mediaStyles: [], age23Plus: true, isNewgen: false });
    expect(r.mentorVerdict).toBe("Strong Mentor (Check Media Style)");
  });

  it("03. Model Citizen 23+ + Level-headed -> Ideal Mentor (while Media-friendly is shadowed by Loyalty 15+)", () => {
    const r = solvePersonalityAndMedia({ personalityId: "model_citizen", mediaStyles: ["level_headed"], age23Plus: true, isNewgen: false });
    expect(r.valid).toBe(true);
    expect(r.ranges.controversy[1]).toBeLessThanOrEqual(14);
    expect(r.mentorVerdict).toBe("Ideal Mentor");

    const shadowed = solvePersonalityAndMedia({ personalityId: "model_citizen", mediaStyles: ["media_friendly"], age23Plus: true, isNewgen: false });
    expect(shadowed.valid).toBe(false);
  });

  it("04. Model Citizen 23+ + Outspoken -> Keep Out of Mentoring (Controversy 15–20)", () => {
    const r = solvePersonalityAndMedia({ personalityId: "model_citizen", mediaStyles: ["outspoken"], age23Plus: true, isNewgen: false });
    expect(r.ranges.controversy).toEqual([15, 20]);
    expect(r.mentorVerdict).toBe("Keep Out of Mentoring");
  });

  it("05. Model Professional 23+ -> Exact 20 Professionalism", () => {
    const r = solvePersonalityAndMedia({ personalityId: "model_professional", mediaStyles: [], age23Plus: true, isNewgen: false });
    expect(r.ranges.professionalism).toEqual([20, 20]);
    expect(r.ranges.temperament).toEqual([10, 20]);
  });

  it("06. Professional 23+ caps Pro at 18–19 (20 would be Model Pro), while U23 allows 18–20", () => {
    const older = solvePersonalityAndMedia({ personalityId: "professional", mediaStyles: [], age23Plus: true, isNewgen: false });
    const younger = solvePersonalityAndMedia({ personalityId: "professional", mediaStyles: [], age23Plus: false, isNewgen: true });
    expect(older.ranges.professionalism).toEqual([18, 19]);
    expect(younger.ranges.professionalism).toEqual([18, 20]);
  });

  it("07. Perfectionist + Volatile -> Valid & narrows Temperament to 3–6", () => {
    const r = solvePersonalityAndMedia({ personalityId: "perfectionist", mediaStyles: ["volatile"], age23Plus: false, isNewgen: true });
    expect(r.valid).toBe(true);
    expect(r.ranges.temperament).toEqual([3, 6]);
    expect(r.ranges.professionalism[0]).toBeGreaterThanOrEqual(14);
  });

  it("08. Perfectionist + Unflappable -> Impossible combination detected cleanly", () => {
    const r = solvePersonalityAndMedia({ personalityId: "perfectionist", mediaStyles: ["unflappable"], age23Plus: false, isNewgen: true });
    expect(r.valid).toBe(false);
    expect(r.conflictReason?.length).toBeGreaterThan(10);
  });

  it("09. Fickle (Regen) + Evasive -> Loyalty 4–6, Ambition 16–20, Professionalism >= 15", () => {
    const r = solvePersonalityAndMedia({ personalityId: "fickle", mediaStyles: ["evasive"], age23Plus: false, isNewgen: true });
    expect(r.valid).toBe(true);
    expect(r.ranges.loyalty).toEqual([4, 6]);
    expect(r.ranges.ambition).toEqual([16, 20]);
    expect(r.ranges.professionalism[0]).toBeGreaterThanOrEqual(15);
  });

  it("10. Driven + Evasive -> Determination 20 (or high floor) + Professionalism 15+", () => {
    const r = solvePersonalityAndMedia({ personalityId: "driven", mediaStyles: ["evasive"], age23Plus: false, isNewgen: true });
    expect(r.valid).toBe(true);
    expect(r.ranges.determination[0]).toBeGreaterThanOrEqual(18);
    expect(r.ranges.professionalism[0]).toBeGreaterThanOrEqual(15);
  });

  // ── 11–20: AUTO-ASSIGN STAFF OPTIMIZER ──
  it("11. Head Physiotherapist with all 20s is excluded from senior training", () => {
    const physio = buildImportedStaffMember("p1", "Dr. Kaya", "Head Physiotherapist", { attacking: 20, fitness: 20, discipline: 20, determination: 20, motivating: 20 });
    const opt = solveOptimalStaffAssignments([physio], { seniorOnly: true, enforceJobLocks: true, includeAssMan: true });
    expect(opt.excludedYouthOrNonCoaches.length).toBe(1);
    expect(opt.slots.every((s) => s.assignedCoach === null)).toBe(true);
  });

  it("12. U19, U21 & Reserve Coaches are excluded when seniorOnly is true", () => {
    expect(classifyStaffJobEligibility("U19 Coach").isYouthOrNonCoach).toBe(true);
    expect(classifyStaffJobEligibility("U21 Assistant Manager").isYouthOrNonCoach).toBe(true);
    expect(classifyStaffJobEligibility("Reserve Coach").isYouthOrNonCoach).toBe(true);
  });

  it("13. Chief Scout, Recruitment Analyst, Sports Scientist & Loan Manager are excluded", () => {
    for (const job of ["Chief Scout", "Recruitment Analyst", "Sports Scientist", "Loan Manager"]) {
      expect(classifyStaffJobEligibility(job).isYouthOrNonCoach).toBe(true);
    }
  });

  it("14. GK Coach contract lock restricts coach strictly to Goalkeeping", () => {
    const gk = buildImportedStaffMember("gk1", "GK Ace", "GK Coach", { attacking: 20, technical: 20, goalkeeping: 18, discipline: 18, determination: 18, motivating: 18 });
    const opt = solveOptimalStaffAssignments([gk], { enforceJobLocks: true });
    expect(opt.slots.find((s) => s.categoryId === "goalkeeping")?.assignedCoach?.name).toBe("GK Ace");
    expect(opt.slots.filter((s) => s.assignedCoach !== null).length).toBe(1);
  });

  it("15. Fitness Coach contract lock restricts coach strictly to Fitness", () => {
    const fit = buildImportedStaffMember("f1", "Fit Ace", "Fitness Coach", { defending: 20, tactical: 20, fitness: 18, discipline: 18, determination: 18, motivating: 18 });
    const opt = solveOptimalStaffAssignments([fit], { enforceJobLocks: true });
    expect(opt.slots.find((s) => s.categoryId === "fitness")?.assignedCoach?.name).toBe("Fit Ace");
    expect(opt.slots.filter((s) => s.assignedCoach !== null).length).toBe(1);
  });

  it("16. Set Piece Coach contract lock restricts coach strictly to Set Pieces", () => {
    const sp = buildImportedStaffMember("sp1", "SP Ace", "Set Piece Coach", { attacking: 20, setPieces: 19, tacticalKnowledge: 19, discipline: 18, determination: 18, motivating: 18 });
    const opt = solveOptimalStaffAssignments([sp], { enforceJobLocks: true });
    expect(opt.slots.find((s) => s.categoryId === "setPieces")?.assignedCoach?.name).toBe("SP Ace");
    expect(opt.slots.filter((s) => s.assignedCoach !== null).length).toBe(1);
  });

  it("17. Two GK Coaches -> stronger leads Goalkeeping, second goes to unassignedCoaches", () => {
    const gk1 = buildImportedStaffMember("g1", "Starter GK Coach", "GK Coach", { goalkeeping: 20, discipline: 20, determination: 20, motivating: 20 });
    const gk2 = buildImportedStaffMember("g2", "Backup GK Coach", "GK Coach", { goalkeeping: 17, discipline: 17, determination: 17, motivating: 17 });
    const opt = solveOptimalStaffAssignments([gk2, gk1], { enforceJobLocks: true });
    expect(opt.slots.find((s) => s.categoryId === "goalkeeping")?.assignedCoach?.name).toBe("Starter GK Coach");
    expect(opt.unassignedCoaches.map((c) => c.name)).toContain("Backup GK Coach");
  });

  it("18. Unchecking includeAssMan excludes Assistant Manager & Manager", () => {
    const am = buildImportedStaffMember("am1", "My AssMan", "Assistant Manager", { attacking: 20, technical: 20, discipline: 20, determination: 20, motivating: 20 });
    const opt = solveOptimalStaffAssignments([am], { includeAssMan: false });
    expect(opt.slots.every((s) => s.assignedCoach === null)).toBe(true);
  });

  it("19. Free-Agent upgrade suggestions never recommend a coach already in the squad", () => {
    const pepeEntry = QUICK_COACH_INDEX.find((c) => c.normName === "pepe")!;
    const pepeStaff = buildImportedStaffMember("pepe", pepeEntry.name, "Coach", { defending: 12, tactical: 12 });
    const opt = solveOptimalStaffAssignments([pepeStaff], { enforceJobLocks: true });
    const recNames = opt.slots.flatMap((s) => s.recommendedFreeAgents.map((f) => f.name));
    expect(recNames).not.toContain("Pepe");
  });

  it("20. Empty coach list returns 0.00 averageStars and 9 weak slots safely", () => {
    const opt = solveOptimalStaffAssignments([], {});
    expect(opt.averageStars).toBe(0);
    expect(opt.weakSlotCount).toBe(9);
  });

  // ── 21–30: BACKROOM STAFF HIRING CHECKER ──
  it("21. Foreign Scout with JPA=20, JPP=20, Adaptability=4 -> Avoid", () => {
    const { nums, lvls } = mkBackroom(20, 7);
    nums.adaptability = 4;
    const sc = evaluateAllBackroomRoles(nums, "nums", lvls, "model_citizen", "foreign").find((r) => r.role.id === "scout")!;
    expect(sc.verdict).toBe("Avoid — Weak Key Stats");
  });

  it("22. Domestic Scout with JPA=20, JPP=20, Adaptability=4 -> World-Class Hire", () => {
    const { nums, lvls } = mkBackroom(20, 7);
    nums.adaptability = 4;
    const sc = evaluateAllBackroomRoles(nums, "nums", lvls, "model_citizen", "domestic").find((r) => r.role.id === "scout")!;
    expect(sc.verdict).toBe("World-Class Hire");
  });

  it("23. Physio with Physiotherapy=20 and 1s on tie-breakers -> World-Class Hire", () => {
    const { nums, lvls } = mkBackroom(1, 0);
    nums.physiotherapy = 20;
    const ph = evaluateAllBackroomRoles(nums, "nums", lvls).find((r) => r.role.id === "physio")!;
    expect(ph.verdict).toBe("World-Class Hire");
  });

  it("24. Sports Scientist has Sports Science as sole Key stat and zero Fitness stat", () => {
    const { nums, lvls } = mkBackroom(1, 0);
    nums.sportsScience = 18;
    const ss = evaluateAllBackroomRoles(nums, "nums", lvls).find((r) => r.role.id === "scientist")!;
    expect(ss.verdict).toBe("World-Class Hire");
    expect("fitness" in BACKROOM_ATTR_LABELS).toBe(false);
  });

  it("25. HoYD with 20s on stats + poor personality -> Avoid — HoYD Personality Trap", () => {
    const { nums, lvls } = mkBackroom(20, 7);
    const hoyd = evaluateAllBackroomRoles(nums, "nums", lvls, "poor").find((r) => r.role.id === "hoyd")!;
    expect(hoyd.verdict).toBe("Avoid — HoYD Personality Trap");
  });

  it("26. HoYD formation mismatch surfaces formation warning in summaryLine or actionTip", () => {
    const { nums, lvls } = mkBackroom(19, 6);
    const hoyd = evaluateAllBackroomRoles(nums, "nums", lvls, "model_citizen", "foreign", false).find((r) => r.role.id === "hoyd")!;
    expect(`${hoyd.summaryLine} ${hoyd.actionTip}`.toLowerCase()).toContain("formation");
  });

  it("27. Performance Analyst with Analysing Data=19, Tac Know=18, JPA=3 -> World-Class Hire", () => {
    const { nums, lvls } = mkBackroom(19, 6);
    nums.jpa = 3;
    const an = evaluateAllBackroomRoles(nums, "nums", lvls, "model_citizen", "foreign", true, "performance").find((r) => r.role.id === "analyst")!;
    expect(an.verdict).toBe("World-Class Hire");
  });

  it("28. Recruitment Analyst with Analysing Data=19, Tac Know=18, JPA=3 -> Avoid", () => {
    const { nums, lvls } = mkBackroom(19, 6);
    nums.jpa = 3;
    const an = evaluateAllBackroomRoles(nums, "nums", lvls, "model_citizen", "foreign", true, "recruitment").find((r) => r.role.id === "analyst")!;
    expect(an.verdict).toBe("Avoid — Weak Key Stats");
  });

  it("29. Loan Manager requires all 4 Key stats >= 15 for Strong First-Team Staff", () => {
    const { nums, lvls } = mkBackroom(16, 5);
    const strong = evaluateAllBackroomRoles(nums, "nums", lvls).find((r) => r.role.id === "loan_manager")!;
    expect(strong.verdict).toBe("Strong First-Team Staff");
    nums.analyzingData = 10;
    const weak = evaluateAllBackroomRoles(nums, "nums", lvls).find((r) => r.role.id === "loan_manager")!;
    expect(weak.verdict).toBe("Avoid — Weak Key Stats");
  });

  it("30. Word-band Outstanding (idx 6) matches numeric 18 across all 6 jobs", () => {
    const { nums, lvls } = mkBackroom(18, 6);
    const byWords = evaluateAllBackroomRoles(nums, "words", lvls);
    const byNums = evaluateAllBackroomRoles(nums, "nums", lvls);
    expect(byWords.map((x) => x.verdict)).toEqual(byNums.map((x) => x.verdict));
  });

  // ── 31–40: 79 DUAL-PHASE PLAYER ROLE FIT ──
  it("31. Role catalog has 82 slot entries = 40 unique IP names + 39 unique OOP names", () => {
    expect(FM27_DUAL_ROLES.length).toBe(82);
    const ipNames = new Set(FM27_DUAL_ROLES.filter((r) => r.phase === "ip").map((r) => r.name));
    const oopNames = new Set(FM27_DUAL_ROLES.filter((r) => r.phase === "oop").map((r) => r.name));
    expect(ipNames.size).toBe(40);
    expect(oopNames.size).toBe(39);
  });

  it("32. All-1s scores 1.0 and All-20s scores 20.0 across every pitch position", () => {
    const ones = mkPlayer(1);
    const twenties = mkPlayer(20);
    for (const pos of ["gk", "cb", "fb", "dm", "cm", "am", "w", "st"] as const) {
      const r1 = scorePlayerRoles(pos, ones);
      const r20 = scorePlayerRoles(pos, twenties);
      expect(r1.ipRanked[0].score20).toBe(1.0);
      expect(r20.ipRanked[0].score20).toBe(20.0);
      expect(r1.oopRanked[0].score20).toBe(1.0);
      expect(r20.oopRanked[0].score20).toBe(20.0);
    }
  });

  it("33. Explosive winger ranks Wide Forward / Inside Forward above Wide Midfielder", () => {
    const p = mkPlayer(10);
    Object.assign(p, { acceleration: 19, pace: 19, dribbling: 18, finishing: 17, offTheBall: 18, technique: 17, firstTouch: 17 });
    const { ipRanked } = scorePlayerRoles("w", p);
    const topNames = ipRanked.slice(0, 2).map((x) => x.role.name);
    expect(topNames.some((n) => n === "Wide Forward" || n === "Inside Forward")).toBe(true);
    expect(ipRanked[ipRanked.length - 1].role.name).not.toBe("Wide Forward");
  });

  it("34. Aerial target striker ranks Target Forward #1 at ST", () => {
    const p = mkPlayer(9);
    Object.assign(p, { jumpingReach: 19, strength: 19, heading: 19, balance: 18, bravery: 18, teamwork: 17, firstTouch: 15 });
    const { ipRanked } = scorePlayerRoles("st", p);
    expect(ipRanked[0].role.name).toBe("Target Forward");
  });

  it("35. Speedy reader CB ranks Covering CB #1 in Out-of-Possession", () => {
    const p = mkPlayer(10);
    Object.assign(p, { pace: 19, anticipation: 19, marking: 18, concentration: 17, decisions: 17 });
    const { oopRanked } = scorePlayerRoles("cb", p);
    expect(oopRanked[0].role.id).toBe("cb_oop_cov");
  });

  it("36. Aggressive aerial stopper CB ranks Stopping CB above Covering CB", () => {
    const p = mkPlayer(10);
    Object.assign(p, { aggression: 19, bravery: 19, jumpingReach: 19, strength: 19, tackling: 18, pace: 8 });
    const { oopRanked } = scorePlayerRoles("cb", p);
    const stpIdx = oopRanked.findIndex((x) => x.role.id === "cb_oop_stp");
    const covIdx = oopRanked.findIndex((x) => x.role.id === "cb_oop_cov");
    expect(stpIdx).toBeLessThan(covIdx);
  });

  it("37. High-line Sweeper Keeper ranks #1 OOP GK when Rushing Out & Acceleration are 19", () => {
    const p = mkPlayer(11);
    Object.assign(p, { rushingOut: 19, anticipation: 19, acceleration: 19, decisions: 18 });
    const { oopRanked } = scorePlayerRoles("gk", p);
    expect(oopRanked[0].role.id).toBe("gk_oop_sk");
  });

  it("38. Ball-Playing CB includes Composure and Passing as Key attributes", () => {
    const bpcb = FM27_DUAL_ROLES.find((r) => r.id === "cb_ip_bpcb")!;
    expect(bpcb.key).toContain("composure");
    expect(bpcb.key).toContain("passing");
  });

  it("39. Channel Midfielder is available at both MC and AMC", () => {
    expect(FM27_DUAL_ROLES.find((r) => r.id === "cm_ip_chm")).toBeDefined();
    expect(FM27_DUAL_ROLES.find((r) => r.id === "am_ip_chm")).toBeDefined();
  });

  it("40. Cross-position retrain check spots CB wonderkid playing out of position at ST", () => {
    const p = mkPlayer(8);
    Object.assign(p, { marking: 19, tackling: 19, positioning: 19, jumpingReach: 19, strength: 18, heading: 18, anticipation: 18, concentration: 18, pace: 16 });
    const across = scoreBestAcrossAllPositions(p);
    expect(across[0].pos).toBe("cb");
  });

  // ── 41–50: COACH CALCULATOR, FUZZY OCR & VERIFIED DATABASE INTEGRITY ──
  it("41. Word-mode Coach Calculator is strictly monotonic across all 9 categories", () => {
    const base = {} as Record<AttributeKey, AttributeLevelId>;
    for (const k of ["attacking","defending","fitness","goalkeeping","possession","setPieces","tactical","technical","discipline","determination","motivating","tacticalKnowledge"] as AttributeKey[]) {
      base[k] = "average";
    }
    for (const cat of trainingCategories) {
      for (const k of Object.keys(base) as AttributeKey[]) {
        let prev = 0;
        for (const lvl of attributeLevels) {
          const cur = calculateRating(cat.id, { ...base, [k]: lvl.id }).stars;
          expect(cur).toBeGreaterThanOrEqual(prev);
          prev = cur;
        }
      }
    }
  });

  it("42. Tactical Knowledge boosts Set Pieces and has zero effect on Attacking Tactical", () => {
    const lowTk: Record<AttributeKey, AttributeLevelId> = {
      attacking: "good", defending: "good", fitness: "good", goalkeeping: "good",
      possession: "good", setPieces: "good", tactical: "good", technical: "good",
      discipline: "good", determination: "good", motivating: "good", tacticalKnowledge: "unsuited"
    };
    const highTk = { ...lowTk, tacticalKnowledge: "elite" as AttributeLevelId };
    expect(calculateRating("setPieces", highTk).score).toBeGreaterThan(calculateRating("setPieces", lowTk).score);
    expect(calculateRating("attackingTactical", highTk).score).toBe(calculateRating("attackingTactical", lowTk).score);
  });

  it("43. Goalkeeping category ignores Attacking, Defending & Possession attributes", () => {
    const a: Record<AttributeKey, AttributeLevelId> = {
      attacking: "unsuited", defending: "unsuited", fitness: "average", goalkeeping: "outstanding",
      possession: "unsuited", setPieces: "unsuited", tactical: "unsuited", technical: "unsuited",
      discipline: "veryGood", determination: "veryGood", motivating: "veryGood", tacticalKnowledge: "unsuited"
    };
    const b = { ...a, attacking: "elite" as AttributeLevelId, defending: "elite" as AttributeLevelId, possession: "elite" as AttributeLevelId };
    expect(calculateRating("goalkeeping", a).score).toBe(calculateRating("goalkeeping", b).score);
  });

  it("44. Fitness category ignores Tactical, Technical & Goalkeeping attributes", () => {
    const a: Record<AttributeKey, AttributeLevelId> = {
      attacking: "unsuited", defending: "unsuited", fitness: "elite", goalkeeping: "unsuited",
      possession: "unsuited", setPieces: "unsuited", tactical: "unsuited", technical: "unsuited",
      discipline: "good", determination: "good", motivating: "good", tacticalKnowledge: "unsuited"
    };
    const b = { ...a, tactical: "elite" as AttributeLevelId, technical: "elite" as AttributeLevelId, goalkeeping: "elite" as AttributeLevelId };
    expect(calculateRating("fitness", a).score).toBe(calculateRating("fitness", b).score);
  });

  it("45. Fuzzy OCR matcher repairs noisy Tesseract typos across all 8 word bands", () => {
    const noisy = [
      "Attacking Elitc",
      "Defending 0utstanding",
      "Fitness Vcry G00d",
      "Goalkeeping Unsuitcd",
      "Possession G00d",
      "Set Pieces Avcragc",
      "Tactical Compctent",
      "Technical Reasonablc"
    ].join("\n");
    const res = parseCoachOcrText(noisy);
    expect(res.matchedCount).toBe(8);
    expect(res.levels.attacking).toBe(7);
    expect(res.levels.defending).toBe(6);
    expect(res.levels.fitness).toBe(5);
    expect(res.levels.goalkeeping).toBe(0);
    expect(res.levels.possession).toBe(4);
    expect(res.levels.setPieces).toBe(3);
    expect(res.levels.tactical).toBe(2);
    expect(res.levels.technical).toBe(1);
  });

  it("46. All 321 Best Coaches have maxStars >= 4.0 and non-negative wage", () => {
    expect(FM27_RAW_PAYLOAD.coaches.length).toBe(321);
    for (const c of FM27_RAW_PAYLOAD.coaches) {
      const maxStar = Math.max(...(Object.values(c.r) as number[]));
      expect(maxStar).toBeGreaterThanOrEqual(4.0);
      expect(c.w).toBeGreaterThanOrEqual(0);
    }
  });

  it("47. Exactly 89 Free Agent coaches exist and all have w === 0", () => {
    const free = FM27_RAW_PAYLOAD.coaches.filter((c) => c.c === "Free Agent");
    expect(free.length).toBe(89);
    expect(free.every((c) => c.w === 0)).toBe(true);
  });

  it("48. All 32 Football Legends are signable coaches (zero unsignable managers)", () => {
    const legInCoaches = FM27_RAW_PAYLOAD.coaches.filter((c) => Boolean(c.st));
    const extra = FM27_RAW_PAYLOAD.extraIcons;
    expect(legInCoaches.length + extra.length).toBe(32);
    for (const x of extra) {
      expect(Boolean(x.sig)).toBe(true);
      const r9Vals = Object.values(x.r9);
      const maxR9 = Math.max(...r9Vals);
      expect(x.ms, `${x.n} ms must match max(r9)`).toBe(maxR9);
      expect(
        x.r9[x.bc as keyof typeof x.r9],
        `${x.n} bc must point to a max-star category`
      ).toBe(maxR9);
    }
    for (const x of [...legInCoaches, ...extra]) {
      expect(["Pep Guardiola", "Xabi Alonso", "Thierry Henry", "Dennis Bergkamp"]).not.toContain(x.n);
    }
  });

  it("49. All 33 CALCULATOR_COACH_INDEX profiles have 12 clean 1–20 integers", () => {
    expect(CALCULATOR_COACH_INDEX.length).toBe(33);
    for (const c of CALCULATOR_COACH_INDEX) {
      expect(c.a12?.length).toBe(12);
      expect(c.a12?.every((v) => Number.isInteger(v) && v >= 1 && v <= 20)).toBe(true);
    }
  });

  it("50. Accented UTF-8 HTML/CSV parsers preserve Turkish/Spanish/Slavic names cleanly", () => {
    const staffParsed = parseFmStaffHtmlOrTsv(
      "Name\tRole\tAttacking\tTechnical\tAuthority\tDetermination\tMotivating\nŞenol Güneş\tManager\tVery Good\tOutstanding\tOutstanding\tOutstanding\tElite\nİñaki Caña\tGK Coach\tUnsuited\tGood\tVery Good\tOutstanding\tVery Good"
    );
    expect(staffParsed.coaches.map((c) => c.name)).toEqual(["Şenol Güneş", "İñaki Caña"]);

    const intakeParsed = parseYouthIntakeHtmlOrTsv(
      "Name,Age,Personality,Media Handling Style,Det\nArda Özdemir,16,Model Citizen,Level-headed,18\nLuka Kovačić,15,Perfectionist,Reserved,17"
    );
    expect(new Set(intakeParsed.rows.map((r) => r.name))).toEqual(new Set(["Arda Özdemir", "Luka Kovačić"]));

    const squadParsed = parseSquadHtmlPlayers(
      "Name\tDri\tPac\tAcc\nKenan Yıldız\t17\t17\t18\nArda Güler\t18\t14\t15"
    );
    expect(squadParsed.map((p) => p.name)).toEqual(["Kenan Yıldız", "Arda Güler"]);
  });

  it("51. Multi-column FM27 screenshots extract all 3 Player columns and 2 Staff columns on horizontal OCR lines", () => {
    const threeColPlayer = [
      "Crossing 16 Anticipation 17 Acceleration 19",
      "Dribbling 18 Composure 16 Agility 18",
      "First Touch 17 Off The Ball 18 Pace 18",
      "Punching (Tendency) 12 Rushing Out (Tendency) 17 One on Ones 16"
    ].join("\n");
    const pRes = parsePastedPlayerAttributes(threeColPlayer);
    expect(pRes.matched).toBe(12);
    expect(pRes.patch).toMatchObject({
      crossing: 16,
      anticipation: 17,
      acceleration: 19,
      dribbling: 18,
      composure: 16,
      agility: 18,
      firstTouch: 17,
      offTheBall: 18,
      pace: 18,
      punching: 12,
      rushingOut: 17,
      oneOnOnes: 16
    });

    const twoColCoach = [
      "Attacking Elitc Authority Vcry G00d",
      "Tactical Compctent Tactical Knowledge 0utstanding"
    ].join("\n");
    const cRes = parseCoachOcrText(twoColCoach);
    expect(cRes.matchedCount).toBe(4);
    expect(cRes.levels).toMatchObject({
      attacking: 7,
      discipline: 5,
      tactical: 2,
      tacticalKnowledge: 6
    });

    const twoColBackroom = "Judging Player Ability 0utstanding Physiotherapy Elitc\nAdaptability Vcry G00d Sports Science G00d";
    const bRes = parseBackroomOcrText(twoColBackroom);
    expect(bRes.matchedCount).toBe(4);
    expect(bRes.levels).toMatchObject({
      jpa: 6,
      physiotherapy: 7,
      adaptability: 5,
      sportsScience: 4
    });
  });

  it("52. Quoted CSV multi-tag Media Handling, Fairly-Professional substring safety, HoYD Balanced/weak-formation logic & GK paren headers", () => {
    const csv = [
      "Name,Age,Personality,Media Handling Style,Det",
      'Mateo Rossi,16,Spirited,"Evasive, Unflappable",15',
      "Sam Carter,17,Fairly Professional (Squad),Media friendly,12"
    ].join("\n");
    const parsed = parseYouthIntakeHtmlOrTsv(csv);
    expect(parsed.rows.length).toBe(2);
    const mateo = parsed.rows.find((r) => r.name === "Mateo Rossi")!;
    expect(mateo.mediaLabel).toContain("Evasive");
    expect(mateo.mediaLabel).toContain("Unflappable");
    expect(mateo.proRange).toEqual([15, 17]);
    const sam = parsed.rows.find((r) => r.name === "Sam Carter")!;
    expect(sam.personalityLabel).toBe("Fairly Professional");
    expect(sam.mediaLabel).toContain("Media-friendly");

    // Weak-stat HoYD with mismatched formation must not say "Strong attributes"
    const weakHoyd = mkBackroom(8, 2);
    const evWeak = evaluateAllBackroomRoles(weakHoyd.nums, "nums", weakHoyd.lvls, "model_citizen", "foreign", false).find((r) => r.role.id === "hoyd")!;
    expect(evWeak.verdict).toBe("Avoid — Weak Key Stats");
    expect(evWeak.summaryLine).not.toContain("Strong attributes");

    // Balanced HoYD with 19s caps at Strong First-Team Staff rather than World-Class Hire
    const balHoyd = mkBackroom(19, 6);
    const evBal = evaluateAllBackroomRoles(balHoyd.nums, "nums", balHoyd.lvls, "balanced", "foreign", true).find((r) => r.role.id === "hoyd")!;
    expect(evBal.verdict).toBe("Strong First-Team Staff");

    // GK parenthesized headers & unscouted range midpoint
    const gkTsv = "Name\tPunching (Tendency)\tRushing Out (Tendency)\tReflexes\nDiogo Costa\t12-14\t16\t18";
    const sq = parseSquadHtmlPlayers(gkTsv);
    expect(sq.length).toBe(1);
    expect(sq[0].patch.punching).toBe(13);
    expect(sq[0].patch.rushingOut).toBe(16);
    expect(sq[0].patch.reflexes).toBe(18);
  });
});
