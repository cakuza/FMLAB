import { describe, expect, it } from "vitest";
import { evaluateMentoringGroup } from "@/lib/fm27MentoringSimulator";

describe("fm27MentoringSimulator", () => {
  it("approves a Model Citizen + Level-headed Team Leader mentoring two Balanced / Fickle senior-training wonderkids", () => {
    const res = evaluateMentoringGroup(
      {
        personalityId: "model_citizen",
        mediaStyle: "level_headed",
        hierarchy: "team_leader",
        traitIds: ["plays_one_twos", "places_shots"]
      },
      [
        {
          name: "Mentee 1 (17yo ST)",
          personalityId: "balanced",
          mediaStyle: "media_friendly",
          squadUnit: "senior_training",
          roleArchetype: "speed_striker"
        },
        {
          name: "Mentee 2 (18yo W)",
          personalityId: "ambitious",
          mediaStyle: "media_friendly",
          squadUnit: "senior_training",
          roleArchetype: "inside_winger"
        }
      ]
    );

    expect(res.overallTone).toBe("safe");
    expect(res.mentorProRange[0]).toBeGreaterThanOrEqual(15);
    expect(res.mentorConRange[1]).toBeLessThanOrEqual(14);
    expect(res.menteeOutcomes[0].proDirection).toBe("upgrade");
    expect(res.menteeOutcomes[0].synergisticTraits).toContain("Plays One-Twos");
  });

  it("flags danger when a veteran carries Outspoken media handling (Controversy 15–20) or toxic Shoots From Distance PPM", () => {
    const res = evaluateMentoringGroup(
      {
        personalityId: "driven",
        mediaStyle: "outspoken",
        hierarchy: "team_leader",
        traitIds: ["shoots_from_distance", "comes_deep"]
      },
      [
        {
          name: "Wonderkid Channel ST",
          personalityId: "fickle",
          mediaStyle: "evasive",
          squadUnit: "senior_training",
          roleArchetype: "speed_striker"
        }
      ]
    );

    expect(res.overallTone).toBe("danger");
    expect(res.mentorConRange).toEqual([15, 20]);
    expect(res.menteeOutcomes[0].toxicTraits.map((t) => t.label)).toContain("Shoots From Distance");
    expect(res.menteeOutcomes[0].toxicTraits.map((t) => t.label)).toContain("Comes Deep To Get Ball");
  });

  it("warns when a mentee is still in the U18/U21 squad or already holds higher Professionalism than the mentor", () => {
    const res = evaluateMentoringGroup(
      {
        personalityId: "balanced",
        mediaStyle: "media_friendly",
        hierarchy: "influential",
        traitIds: []
      },
      [
        {
          name: "High-Pro U18 Gem",
          personalityId: "resolute",
          mediaStyle: "reserved",
          squadUnit: "youth_squad",
          roleArchetype: "holding_dm_6"
        }
      ]
    );

    expect(res.menteeOutcomes[0].eligible).toBe(false);
    expect(res.menteeOutcomes[0].proDirection).toBe("downgrade");
    expect(res.overallTone).toBe("danger");
  });

  it("resolves co-occurring single-dropdown media tags (Ambitious + Volatile, Model Citizen + Evasive, Fickle + Unflappable)", () => {
    const volatileMentor = evaluateMentoringGroup(
      {
        personalityId: "ambitious",
        mediaStyle: "volatile",
        hierarchy: "team_leader",
        traitIds: []
      },
      [
        {
          name: "17yo Unflappable Gem",
          personalityId: "fickle",
          mediaStyle: "unflappable",
          squadUnit: "senior_training",
          roleArchetype: "inside_winger"
        }
      ]
    );

    expect(volatileMentor.mentorValid).toBe(true);
    expect(volatileMentor.mentorTemRange).toEqual([3, 6]);
    expect(volatileMentor.overallTone).toBe("danger");
    expect(volatileMentor.mentorFlags.some((f) => f.tone === "danger" && f.text.includes("Volatile"))).toBe(true);
    expect(volatileMentor.menteeOutcomes[0].valid).toBe(true);
    expect(volatileMentor.menteeOutcomes[0].menteePreRange[0]).toBeGreaterThanOrEqual(15);

    const evasiveCitizen = evaluateMentoringGroup(
      {
        personalityId: "model_citizen",
        mediaStyle: "evasive",
        hierarchy: "team_leader",
        traitIds: []
      },
      [
        {
          name: "18yo Prospect",
          personalityId: "balanced",
          mediaStyle: "media_friendly",
          squadUnit: "senior_training",
          roleArchetype: "box_to_box_8"
        }
      ]
    );

    expect(evasiveCitizen.mentorValid).toBe(true);
    expect(evasiveCitizen.mentorProRange).toEqual([15, 20]);
    expect(evasiveCitizen.mentorTemRange).toEqual([15, 15]);
    expect(evasiveCitizen.overallTone).toBe("safe");
  });

  it("flags genuinely impossible FM27 Personality + Media pairs (e.g. Balanced + Evasive) without fabricating dummy 1–20 upgrades", () => {
    const impossibleMentee = evaluateMentoringGroup(
      {
        personalityId: "model_citizen",
        mediaStyle: "level_headed",
        hierarchy: "team_leader",
        traitIds: []
      },
      [
        {
          name: "Impossible Balanced + Evasive",
          personalityId: "balanced",
          mediaStyle: "evasive",
          squadUnit: "senior_training",
          roleArchetype: "playmaker_10"
        }
      ]
    );

    expect(impossibleMentee.menteeOutcomes[0].valid).toBe(false);
    expect(impossibleMentee.menteeOutcomes[0].verdictTone).toBe("caution");
    expect(impossibleMentee.menteeOutcomes[0].proDirection).toBe("plateau");
    expect(impossibleMentee.menteeOutcomes[0].menteeProRange[1]).toBeLessThanOrEqual(14);
    expect(impossibleMentee.overallTone).toBe("caution");
  });

  it("never false-approves unverified Driven/Balanced mentors as safe green and warns on Determination/Ambition trade-offs", () => {
    const unverifiedDriven = evaluateMentoringGroup(
      {
        personalityId: "driven",
        mediaStyle: "none",
        hierarchy: "team_leader",
        traitIds: []
      },
      [
        {
          name: "17yo Balanced ST",
          personalityId: "balanced",
          mediaStyle: "media_friendly",
          squadUnit: "senior_training",
          roleArchetype: "speed_striker"
        }
      ]
    );
    expect(unverifiedDriven.overallTone).toBe("caution");

    const detTradeOff = evaluateMentoringGroup(
      {
        personalityId: "fairly_professional",
        mediaStyle: "reserved",
        hierarchy: "team_leader",
        traitIds: []
      },
      [
        {
          name: "17yo Driven Winger",
          personalityId: "driven",
          mediaStyle: "media_friendly",
          squadUnit: "senior_training",
          roleArchetype: "inside_winger"
        }
      ]
    );
    expect(detTradeOff.menteeOutcomes[0].verdictTone).toBe("caution");
    expect(detTradeOff.menteeOutcomes[0].notes.some((n) => n.includes("Determination Trade-Off"))).toBe(true);
  });
});
