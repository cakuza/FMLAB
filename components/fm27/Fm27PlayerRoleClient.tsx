"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { attributeLevels } from "@/lib/attributeLevels";
import {
  GK_TECH_KEYS,
  type ImportedSquadPlayer,
  MENTAL_PLAYER_KEYS,
  OUTFIELD_TECH_KEYS,
  parsePastedPlayerAttributes,
  parseSquadHtmlPlayers,
  PHYSICAL_PLAYER_KEYS,
  PLAYER_ATTR_LABELS,
  type PlayerAttrKey,
  type PlayerPosGroup,
  POSITION_GROUPS,
  scoreBestAcrossAllPositions,
  scorePlayerRoles
} from "@/lib/fm27PlayerRoles";
import {
  copyPlainText,
  Fm27QuickStart,
  Fm27Shell,
  safeReadPrefs,
  safeWritePrefs
} from "./Fm27Shell";
import { Fm27InfoTip } from "./Fm27Tooltip";
import { runDualPassBrowserOcr } from "@/lib/fm27StaffOptimizer";

const ARCHETYPES: {
  id: string;
  label: string;
  pos: PlayerPosGroup;
  patch: Partial<Record<PlayerAttrKey, number>>;
}[] = [
  {
    id: "explosive_if",
    label: "Explosive Inside Forward",
    pos: "w",
    patch: {
      dribbling: 18, firstTouch: 16, finishing: 15, passing: 14, technique: 17,
      anticipation: 16, composure: 15, decisions: 14, flair: 17, offTheBall: 17, teamwork: 13, workRate: 14,
      acceleration: 18, agility: 17, balance: 15, pace: 18, stamina: 15
    }
  },
  {
    id: "playmaking_wb",
    label: "Inverted Playmaking WB",
    pos: "fb",
    patch: {
      crossing: 14, firstTouch: 16, marking: 13, passing: 17, tackling: 14, technique: 16,
      anticipation: 15, composure: 16, concentration: 14, decisions: 16, positioning: 14, teamwork: 16, vision: 16, workRate: 15,
      acceleration: 15, agility: 15, pace: 14, stamina: 16
    }
  },
  {
    id: "aerial_bpcb",
    label: "Aerial Ball-Playing CB",
    pos: "cb",
    patch: {
      heading: 16, marking: 16, passing: 16, tackling: 16, firstTouch: 14, technique: 14,
      aggression: 15, anticipation: 16, bravery: 16, composure: 16, concentration: 15, decisions: 15, positioning: 16,
      acceleration: 15, jumpingReach: 18, pace: 16, strength: 17, stamina: 15
    }
  },
  {
    id: "box_crasher_st",
    label: "Target / Channel Striker",
    pos: "st",
    patch: {
      dribbling: 15, finishing: 16, firstTouch: 15, heading: 17, technique: 15,
      aggression: 16, anticipation: 17, bravery: 17, composure: 16, offTheBall: 17, workRate: 16,
      acceleration: 17, balance: 16, jumpingReach: 18, pace: 17, stamina: 16, strength: 18
    }
  },
  {
    id: "sweeper_gk",
    label: "Modern Sweeper GK",
    pos: "gk",
    patch: {
      aerialReach: 16, commandOfArea: 16, communication: 15, handling: 16, kicking: 17, oneOnOnes: 17, reflexes: 18, passing: 15, firstTouch: 14,
      anticipation: 16, composure: 16, concentration: 16, decisions: 16, positioning: 16,
      acceleration: 15, agility: 18, pace: 14
    }
  }
];

function numToLevelIdx(n: number): number {
  const idx = attributeLevels.findIndex((l) => n <= l.maxValue);
  return idx >= 0 ? idx : 7;
}

function buildPlayerAttrs(patch?: Partial<Record<PlayerAttrKey, number>>): Record<PlayerAttrKey, number> {
  const out = {} as Record<PlayerAttrKey, number>;
  (Object.keys(PLAYER_ATTR_LABELS) as PlayerAttrKey[]).forEach((k) => {
    out[k] = patch?.[k] ?? 12;
  });
  return out;
}

function buildPlayerLevels(nums: Record<PlayerAttrKey, number>): Record<PlayerAttrKey, number> {
  const out = {} as Record<PlayerAttrKey, number>;
  (Object.keys(PLAYER_ATTR_LABELS) as PlayerAttrKey[]).forEach((k) => {
    out[k] = numToLevelIdx(nums[k]);
  });
  return out;
}

export function Fm27PlayerRoleClient({ seoFooter }: { seoFooter: React.ReactNode }) {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [scale, setScale] = useState<"nums" | "words">("nums");
  const [pos, setPos] = useState<PlayerPosGroup>("w");
  const [attrs, setAttrs] = useState<Record<PlayerAttrKey, number>>(() =>
    buildPlayerAttrs(ARCHETYPES[0].patch)
  );
  const [levels, setLevels] = useState<Record<PlayerAttrKey, number>>(() =>
    buildPlayerLevels(buildPlayerAttrs(ARCHETYPES[0].patch))
  );
  const [useMeta, setUseMeta] = useState<boolean>(false);
  const [selectedIpId, setSelectedIpId] = useState<string | null>(null);
  const [selectedOopId, setSelectedOopId] = useState<string | null>(null);
  const [inspectPhase, setInspectPhase] = useState<"ip" | "oop">("ip");
  const [attrFilter, setAttrFilter] = useState<"pos" | "all">("pos");
  const [activePreset, setActivePreset] = useState<string | null>("explosive_if");
  const [showRetrain, setShowRetrain] = useState<boolean>(false);

  const [importOpen, setImportOpen] = useState<boolean>(false);
  const [pasteRaw, setPasteRaw] = useState<string>("");
  const [squadPlayers, setSquadPlayers] = useState<ImportedSquadPlayer[]>([]);
  const [selectedSquadId, setSelectedSquadId] = useState<string>("");
  const [scanBusy, setScanBusy] = useState<boolean>(false);
  const [scanStatus, setScanStatus] = useState<string>("");
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const resultPanelRef = useRef<HTMLElement | null>(null);
  const imgFileRef = useRef<HTMLInputElement | null>(null);
  const htmlFileRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const prefs = safeReadPrefs();
    if (prefs.theme === "light") setTheme("light");
    if (prefs.calcScale === "words") setScale("words");
    try {
      const h = window.location.hash || "";
      if (h.includes("pos=")) {
        const params = new URLSearchParams(h.slice(1));
        const p = params.get("pos") as PlayerPosGroup | null;
        const rId = params.get("role");
        const ph = params.get("phase") as "ip" | "oop" | null;
        if (p && POSITION_GROUPS.some((g) => g.id === p)) setPos(p);
        if (ph === "ip" && rId) {
          setSelectedIpId(rId);
          setInspectPhase("ip");
        } else if (ph === "oop" && rId) {
          setSelectedOopId(rId);
          setInspectPhase("oop");
        }
      }
    } catch {
      // ignore hash
    }
  }, []);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg(null), 2200);
  };

  const applySquadPlayer = (sp: ImportedSquadPlayer, label: string) => {
    setAttrs((prev) => ({ ...prev, ...(sp.patch as Record<PlayerAttrKey, number>) }));
    setLevels((prev) => ({ ...prev, ...(sp.levelsPatch as Record<PlayerAttrKey, number>) }));
    setActivePreset(null);
    setSelectedSquadId(sp.id);
    showToast(`Loaded ${sp.name} (${sp.matched} attributes · ${label})`);
  };

  const applyParsedAttributes = (raw: string, label: string) => {
    const multi = parseSquadHtmlPlayers(raw);
    if (multi.length > 1) {
      setSquadPlayers(multi);
      applySquadPlayer(multi[0], `${multi.length} players in ${label}`);
      setImportOpen(false);
      setPasteRaw("");
      setScanStatus("");
      return true;
    }
    const res = parsePastedPlayerAttributes(raw);
    if (res.matched === 0) {
      setScanStatus("Could not match player attributes yet. Crop around Technical/Mental/Physical columns or drop an FM Ctrl+P (.html) file.");
      return false;
    }
    setSquadPlayers([]);
    setAttrs((prev) => ({ ...prev, ...(res.patch as Record<PlayerAttrKey, number>) }));
    setLevels((prev) => ({ ...prev, ...(res.levelsPatch as Record<PlayerAttrKey, number>) }));
    setActivePreset(null);
    setImportOpen(false);
    setPasteRaw("");
    setScanStatus("");
    showToast(`Imported ${res.matched} player attributes (${label})`);
    return true;
  };

  const runPlayerImageOcr = async (file: File) => {
    setScanBusy(true);
    setScanStatus("Scanning player screenshot locally in browser ($0 dual-pass OCR)...");
    try {
      const { invertedText, rawText } = await runDualPassBrowserOcr(file, (msg) => setScanStatus(msg));
      const invCnt = parsePastedPlayerAttributes(invertedText).matched;
      const rawCnt = parsePastedPlayerAttributes(rawText).matched;
      const bestText = rawCnt > invCnt ? rawText : invertedText;
      applyParsedAttributes(bestText, "Screenshot OCR");
    } catch {
      setScanStatus("OCR script unavailable offline — paste text or drop an FM .html export below.");
    } finally {
      setScanBusy(false);
    }
  };

  useEffect(() => {
    const onGlobalPaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (let i = 0; i < items.length; i++) {
        if (items[i].type.startsWith("image/")) {
          const f = items[i].getAsFile();
          if (f) {
            e.preventDefault();
            setImportOpen(true);
            runPlayerImageOcr(f);
            break;
          }
        }
      }
    };
    window.addEventListener("paste", onGlobalPaste);
    return () => window.removeEventListener("paste", onGlobalPaste);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const effectiveAttrs = useMemo(() => {
    if (scale === "nums") return attrs;
    const out = {} as Record<PlayerAttrKey, number>;
    (Object.keys(PLAYER_ATTR_LABELS) as PlayerAttrKey[]).forEach((k) => {
      out[k] = Math.round(attributeLevels[levels[k]]?.estimatedValue ?? 12);
    });
    return out;
  }, [scale, attrs, levels]);

  const { ipRanked, oopRanked } = useMemo(
    () => scorePlayerRoles(pos, effectiveAttrs, useMeta),
    [pos, effectiveAttrs, useMeta]
  );

  const crossPitchRanked = useMemo(
    () => scoreBestAcrossAllPositions(effectiveAttrs, useMeta, pos === "gk"),
    [effectiveAttrs, useMeta, pos]
  );

  const activeIp = useMemo(
    () => ipRanked.find((r) => r.role.id === selectedIpId) ?? ipRanked[0],
    [ipRanked, selectedIpId]
  );
  const activeOop = useMemo(
    () => oopRanked.find((r) => r.role.id === selectedOopId) ?? oopRanked[0],
    [oopRanked, selectedOopId]
  );

  const inspected = inspectPhase === "ip" ? activeIp : activeOop;
  const dualSynergy = useMemo(() => {
    if (!activeIp || !activeOop) return 0;
    return Math.round((activeIp.activeFit * 0.58 + activeOop.activeFit * 0.42) * 10) / 10;
  }, [activeIp, activeOop]);

  const topPitchPos = crossPitchRanked[0];

  const stepAttr = (k: PlayerAttrKey, dir: -1 | 1) => {
    setActivePreset(null);
    if (scale === "nums") {
      const next = Math.min(20, Math.max(1, (attrs[k] ?? 12) + dir));
      setAttrs((prev) => ({ ...prev, [k]: next }));
      setLevels((prev) => ({ ...prev, [k]: numToLevelIdx(next) }));
    } else {
      const next = Math.min(7, Math.max(0, (levels[k] ?? 3) + dir));
      setLevels((prev) => ({ ...prev, [k]: next }));
      setAttrs((prev) => ({
        ...prev,
        [k]: Math.round(attributeLevels[next].estimatedValue)
      }));
    }
  };

  const applyPreset = (a: (typeof ARCHETYPES)[number]) => {
    setPos(a.pos);
    const built = buildPlayerAttrs(a.patch);
    setAttrs(built);
    setLevels(buildPlayerLevels(built));
    setSelectedIpId(null);
    setSelectedOopId(null);
    setActivePreset(a.id);
  };

  const resetAll12 = () => {
    const built = buildPlayerAttrs();
    setAttrs(built);
    setLevels(buildPlayerLevels(built));
    setActivePreset(null);
  };

  const techKeys = pos === "gk" ? GK_TECH_KEYS : OUTFIELD_TECH_KEYS;
  const posRelevantSet = useMemo(() => {
    const s = new Set<PlayerAttrKey>();
    for (const r of ipRanked) {
      r.role.key.forEach((k) => s.add(k));
      r.role.pref.forEach((k) => s.add(k));
    }
    for (const r of oopRanked) {
      r.role.key.forEach((k) => s.add(k));
      r.role.pref.forEach((k) => s.add(k));
    }
    return s;
  }, [ipRanked, oopRanked]);

  const visibleTechKeys = useMemo(
    () => (attrFilter === "all" ? techKeys : techKeys.filter((k) => posRelevantSet.has(k))),
    [attrFilter, techKeys, posRelevantSet]
  );
  const visibleMentalKeys = useMemo(
    () => (attrFilter === "all" ? MENTAL_PLAYER_KEYS : MENTAL_PLAYER_KEYS.filter((k) => posRelevantSet.has(k))),
    [attrFilter, posRelevantSet]
  );
  const visiblePhysicalKeys = useMemo(
    () => (attrFilter === "all" ? PHYSICAL_PLAYER_KEYS : PHYSICAL_PLAYER_KEYS.filter((k) => posRelevantSet.has(k))),
    [attrFilter, posRelevantSet]
  );
  const totalPosCoreCount = visibleTechKeys.length + visibleMentalKeys.length + visiblePhysicalKeys.length;
  const totalAllCount = techKeys.length + MENTAL_PLAYER_KEYS.length + PHYSICAL_PLAYER_KEYS.length;

  // In Words (FM27) mode, use spacious 2-column grid so "Outstanding" + "First Touch KEY" never truncate!
  const gridClass = scale === "nums" ? "iw-attr-grid iw-attr-grid-3" : "iw-attr-grid";

  const renderAttr = (k: PlayerAttrKey) => {
    const isKey = inspected?.role.key.includes(k) ?? false;
    const isPref = !isKey && (inspected?.role.pref.includes(k) ?? false);
    const v = effectiveAttrs[k] ?? 12;
    const lvlIdx = scale === "nums" ? numToLevelIdx(attrs[k]) : levels[k];
    const wordLbl = attributeLevels[lvlIdx]?.label ?? "Average";

    return (
      <div
        key={k}
        className={`iw-attr-card iw-attr-compact ${isKey ? "is-primary" : isPref ? "is-support" : ""}`}
      >
        <div className="iw-attr-lbl-wrap">
          <span className="iw-attr-lbl">{PLAYER_ATTR_LABELS[k]}</span>
          {isKey && <span className="iw-wgt-pill is-primary">KEY</span>}
          {isPref && <span className="iw-wgt-pill is-support">PREF</span>}
        </div>
        <div className={`iw-stepper ${scale === "nums" ? "is-num" : "is-word-compact"}`}>
          <button
            type="button"
            className="iw-step-btn"
            disabled={scale === "nums" ? attrs[k] <= 1 : levels[k] <= 0}
            onClick={() => stepAttr(k, -1)}
            aria-label={`Decrease ${PLAYER_ATTR_LABELS[k]}`}
          >
            −
          </button>
          <span
            className="iw-step-val tabular"
            style={{
              cursor: "default",
              color: v >= 16 ? "var(--accent-ink)" : v <= 7 ? "var(--ink-3)" : "var(--ink-1)"
            }}
          >
            {scale === "nums" ? attrs[k] : wordLbl}
          </span>
          <button
            type="button"
            className="iw-step-btn"
            disabled={scale === "nums" ? attrs[k] >= 20 : levels[k] >= 7}
            onClick={() => stepAttr(k, 1)}
            aria-label={`Increase ${PLAYER_ATTR_LABELS[k]}`}
          >
            +
          </button>
        </div>
      </div>
    );
  };

  return (
    <Fm27Shell activeNav="rolecalc" theme={theme} seoFooter={seoFooter}>
      <header className="iw-top-bar">
        <div className="iw-h1-wrap">
          <h1 className="iw-h1">FM27 Dual-Phase Role Fit</h1>
          <span className="iw-h1-sub">
            40 IP + 39 OOP roles
          </span>
        </div>

        <div className="iw-pill-toggles">
          <button
            type="button"
            className="iw-chip"
            onClick={() => {
              setImportOpen((v) => !v);
              setScanStatus("");
            }}
            title="Press Ctrl+V with a player screenshot, or drop an FM Ctrl+P .html export"
          >
            <span>Scan Screenshot / .html</span>
          </button>

          <div className="iw-soft-seg" role="group" aria-label="Attribute input scale">
            <button
              type="button"
              className={scale === "words" ? "is-active" : ""}
              onClick={() => {
                setScale("words");
                safeWritePrefs({ calcScale: "words" });
              }}
            >
              Words (FM27)
            </button>
            <button
              type="button"
              className={scale === "nums" ? "is-active" : ""}
              onClick={() => {
                setScale("nums");
                safeWritePrefs({ calcScale: "nums" });
              }}
            >
              1–20 Numbers
            </button>
          </div>

          <div className="iw-soft-seg" role="group" aria-label="Scoring formula">
            <button
              type="button"
              className={!useMeta ? "is-active" : ""}
              onClick={() => setUseMeta(false)}
              title="Pure Sports Interactive 3x Key / 1x Preferred attribute formula"
            >
              Official Fit
            </button>
            <button
              type="button"
              className={useMeta ? "is-active" : ""}
              onClick={() => setUseMeta(true)}
            >
              + Engine Meta
            </button>
          </div>
          <Fm27InfoTip
            content="Official Fit uses Sports Interactive's exact 3x Key / 1x Preferred weights. + Engine Meta blends 72% Official Fit with 28% FM27 match-engine Pace, Acceleration, Jumping Reach & Stamina impact."
            label="About Official Fit vs Engine Meta"
          />

          <div className="iw-soft-seg" role="group" aria-label="Theme">
            <button
              type="button"
              className={theme === "dark" ? "is-active" : ""}
              onClick={() => {
                setTheme("dark");
                safeWritePrefs({ theme: "dark" });
              }}
            >
              Dark
            </button>
            <button
              type="button"
              className={theme === "light" ? "is-active" : ""}
              onClick={() => {
                setTheme("light");
                safeWritePrefs({ theme: "light" });
              }}
            >
              Light
            </button>
          </div>
        </div>
      </header>

      <Fm27QuickStart
        steps={[
          "Click your player's Pitch Position below (GK to ST)",
          "Adjust core stats (or press Ctrl+V with a player screenshot)",
          "Read their #1 In-Possession + Out-of-Possession role pair"
        ]}
        htmlHelpMode="players"
        rightAction={
          squadPlayers.length > 1 ? (
            <label style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12, color: "var(--ink-2)" }}>
              <span>Squad (.html):</span>
              <select
                value={selectedSquadId}
                onChange={(e) => {
                  const sp = squadPlayers.find((p) => p.id === e.target.value);
                  if (sp) applySquadPlayer(sp, "Squad HTML");
                }}
                style={{
                  height: 26,
                  borderRadius: 7,
                  border: "1px solid var(--accent-line)",
                  background: "var(--bg-canvas)",
                  color: "var(--ink-1)",
                  padding: "0 8px",
                  fontSize: 12
                }}
              >
                {squadPlayers.map((sp) => (
                  <option key={sp.id} value={sp.id}>
                    {sp.name}
                  </option>
                ))}
              </select>
            </label>
          ) : undefined
        }
      />

      {importOpen && (
        <div className="iw-dropzone" style={{ marginBottom: 14 }}>
          <div style={{ flex: "1 1 300px", minWidth: 0 }}>
            <div style={{ fontSize: 13.5, fontWeight: 600, color: "var(--ink-1)" }}>
              1-Click Player Import: Screenshot OCR (<code>Ctrl+V</code>) or FM <code>Ctrl+P</code> (<code>.html</code>)
            </div>
            <p style={{ fontSize: 12, color: "var(--ink-3)", margin: "3px 0 0", lineHeight: 1.45 }}>
              Press <strong>Ctrl+V</strong> anywhere after snipping a player&apos;s attribute screen, upload a screenshot, or drop an FM <code>.html</code> player export. Works with both <code>1–20</code> numbers and FM27 Words!
            </p>
            {scanStatus && (
              <div style={{ fontSize: 12, color: "var(--accent-ink)", marginTop: 4 }}>{scanStatus}</div>
            )}
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <input
              ref={imgFileRef}
              type="file"
              accept="image/*"
              style={{ display: "none" }}
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) runPlayerImageOcr(f);
              }}
            />
            <input
              ref={htmlFileRef}
              type="file"
              accept=".html,.htm,.txt,.tsv,.csv"
              style={{ display: "none" }}
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                const reader = new FileReader();
                reader.onload = () => applyParsedAttributes(String(reader.result || ""), f.name);
                reader.readAsText(f);
              }}
            />
            <button
              type="button"
              className="iw-primary-btn"
              disabled={scanBusy}
              onClick={() => imgFileRef.current?.click()}
            >
              {scanBusy ? "Scanning..." : "Upload Screenshot"}
            </button>
            <button
              type="button"
              className="iw-chip"
              onClick={() => htmlFileRef.current?.click()}
            >
              <span>Choose .html Export</span>
            </button>
          </div>
          <div style={{ width: "100%" }}>
            <textarea
              value={pasteRaw}
              onChange={(e) => setPasteRaw(e.target.value)}
              rows={2}
              className="iw-paste-area"
              placeholder="Or paste attribute text (e.g. Dribbling 18, Pace Outstanding, Off The Ball 17)..."
            />
            {pasteRaw.trim() && (
              <button
                type="button"
                className="iw-chip"
                style={{ marginTop: 6 }}
                onClick={() => applyParsedAttributes(pasteRaw, "Pasted Text")}
              >
                <span>Apply Pasted Stats</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* 8 Pitch Position Slots */}
      <section aria-label="Pitch position groups">
        <div className="iw-zones-8">
          {POSITION_GROUPS.map((g) => {
            const isAct = g.id === pos;
            return (
              <button
                key={g.id}
                type="button"
                className={`iw-zone-tile ${isAct ? "is-active" : ""}`}
                onClick={() => {
                  setPos(g.id);
                  setSelectedIpId(null);
                  setSelectedOopId(null);
                }}
              >
                <div className="iw-zone-top">
                  <strong className="iw-zone-name">{g.short}</strong>
                </div>
                <span className="iw-zone-sub">{g.name}</span>
                <span style={{ fontSize: 10.5, color: "var(--ink-4)" }}>{g.sub}</span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="iw-smart-bar" aria-label="Sample player archetypes">
        <div className="iw-chips">
          <span style={{ fontSize: 12, color: "var(--ink-3)" }}>Try player:</span>
          {ARCHETYPES.map((a) => (
            <button
              key={a.id}
              type="button"
              className={`iw-chip ${activePreset === a.id ? "is-active" : ""}`}
              onClick={() => applyPreset(a)}
            >
              <span>{a.label}</span>
            </button>
          ))}
        </div>
        <button type="button" onClick={resetAll12} className="iw-reset-btn">
          Reset All to 12
        </button>
      </section>

      <div className="iw-calc-split">
        <div>
          <div className="iw-sec-head">
            <h2 className="iw-sec-title">
              {pos === "gk" ? `Goalkeeping & Technical (${visibleTechKeys.length})` : `Technical Attributes (${visibleTechKeys.length} · A–Z)`}
            </h2>
            <div style={{ display: "inline-flex", flexWrap: "wrap", gap: 6, alignItems: "center" }}>
              <div className="iw-soft-seg" role="group" aria-label="Attribute set filter">
                <button
                  type="button"
                  className={attrFilter === "pos" ? "is-active" : ""}
                  onClick={() => setAttrFilter("pos")}
                  title="Show only attributes weighted by at least one role at this pitch position"
                >
                  Positional Core ({attrFilter === "pos" ? totalPosCoreCount : posRelevantSet.size})
                </button>
                <button
                  type="button"
                  className={attrFilter === "all" ? "is-active" : ""}
                  onClick={() => setAttrFilter("all")}
                  title="Show all 36 player attributes including set pieces and leadership"
                >
                  All {totalAllCount}
                </button>
              </div>
              <div className="iw-soft-seg" role="group" aria-label="Highlighted phase">
                <button
                  type="button"
                  className={inspectPhase === "ip" ? "is-active" : ""}
                  onClick={() => setInspectPhase("ip")}
                >
                  IP Keys
                </button>
                <button
                  type="button"
                  className={inspectPhase === "oop" ? "is-active" : ""}
                  onClick={() => setInspectPhase("oop")}
                >
                  OOP Keys
                </button>
              </div>
            </div>
          </div>
          <div className={gridClass}>{visibleTechKeys.map((k) => renderAttr(k))}</div>

          <div className="iw-sec-head">
            <h2 className="iw-sec-title">Mental Attributes ({visibleMentalKeys.length} · A–Z)</h2>
            <span className="iw-sec-sub">
              Highlighting: <strong style={{ color: "var(--ink-2)" }}>{inspected?.role.name}</strong>
            </span>
          </div>
          <div className={gridClass}>{visibleMentalKeys.map((k) => renderAttr(k))}</div>

          <div className="iw-sec-head">
            <h2 className="iw-sec-title">Physical Attributes ({visiblePhysicalKeys.length} · A–Z)</h2>
          </div>
          <div className={gridClass}>{visiblePhysicalKeys.map((k) => renderAttr(k))}</div>

          {/* Sticky Mobile Live Bar */}
          <div
            className="iw-sticky-live"
            role="status"
            aria-live="polite"
            onClick={() =>
              resultPanelRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" })
            }
          >
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6, minWidth: 0 }}>
              <strong
                style={{
                  fontSize: 12,
                  color: "var(--ink-1)",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis"
                }}
              >
                {activeIp?.role.name} + {activeOop?.role.name}
              </strong>
            </span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6, flexShrink: 0 }}>
              <strong className="tabular" style={{ fontSize: 13.5, color: "var(--accent-ink)" }}>
                {dualSynergy.toFixed(1)}% Fit ↓
              </strong>
            </span>
          </div>
        </div>

        {/* Sticky Dual-Phase Role Result Panel */}
        <aside ref={resultPanelRef} className="iw-result-panel" aria-label="Dual-phase role suitability results">
          <div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
              <span style={{ fontSize: 11, fontWeight: 600, color: "var(--ink-3)", textTransform: "uppercase" }}>
                Best Dual-Phase Pairing ({POSITION_GROUPS.find((g) => g.id === pos)?.short})
              </span>
              <button
                type="button"
                className="iw-reset-btn"
                onClick={() => {
                  copyPlainText(
                    `FM27 Dual-Phase Role Fit (${pos.toUpperCase()}): IP ${activeIp?.role.name} (${activeIp?.activeFit}%) + OOP ${activeOop?.role.name} (${activeOop?.activeFit}%) · Synergy ${dualSynergy}%`
                  );
                  showToast("Copied dual-phase role pairing");
                }}
              >
                Copy Pairing
              </button>
            </div>

            <div
              style={{
                marginTop: 10,
                padding: "12px 14px",
                borderRadius: 12,
                background: "var(--bg-canvas)",
                border: "1px solid var(--line)"
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 8 }}>
                <div>
                  <div style={{ fontSize: 10.5, color: "var(--accent-ink)", fontWeight: 700 }}>IN POSSESSION</div>
                  <div style={{ fontSize: 15, fontWeight: 600 }}>{activeIp?.role.name}</div>
                </div>
                <strong className="tabular" style={{ fontSize: 19, color: "var(--accent-ink)" }}>
                  {activeIp?.activeFit.toFixed(1)}%
                </strong>
              </div>

              <div style={{ height: 1, background: "var(--line)", margin: "9px 0" }} />

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 8 }}>
                <div>
                  <div style={{ fontSize: 10.5, color: "#60a5fa", fontWeight: 700 }}>OUT OF POSSESSION</div>
                  <div style={{ fontSize: 15, fontWeight: 600 }}>{activeOop?.role.name}</div>
                </div>
                <strong className="tabular" style={{ fontSize: 19, color: "#93c5fd" }}>
                  {activeOop?.activeFit.toFixed(1)}%
                </strong>
              </div>

              <div style={{ marginTop: 9, fontSize: 11.5, color: "var(--ink-3)", display: "flex", justifyContent: "space-between" }}>
                <span>Combined Dual-Phase Synergy</span>
                <strong className="tabular" style={{ color: "var(--ink-1)" }}>
                  {dualSynergy.toFixed(1)} / 100
                </strong>
              </div>
            </div>

            {/* Cross-Position Wonderkid Retrain Finder */}
            {pos !== "gk" && topPitchPos && (
              <div style={{ marginTop: 10 }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6 }}>
                  <span style={{ fontSize: 11.5, color: "var(--ink-2)" }}>
                    {topPitchPos.pos !== pos ? (
                      <>
                        Retrain alert: scores <strong style={{ color: "var(--accent-ink)" }}>{topPitchPos.synergy.toFixed(1)}%</strong> at{" "}
                        <strong>{topPitchPos.posShort}</strong>!
                      </>
                    ) : (
                      <>Natural best fit across all 7 outfield positions ({topPitchPos.posShort})</>
                    )}
                  </span>
                  <button
                    type="button"
                    className="iw-reset-btn"
                    onClick={() => setShowRetrain((v) => !v)}
                  >
                    {showRetrain ? "Hide Pitch ▴" : "All 7 Pos ▾"}
                  </button>
                </div>

                {showRetrain && (
                  <div style={{ display: "flex", flexDirection: "column", gap: 3, marginTop: 6 }}>
                    {crossPitchRanked.map((cp) => (
                      <button
                        key={cp.pos}
                        type="button"
                        className={`iw-rank-row ${cp.pos === pos ? "is-selected" : ""}`}
                        onClick={() => {
                          setPos(cp.pos);
                          setSelectedIpId(cp.bestIp.role.id);
                          setSelectedOopId(cp.bestOop.role.id);
                        }}
                      >
                        <span style={{ fontSize: 12, color: "var(--ink-1)", minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          <strong>{cp.posShort}:</strong> {cp.bestIp.role.name} + {cp.bestOop.role.name}
                        </span>
                        <strong className="tabular" style={{ fontSize: 12, color: "var(--accent-ink)", flexShrink: 0 }}>
                          {cp.synergy.toFixed(1)}%
                        </strong>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* In-Possession Ranked List */}
            <div style={{ marginTop: 14 }}>
              <div
                style={{
                  fontSize: 11,
                  fontWeight: 600,
                  color: "var(--ink-3)",
                  textTransform: "uppercase",
                  letterSpacing: "0.04em",
                  marginBottom: 6
                }}
              >
                In Possession Roles ({ipRanked.length})
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
                {ipRanked.map((r, idx) => {
                  const isSel = r.role.id === activeIp?.role.id;
                  return (
                    <button
                      key={r.role.id}
                      type="button"
                      className={`iw-rank-row ${isSel ? "is-selected" : ""}`}
                      onClick={() => {
                        setSelectedIpId(r.role.id);
                        setInspectPhase("ip");
                      }}
                    >
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 6, minWidth: 0 }}>
                        <span className="tabular" style={{ fontSize: 11, color: "var(--ink-4)", width: 14 }}>
                          {idx + 1}.
                        </span>
                        <span
                          style={{
                            fontSize: 12.5,
                            fontWeight: isSel ? 600 : 500,
                            color: "var(--ink-1)",
                            whiteSpace: "nowrap",
                            overflow: "hidden",
                            textOverflow: "ellipsis"
                          }}
                        >
                          {r.role.name}
                        </span>
                        {r.role.shapeLock && <span className="iw-pers-tag">{r.role.shapeLock}</span>}
                      </span>
                      <strong className="tabular" style={{ fontSize: 12.5, color: idx === 0 ? "var(--accent-ink)" : "var(--ink-2)" }}>
                        {r.activeFit.toFixed(1)}%
                      </strong>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Out-of-Possession Ranked List */}
            <div style={{ marginTop: 14 }}>
              <div
                style={{
                  fontSize: 11,
                  fontWeight: 600,
                  color: "var(--ink-3)",
                  textTransform: "uppercase",
                  letterSpacing: "0.04em",
                  marginBottom: 6
                }}
              >
                Out of Possession Roles ({oopRanked.length})
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
                {oopRanked.map((r, idx) => {
                  const isSel = r.role.id === activeOop?.role.id;
                  return (
                    <button
                      key={r.role.id}
                      type="button"
                      className={`iw-rank-row ${isSel ? "is-selected" : ""}`}
                      onClick={() => {
                        setSelectedOopId(r.role.id);
                        setInspectPhase("oop");
                      }}
                    >
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 6, minWidth: 0 }}>
                        <span className="tabular" style={{ fontSize: 11, color: "var(--ink-4)", width: 14 }}>
                          {idx + 1}.
                        </span>
                        <span
                          style={{
                            fontSize: 12.5,
                            fontWeight: isSel ? 600 : 500,
                            color: "var(--ink-1)",
                            whiteSpace: "nowrap",
                            overflow: "hidden",
                            textOverflow: "ellipsis"
                          }}
                        >
                          {r.role.name}
                        </span>
                        {r.role.shapeLock && <span className="iw-pers-tag">{r.role.shapeLock}</span>}
                      </span>
                      <strong className="tabular" style={{ fontSize: 12.5, color: idx === 0 ? "var(--accent-ink)" : "var(--ink-2)" }}>
                        {r.activeFit.toFixed(1)}%
                      </strong>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </aside>
      </div>

      {toastMsg && <div className="iw-toast">{toastMsg}</div>}
    </Fm27Shell>
  );
}
