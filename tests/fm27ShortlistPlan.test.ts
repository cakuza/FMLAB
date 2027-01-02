import { describe, expect, it } from "vitest";
import { findMatchingTacticIdForClub, FM27_SAVE_CLUBS } from "@/lib/fm27ClubPlannerData";
import { FM27_RAW_PAYLOAD } from "@/lib/fm27StaffData";
import {
  FM27_BACKROOM_STAFF,
  FM27_FREE_AGENTS,
  FM27_WONDERKIDS
} from "@/lib/fm27RecruitmentData";
import { FM27_TACTICS } from "@/lib/fm27TacticsData";
import {
  buildShortlistCsv,
  computeShortlistBudgetSummary,
  encodeShortlistShareHash,
  parseShortlistShareHash
} from "@/lib/fm27ShortlistPlan";

describe("fm27ShortlistPlan & club tactic links", () => {
  it("encodes and parses valid shortlist share hashes and rejects unknown IDs", () => {
    const coachId = FM27_RAW_PAYLOAD.coaches[0].id;
    const wkId = FM27_WONDERKIDS.find((w) => w.club !== "Free Agent")!.id;
    const brId = FM27_BACKROOM_STAFF[0].id;
    const clubId = "cl_como";

    const hash = encodeShortlistShareHash({
      coachIds: [coachId, coachId, "fake_coach_xyz"],
      recIds: [wkId, brId, "fake_rec_999"],
      clubId
    });
    expect(hash.startsWith("shortlist&")).toBe(true);
    expect(hash).not.toContain("fake_coach_xyz");
    expect(hash).not.toContain("fake_rec_999");

    const parsed = parseShortlistShareHash(`#${hash}`);
    expect(parsed.isSharedPlan).toBe(true);
    expect(parsed.coachIds).toEqual([coachId]);
    expect(parsed.recIds).toEqual([wkId, brId]);
    expect(parsed.clubId).toBe("cl_como");

    // Club-only hash preselects club budget without overriding user's own shortlist
    const clubOnly = parseShortlistShareHash("#shortlist&club=cl_como");
    expect(clubOnly.isSharedPlan).toBe(false);
    expect(clubOnly.clubId).toBe("cl_como");
    expect(clubOnly.coachIds).toEqual([]);
    expect(clubOnly.recIds).toEqual([]);
  });

  it("computes transfer fee range, known wage range, unlisted count, and club budget headroom", () => {
    const paidWk = FM27_WONDERKIDS.find((w) => w.club !== "Free Agent" && w.askMaxM > 0 && w.wageK > 0)!;
    const freeFa = FM27_FREE_AGENTS.find((f) => f.club === "Free Agent" && f.estWageMinK && f.estWageMaxK)!;
    const br = FM27_BACKROOM_STAFF[0];
    const freeCoach = FM27_RAW_PAYLOAD.coaches.find((c) => c.c === "Free Agent")!;

    const summary = computeShortlistBudgetSummary({
      coachIds: [freeCoach.id],
      recIds: [paidWk.id, freeFa.id, br.id],
      clubId: "cl_arsenal"
    });
    expect(summary.totalTargets).toBe(4);
    expect(summary.feeMinM).toBe(Math.round(paidWk.askMinM * 10) / 10);
    expect(summary.feeMaxM).toBe(Math.round(paidWk.askMaxM * 10) / 10);
    expect(summary.wageMinK).toBe(Math.round((paidWk.wageK + (freeFa.estWageMinK ?? 0)) * 10) / 10);
    expect(summary.wageMaxK).toBe(Math.round((paidWk.wageK + (freeFa.estWageMaxK ?? 0)) * 10) / 10);
    expect(summary.unlistedWageCount).toBe(2); // free coach + backroom staff
    expect(summary.clubBudgetM).toBe(152.7);
    expect(summary.headroomMinM).toBe(Math.round((152.7 - summary.feeMaxM) * 10) / 10);
  });

  it("exports RFC-4180 CSV with header, proper quoting, and linked Free-Agent Wonderkid wage range", () => {
    const paidWk = FM27_WONDERKIDS.find((w) => w.club !== "Free Agent")!;
    const freeWk = FM27_WONDERKIDS.find(
      (w) =>
        w.club === "Free Agent" &&
        FM27_FREE_AGENTS.some((f) => f.id === w.id && f.estWageMinK && f.estWageMaxK)
    )!;
    const csv = buildShortlistCsv({
      coachIds: [FM27_RAW_PAYLOAD.coaches[0].id],
      recIds: [paidWk.id, freeWk.id, FM27_BACKROOM_STAFF[0].id],
      curr: "GBP",
      period: "wk"
    });
    const rows = csv.split("\r\n");
    expect(rows[0]).toBe("Category,Name,Age,Nationality,Club,Role / Specialty,Rating / CA,PA / Tier,Est. Transfer Fee,Wage");
    expect(rows.length).toBe(5);
    const freeWkRow = rows.find((r) => r.includes(freeWk.name))!;
    expect(freeWkRow).toBeTruthy();
    expect(freeWkRow.endsWith(",Free Agent")).toBe(false);
    expect(freeWkRow).toMatch(/£[\d.]+(?:k)?\/wk-£[\d.]+(?:k)?\/wk$/);
  });

  it("maps 34/34 save clubs to an existing tactic blueprint ID inside FM27_TACTICS", () => {
    expect(FM27_SAVE_CLUBS.length).toBe(34);
    const validIds = new Set(FM27_TACTICS.map((t) => t.id));
    for (const club of FM27_SAVE_CLUBS) {
      const tacticId = findMatchingTacticIdForClub(club);
      expect(validIds.has(tacticId), `${club.id} mapped to invalid tactic ${tacticId}`).toBe(true);
    }
  });
});
