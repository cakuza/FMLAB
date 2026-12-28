"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  evaluateMentoringGroup,
  FM27_PPM_TRAITS,
  MENTEE_ROLE_ARCHETYPES,
  type MenteeRoleArchetypeId,
  type MenteeSlotInput,
  type MenteeSquadUnitId,
  MENTOR_HIERARCHY_OPTIONS,
  type MentorHierarchyId,
  type MentorSlotInput
} from "@/lib/fm27MentoringSimulator";
import { MEDIA_HANDLING_STYLES, type MediaHandlingId, PERSONALITIES } from "@/lib/fm27PersonalitySolver";
import { trackToolInteract } from "@/lib/fm27Analytics";

const SIM_PRESETS: {
  id: string;
  label: string;
  mentor: MentorSlotInput;
  mentees: [MenteeSlotInput, MenteeSlotInput];
}[] = [
  {
    id: "ideal_citizen",
    label: "Gold-Standard Group",
    mentor: {
      personalityId: "model_citizen",
      mediaStyle: "level_headed",
      hierarchy: "team_leader",
      traitIds: ["plays_one_twos", "places_shots"]
    },
    mentees: [
      {
        name: "17yo Channel Striker",
        personalityId: "balanced",
        mediaStyle: "media_friendly",
        squadUnit: "senior_training",
        roleArchetype: "speed_striker"
      },
      {
        name: "18yo Inside Forward",
        personalityId: "ambitious",
        mediaStyle: "media_friendly",
        squadUnit: "senior_training",
        roleArchetype: "inside_winger"
      }
    ]
  },
  {
    id: "outspoken_trap",
    label: "Outspoken Veteran Trap",
    mentor: {
      personalityId: "driven",
      mediaStyle: "outspoken",
      hierarchy: "team_leader",
      traitIds: ["shoots_from_distance", "argues_with_officials"]
    },
    mentees: [
      {
        name: "16yo Fickle + Evasive Gem",
        personalityId: "fickle",
        mediaStyle: "evasive",
        squadUnit: "senior_training",
        roleArchetype: "playmaker_10"
      },
      {
        name: "17yo U18 Prospect",
        personalityId: "fairly_determined",
        mediaStyle: "none",
        squadUnit: "youth_squad",
        roleArchetype: "box_to_box_8"
      }
    ]
  },
  {
    id: "ppm_conflict",
    label: "Role & PPM Mismatch",
    mentor: {
      personalityId: "resolute",
      mediaStyle: "reserved",
      hierarchy: "highly_influential",
      traitIds: ["comes_deep", "stays_back", "short_simple_passes"]
    },
    mentees: [
      {
        name: "18yo Half-Back (#6)",
        personalityId: "balanced",
        mediaStyle: "level_headed",
        squadUnit: "senior_training",
        roleArchetype: "holding_dm_6"
      },
      {
        name: "17yo Pacy Poacher",
        personalityId: "spirited",
        mediaStyle: "media_friendly",
        squadUnit: "senior_training",
        roleArchetype: "speed_striker"
      }
    ]
  }
];

const SELECT_STYLE: React.CSSProperties = {
  width: "100%",
  height: 35,
  borderRadius: 8,
  border: "1px solid var(--line-strong)",
  background: "var(--bg-canvas)",
  color: "var(--ink-1)",
  padding: "0 9px",
  fontSize: 12.5,
  lineHeight: "33px",
  whiteSpace: "nowrap",
  overflow: "hidden",
  textOverflow: "ellipsis",
  outline: "none"
};

const COMPACT_MEDIA_NOTES: Record<MediaHandlingId, string> = {
  media_friendly: "Controversy ≤14",
  level_headed: "Controversy ≤14, Loy 11+",
  evasive: "Pro 15+, Pressure 15+",
  reserved: "Pro 15+, Controversy ≤5",
  unflappable: "Pressure 15+, Temp 15+",
  outspoken: "Controversy 15–20",
  volatile: "Temperament 3–6",
  confrontational: "Temp ≤7, Sport ≤7",
  short_tempered: "Temperament 1–2"
};

const COMPACT_HIERARCHY_LABELS: Record<MentorHierarchyId, string> = {
  team_leader: "Team Leader",
  highly_influential: "Highly Influential",
  influential: "Influential Player",
  other_player: "Regular / New Signing"
};

const COMPACT_ROLE_HEADERS: Record<MenteeRoleArchetypeId, string> = {
  speed_striker: "Speed Striker",
  inside_winger: "Inside / Wide Forward",
  playmaker_10: "Central Playmaker",
  box_to_box_8: "Two-Way #8",
  holding_dm_6: "Holding DM (#6)",
  wing_back: "Wing-Back",
  centre_back: "Centre-Back"
};

const MENTEE_PERSONALITIES = PERSONALITIES.filter((p) => !p.minAge23);

function fmtRange(r: [number, number]): string {
  return r[0] === r[1] ? `${r[0]}` : `${r[0]}–${r[1]}`;
}

export function Fm27MentoringSimulator() {
  const [presetId, setPresetId] = useState<string | null>("ideal_citizen");
  const [mentor, setMentor] = useState<MentorSlotInput>(SIM_PRESETS[0].mentor);
  const [mentees, setMentees] = useState<[MenteeSlotInput, MenteeSlotInput]>(SIM_PRESETS[0].mentees);

  const evaluation = useMemo(() => evaluateMentoringGroup(mentor, mentees), [mentor, mentees]);

  const applyPreset = (p: (typeof SIM_PRESETS)[number]) => {
    trackToolInteract("mentoringguide", `preset_${p.id}`, 1000);
    setPresetId(p.id);
    setMentor({ ...p.mentor, traitIds: [...p.mentor.traitIds] });
    setMentees([{ ...p.mentees[0] }, { ...p.mentees[1] }]);
  };

  const toggleTrait = (traitId: string) => {
    trackToolInteract("mentoringguide", "toggle_ppm", 1000);
    setPresetId(null);
    setMentor((prev) => ({
      ...prev,
      traitIds: prev.traitIds.includes(traitId)
        ? prev.traitIds.filter((x) => x !== traitId)
        : [...prev.traitIds, traitId]
    }));
  };

  const updateMentee = (idx: 0 | 1, patch: Partial<MenteeSlotInput>) => {
    setPresetId(null);
    setMentees((prev) => {
      const next: [MenteeSlotInput, MenteeSlotInput] = [{ ...prev[0] }, { ...prev[1] }];
      const updated = { ...next[idx], ...patch };
      if (patch.roleArchetype) {
        updated.name = COMPACT_ROLE_HEADERS[patch.roleArchetype];
      }
      next[idx] = updated;
      return next;
    });
  };

  const bannerColors =
    evaluation.overallTone === "safe"
      ? { bg: "var(--accent-soft)", border: "var(--accent-line)", ink: "var(--accent-ink)" }
      : evaluation.overallTone === "danger"
      ? { bg: "var(--danger-soft)", border: "var(--danger-line)", ink: "var(--danger-ink)" }
      : { bg: "var(--gold-soft)", border: "var(--gold-line)", ink: "var(--gold-ink)" };

  return (
    <section
      aria-label="Interactive FM27 3-Player Mentoring Group and PPM Contamination Simulator"
      style={{
        margin: "18px 0 28px",
        padding: "16px",
        borderRadius: 16,
        background: "var(--bg-elevated)",
        border: "1px solid var(--line-strong)"
      }}
    >
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 10,
          paddingBottom: 12,
          borderBottom: "1px solid var(--line)"
        }}
      >
        <div>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
            <span className="iw-best-mini">INTERACTIVE SIMULATOR</span>
            <strong style={{ fontSize: 15, color: "var(--ink-1)" }}>
              FM27 Mentoring Group &amp; Player Trait Risk Checker
            </strong>
          </div>
          <div style={{ fontSize: 12, color: "var(--ink-3)", marginTop: 3 }}>
            Test 1 Senior Mentor + 2 Wonderkids for hidden Professionalism/Controversy rub-off &amp; bad Player Trait (PPM) transfers
          </div>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 6 }}>
          {SIM_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              className={`iw-chip ${presetId === p.id ? "is-active" : ""}`}
              onClick={() => applyPreset(p)}
            >
              <span>{p.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Live Group Verdict Banner */}
      <div
        style={{
          marginTop: 12,
          padding: "10px 13px",
          borderRadius: 11,
          background: bannerColors.bg,
          border: `1px solid ${bannerColors.border}`,
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 8
        }}
      >
        <strong style={{ fontSize: 13.5, color: bannerColors.ink }}>
          {evaluation.overallVerdict}
        </strong>
        <span className="tabular" style={{ fontSize: 12, fontWeight: 600, color: "var(--ink-1)" }}>
          Mentor Professionalism: {fmtRange(evaluation.mentorProRange)} · Pressure:{" "}
          {fmtRange(evaluation.mentorPreRange)} · Controversy:{" "}
          {fmtRange(evaluation.mentorConRange)}
        </span>
      </div>

      {/* Senior Mentor Configuration Card */}
      <div
        style={{
          marginTop: 12,
          padding: "13px 14px",
          borderRadius: 12,
          background: "var(--bg-canvas)",
          border: "1px solid var(--line)"
        }}
      >
        <div
          style={{
            fontSize: 11,
            fontWeight: 700,
            color: "var(--accent-ink)",
            textTransform: "uppercase",
            letterSpacing: "0.04em",
            marginBottom: 8
          }}
        >
          1. Senior Mentor Profile (Age 23+ First-Team Squad)
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(172px, 1fr))",
            gap: 10,
            alignItems: "start"
          }}
        >
          <label style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: 11.5, color: "var(--ink-2)" }}>
            <span>Visible Personality</span>
            <select
              name="mentor_personality"
              value={mentor.personalityId}
              style={SELECT_STYLE}
              onChange={(e) => {
                setPresetId(null);
                setMentor((prev) => ({ ...prev, personalityId: e.target.value }));
              }}
            >
              {PERSONALITIES.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
          </label>

          <label style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: 11.5, color: "var(--ink-2)" }}>
            <span>Media Handling Style</span>
            <select
              name="mentor_media"
              value={mentor.mediaStyle}
              style={SELECT_STYLE}
              onChange={(e) => {
                setPresetId(null);
                setMentor((prev) => ({
                  ...prev,
                  mediaStyle: e.target.value as MediaHandlingId | "none"
                }));
              }}
            >
              <option value="none">Not Checked Yet</option>
              {MEDIA_HANDLING_STYLES.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>
            <span style={{ fontSize: 10.5, color: "var(--ink-3)", lineHeight: 1.25 }}>
              {mentor.mediaStyle === "none"
                ? "Check Personal Info screen"
                : COMPACT_MEDIA_NOTES[mentor.mediaStyle]}
            </span>
          </label>

          <label style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: 11.5, color: "var(--ink-2)" }}>
            <span>Dressing-Room Hierarchy</span>
            <select
              name="mentor_hierarchy"
              value={mentor.hierarchy}
              style={SELECT_STYLE}
              onChange={(e) => {
                setPresetId(null);
                setMentor((prev) => ({
                  ...prev,
                  hierarchy: e.target.value as MentorHierarchyId
                }));
              }}
            >
              {MENTOR_HIERARCHY_OPTIONS.map((h) => (
                <option key={h.id} value={h.id}>
                  {COMPACT_HIERARCHY_LABELS[h.id]}
                </option>
              ))}
            </select>
            <span style={{ fontSize: 10.5, color: "var(--ink-3)", lineHeight: 1.25 }}>
              {MENTOR_HIERARCHY_OPTIONS.find((h) => h.id === mentor.hierarchy)?.pullLabel}
            </span>
          </label>
        </div>

        {/* Mentor's Active Player Traits */}
        <div style={{ marginTop: 11 }}>
          <div style={{ fontSize: 11.5, fontWeight: 600, color: "var(--ink-2)", marginBottom: 6 }}>
            Mentor&apos;s Existing Player Traits (click any traits the veteran currently holds):
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {FM27_PPM_TRAITS.map((tr) => {
              const on = mentor.traitIds.includes(tr.id);
              const isUniversalRisk = Boolean(tr.universalWarning);
              return (
                <button
                  key={tr.id}
                  type="button"
                  onClick={() => toggleTrait(tr.id)}
                  style={{
                    minHeight: 27,
                    padding: "3px 10px",
                    borderRadius: 999,
                    fontSize: 11.5,
                    fontWeight: on ? 600 : 500,
                    cursor: "pointer",
                    border: `1px solid ${
                      on
                        ? isUniversalRisk
                          ? "var(--danger-line)"
                          : "var(--accent-line)"
                        : "var(--line)"
                    }`,
                    background: on
                      ? isUniversalRisk
                        ? "var(--danger-soft)"
                        : "var(--accent-soft)"
                      : "var(--bg-elevated)",
                    color: on
                      ? isUniversalRisk
                        ? "var(--danger-ink)"
                        : "var(--accent-ink)"
                      : "var(--ink-2)"
                  }}
                >
                  {on ? "✓ " : "+ "}
                  {tr.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Mentor Diagnostic Flags */}
        {evaluation.mentorFlags.length > 0 && (
          <div style={{ display: "flex", flexDirection: "column", gap: 5, marginTop: 10 }}>
            {evaluation.mentorFlags.map((fl, i) => (
              <div
                key={i}
                style={{
                  fontSize: 11.5,
                  padding: "6px 9px",
                  borderRadius: 8,
                  background:
                    fl.tone === "positive"
                      ? "var(--accent-soft)"
                      : fl.tone === "danger"
                      ? "var(--danger-soft)"
                      : "var(--gold-soft)",
                  color:
                    fl.tone === "positive"
                      ? "var(--accent-ink)"
                      : fl.tone === "danger"
                      ? "var(--danger-ink)"
                      : "var(--gold-ink)",
                  border: `1px solid ${
                    fl.tone === "positive"
                      ? "var(--accent-line)"
                      : fl.tone === "danger"
                      ? "var(--danger-line)"
                      : "var(--gold-line)"
                  }`
                }}
              >
                {fl.text}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 2 Wonderkid Mentee Cards */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(265px, 1fr))",
          gap: 10,
          marginTop: 10
        }}
      >
        {([0, 1] as const).map((idx) => {
          const m = mentees[idx];
          const out = evaluation.menteeOutcomes[idx];
          const cardBorder =
            out.verdictTone === "safe"
              ? "var(--accent-line)"
              : out.verdictTone === "danger"
              ? "var(--danger-line)"
              : "var(--gold-line)";
          const pillInk =
            out.verdictTone === "safe"
              ? "var(--accent-ink)"
              : out.verdictTone === "danger"
              ? "var(--danger-ink)"
              : "var(--gold-ink)";

          return (
            <div
              key={idx}
              style={{
                padding: "13px 14px",
                borderRadius: 12,
                background: "var(--bg-canvas)",
                border: `1px solid ${cardBorder}`,
                display: "flex",
                flexDirection: "column",
                gap: 8,
                minWidth: 0
              }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, minWidth: 0 }}>
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    color: "var(--info-ink)",
                    textTransform: "uppercase",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    minWidth: 0
                  }}
                >
                  Mentee {idx + 1} · {m.name}
                </span>
                <span
                  className="tabular"
                  title="Solved 1–20 hidden Professionalism range"
                  style={{ fontSize: 11, color: "var(--ink-3)", whiteSpace: "nowrap", flexShrink: 0 }}
                >
                  {out.valid ? `Pro: ${fmtRange(out.menteeProRange)}` : "Invalid Pair"}
                </span>
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(135px, 1fr))",
                  gap: 8,
                  alignItems: "end"
                }}
              >
                <label style={{ display: "flex", flexDirection: "column", gap: 3, fontSize: 11, color: "var(--ink-3)" }}>
                  <span>Personality</span>
                  <select
                    name={`mentee_${idx + 1}_personality`}
                    value={m.personalityId}
                    style={SELECT_STYLE}
                    onChange={(e) => updateMentee(idx, { personalityId: e.target.value })}
                  >
                    {MENTEE_PERSONALITIES.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label style={{ display: "flex", flexDirection: "column", gap: 3, fontSize: 11, color: "var(--ink-3)" }}>
                  <span>Media Handling</span>
                  <select
                    name={`mentee_${idx + 1}_media`}
                    value={m.mediaStyle}
                    style={SELECT_STYLE}
                    onChange={(e) =>
                      updateMentee(idx, { mediaStyle: e.target.value as MediaHandlingId | "none" })
                    }
                  >
                    <option value="none">Any / Unknown</option>
                    {MEDIA_HANDLING_STYLES.map((ms) => (
                      <option key={ms.id} value={ms.id}>
                        {ms.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label style={{ display: "flex", flexDirection: "column", gap: 3, fontSize: 11, color: "var(--ink-3)" }}>
                  <span>Target FM27 Role</span>
                  <select
                    name={`mentee_${idx + 1}_role`}
                    value={m.roleArchetype}
                    style={SELECT_STYLE}
                    onChange={(e) =>
                      updateMentee(idx, {
                        roleArchetype: e.target.value as MenteeRoleArchetypeId
                      })
                    }
                  >
                    {MENTEE_ROLE_ARCHETYPES.map((ra) => (
                      <option key={ra.id} value={ra.id}>
                        {ra.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label style={{ display: "flex", flexDirection: "column", gap: 3, fontSize: 11, color: "var(--ink-3)" }}>
                  <span>Training Squad</span>
                  <select
                    name={`mentee_${idx + 1}_squad`}
                    value={m.squadUnit}
                    style={SELECT_STYLE}
                    onChange={(e) =>
                      updateMentee(idx, { squadUnit: e.target.value as MenteeSquadUnitId })
                    }
                  >
                    <option value="senior_training">First-Team Training ✓</option>
                    <option value="youth_squad">U18 / U21 Squad (Ineligible)</option>
                  </select>
                </label>
              </div>

              <div
                style={{
                  marginTop: 2,
                  padding: "8px 10px",
                  borderRadius: 9,
                  background: "var(--bg-elevated)",
                  border: "1px solid var(--line)"
                }}
              >
                <div style={{ fontSize: 12.5, fontWeight: 700, color: pillInk }}>{out.headline}</div>
                <div
                  style={{
                    marginTop: 6,
                    display: "flex",
                    flexDirection: "column",
                    gap: 4,
                    fontSize: 11.5,
                    color: "var(--ink-2)",
                    lineHeight: 1.48
                  }}
                >
                  {out.notes.map((n, nIdx) => (
                    <div key={nIdx} style={{ display: "flex", alignItems: "flex-start", gap: 6 }}>
                      <span style={{ color: pillInk, fontWeight: 700, flexShrink: 0 }}>•</span>
                      <span>{n}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div
        style={{
          marginTop: 11,
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 8,
          fontSize: 12,
          color: "var(--ink-3)"
        }}
      >
        <span>
          Need all 9 hidden attributes or full Youth Intake squad screening?
        </span>
        <div style={{ display: "inline-flex", flexWrap: "wrap", gap: 8 }}>
          <Link
            href="/fm27-personality-calculator"
            className="iw-chip"
            style={{ textDecoration: "none", color: "var(--ink-1)", minHeight: 28 }}
          >
            <span>40-Personality Batch Decoder →</span>
          </Link>
          <Link
            href="/fm27-ca-calculator"
            className="iw-chip"
            style={{ textDecoration: "none", color: "var(--ink-1)", minHeight: 28 }}
          >
            <span>CA &amp; Meta Efficiency Calculator →</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
