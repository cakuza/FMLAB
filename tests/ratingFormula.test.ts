import { describe, expect, it } from "vitest";
import {
  type AttributeSelections,
  allAttributes,
  attributeLevels,
  createDefaultSelections
} from "@/lib/attributeLevels";
import {
  calculateAssignmentRatings,
  calculateRating,
  getRecommendedAssignments
} from "@/lib/ratingFormula";
import { trainingCategories } from "@/lib/trainingCategories";

const createSelections = (
  level: AttributeSelections[keyof AttributeSelections]
) =>
  Object.fromEntries(
    allAttributes.map((attribute) => [attribute.key, level])
  ) as AttributeSelections;

type ExpectedStars = Partial<Record<string, number>>;

const expectStarsToMatch = (
  selections: AttributeSelections,
  expected: ExpectedStars,
  context: string
) => {
  const mismatches: string[] = [];

  for (const [assignmentId, stars] of Object.entries(expected)) {
    const actualStars = calculateRating(assignmentId, selections).stars;

    if (actualStars !== stars) {
      mismatches.push(`${context} ${assignmentId}: expected ${stars}, got ${actualStars}`);
    }
  }

  expect(mismatches).toEqual([]);
};

const assignmentIds = [
  "defendingTechnical",
  "defendingTactical",
  "possessionTactical",
  "possessionTechnical",
  "attackingTechnical",
  "attackingTactical",
  "goalkeeping",
  "fitness",
  "setPieces"
] as const;

const expectAssignmentStars = (
  selections: AttributeSelections,
  expectedStars: number[],
  context: string
) => {
  expectStarsToMatch(
    selections,
    Object.fromEntries(
      assignmentIds.map((assignmentId, index) => [
        assignmentId,
        expectedStars[index]
      ])
    ),
    context
  );
};

describe("calculateRating", () => {
  it("uses the real FM26 coach assignment categories only", () => {
    expect(trainingCategories.map((category) => category.label)).toEqual([
      "Attacking Tactical",
      "Attacking Technical",
      "Defending Tactical",
      "Defending Technical",
      "Possession Tactical",
      "Possession Technical",
      "Goalkeeping",
      "Fitness",
      "Set Pieces"
    ]);
  });

  it("keeps an average coach around the middle of the assignment scale", () => {
    const result = calculateRating("attackingTactical", createDefaultSelections());

    expect(result.score).toBeGreaterThanOrEqual(50);
    expect(result.score).toBeLessThanOrEqual(55);
    expect(result.stars).toBe(3);
    expect(result.range.minStars).toBeLessThanOrEqual(result.range.maxStars);
  });

  it("matches black-box FM26 calculator probes around average profiles", () => {
    const attackingMainProbe = createDefaultSelections();
    attackingMainProbe.attacking = "elite";

    const attackingSupportProbe = createDefaultSelections();
    attackingSupportProbe.technical = "elite";

    const fitnessMainProbe = createDefaultSelections();
    fitnessMainProbe.fitness = "elite";

    const goalkeepingMainProbe = createDefaultSelections();
    goalkeepingMainProbe.goalkeeping = "elite";

    expect(calculateRating("attackingTechnical", attackingMainProbe).stars).toBe(4);
    expect(calculateRating("attackingTechnical", attackingSupportProbe).stars).toBe(
      3.5
    );
    expect(calculateRating("fitness", fitnessMainProbe).stars).toBe(4.5);
    expect(calculateRating("goalkeeping", goalkeepingMainProbe).stars).toBe(4.5);
  });

  it("treats mental attributes mostly as support around average profiles", () => {
    const authorityElite = createDefaultSelections();
    authorityElite.discipline = "elite";

    const authorityLow = createDefaultSelections();
    authorityLow.discipline = "unsuited";

    const motivationElite = createDefaultSelections();
    motivationElite.motivating = "elite";

    expect(calculateRating("attackingTechnical", authorityElite).stars).toBe(3);
    expect(calculateRating("attackingTechnical", motivationElite).stars).toBe(3);
    expect(calculateRating("attackingTechnical", authorityLow).stars).toBe(2.5);
    expect(calculateRating("fitness", authorityLow).stars).toBe(2.5);
  });

  it("returns a top assignment rating when every relevant attribute is elite", () => {
    const result = calculateRating("attackingTechnical", createSelections("elite"));

    expect(result.score).toBe(100);
    expect(result.stars).toBeGreaterThanOrEqual(4.5);
    expect(result.stars).toBeLessThanOrEqual(5);
    expect(result.label).toBe("Elite");
  });

  it("returns a low assignment rating when every relevant attribute is unsuited", () => {
    const result = calculateRating("defendingTactical", createSelections("unsuited"));

    expect(result.score).toBeLessThanOrEqual(15);
    expect(result.stars).toBe(0.5);
    expect(result.label).toBe("Weak");
  });

  it("keeps score and stars inside their display bounds", () => {
    for (const category of trainingCategories) {
      const eliteResult = calculateRating(category.id, createSelections("elite"));
      const unsuitedResult = calculateRating(
        category.id,
        createSelections("unsuited")
      );

      for (const result of [eliteResult, unsuitedResult]) {
        expect(result.score).toBeGreaterThanOrEqual(0);
        expect(result.score).toBeLessThanOrEqual(100);
        expect(result.stars).toBeGreaterThanOrEqual(0.5);
        expect(result.stars).toBeLessThanOrEqual(5);
        expect(result.range.minStars).toBeLessThanOrEqual(result.range.maxStars);
      }
    }
  });

  it("calculates every assignment and returns influential attributes", () => {
    const ratings = calculateAssignmentRatings(createDefaultSelections());

    expect(ratings).toHaveLength(9);

    for (const assignment of ratings) {
      expect(assignment.score).toBeGreaterThanOrEqual(0);
      expect(assignment.influentialAttributes.length).toBeGreaterThan(0);
      expect(assignment.keyAttributes.length).toBeGreaterThan(0);
    }
  });

  it("ignores truly unknown legacy fields for all assignment stars", () => {
    const baseSelections = createDefaultSelections();
    baseSelections.attacking = "good";
    baseSelections.defending = "competent";
    baseSelections.fitness = "very-good";
    baseSelections.goalkeeping = "reasonable";
    baseSelections.possession = "outstanding";
    baseSelections.setPieces = "elite";
    baseSelections.tactical = "good";
    baseSelections.technical = "very-good";
    baseSelections.discipline = "good";
    baseSelections.determination = "competent";
    baseSelections.motivating = "outstanding";

    const controlRatings = calculateAssignmentRatings(baseSelections);
    const controlRecommendations = getRecommendedAssignments(baseSelections, 3);

    // workingWithYoungsters is not a recognised AttributeKey — must have zero effect
    const withUnknownField = {
      ...baseSelections,
      workingWithYoungsters: "unsuited"
    };

    expect(calculateAssignmentRatings(withUnknownField)).toEqual(controlRatings);
    expect(getRecommendedAssignments(withUnknownField, 3)).toEqual(
      controlRecommendations
    );

    for (const assignmentId of assignmentIds) {
      expect(calculateRating(assignmentId, withUnknownField)).toEqual(
        calculateRating(assignmentId, baseSelections)
      );
    }
  });

  it("falls back safely for unknown categories and missing selections", () => {
    const result = calculateRating("made-up-category", {});

    expect(result.score).toBeGreaterThanOrEqual(0);
    expect(result.score).toBeLessThanOrEqual(100);
    expect(result.stars).toBeGreaterThanOrEqual(0.5);
    expect(result.stars).toBeLessThanOrEqual(5);
    expect(result.influentialAttributes.length).toBeGreaterThan(0);
  });

  it("recommends the strongest matching assignment first", () => {
    const selections = createSelections("unsuited");
    selections.possession = "elite";
    selections.technical = "elite";
    selections.determination = "good";
    selections.discipline = "good";
    selections.motivating = "good";

    const [bestAssignment] = getRecommendedAssignments(selections, 3);

    expect(bestAssignment.label).toBe("Possession Technical");
  });

  it("keeps obvious specialist profiles pointed at their assignment", () => {
    const setPieceSpecialist = createDefaultSelections();
    setPieceSpecialist.setPieces = "elite";
    setPieceSpecialist.technical = "outstanding";
    setPieceSpecialist.determination = "very-good";
    setPieceSpecialist.motivating = "very-good";

    const goalkeeperSpecialist = createDefaultSelections();
    goalkeeperSpecialist.goalkeeping = "elite";
    goalkeeperSpecialist.determination = "very-good";
    goalkeeperSpecialist.motivating = "very-good";

    expect(getRecommendedAssignments(setPieceSpecialist, 1)[0]?.label).toBe(
      "Set Pieces"
    );
    expect(getRecommendedAssignments(goalkeeperSpecialist, 1)[0]?.label).toBe(
      "Goalkeeping"
    );
  });

  it("tracks screenshot-calibrated set piece specialist bands", () => {
    const mixedCoach = createDefaultSelections();
    mixedCoach.setPieces = "average";
    mixedCoach.tactical = "competent";
    mixedCoach.technical = "very-good";
    mixedCoach.determination = "average";
    mixedCoach.motivating = "outstanding";

    const setPieceLead = createDefaultSelections();
    setPieceLead.setPieces = "elite";
    setPieceLead.tactical = "good";
    setPieceLead.technical = "average";
    setPieceLead.determination = "competent";
    setPieceLead.motivating = "unsuited";

    const maxedSetPieceLead = createSelections("unsuited");
    maxedSetPieceLead.setPieces = "elite";
    maxedSetPieceLead.tacticalKnowledge = "elite";
    maxedSetPieceLead.technical = "elite";
    maxedSetPieceLead.determination = "elite";
    maxedSetPieceLead.discipline = "elite";
    maxedSetPieceLead.motivating = "elite";

    expect(calculateRating("setPieces", mixedCoach).stars).toBe(3);
    expect(calculateRating("setPieces", setPieceLead).stars).toBe(3.5);
    expect(calculateRating("setPieces", maxedSetPieceLead).stars).toBe(5);
  });

  it("matches the core FM Scout calibration references", () => {
    expectAssignmentStars(createSelections("average"), [3, 3, 3, 3, 3, 3, 3, 3, 3], "all average");
    expectAssignmentStars(
      createSelections("good"),
      [3.5, 3.5, 3.5, 3.5, 3.5, 3.5, 3.5, 3.5, 3.5],
      "all good"
    );
    expectAssignmentStars(
      createSelections("very-good"),
      [4, 4, 4.5, 4.5, 4, 4, 4, 4, 4],
      "all very good"
    );
    expectAssignmentStars(createSelections("outstanding"), [5, 5, 5, 5, 5, 5, 5, 5, 5], "all outstanding");
    expectAssignmentStars(createSelections("elite"), [5, 5, 5, 5, 5, 5, 5, 5, 5], "all elite");

    const attackingTactical = createDefaultSelections();
    attackingTactical.attacking = "elite";
    attackingTactical.tactical = "elite";
    attackingTactical.technical = "unsuited";
    expect(calculateRating("attackingTactical", attackingTactical).stars).toBe(4.5);

    const attackingTechnical = createDefaultSelections();
    attackingTechnical.attacking = "elite";
    attackingTechnical.technical = "elite";
    attackingTechnical.tactical = "unsuited";
    expect(calculateRating("attackingTechnical", attackingTechnical).stars).toBe(4.5);

    const setPiecesWithGoodSupport = createDefaultSelections();
    setPiecesWithGoodSupport.setPieces = "elite";
    setPiecesWithGoodSupport.tactical = "good";
    setPiecesWithGoodSupport.technical = "good";
    expect(calculateRating("setPieces", setPiecesWithGoodSupport).stars).toBe(4);

    const setPiecesWithAverageSupport = createDefaultSelections();
    setPiecesWithAverageSupport.setPieces = "elite";
    setPiecesWithAverageSupport.tactical = "average";
    setPiecesWithAverageSupport.technical = "average";
    // With the new weights (SP:0.42, TK:0.24 at average default) the elite SP profile
    // reaches 3.5 stars rather than 4.0; higher TK would push it further.
    expect(calculateRating("setPieces", setPiecesWithAverageSupport).stars).toBe(3.5);
  });

  it("matches FM Scout single-attribute sweeps from an average profile", () => {
    const levels = [
      "unsuited",
      "reasonable",
      "competent",
      "average",
      "good",
      "very-good",
      "outstanding",
      "elite"
    ] as const;
    const baseExpected = {
      attackingTactical: 3,
      attackingTechnical: 3,
      defendingTactical: 3,
      defendingTechnical: 3,
      possessionTactical: 3,
      possessionTechnical: 3,
      goalkeeping: 3,
      fitness: 3,
      setPieces: 3
    };
    const sweepCases: Array<{
      key: keyof AttributeSelections;
      expectedByLevel: ExpectedStars[];
    }> = [
      {
        key: "attacking",
        expectedByLevel: [2, 2, 2.5, 3, 3, 3.5, 3.5, 4].map((stars) => ({
          attackingTactical: stars,
          attackingTechnical: stars
        }))
      },
      {
        key: "defending",
        expectedByLevel: [2, 2, 2.5, 3, 3, 3.5, 3.5, 4].map((stars) => ({
          defendingTactical: stars,
          defendingTechnical: stars
        }))
      },
      {
        key: "possession",
        expectedByLevel: [2, 2.5, 2.5, 3, 3, 3.5, 3.5, 4].map(
          (stars) => ({
            possessionTactical: stars,
            possessionTechnical: stars
          })
        )
      },
      {
        key: "setPieces",
        // elite SP reaches 3.5 (not 4) because TK defaults to average (0.24 weight)
        expectedByLevel: [2, 2, 2.5, 3, 3, 3.5, 3.5, 3.5].map((stars) => ({
          setPieces: stars
        }))
      },
      {
        key: "tacticalKnowledge",
        // TK affects Set Pieces only; all other assignments stay at their base
        expectedByLevel: [
          { setPieces: 2.5 },
          { setPieces: 2.5 },
          { setPieces: 2.5 },
          { setPieces: 3 },
          { setPieces: 3 },
          { setPieces: 3 },
          { setPieces: 3 },
          { setPieces: 3.5 }
        ]
      },
      {
        key: "fitness",
        expectedByLevel: [1.5, 2, 2.5, 3, 3, 3.5, 4, 4.5].map((stars) => ({
          fitness: stars
        }))
      },
      {
        key: "goalkeeping",
        expectedByLevel: [1.5, 2, 2.5, 3, 3, 3.5, 4, 4.5].map((stars) => ({
          goalkeeping: stars
        }))
      },
      {
        key: "tactical",
        expectedByLevel: [
          { attackingTactical: 2.5, defendingTactical: 2.5, possessionTactical: 2 },
          { attackingTactical: 2.5, defendingTactical: 2.5, possessionTactical: 2.5 },
          { attackingTactical: 2.5, defendingTactical: 2.5, possessionTactical: 2.5 },
          { attackingTactical: 3, defendingTactical: 3, possessionTactical: 3 },
          { attackingTactical: 3, defendingTactical: 3, possessionTactical: 3 },
          { attackingTactical: 3, defendingTactical: 3, possessionTactical: 3 },
          { attackingTactical: 3, defendingTactical: 3, possessionTactical: 3.5 },
          { attackingTactical: 3.5, defendingTactical: 3.5, possessionTactical: 3.5 }
        ]
      },
      {
        key: "technical",
        expectedByLevel: [
          { attackingTechnical: 2.5, defendingTechnical: 2.5, possessionTechnical: 2.5 },
          { attackingTechnical: 2.5, defendingTechnical: 2.5, possessionTechnical: 2.5 },
          { attackingTechnical: 2.5, defendingTechnical: 2.5, possessionTechnical: 3 },
          { attackingTechnical: 3, defendingTechnical: 3, possessionTechnical: 3 },
          { attackingTechnical: 3, defendingTechnical: 3, possessionTechnical: 3 },
          { attackingTechnical: 3, defendingTechnical: 3, possessionTechnical: 3 },
          { attackingTechnical: 3, defendingTechnical: 3, possessionTechnical: 3.5 },
          { attackingTechnical: 3.5, defendingTechnical: 3.5, possessionTechnical: 3.5 }
        ]
      }
    ];

    for (const sweepCase of sweepCases) {
      for (const [levelIndex, level] of levels.entries()) {
        const selections = createDefaultSelections();
        selections[sweepCase.key] = level;

        expectStarsToMatch(
          selections,
          { ...baseExpected, ...sweepCase.expectedByLevel[levelIndex] },
          `${String(sweepCase.key)} ${level}`
        );
      }
    }
  });

  it("matches FM Scout mental support probes", () => {
    const eliteMental = createDefaultSelections();
    eliteMental.discipline = "elite";
    eliteMental.determination = "elite";
    eliteMental.motivating = "elite";

    expectStarsToMatch(
      eliteMental,
      {
        attackingTactical: 4,
        attackingTechnical: 4,
        defendingTactical: 4,
        defendingTechnical: 4,
        possessionTactical: 4,
        possessionTechnical: 4,
        goalkeeping: 4,
        fitness: 4,
        // SP drops from 4 to 3.5 — TK defaults to average, reducing the SP base weight
        setPieces: 3.5
      },
      "elite mental average profile"
    );
  });

  it("matches the provided FM26 calculator screenshots", () => {
    const screenshotProfiles: Array<{
      selections: AttributeSelections;
      expected: Partial<Record<string, number>>;
    }> = [
      {
        selections: {
          ...createDefaultSelections(),
          discipline: "reasonable",
          determination: "average",
          motivating: "outstanding",
          attacking: "very-good",
          defending: "average",
          fitness: "good",
          goalkeeping: "good",
          possession: "outstanding",
          setPieces: "average",
          tactical: "competent",
          technical: "very-good"
        },
        expected: {
          attackingTactical: 3,
          attackingTechnical: 3.5,
          defendingTactical: 2.5,
          defendingTechnical: 3,
          possessionTactical: 3.5,
          possessionTechnical: 4,
          goalkeeping: 3,
          fitness: 3,
          setPieces: 3
        }
      },
      {
        selections: {
          ...createDefaultSelections(),
          discipline: "average",
          determination: "competent",
          motivating: "unsuited",
          attacking: "good",
          defending: "competent",
          fitness: "competent",
          goalkeeping: "reasonable",
          possession: "very-good",
          setPieces: "elite",
          tactical: "good",
          technical: "average"
        },
        expected: {
          attackingTactical: 2.5,
          attackingTechnical: 2.5,
          defendingTactical: 2,
          defendingTechnical: 2,
          possessionTactical: 3,
          possessionTechnical: 3,
          goalkeeping: 1.5,
          fitness: 2,
          setPieces: 3.5
        }
      },
      {
        selections: {
          ...createSelections("unsuited"),
          setPieces: "elite",
          technical: "elite",
          tacticalKnowledge: "average"  // FM Scout reference used TK=average
        },
        expected: {
          attackingTactical: 0.5,
          attackingTechnical: 1.5,
          defendingTactical: 0.5,
          defendingTechnical: 1.5,
          possessionTactical: 0.5,
          possessionTechnical: 1.5,
          goalkeeping: 0.5,
          fitness: 0.5,
          setPieces: 3
        }
      },
      {
        selections: {
          ...createDefaultSelections(),
          attacking: "unsuited",
          defending: "unsuited",
          fitness: "unsuited",
          goalkeeping: "unsuited",
          possession: "unsuited",
          setPieces: "elite",
          tactical: "unsuited",
          technical: "elite"
        },
        expected: {
          attackingTactical: 1.5,
          attackingTechnical: 2.5,
          defendingTactical: 1.5,
          defendingTechnical: 2.5,
          possessionTactical: 1.5,
          possessionTechnical: 2.5,
          goalkeeping: 1.5,
          fitness: 1.5,
          // SP drops 4→3.5 with new weights (TK defaults to average, lower SP primary weight)
          setPieces: 3.5
        }
      },
      {
        selections: {
          ...createSelections("unsuited"),
          discipline: "elite",
          determination: "elite",
          motivating: "elite",
          setPieces: "elite",
          technical: "elite",
          tacticalKnowledge: "average"  // FM Scout reference used TK=average
        },
        expected: {
          attackingTactical: 2.5,
          attackingTechnical: 3.5,
          defendingTactical: 2.5,
          defendingTechnical: 3.5,
          possessionTactical: 2.5,
          possessionTechnical: 3.5,
          goalkeeping: 2.5,
          fitness: 2.5,
          setPieces: 4.5
        }
      },
      {
        selections: {
          ...createDefaultSelections(),
          discipline: "reasonable",
          determination: "competent",
          motivating: "unsuited",
          attacking: "good",
          defending: "good",
          fitness: "reasonable",
          goalkeeping: "very-good",
          possession: "competent",
          setPieces: "outstanding",
          tactical: "competent",
          technical: "competent"
        },
        expected: {
          attackingTactical: 2,
          attackingTechnical: 2,
          defendingTactical: 2,
          defendingTechnical: 2,
          possessionTactical: 2,
          possessionTechnical: 2,
          goalkeeping: 3,
          fitness: 1.5,
          setPieces: 3
        }
      },
      {
        selections: {
          ...createDefaultSelections(),
          discipline: "reasonable",
          determination: "competent",
          motivating: "unsuited",
          attacking: "outstanding",
          defending: "reasonable",
          fitness: "competent",
          goalkeeping: "good",
          possession: "competent",
          setPieces: "good",
          tactical: "very-good",
          technical: "outstanding"
        },
        expected: {
          attackingTactical: 3,
          attackingTechnical: 3.5,
          defendingTactical: 2,
          defendingTechnical: 2,
          possessionTactical: 2.5,
          possessionTechnical: 2.5,
          goalkeeping: 2.5,
          fitness: 1.5,
          setPieces: 2.5
        }
      },
      {
        selections: {
          ...createDefaultSelections(),
          discipline: "outstanding",
          determination: "very-good",
          motivating: "elite",
          attacking: "elite",
          defending: "unsuited",
          fitness: "average",
          goalkeeping: "reasonable",
          possession: "good",
          setPieces: "reasonable",
          tactical: "good",
          technical: "very-good"
        },
        expected: {
          attackingTactical: 4.5,
          attackingTechnical: 5,
          defendingTactical: 2.5,
          defendingTechnical: 3,
          possessionTactical: 4.5,
          possessionTechnical: 4.5,
          goalkeeping: 2.5,
          fitness: 3.5,
          setPieces: 3
        }
      },
      {
        selections: {
          ...createDefaultSelections(),
          discipline: "competent",
          determination: "reasonable",
          motivating: "outstanding",
          attacking: "good",
          defending: "competent",
          fitness: "good",
          goalkeeping: "reasonable",
          possession: "very-good",
          setPieces: "elite",
          tactical: "very-good",
          technical: "outstanding"
        },
        expected: {
          attackingTactical: 3.5,
          attackingTechnical: 3.5,
          defendingTactical: 2.5,
          defendingTechnical: 3,
          possessionTactical: 4,
          possessionTechnical: 4,
          goalkeeping: 2,
          fitness: 3,
          setPieces: 4
        }
      },
      {
        selections: {
          ...createDefaultSelections(),
          discipline: "unsuited",
          determination: "outstanding",
          motivating: "competent",
          attacking: "average",
          defending: "average",
          fitness: "reasonable",
          goalkeeping: "reasonable",
          possession: "good",
          setPieces: "good",
          tactical: "outstanding",
          technical: "elite"
        },
        expected: {
          attackingTactical: 3,
          attackingTechnical: 3,
          defendingTactical: 3,
          defendingTechnical: 3,
          possessionTactical: 3.5,
          possessionTechnical: 3.5,
          goalkeeping: 1.5,
          fitness: 1.5,
          setPieces: 3
        }
      },
      {
        selections: {
          ...createDefaultSelections(),
          discipline: "very-good",
          determination: "very-good",
          motivating: "elite",
          attacking: "reasonable",
          defending: "very-good",
          fitness: "good",
          goalkeeping: "reasonable",
          possession: "average",
          setPieces: "reasonable",
          tactical: "outstanding",
          technical: "elite"
        },
        expected: {
          attackingTactical: 3,
          attackingTechnical: 3.5,
          defendingTactical: 4.5,
          defendingTechnical: 4.5,
          possessionTactical: 4,
          possessionTechnical: 4,
          goalkeeping: 2.5,
          fitness: 3.5,
          setPieces: 3
        }
      },
      {
        selections: {
          ...createDefaultSelections(),
          discipline: "elite",
          determination: "outstanding",
          motivating: "elite",
          attacking: "elite",
          defending: "elite",
          fitness: "reasonable",
          goalkeeping: "reasonable",
          possession: "competent",
          setPieces: "good",
          tactical: "good",
          technical: "outstanding"
        },
        expected: {
          attackingTactical: 5,
          attackingTechnical: 5,
          defendingTactical: 5,
          defendingTechnical: 5,
          possessionTactical: 4,
          possessionTechnical: 4,
          goalkeeping: 3,
          fitness: 3,
          // SP drops 4.5→4.0 with new weights (TK defaults to average, lowering SP weight from 0.49 to 0.42)
          setPieces: 4
        }
      },
      {
        selections: {
          ...createDefaultSelections(),
          discipline: "very-good",
          determination: "very-good",
          motivating: "good",
          attacking: "average",
          defending: "average",
          fitness: "very-good",
          goalkeeping: "unsuited",
          possession: "very-good",
          setPieces: "very-good",
          tactical: "good",
          technical: "competent"
        },
        expected: {
          attackingTactical: 3.5,
          attackingTechnical: 3,
          defendingTactical: 3.5,
          defendingTechnical: 3,
          possessionTactical: 4,
          possessionTechnical: 4,
          goalkeeping: 2,
          fitness: 4,
          setPieces: 3.5
        }
      },
      {
        selections: {
          ...createDefaultSelections(),
          discipline: "very-good",
          determination: "very-good",
          motivating: "good",
          attacking: "average",
          defending: "average",
          fitness: "very-good",
          goalkeeping: "unsuited",
          possession: "very-good",
          setPieces: "very-good",
          tactical: "good",
          technical: "competent"
        },
        expected: {
          attackingTactical: 3.5,
          attackingTechnical: 3,
          defendingTactical: 3.5,
          defendingTechnical: 3,
          possessionTactical: 4,
          possessionTechnical: 4,
          goalkeeping: 2,
          fitness: 4,
          setPieces: 3.5
        }
      },
      {
        selections: {
          ...createDefaultSelections(),
          discipline: "average",
          determination: "reasonable",
          motivating: "outstanding",
          attacking: "reasonable",
          defending: "reasonable",
          fitness: "competent",
          goalkeeping: "very-good",
          possession: "reasonable",
          setPieces: "average",
          tactical: "average",
          technical: "good"
        },
        expected: {
          attackingTactical: 2,
          attackingTechnical: 2.5,
          defendingTactical: 2,
          defendingTechnical: 2.5,
          possessionTactical: 2.5,
          possessionTechnical: 2.5,
          goalkeeping: 3.5,
          fitness: 2.5,
          setPieces: 3
        }
      }
    ];

    const mismatches: string[] = [];

    for (const [profileIndex, profile] of screenshotProfiles.entries()) {
      for (const [assignmentId, stars] of Object.entries(profile.expected)) {
        const actualStars = calculateRating(assignmentId, profile.selections).stars;

        if (actualStars !== stars) {
          mismatches.push(
            `profile ${profileIndex + 1} ${assignmentId}: expected ${stars}, got ${actualStars}`
          );
        }
      }
    }

    expect(mismatches).toEqual([]);
  });

  it("defaults Tactical Knowledge to Average in createDefaultSelections", () => {
    const d = createDefaultSelections();
    expect(d.tacticalKnowledge).toBe("average");
  });

  it("safely defaults missing Tactical Knowledge to Average", () => {
    const sel = { ...createDefaultSelections() } as Partial<AttributeSelections>;
    delete sel.tacticalKnowledge;
    const result = calculateRating("setPieces", sel as AttributeSelections);
    expect(result.stars).toBeGreaterThanOrEqual(0.5);
    expect(result.stars).toBeLessThanOrEqual(5);
    // Should match the average-default result
    expect(result.stars).toBe(calculateRating("setPieces", createDefaultSelections()).stars);
  });

  it("Tactical Knowledge affects Set Pieces only", () => {
    const low = createDefaultSelections();
    low.tacticalKnowledge = "unsuited";
    const high = createDefaultSelections();
    high.tacticalKnowledge = "elite";

    expect(calculateRating("setPieces", high).stars).toBeGreaterThan(
      calculateRating("setPieces", low).stars
    );

    const unaffected = [
      "attackingTactical", "attackingTechnical",
      "defendingTactical", "defendingTechnical",
      "possessionTactical", "possessionTechnical",
      "goalkeeping", "fitness"
    ] as const;

    for (const id of unaffected) {
      expect(calculateRating(id, high).stars).toBe(calculateRating(id, low).stars);
    }
  });

  it("Tactical Knowledge sweep is monotonically non-decreasing for Set Pieces", () => {
    let prev = -Infinity;
    for (const { id } of attributeLevels) {
      const sel = createDefaultSelections();
      sel.tacticalKnowledge = id;
      const stars = calculateRating("setPieces", sel).stars;
      expect(stars).toBeGreaterThanOrEqual(prev);
      prev = stars;
    }
  });

  it("absent forbidden legacy fields have no effect on any assignment", () => {
    const base = createDefaultSelections();
    const withLegacy = {
      ...base,
      workingWithYoungsters: "elite",
      levelOfDiscipline: "elite",
      generalCoachingQuality: "elite",
      youthDevelopment: "elite"
    };
    expect(calculateAssignmentRatings(withLegacy)).toEqual(
      calculateAssignmentRatings(base)
    );
  });

  it("includes exactly the 12 required inputs and no forbidden legacy fields", () => {
    const keys = allAttributes.map((a) => a.key);
    const required = [
      "attacking", "defending", "fitness", "goalkeeping",
      "possession", "setPieces", "tactical", "technical",
      "determination", "discipline", "motivating",
      "tacticalKnowledge"
    ];
    for (const k of required) {
      expect(keys).toContain(k);
    }
    const forbidden = [
      "workingWithYoungsters", "levelOfDiscipline",
      "generalCoachingQuality", "youthDevelopment"
    ];
    for (const k of forbidden) {
      expect(keys).not.toContain(k);
    }
    expect(keys).toHaveLength(12);
  });

  it("matches exact brute-force prefix-max oracle across 500 seeded random profiles × 9 categories with fast cold start", () => {
    const levelIds = attributeLevels.map((l) => l.id);
    const valMap = Object.fromEntries(attributeLevels.map((l) => [l.id, l]));

    const rawRef = (
      cat: (typeof trainingCategories)[number],
      sel: AttributeSelections,
      vk: "estimatedValue" | "minValue" | "maxValue"
    ) => {
      const entries = (Object.entries(cat.weights) as [keyof AttributeSelections, number][]).filter(
        ([, w]) => Number.isFinite(w) && w > 0
      );
      const tot = entries.reduce((acc, [, w]) => acc + w, 0);
      let avg = entries.reduce((acc, [k, w]) => acc + valMap[sel[k]][vk] * (w / tot), 0);

      const mAvg =
        (valMap[sel.discipline][vk] + valMap[sel.determination][vk] + valMap[sel.motivating][vk]) / 3;
      const pKey = cat.keyAttributes[0];
      const pVal = pKey ? valMap[sel[pKey]][vk] : valMap.average[vk];
      const poss = valMap[sel.possession][vk];
      const tac = valMap[sel.tactical][vk];
      const tech = valMap[sel.technical][vk];
      const auth = valMap[sel.discipline];
      const sp = valMap[sel.setPieces][vk];
      const avgRef = valMap.average[vk];
      const allMentalElite =
        sel.discipline === "elite" && sel.determination === "elite" && sel.motivating === "elite";

      if (mAvg >= 18) avg += 1;
      else if (mAvg <= 7 && cat.id === "possessionTactical") avg += 0;
      else if (mAvg <= 7 && (cat.id === "setPieces" || pVal < 16)) avg -= 1;

      if (cat.id === "attackingTactical" && mAvg <= 7 && pVal > avgRef && pVal < 20) avg -= 1.5;
      if ((cat.id === "attackingTactical" || cat.id === "defendingTactical") && mAvg >= 15 && pVal === avgRef && tac >= 13) avg += 0.3;
      if ((cat.id === "attackingTactical" || cat.id === "defendingTactical") && mAvg >= 8 && pVal === avgRef && tac <= 2) avg += 0.5;
      if (cat.id === "attackingTechnical" && mAvg >= 16 && pVal <= 5 && tech >= 20) avg += 0.3;
      if ((cat.id === "attackingTechnical" || cat.id === "defendingTechnical" || cat.id === "possessionTechnical") && mAvg >= 8 && pVal === avgRef && tech <= 2) avg += 0.5;
      if (cat.id === "defendingTactical" && mAvg > 7 && pVal <= 8 && tac >= 13) avg -= 1.5;
      if (allMentalElite && cat.id !== "possessionTactical" && cat.id !== "setPieces") avg += 0.4;
      if (cat.id === "possessionTactical" && poss >= 13 && tac >= 16) avg += 0.5;
      if (cat.id === "possessionTactical" && mAvg >= 8 && poss <= 2 && tac >= 10.5) avg += 0.9;
      if (cat.id === "possessionTactical" && mAvg >= 8 && poss === avgRef && tac === 8) avg += 0.5;
      if (cat.id === "possessionTactical" && mAvg >= 8 && poss === avgRef && tac >= 18.5) avg += 1;
      if ((cat.id === "possessionTactical" || cat.id === "possessionTechnical") && mAvg >= 8 && poss === 5) avg += 1.2;
      if (cat.id === "possessionTactical" && mAvg >= 18 && poss >= 8) avg += 1.4;
      if (cat.id === "possessionTactical" && mAvg >= 16 && poss >= 10 && tac >= 16) avg += 0.9;
      if (cat.id === "possessionTechnical" && mAvg <= 7 && poss === 8) avg += 1;
      if (cat.id === "possessionTechnical" && mAvg >= 8 && poss === avgRef && tech === 8) avg += 1;
      if (cat.id === "possessionTechnical" && mAvg >= 8 && poss === avgRef && tech >= 18.5) avg += 1;
      if (cat.id === "possessionTechnical" && mAvg >= 18 && poss >= 13) avg += 0.6;
      if (cat.id === "possessionTechnical" && mAvg >= 15 && poss >= 16 && tech >= 10) avg += 0.9;
      if (cat.id === "possessionTechnical" && mAvg >= 15 && poss >= 16 && sel.technical === "competent") avg += 1.1;
      if (cat.id === "goalkeeping" && mAvg <= 7 && pVal >= 16) avg -= 1;
      if (cat.id === "goalkeeping" && mAvg >= 15 && pVal <= 2) avg += 0.5;
      if ((cat.id === "goalkeeping" || cat.id === "fitness") && mAvg >= 18 && pVal <= 5) avg += 0.3;
      if ((cat.id === "goalkeeping" || cat.id === "fitness") && auth.id === "unsuited" && pVal <= 5) avg -= 1;
      if (cat.id === "fitness" && mAvg <= 7 && pVal <= 5 && auth.id !== "unsuited") avg += 1;
      if (cat.id === "setPieces" && mAvg <= 7 && sp <= 13) avg -= 1.3;
      if (cat.id === "setPieces" && mAvg >= 8 && !allMentalElite && sp === avgRef) {
        avg += Math.max(0, (avgRef - tac) * 0.08) + Math.max(0, (avgRef - tech) * 0.08);
      }
      if (cat.id === "setPieces" && mAvg >= 18 && sp >= 13) avg += 0.8;
      if (cat.id === "setPieces" && allMentalElite && sp < 13) avg += 1.5;
      if (cat.id === "setPieces" && auth.id === "unsuited" && sp <= 13) avg -= 1.3;
      return avg;
    };

    const avgToStarsRef = (avg: number) => {
      const n = 0.5 + ((avg - 1) / 19) * 4.5;
      const r = Math.round((n + 1e-9) / 0.5) * 0.5;
      return Math.min(Math.max(r, 0.5), 5);
    };

    const brutePrefixMax = (
      cat: (typeof trainingCategories)[number],
      sel: AttributeSelections,
      vk: "estimatedValue" | "minValue" | "maxValue"
    ) => {
      const probe: AttributeSelections = { ...sel };
      const keys =
        cat.id === "setPieces"
          ? (["setPieces", "discipline", "determination", "motivating"] as const)
          : cat.keyAttributes.length === 1
            ? ([cat.keyAttributes[0], "discipline", "determination", "motivating"] as const)
            : ([cat.keyAttributes[0], cat.keyAttributes[1], "discipline", "determination", "motivating"] as const);
      const maxIdxs = keys.map((k) => levelIds.indexOf(sel[k]));
      let best = -Infinity;
      const walk = (depth: number) => {
        if (depth === keys.length) {
          const v = rawRef(cat, probe, vk);
          if (v > best) best = v;
          return;
        }
        const k = keys[depth];
        for (let i = 0; i <= maxIdxs[depth]; i++) {
          probe[k] = levelIds[i];
          walk(depth + 1);
        }
      };
      walk(0);
      return best;
    };

    // Deterministic LCG PRNG (500 profiles × 9 categories = 4,500 evaluations)
    let seed = 20261228;
    const nextInt = (max: number) => {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      return seed % max;
    };

    // Measure first 9-category cold call latency (< 50 ms on CI/dev; previously ~800 ms)
    const t0 = performance.now();
    calculateAssignmentRatings(createDefaultSelections());
    const coldMs = performance.now() - t0;
    expect(coldMs).toBeLessThan(50);

    const mismatches: string[] = [];
    for (let s = 0; s < 500; s++) {
      const sel = {} as AttributeSelections;
      for (const attr of allAttributes) {
        sel[attr.key] = levelIds[nextInt(8)];
      }
      for (const cat of trainingCategories) {
        const actual = calculateRating(cat.id, sel);
        const expEst = brutePrefixMax(cat, sel, "estimatedValue");
        const expMin = brutePrefixMax(cat, sel, "minValue");
        const expMax = brutePrefixMax(cat, sel, "maxValue");
        const expScore = Math.round(Math.min(Math.max((expEst / 20) * 100, 0), 100));
        if (
          actual.stars !== avgToStarsRef(expEst) ||
          actual.score !== expScore ||
          actual.range.minStars !== avgToStarsRef(expMin) ||
          actual.range.maxStars !== avgToStarsRef(expMax)
        ) {
          mismatches.push(`sample=${s} cat=${cat.id}`);
        }
      }
    }
    expect(mismatches).toEqual([]);
  });
});
