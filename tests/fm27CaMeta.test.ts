import { describe, expect, it } from "vitest";
import {
  buildCaCalculatorQuery,
  compareTwoCaMetaProfiles,
  createDefaultCaAttrs,
  evaluateCaMetaProfile,
  getTacticIdForShapeLock,
  nonLinearMetaUnit,
  parseCaCalculatorDeepLink
} from "@/lib/fm27CaMeta";
import { FM27_DUAL_ROLES } from "@/lib/fm27PlayerRoles";
import { FM27_TACTICS } from "@/lib/fm27TacticsData";
import {
  evaluateDivisionBenchmark,
  FM27_DIVISION_BENCHMARKS,
  formatBenchmarkWage,
  formatOrdinalPercentile
} from "@/lib/fm27LeagueBenchmarks";

describe("fm27CaMeta engine", () => {
  it("keeps baseline all-12 profile near mid-tier Premier League CA (~105–120) and Meta (~50–62)", () => {
    const res = evaluateCaMetaProfile({
      pos: "st",
      attrs: createDefaultCaAttrs(undefined, 12),
      weakFoot: 9,
      extraPositions: 0
    });
    expect(res.estimatedCa).toBeGreaterThanOrEqual(102);
    expect(res.estimatedCa).toBeLessThanOrEqual(120);
    expect(res.metaScore100).toBeGreaterThanOrEqual(48);
    expect(res.metaScore100).toBeLessThanOrEqual(62);
    expect(res.gdDeltaPer38).toBe(0);
  });

  it("enforces non-linear thresholds: convex Jumping Reach 16->20 > 5->9, steep Pace <13, and Work Rate <=6 cliff", () => {
    const jrLowGain = nonLinearMetaUnit("jumpingReach", 9) - nonLinearMetaUnit("jumpingReach", 5);
    const jrHighGain = nonLinearMetaUnit("jumpingReach", 20) - nonLinearMetaUnit("jumpingReach", 16);
    expect(jrHighGain).toBeGreaterThan(jrLowGain * 3.5);

    const paceBelow13 = nonLinearMetaUnit("pace", 12) - nonLinearMetaUnit("pace", 8);
    const paceAbove15 = nonLinearMetaUnit("pace", 19) - nonLinearMetaUnit("pace", 15);
    expect(paceBelow13).toBeGreaterThan(paceAbove15 * 1.5);

    const wrBelow6 = nonLinearMetaUnit("workRate", 6) - nonLinearMetaUnit("workRate", 3);
    const wrAbove10 = nonLinearMetaUnit("workRate", 16) - nonLinearMetaUnit("workRate", 13);
    expect(wrBelow6).toBeGreaterThan(wrAbove10 * 4);
  });

  it("diagnoses a slow Either-Footed technical playmaker as a CA Trap vs a single-footed fast striker as a Meta Monster", () => {
    const slowTechnicalTrap = evaluateCaMetaProfile({
      pos: "am",
      attrs: createDefaultCaAttrs({
        pace: 9,
        acceleration: 9,
        jumpingReach: 8,
        stamina: 10,
        strength: 8,
        balance: 9,
        anticipation: 11,
        concentration: 10,
        workRate: 7,
        passing: 18,
        vision: 19,
        technique: 19,
        firstTouch: 18,
        flair: 19,
        decisions: 18,
        composure: 17,
        offTheBall: 17,
        finishing: 15
      }),
      weakFoot: 19,
      extraPositions: 2
    });

    const cheapMetaBeast = evaluateCaMetaProfile({
      pos: "st",
      attrs: createDefaultCaAttrs(
        {
          pace: 18,
          acceleration: 18,
          jumpingReach: 18,
          stamina: 16,
          anticipation: 16,
          balance: 16,
          strength: 16,
          finishing: 14,
          passing: 8,
          vision: 7,
          technique: 9,
          crossing: 6
        },
        9
      ),
      weakFoot: 4,
      extraPositions: 0
    });

    expect(slowTechnicalTrap.estimatedCa).toBeGreaterThan(cheapMetaBeast.estimatedCa);
    expect(cheapMetaBeast.metaScore100).toBeGreaterThan(slowTechnicalTrap.metaScore100 + 20);
    expect(slowTechnicalTrap.efficiencyTier).toBe("ca_trap");
    expect(cheapMetaBeast.efficiencyTier).toBe("meta_monster");
    expect(slowTechnicalTrap.weakFootCaTax).toBeGreaterThanOrEqual(8);
    expect(slowTechnicalTrap.cliffFlags.some((f) => f.title.includes("Pace Cliff"))).toBe(true);
    expect(cheapMetaBeast.cliffFlags.some((f) => f.title.includes("16+ Aerial Dominance Surge"))).toBe(true);
  });

  it("uses authentic FM27 Individual Additional Focuses (Agility and Balance, GK Reactions, Strength) and skips already-18+ stats", () => {
    const developingGk = evaluateCaMetaProfile({
      pos: "gk",
      attrs: createDefaultCaAttrs({ agility: 14, reflexes: 15, aerialReach: 15, concentration: 14 }),
      weakFoot: 6,
      extraPositions: 0
    });
    expect(["agility_balance", "gk_reactions"]).toContain(developingGk.trainingFocuses[0].id);

    const eliteGk = evaluateCaMetaProfile({
      pos: "gk",
      attrs: createDefaultCaAttrs({ agility: 18, reflexes: 18, aerialReach: 16, concentration: 15 }),
      weakFoot: 6,
      extraPositions: 2
    });
    expect(eliteGk.metaScore100).toBeGreaterThanOrEqual(72);
    expect(eliteGk.multiPosCaTax).toBe(0);
    expect(eliteGk.trainingFocuses[0].id).not.toBe("agility_balance");
    expect(eliteGk.caDrains.some((d) => d.label.includes("One on Ones"))).toBe(false);

    const maxedSpeedSt = evaluateCaMetaProfile({
      pos: "st",
      attrs: createDefaultCaAttrs({ pace: 19, acceleration: 19, jumpingReach: 15, strength: 15 }),
      weakFoot: 8,
      extraPositions: 0
    });
    expect(maxedSpeedSt.trainingFocuses[0].id).not.toBe("quickness");
    expect(maxedSpeedSt.trainingFocuses.some((f) => f.focusName === "Strength")).toBe(true);
  });

  it("calibrates uniform All-12 profiles to efficiencyDelta === 0 and world-class superstars (Haaland, Kane, Van Dijk, Alisson) into realistic 174–196 CA", () => {
    for (const pos of ["gk", "cb", "fb", "dm", "cm", "am", "w", "st"] as const) {
      const flat12 = evaluateCaMetaProfile({
        pos,
        attrs: createDefaultCaAttrs(undefined, 12),
        weakFoot: 9,
        extraPositions: 0
      });
      expect(flat12.efficiencyDelta).toBe(0);
      expect(flat12.efficiencyTier).toBe("balanced");
    }

    const haalandSt = evaluateCaMetaProfile({
      pos: "st",
      attrs: createDefaultCaAttrs({
        pace: 19, acceleration: 18, finishing: 19, offTheBall: 19, strength: 19,
        balance: 18, jumpingReach: 17, anticipation: 19, composure: 18, bravery: 16,
        determination: 19, heading: 16, firstTouch: 15, technique: 15, dribbling: 14,
        stamina: 15, agility: 14, decisions: 15, workRate: 15, teamwork: 14,
        concentration: 15, passing: 12, vision: 12, crossing: 8, marking: 5, tackling: 5, positioning: 6
      }),
      weakFoot: 11,
      extraPositions: 0
    });
    expect(haalandSt.estimatedCa).toBeGreaterThanOrEqual(178);
    expect(haalandSt.estimatedCa).toBeLessThanOrEqual(198);

    const kaneSt = evaluateCaMetaProfile({
      pos: "st",
      attrs: createDefaultCaAttrs({
        finishing: 20, passing: 18, vision: 18, technique: 18, composure: 19,
        decisions: 18, anticipation: 19, offTheBall: 19, heading: 18, penaltyTaking: 20,
        firstTouch: 18, strength: 17, balance: 17, stamina: 16, workRate: 17,
        teamwork: 18, determination: 19, leadership: 18, longShots: 17,
        dribbling: 14, jumpingReach: 15, agility: 12, pace: 12, acceleration: 12,
        marking: 8, tackling: 9, positioning: 10
      }),
      weakFoot: 15,
      extraPositions: 0
    });
    expect(kaneSt.estimatedCa).toBeGreaterThanOrEqual(178);
    expect(kaneSt.estimatedCa).toBeLessThanOrEqual(196);

    // Quick 11 proportional scaling prevents youth All-7 from getting 88 CA or star All-18 from getting 135 CA
    const youthQuick11 = evaluateCaMetaProfile({
      pos: "st",
      attrs: createDefaultCaAttrs({
        pace: 7, acceleration: 7, jumpingReach: 7, stamina: 7, anticipation: 7,
        finishing: 7, balance: 7, strength: 7, concentration: 7, dribbling: 7, workRate: 7
      }, 12),
      weakFoot: 9,
      extraPositions: 0,
      scaleUnlistedFastStats: true
    });
    expect(youthQuick11.estimatedCa).toBeLessThanOrEqual(76);
    expect(youthQuick11.efficiencyTier).not.toBe("ca_trap");
  });

  it("computes wider min/max Meta and CA bounds when scouted range uncertainty (±2) is active", () => {
    const scouted = evaluateCaMetaProfile({
      pos: "cb",
      attrs: createDefaultCaAttrs({ jumpingReach: 16, acceleration: 15, pace: 15 }),
      weakFoot: 9,
      extraPositions: 0,
      scoutSpread: 2
    });
    expect(scouted.metaRange.minMeta).toBeLessThan(scouted.metaScore100);
    expect(scouted.metaRange.maxMeta).toBeGreaterThan(scouted.metaScore100);
    expect(scouted.caRange.minCa).toBeLessThan(scouted.estimatedCa);
    expect(scouted.caRange.maxCa).toBeGreaterThan(scouted.estimatedCa);
  });

  it("compares two candidates side by side and flags value winner when higher Meta costs less CA", () => {
    const cmp = compareTwoCaMetaProfiles(
      {
        name: "Expensive Playmaker",
        pos: "am",
        attrs: createDefaultCaAttrs({ passing: 18, vision: 18, technique: 18, pace: 11, acceleration: 11 }),
        weakFoot: 18,
        extraPositions: 2
      },
      {
        name: "Athletic Runner",
        pos: "am",
        attrs: createDefaultCaAttrs({ pace: 17, acceleration: 17, strength: 16, stamina: 16, dribbling: 15 }, 10),
        weakFoot: 6,
        extraPositions: 0
      }
    );
    expect(cmp.metaDiff).toBeGreaterThan(5);
    expect(cmp.caDiff).toBeLessThan(0);
    expect(cmp.verdict).toContain("Athletic Runner");
    expect(cmp.verdict).toContain("LESS Estimated CA");
  });

  it("round-trips compact URL query deep links and parses scouted attribute ranges like 14-17", () => {
    const query = buildCaCalculatorQuery(
      {
        pos: "cb",
        name: "Regen Tower",
        attrs: createDefaultCaAttrs({ jumpingReach: 19, acceleration: 16, pace: 15, workRate: 12 }),
        weakFoot: 14,
        extraPositions: 1
      },
      "fast"
    );
    const parsed = parseCaCalculatorDeepLink(`?${query}`);
    expect(parsed.hasParams).toBe(true);
    expect(parsed.pos).toBe("cb");
    expect(parsed.name).toBe("Regen Tower");
    expect(parsed.weakFoot).toBe(14);
    expect(parsed.extraPositions).toBe(1);
    expect(parsed.patch.jumpingReach).toBe(19);
    expect(parsed.patch.acceleration).toBe(16);

    // Also verify LLM/ChatGPT generated natural keys & scouted range syntax
    const llmLink = parseCaCalculatorDeepLink("?pos=ST&pace=15-18&acceleration=16&jumpingReach=17&weakFoot=18");
    expect(llmLink.hasParams).toBe(true);
    expect(llmLink.pos).toBe("st");
    expect(llmLink.patch.pace).toBe(17);
    expect(llmLink.scoutSpread).toBeGreaterThanOrEqual(1);
    expect(llmLink.weakFoot).toBe(18);
  });

  it("preserves exact Estimated CA, Meta Score, and Efficiency Tier across fast-mode URL round-trips when off-fast attributes differ from 12", () => {
    const trapProfile = {
      pos: "am" as const,
      attrs: createDefaultCaAttrs({
        pace: 9,
        acceleration: 9,
        jumpingReach: 8,
        stamina: 10,
        strength: 8,
        balance: 9,
        anticipation: 11,
        concentration: 10,
        workRate: 7,
        passing: 18,
        vision: 19,
        technique: 19,
        firstTouch: 18,
        flair: 19,
        decisions: 18,
        composure: 17,
        offTheBall: 17,
        finishing: 15
      }),
      weakFoot: 19,
      extraPositions: 2
    };
    const beforeTrap = evaluateCaMetaProfile(trapProfile);
    const trapQuery = buildCaCalculatorQuery(trapProfile, "fast");
    const parsedTrap = parseCaCalculatorDeepLink(`?${trapQuery}`);
    const afterTrap = evaluateCaMetaProfile({
      pos: parsedTrap.pos ?? "am",
      attrs: createDefaultCaAttrs(parsedTrap.patch, 12),
      weakFoot: parsedTrap.weakFoot ?? 9,
      extraPositions: parsedTrap.extraPositions ?? 0
    });
    expect(afterTrap.estimatedCa).toBe(beforeTrap.estimatedCa);
    expect(afterTrap.metaScore100).toBe(beforeTrap.metaScore100);
    expect(afterTrap.efficiencyTier).toBe("ca_trap");

    const cheapBeastProfile = {
      pos: "st" as const,
      attrs: createDefaultCaAttrs(
        {
          pace: 18,
          acceleration: 18,
          jumpingReach: 17,
          stamina: 16,
          anticipation: 16,
          finishing: 15,
          balance: 16,
          strength: 16,
          concentration: 14,
          dribbling: 14,
          workRate: 13
        },
        10
      ),
      weakFoot: 4,
      extraPositions: 0
    };
    const beforeBeast = evaluateCaMetaProfile(cheapBeastProfile);
    const beastQuery = buildCaCalculatorQuery(cheapBeastProfile, "fast");
    const parsedBeast = parseCaCalculatorDeepLink(`?${beastQuery}`);
    const afterBeast = evaluateCaMetaProfile({
      pos: parsedBeast.pos ?? "st",
      attrs: createDefaultCaAttrs(parsedBeast.patch, 12),
      weakFoot: parsedBeast.weakFoot ?? 9,
      extraPositions: parsedBeast.extraPositions ?? 0
    });
    expect(afterBeast.estimatedCa).toBe(beforeBeast.estimatedCa);
    expect(afterBeast.metaScore100).toBe(beforeBeast.metaScore100);
    expect(afterBeast.efficiencyTier).toBe(beforeBeast.efficiencyTier);
  });

  it("embeds 8 verified db\\2700 divisions totaling 162 clubs with monotonic quartiles and EPL > Championship > League One hierarchy", () => {
    expect(FM27_DIVISION_BENCHMARKS).toHaveLength(8);
    const totalClubs = FM27_DIVISION_BENCHMARKS.reduce((acc, d) => acc + d.clubs, 0);
    expect(totalClubs).toBe(162);

    const posKeys = ["gk", "cb", "fb", "dm", "cm", "am", "w", "st"] as const;
    for (const div of FM27_DIVISION_BENCHMARKS) {
      for (const pg of posKeys) {
        const cell = div.positions[pg];
        expect(cell.n).toBeGreaterThan(20);
        for (const arr of [cell.ca, cell.meta, cell.wageGbp]) {
          expect(arr[0]).toBeLessThanOrEqual(arr[1]);
          expect(arr[1]).toBeLessThanOrEqual(arr[2]);
          expect(arr[2]).toBeLessThanOrEqual(arr[3]);
        }
      }
    }

    const epl = FM27_DIVISION_BENCHMARKS.find((d) => d.id === "epl")!;
    const champ = FM27_DIVISION_BENCHMARKS.find((d) => d.id === "championship")!;
    const l1 = FM27_DIVISION_BENCHMARKS.find((d) => d.id === "leagueone")!;
    for (const pg of posKeys) {
      expect(epl.positions[pg].ca[1]).toBeGreaterThan(champ.positions[pg].ca[1]);
      expect(champ.positions[pg].ca[1]).toBeGreaterThan(l1.positions[pg].ca[1]);
      expect(epl.positions[pg].wageGbp[1]).toBeGreaterThan(champ.positions[pg].wageGbp[1]);
      expect(champ.positions[pg].wageGbp[1]).toBeGreaterThan(l1.positions[pg].wageGbp[1]);
    }
  });

  it("classifies Meta Beast as bargain_surplus, High-CA Trap as wage_trap, flips on custom wage demand, and formats EUR at 1.17", () => {
    const beast = evaluateCaMetaProfile({
      pos: "st",
      attrs: createDefaultCaAttrs(
        {
          pace: 18,
          acceleration: 18,
          jumpingReach: 17,
          stamina: 16,
          anticipation: 16,
          finishing: 15,
          balance: 16,
          strength: 16,
          concentration: 14,
          dribbling: 14,
          workRate: 13
        },
        10
      ),
      weakFoot: 4,
      extraPositions: 0
    });
    const beastBench = evaluateDivisionBenchmark({
      divisionId: "epl",
      pos: "st",
      metaScore100: beast.metaScore100,
      estimatedCa: beast.estimatedCa
    });
    expect(beastBench.moneyballSignal).toBe("bargain_surplus");
    expect(beastBench.metaPercentile).toBeGreaterThan(beastBench.caPercentile + 15);

    const trap = evaluateCaMetaProfile({
      pos: "am",
      attrs: createDefaultCaAttrs({
        pace: 9,
        acceleration: 9,
        jumpingReach: 8,
        stamina: 10,
        strength: 8,
        balance: 9,
        anticipation: 11,
        concentration: 10,
        workRate: 7,
        passing: 18,
        vision: 19,
        technique: 19,
        firstTouch: 18,
        flair: 19,
        decisions: 18,
        composure: 17,
        offTheBall: 17,
        finishing: 15
      }),
      weakFoot: 19,
      extraPositions: 2
    });
    const trapBench = evaluateDivisionBenchmark({
      divisionId: "epl",
      pos: "am",
      metaScore100: trap.metaScore100,
      estimatedCa: trap.estimatedCa
    });
    expect(trapBench.moneyballSignal).toBe("wage_trap");
    expect(trapBench.caPercentile).toBeGreaterThan(trapBench.metaPercentile + 18);

    // Custom weekly wage override flips bargain_surplus vs wage_trap deterministically
    const cheapAsk = evaluateDivisionBenchmark({
      divisionId: "epl",
      pos: "st",
      metaScore100: 71,
      estimatedCa: 142,
      weeklyWageGbp: 45000
    });
    expect(cheapAsk.moneyballSignal).toBe("bargain_surplus");
    expect(cheapAsk.hasCustomWage).toBe(true);

    const hugeAsk = evaluateDivisionBenchmark({
      divisionId: "epl",
      pos: "st",
      metaScore100: 66,
      estimatedCa: 142,
      weeklyWageGbp: 260000
    });
    expect(hugeAsk.moneyballSignal).toBe("wage_trap");
    expect(hugeAsk.hasCustomWage).toBe(true);

    expect(formatBenchmarkWage(100000, "GBP")).toBe("£100k/wk");
    expect(formatBenchmarkWage(100000, "EUR")).toBe("€117k/wk");
    expect(formatOrdinalPercentile(1)).toBe("1st");
    expect(formatOrdinalPercentile(2)).toBe("2nd");
    expect(formatOrdinalPercentile(11)).toBe("11th");
    expect(formatOrdinalPercentile(93)).toBe("93rd");
  });

  it("round-trips 36 full attributes plus div and wage, safely ignores invalid values, and maps all role shapeLocks to valid tactics", () => {
    const fullAttrs = createDefaultCaAttrs(
      {
        pace: 17,
        acceleration: 16,
        jumpingReach: 15,
        passing: 18,
        vision: 17,
        firstTouch: 16,
        technique: 17,
        anticipation: 15,
        concentration: 14,
        stamina: 15,
        workRate: 13
      },
      11
    );
    const q = buildCaCalculatorQuery(
      {
        pos: "am",
        attrs: fullAttrs,
        weakFoot: 14,
        extraPositions: 1,
        name: "Arda Test"
      },
      "full",
      { div: "superlig", wage: 42.5 }
    );
    expect(q).toContain("div=superlig");
    expect(q).toContain("wage=42.5");
    const parsed = parseCaCalculatorDeepLink(`?${q}`);
    expect(parsed.hasParams).toBe(true);
    expect(parsed.pos).toBe("am");
    expect(parsed.mode).toBe("full");
    expect(parsed.div).toBe("superlig");
    expect(parsed.wage).toBe(42.5);
    expect(parsed.weakFoot).toBe(14);
    expect(parsed.extraPositions).toBe(1);
    expect(parsed.name).toBe("Arda Test");
    expect(parsed.patch.passing).toBe(18);
    expect(parsed.patch.pace).toBe(17);
    expect(parsed.patch.workRate).toBe(13);

    const invalid = parseCaCalculatorDeepLink("?pos=st&div=mars&wage=-10&pac=18");
    expect(invalid.div).toBeUndefined();
    expect(invalid.wage).toBeUndefined();
    expect(invalid.patch.pace).toBe(18);

    const invalidStr = parseCaCalculatorDeepLink("?div=invalid&wage=abc");
    expect(invalidStr.hasParams).toBe(false);
    expect(invalidStr.div).toBeUndefined();
    expect(invalidStr.wage).toBeUndefined();

    const tacticIds = new Set(FM27_TACTICS.map((t) => t.id));
    const distinctLocks = Array.from(
      new Set(FM27_DUAL_ROLES.map((r) => r.shapeLock).filter(Boolean))
    );
    expect(distinctLocks.length).toBeGreaterThan(0);
    for (const lock of distinctLocks) {
      const targetId = getTacticIdForShapeLock(lock);
      expect(tacticIds.has(targetId), `shapeLock "${lock}" mapped to unknown tactic "${targetId}"`).toBe(true);
    }
    expect(tacticIds.has(getTacticIdForShapeLock(undefined))).toBe(true);
  });
});
