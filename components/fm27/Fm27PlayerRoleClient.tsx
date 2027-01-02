"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FM27_DUAL_ROLES,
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
import {
  buildCaCalculatorQuery,
  getTacticIdForShapeLock,
  parseCaCalculatorDeepLink
} from "@/lib/fm27CaMeta";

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
      aerialReach: 16, commandOfArea: 16, communication: 15, handling: 16, kicking: 17, oneOnOnes: 17, reflexes: 18, rushingOut: 16, passing: 15, firstTouch: 14,
      anticipation: 16, composure: 16, concentration: 16, decisions: 16, positioning: 16,
      acceleration: 15, agility: 18, pace: 14
    }
  }
];

function buildPlayerAttrs(patch?: Partial<Record<PlayerAttrKey, number>>): Record<PlayerAttrKey, number> {
  const out = {} as Record<PlayerAttrKey, number>;
  (Object.keys(PLAYER_ATTR_LABELS) as PlayerAttrKey[]).forEach((k) => {
    out[k] = patch?.[k] ?? 12;
  });
  return out;
}

export function Fm27PlayerRoleClient({ seoFooter }: { seoFooter: React.ReactNode }) {
  const pathname = usePathname();
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [pos, setPos] = useState<PlayerPosGroup>("w");
  const [attrs, setAttrs] = useState<Record<PlayerAttrKey, number>>(() =>
    buildPlayerAttrs(ARCHETYPES[0].patch)
  );
  const [selectedIpId, setSelectedIpId] = useState<string | null>(null);
  const [selectedOopId, setSelectedOopId] = useState<string | null>(null);
  const [inspectPhase, setInspectPhase] = useState<"ip" | "oop">("ip");
  const [attrFilter, setAttrFilter] = useState<"pos" | "all">("pos");
  const [activePreset, setActivePreset] = useState<string | null>("explosive_if");
  const [loadedPlayerRef, setLoadedPlayerRef] = useState<string | null>(null);
  const [showRetrain, setShowRetrain] = useState<boolean>(false);

  const [importOpen, setImportOpen] = useState<boolean>(false);
  const [pasteRaw, setPasteRaw] = useState<string>("");
  const [squadPlayers, setSquadPlayers] = useState<ImportedSquadPlayer[]>([]);
  const [selectedSquadId, setSelectedSquadId] = useState<string>("");
  const [scanBusy, setScanBusy] = useState<boolean>(false);
  const [scanStatus, setScanStatus] = useState<string>("");
  const [popover, setPopover] = useState<{
    key: PlayerAttrKey;
    top: number;
    left: number;
  } | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const hashReadyRef = useRef<boolean>(false);

  const resultPanelRef = useRef<HTMLElement | null>(null);
  const imgFileRef = useRef<HTMLInputElement | null>(null);
  const htmlFileRef = useRef<HTMLInputElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const onDocClick = () => setPopover(null);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPopover(null);
    };
    window.addEventListener("click", onDocClick);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("click", onDocClick);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  useEffect(() => {
    const prefs = safeReadPrefs();
    if (prefs.theme === "light") setTheme("light");
    const syncFromHash = (rawHash?: string) => {
      try {
        const h = typeof rawHash === "string" ? rawHash : window.location.hash || "";
        const searchStr = typeof rawHash === "string" ? "" : window.location.search || "";
        const source = h.length > 1 ? h : searchStr;
        const clean = source.replace(/^[?#]+/, "");
        if (clean.includes("pos=")) {
          const deepParsed = parseCaCalculatorDeepLink(clean);
          const params = new URLSearchParams(clean);
          const p = (deepParsed.pos ?? (params.get("pos") as PlayerPosGroup | null));
          const rId = params.get("role");
          const ph = params.get("phase") as "ip" | "oop" | null;
          const playerLabel = params.get("player") || deepParsed.name;
          if (p && POSITION_GROUPS.some((g) => g.id === p)) setPos(p);
          if (Object.keys(deepParsed.patch).length > 0) {
            setActivePreset(null);
            setAttrs(buildPlayerAttrs(deepParsed.patch));
            if (playerLabel) setLoadedPlayerRef(playerLabel);
          } else if (rId) {
            setActivePreset(null);
            const matchedRole = FM27_DUAL_ROLES.find((x) => x.id === rId);
            if (matchedRole) {
              const patch: Partial<Record<PlayerAttrKey, number>> = {};
              matchedRole.pref.forEach((k) => {
                patch[k] = 15;
              });
              matchedRole.key.forEach((k) => {
                patch[k] = 16;
              });
              setAttrs(buildPlayerAttrs(patch));
              setLoadedPlayerRef(
                playerLabel ? `${playerLabel} (${matchedRole.name})` : matchedRole.name
              );
            }
          }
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
    };
    const onCmdk = (ev: Event) => {
      const d = (ev as CustomEvent).detail;
      const hashStr = typeof d === "string" ? d.split("#")[1] || "" : d?.hash || "";
      if (hashStr) syncFromHash(hashStr);
    };
    const onHash = () => syncFromHash();
    syncFromHash();
    const rafReady = window.requestAnimationFrame(() => {
      syncFromHash();
      hashReadyRef.current = true;
    });
    window.addEventListener("hashchange", onHash);
    window.addEventListener("popstate", onHash);
    window.addEventListener("fmwb-cmdk-jump", onCmdk as EventListener);
    return () => {
      window.cancelAnimationFrame(rafReady);
      window.removeEventListener("hashchange", onHash);
      window.removeEventListener("popstate", onHash);
      window.removeEventListener("fmwb-cmdk-jump", onCmdk as EventListener);
    };
  }, [pathname]);

  useEffect(() => {
    if (!hashReadyRef.current) return;
    const activeRoleId = inspectPhase === "oop" ? selectedOopId : selectedIpId;
    const isInitialDefault =
      pos === "w" && activePreset === "explosive_if" && !activeRoleId && inspectPhase === "ip";
    if (isInitialDefault && !window.location.hash && !window.location.search) return;
    const params = new URLSearchParams();
    params.set("pos", pos);
    if (activeRoleId) params.set("role", activeRoleId);
    params.set("phase", inspectPhase);
    if (loadedPlayerRef && loadedPlayerRef.includes(" (")) {
      const basePlayer = loadedPlayerRef.split(" (")[0];
      if (basePlayer) params.set("player", basePlayer);
    }
    try {
      window.history.replaceState(null, "", `${window.location.pathname}#${params.toString()}`);
    } catch {
      // ignore sandbox errors
    }
  }, [pos, selectedIpId, selectedOopId, inspectPhase, activePreset, loadedPlayerRef]);

  const caCalcHref = useMemo(() => {
    const cleanName = loadedPlayerRef ? loadedPlayerRef.split(" (")[0]?.trim() : undefined;
    const q = buildCaCalculatorQuery(
      { pos, attrs, weakFoot: 9, extraPositions: 0, name: cleanName || undefined },
      "full"
    );
    return `/fm27-ca-calculator?${q}`;
  }, [pos, attrs, loadedPlayerRef]);

  const showToast = (msg: string) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToastMsg(msg);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMsg(null);
      toastTimerRef.current = null;
    }, 2200);
  };

  const applySquadPlayer = (sp: ImportedSquadPlayer, label: string) => {
    setAttrs((prev) => ({ ...prev, ...(sp.patch as Record<PlayerAttrKey, number>) }));
    setActivePreset(null);
    setLoadedPlayerRef(null);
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
      setScanStatus("Could not match player attributes yet. Crop around Technical/Mental/Physical columns or paste attribute lines.");
      return false;
    }
    setSquadPlayers([]);
    setAttrs((prev) => ({ ...prev, ...(res.patch as Record<PlayerAttrKey, number>) }));
    setActivePreset(null);
    setLoadedPlayerRef(null);
    setImportOpen(false);
    setPasteRaw("");
    setScanStatus("");
    showToast(`Imported ${res.matched} player attributes (${label})`);
    return true;
  };

  const runPlayerImageOcr = async (file: File) => {
    setScanBusy(true);
    setScanStatus("Scanning player screenshot in your browser...");
    try {
      const { invertedText, rawText } = await runDualPassBrowserOcr(file, (msg) => setScanStatus(msg));
      const invCnt = parsePastedPlayerAttributes(invertedText).matched;
      const rawCnt = parsePastedPlayerAttributes(rawText).matched;
      const bestText = rawCnt > invCnt ? rawText : invertedText;
      applyParsedAttributes(bestText, "Screenshot Scan");
    } catch {
      setScanStatus("Screenshot scanner unavailable offline — paste text or upload a table file below.");
    } finally {
      setScanBusy(false);
    }
  };

  const handleDroppedFile = (file: File) => {
    if (file.type.startsWith("image/")) {
      runPlayerImageOcr(file);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => applyParsedAttributes(String(reader.result || ""), file.name);
    reader.readAsText(file);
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

  const { ipRanked, oopRanked } = useMemo(
    () => scorePlayerRoles(pos, attrs),
    [pos, attrs]
  );

  const crossPitchRanked = useMemo(
    () => scoreBestAcrossAllPositions(attrs, pos === "gk"),
    [attrs, pos]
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
  const topPitchPos = crossPitchRanked[0];
  const curPitchPos = crossPitchRanked.find((x) => x.pos === pos);
  const hasStrongerOtherPos = Boolean(
    topPitchPos &&
      curPitchPos &&
      topPitchPos.pos !== pos &&
      topPitchPos.pairScore20 > curPitchPos.pairScore20 + 0.05
  );

  const stepAttr = (k: PlayerAttrKey, dir: -1 | 1) => {
    setActivePreset(null);
    const next = Math.min(20, Math.max(1, (attrs[k] ?? 12) + dir));
    setAttrs((prev) => ({ ...prev, [k]: next }));
  };

  const applyPreset = (a: (typeof ARCHETYPES)[number]) => {
    setPos(a.pos);
    setAttrs(buildPlayerAttrs(a.patch));
    setSelectedIpId(null);
    setSelectedOopId(null);
    setSelectedSquadId("");
    setLoadedPlayerRef(null);
    setActivePreset(a.id);
  };

  const resetAll12 = () => {
    setAttrs(buildPlayerAttrs());
    setSelectedSquadId("");
    setLoadedPlayerRef(null);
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

  const renderAttr = (k: PlayerAttrKey) => {
    const isKey = inspected?.role.key.includes(k) ?? false;
    const isPref = !isKey && (inspected?.role.pref.includes(k) ?? false);
    const v = attrs[k] ?? 12;

    const openCardPopover = (cardEl: HTMLElement) => {
      const anchor = (cardEl.querySelector(".iw-step-val") as HTMLElement | null) ?? cardEl;
      const r = anchor.getBoundingClientRect();
      setPopover({
        key: k,
        top: Math.min(window.innerHeight - 245, r.bottom + 5),
        left: Math.min(window.innerWidth - 210, Math.max(10, r.left - 56))
      });
    };

    return (
      <div
        key={k}
        className={`iw-attr-card iw-attr-compact ${isKey ? "is-primary" : isPref ? "is-support" : ""}`}
        title={
          isKey
            ? "Key attribute — click card to pick 1–20 value"
            : isPref
            ? "Preferable attribute — click card to pick 1–20 value"
            : "Click card to pick 1–20 value"
        }
        onClick={(e) => {
          e.stopPropagation();
          openCardPopover(e.currentTarget);
        }}
      >
        <div className="iw-attr-lbl-wrap">
          <span className="iw-attr-lbl">{PLAYER_ATTR_LABELS[k]}</span>
        </div>
        <div className="iw-stepper is-num">
          <button
            type="button"
            className="iw-step-btn"
            disabled={v <= 1}
            onClick={(e) => {
              e.stopPropagation();
              stepAttr(k, -1);
            }}
            aria-label={`Decrease ${PLAYER_ATTR_LABELS[k]}`}
          >
            −
          </button>
          <button
            type="button"
            className="iw-step-val tabular"
            style={{
              color: v >= 16 ? "var(--accent-ink)" : v <= 7 ? "var(--ink-3)" : "var(--ink-1)"
            }}
            onClick={(e) => {
              e.stopPropagation();
              openCardPopover(e.currentTarget);
            }}
            aria-label={`Select 1 to 20 value for ${PLAYER_ATTR_LABELS[k]}`}
          >
            {v}
          </button>
          <button
            type="button"
            className="iw-step-btn"
            disabled={v >= 20}
            onClick={(e) => {
              e.stopPropagation();
              stepAttr(k, 1);
            }}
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
          <h1 className="iw-h1">FM27 Player Role Fit</h1>
          <span className="iw-h1-sub">
            {loadedPlayerRef
              ? `Role template loaded for ${loadedPlayerRef} — click Scan Screenshot / Import to score exact in-game stats`
              : "Compare 1–20 Key & Preferable averages across all 40 In-Possession & 39 Out-of-Possession roles"}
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
            title="Press Ctrl+V with a player screenshot, paste attributes, or import a squad table"
          >
            <span>Scan Screenshot / Import</span>
          </button>

          <Fm27InfoTip
            content="Rates every FM27 role directly on Football Manager's 1–20 attribute scale using FM's highlighted Key and Preferable attributes — no invented percentages."
            label="How 1–20 Role Fit works"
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
          "Adjust 1–20 stats (or press Ctrl+V with a player screenshot)",
          "Compare In-Possession & Out-of-Possession 1–20 role averages"
        ]}
        rightAction={
          squadPlayers.length > 1 ? (
            <label style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12, color: "var(--ink-2)" }}>
              <span>Imported Squad:</span>
              <select
                value={selectedSquadId}
                onChange={(e) => {
                  const sp = squadPlayers.find((p) => p.id === e.target.value);
                  if (sp) applySquadPlayer(sp, "Squad Table");
                }}
                style={{
                  minHeight: "1.625rem",
                  borderRadius: 7,
                  border: "1px solid var(--accent-line)",
                  background: "var(--bg-canvas)",
                  color: "var(--ink-1)",
                  padding: "2px 8px",
                  fontSize: "0.75rem"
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
        <div
          className="iw-dropzone"
          style={{ marginBottom: 14 }}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const f = e.dataTransfer?.files?.[0];
            if (f) handleDroppedFile(f);
          }}
        >
          <div style={{ flex: "1 1 300px", minWidth: 0 }}>
            <div style={{ fontSize: 13.5, fontWeight: 600, color: "var(--ink-1)" }}>
              Player Import: Scan Screenshot (<code>Ctrl+V</code>), Paste Stats, or Table File (<code>.html</code> / <code>.csv</code>)
            </div>
            <p style={{ fontSize: "0.75rem", color: "var(--ink-3)", margin: "3px 0 0", lineHeight: 1.5 }}>
              Press <strong>Ctrl+V</strong> anywhere after snipping a player&apos;s <code>1–20</code> attribute screen, drag &amp; drop an image or exported <code>.html</code> / <code>.csv</code> squad table, or paste text below.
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
                e.target.value = "";
              }}
            />
            <input
              ref={htmlFileRef}
              type="file"
              accept=".html,.htm,.txt,.tsv,.csv"
              style={{ display: "none" }}
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleDroppedFile(f);
                e.target.value = "";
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
              <span>Import Table (.html / .csv)</span>
            </button>
          </div>
          <div style={{ width: "100%" }}>
            <textarea
              value={pasteRaw}
              onChange={(e) => setPasteRaw(e.target.value)}
              rows={2}
              className="iw-paste-area"
              placeholder="Or paste 1–20 attribute text (e.g. Dribbling 18, Pace 17, Off The Ball 17)..."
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
                  setLoadedPlayerRef(null);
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
                  title="Show only attributes highlighted by at least one role at this pitch position"
                >
                  Position Stats ({attrFilter === "pos" ? totalPosCoreCount : posRelevantSet.size})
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
                  In-Poss. Keys
                </button>
                <button
                  type="button"
                  className={inspectPhase === "oop" ? "is-active" : ""}
                  onClick={() => setInspectPhase("oop")}
                >
                  Out-of-Poss. Keys
                </button>
              </div>
            </div>
          </div>
          <div className="iw-attr-grid iw-attr-grid-3">{visibleTechKeys.map((k) => renderAttr(k))}</div>

          <div className="iw-sec-head">
            <h2 className="iw-sec-title">Mental Attributes ({visibleMentalKeys.length} · A–Z)</h2>
            <span className="iw-sec-sub">
              Highlighting: <strong style={{ color: "var(--ink-2)" }}>{inspected?.role.name}</strong>
            </span>
          </div>
          <div className="iw-attr-grid iw-attr-grid-3">{visibleMentalKeys.map((k) => renderAttr(k))}</div>

          <div className="iw-sec-head">
            <h2 className="iw-sec-title">Physical Attributes ({visiblePhysicalKeys.length} · A–Z)</h2>
            <span className="iw-sec-sub">
              <span>
                <span style={{ color: "var(--accent-ink)", fontWeight: 600 }}>Green</span> = key ·{" "}
                <span style={{ color: "var(--supp-ink)", fontWeight: 500 }}>Slate</span> = preferable
              </span>
            </span>
          </div>
          <div className="iw-attr-grid iw-attr-grid-3">{visiblePhysicalKeys.map((k) => renderAttr(k))}</div>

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
                {activeIp?.score20.toFixed(1)} / 20 ↓
              </strong>
            </span>
          </div>
        </div>

        {/* Sticky Dual-Phase Role Result Panel — Authentic 1.0–20.0 FM Scale (Zero Fake Percentages) */}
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
                    `FM27 Dual-Phase Role Fit (${pos.toUpperCase()}): IP ${activeIp?.role.name} (${activeIp?.score20.toFixed(1)}/20, Key Avg ${activeIp?.keyAvg.toFixed(1)}) + OOP ${activeOop?.role.name} (${activeOop?.score20.toFixed(1)}/20)`
                  );
                  showToast("Copied dual-phase role pairing");
                }}
              >
                Copy Pairing
              </button>
            </div>

            <div className="iw-result-hero" style={{ display: "block" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 8 }}>
                <div>
                  <div style={{ fontSize: "0.6875rem", color: "var(--accent-ink)", fontWeight: 700 }}>IN POSSESSION</div>
                  <div style={{ fontSize: "0.9375rem", fontWeight: 600 }}>{activeIp?.role.name}</div>
                  <div style={{ fontSize: "0.6875rem", color: "var(--ink-3)", marginTop: 2 }}>
                    Key Avg: <strong className="tabular">{activeIp?.keyAvg.toFixed(1)}</strong>
                    {activeIp?.prefAvg !== null && activeIp?.prefAvg !== undefined && (
                      <> · Pref Avg: <span className="tabular">{activeIp.prefAvg.toFixed(1)}</span></>
                    )}
                  </div>
                </div>
                <div style={{ textAlign: "right", whiteSpace: "nowrap", flexShrink: 0 }}>
                  <strong className="tabular" style={{ fontSize: "1.1875rem", color: "var(--accent-ink)" }}>
                    {activeIp?.score20.toFixed(1)}
                  </strong>
                  <span style={{ fontSize: "0.75rem", color: "var(--ink-3)", marginLeft: 3 }}>/ 20</span>
                </div>
              </div>

              <div style={{ height: 1, background: "var(--line)", margin: "9px 0" }} />

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 8 }}>
                <div>
                  <div style={{ fontSize: "0.6875rem", color: "var(--info-ink)", fontWeight: 700 }}>OUT OF POSSESSION</div>
                  <div style={{ fontSize: "0.9375rem", fontWeight: 600 }}>{activeOop?.role.name}</div>
                  <div style={{ fontSize: "0.6875rem", color: "var(--ink-3)", marginTop: 2 }}>
                    Key Avg ({activeOop?.role.key.length} stats): <strong className="tabular">{activeOop?.keyAvg.toFixed(1)}</strong>
                  </div>
                </div>
                <div style={{ textAlign: "right", whiteSpace: "nowrap", flexShrink: 0 }}>
                  <strong className="tabular" style={{ fontSize: "1.1875rem", color: "var(--info-ink)" }}>
                    {activeOop?.score20.toFixed(1)}
                  </strong>
                  <span style={{ fontSize: "0.75rem", color: "var(--ink-3)", marginLeft: 3 }}>/ 20</span>
                </div>
              </div>
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 10 }}>
              <Link
                href={caCalcHref}
                className="iw-chip is-active"
                style={{ textDecoration: "none", minHeight: "1.75rem", fontSize: "0.75rem" }}
                title="Send all 36 attributes to the CA Estimator, Meta Score & 8-League Benchmark Calculator"
              >
                <span>Check CA, Meta &amp; Div Rank →</span>
              </Link>
            </div>

            {/* Cross-Position Wonderkid Retrain Finder */}
            {pos !== "gk" && topPitchPos && (
              <div style={{ marginTop: 10 }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6 }}>
                  <span style={{ fontSize: "0.75rem", color: "var(--ink-2)" }}>
                    {hasStrongerOtherPos ? (
                      <>
                        Stronger fit at <strong>{topPitchPos.posShort}</strong>:{" "}
                        <strong className="tabular" style={{ color: "var(--accent-ink)" }}>
                          {topPitchPos.pairScore20.toFixed(1)}/20
                        </strong>
                      </>
                    ) : (
                      <>
                        Best outfield slot: <strong style={{ whiteSpace: "nowrap" }}>{(curPitchPos ?? topPitchPos).posShort}</strong>
                      </>
                    )}
                  </span>
                  <button
                    type="button"
                    className="iw-reset-btn"
                    onClick={() => setShowRetrain((v) => !v)}
                  >
                    {showRetrain ? "Close ▴" : "All 7 Pos ▾"}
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
                          {cp.pairScore20.toFixed(1)} / 20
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
                In Possession Roles ({ipRanked.length}) · Key &amp; Preferable Avg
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
                        {r.role.shapeLock && (
                          <Link
                            href={`/fm27-best-tactics#tactic=${getTacticIdForShapeLock(r.role.shapeLock)}`}
                            className="iw-pers-tag"
                            style={{ textDecoration: "none" }}
                            title={`Open matching ${r.role.shapeLock} tactic blueprint`}
                            onClick={(e) => e.stopPropagation()}
                          >
                            {r.role.shapeLock} ↗
                          </Link>
                        )}
                      </span>
                      <strong className="tabular" style={{ fontSize: 12.5, color: idx === 0 ? "var(--accent-ink)" : "var(--ink-2)" }}>
                        {r.score20.toFixed(1)}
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
                Out of Possession Roles ({oopRanked.length}) · Key Attributes Avg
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
                        {r.role.shapeLock && (
                          <Link
                            href={`/fm27-best-tactics#tactic=${getTacticIdForShapeLock(r.role.shapeLock)}`}
                            className="iw-pers-tag"
                            style={{ textDecoration: "none" }}
                            title={`Open matching ${r.role.shapeLock} tactic blueprint`}
                            onClick={(e) => e.stopPropagation()}
                          >
                            {r.role.shapeLock} ↗
                          </Link>
                        )}
                      </span>
                      <strong className="tabular" style={{ fontSize: 12.5, color: idx === 0 ? "var(--accent-ink)" : "var(--ink-2)" }}>
                        {r.score20.toFixed(1)}
                      </strong>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </aside>
      </div>

      {popover && (
        <div
          className="iw-popover"
          style={{ top: popover.top, left: popover.left }}
          onClick={(e) => e.stopPropagation()}
        >
          <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 4 }}>
            {Array.from({ length: 20 }, (_, i) => i + 1).map((n) => {
              const on = (attrs[popover.key] ?? 12) === n;
              return (
                <button
                  key={n}
                  type="button"
                  className="tabular iw-num-pick-btn"
                  style={{
                    background: on ? "var(--accent)" : "transparent",
                    color: on ? "#fff" : "var(--ink-1)"
                  }}
                  onClick={() => {
                    setAttrs((prev) => ({ ...prev, [popover.key]: n }));
                    setActivePreset(null);
                    setPopover(null);
                  }}
                >
                  {n}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {toastMsg && <div className="iw-toast">{toastMsg}</div>}
    </Fm27Shell>
  );
}
