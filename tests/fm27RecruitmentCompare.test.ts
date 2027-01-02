import { describe, expect, it } from "vitest";
import {
  FM27_BACKROOM_STAFF,
  FM27_FREE_AGENTS,
  FM27_WONDERKIDS
} from "@/lib/fm27RecruitmentData";
import {
  buildRecruitmentCaHandoffHref,
  compareBackroomStaff,
  compareFreeAgents,
  compareWonderkids,
  evaluateRecruitmentBenchmark,
  matchesLowWageFilter,
  resolveBenchmarkPosGroup
} from "@/lib/fm27RecruitmentCompare";

describe("fm27RecruitmentCompare", () => {
  it("resolves primary position group cleanly from FM27 pos strings", () => {
    expect(resolveBenchmarkPosGroup("GK", "GK")).toBe("gk");
    expect(resolveBenchmarkPosGroup("D (C)", "CB")).toBe("cb");
    expect(resolveBenchmarkPosGroup("D/WB (L)", "FB")).toBe("fb");
    expect(resolveBenchmarkPosGroup("DM, M (C)", "DM_CM")).toBe("dm");
    expect(resolveBenchmarkPosGroup("M (C), AM (C)", "DM_CM")).toBe("cm");
    expect(resolveBenchmarkPosGroup("AM (C), ST (C)", "AM_W")).toBe("am");
    expect(resolveBenchmarkPosGroup("AM (R), AM (L)", "AM_W")).toBe("w");
    expect(resolveBenchmarkPosGroup("ST (C)", "ST")).toBe("st");
  });

  it("evaluates CA and wage benchmarks honestly without fabricating Meta Scores", () => {
    const lamine = FM27_WONDERKIDS.find((w) => w.name.includes("Lamine Yamal"))!;
    const res = evaluateRecruitmentBenchmark({
      ca: lamine.ca,
      posStr: lamine.pos,
      posSlot: lamine.posSlot,
      wageK: lamine.wageK,
      isFreeClub: false,
      divisionId: "epl"
    });
    expect(res.caTier).toBe("p90_elite");
    expect(res.beatsMedianCa).toBe(true);
    expect("metaScore100" in res).toBe(false);

    const youngFree = FM27_FREE_AGENTS.find((f) => f.club === "Free Agent" && f.ca < 120)!;
    const champRes = evaluateRecruitmentBenchmark({
      ca: youngFree.ca,
      posStr: youngFree.pos,
      posSlot: youngFree.posSlot,
      estWageMinK: youngFree.estWageMinK,
      estWageMaxK: youngFree.estWageMaxK,
      isFreeClub: true,
      divisionId: "leagueone"
    });
    expect(champRes.beatsMedianCa).toBe(true);
    expect(champRes.divisionShort).toBe("L1");
  });

  it("applies EUR and annual conversion accurately in matchesLowWageFilter", () => {
    // £25k/wk = €29.25k/wk (passes EUR <= €30k/wk); £26k/wk = €30.42k/wk (fails both GBP 25 and EUR 30)
    expect(matchesLowWageFilter({ club: "Test FC", wageK: 25, estWageMaxK: undefined }, "GBP", "wk")).toBe(true);
    expect(matchesLowWageFilter({ club: "Test FC", wageK: 25.5, estWageMaxK: undefined }, "GBP", "wk")).toBe(false);
    expect(matchesLowWageFilter({ club: "Test FC", wageK: 25.5, estWageMaxK: undefined }, "EUR", "wk")).toBe(true);
    expect(matchesLowWageFilter({ club: "Test FC", wageK: 26, estWageMaxK: undefined }, "EUR", "wk")).toBe(false);
    // Annual: £1.3M/yr = £25k/wk; €1.5M/yr = £24.65k/wk
    expect(matchesLowWageFilter({ club: "Free Agent", wageK: 0, estWageMaxK: 24.5 }, "EUR", "yr")).toBe(true);
    expect(matchesLowWageFilter({ club: "Free Agent", wageK: 0, estWageMaxK: 25 }, "EUR", "yr")).toBe(false);
  });

  it("builds honest CA calculator handoff links with zero fabricated attributes", () => {
    const href = buildRecruitmentCaHandoffHref(
      {
        name: "Test Player",
        pos: "AM (C), ST (C)",
        posSlot: "AM_W",
        foot: "Either",
        wageK: 40,
        club: "Test FC"
      },
      "superlig"
    );
    expect(href).toContain("/fm27-ca-calculator?");
    expect(href).toContain("pos=am");
    expect(href).toContain("wf=18");
    expect(href).toContain("div=superlig");
    expect(href).toContain("wage=40");
    expect(href).not.toContain("pac=");
    expect(href).not.toContain("acc=");
  });

  it("produces structured A vs B comparisons across wonderkids, free agents, and backroom staff", () => {
    const wkRows = compareWonderkids(FM27_WONDERKIDS[0], FM27_WONDERKIDS[1], "epl");
    expect(wkRows.length).toBeGreaterThanOrEqual(7);
    expect(wkRows.some((r) => r.label === "Current Ability (CA)")).toBe(true);

    const faRows = compareFreeAgents(FM27_FREE_AGENTS[0], FM27_FREE_AGENTS[1], "championship");
    expect(faRows.length).toBeGreaterThanOrEqual(7);
    expect(faRows.some((r) => r.label === "Wage Signal")).toBe(true);

    const brRows = compareBackroomStaff(FM27_BACKROOM_STAFF[0], FM27_BACKROOM_STAFF[1]);
    expect(brRows.length).toBeGreaterThanOrEqual(4);
    expect(brRows.some((r) => r.label === "Role & Club")).toBe(true);
  });
});
