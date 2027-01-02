"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { attributeLevels } from "@/lib/attributeLevels";
import {
  type AnalystAssignmentMode,
  BACKROOM_ATTR_LABELS,
  type BackroomAttrKey,
  type BackroomRoleId,
  compareTwoBackroomCandidates,
  evaluateAllBackroomRoles,
  HOYD_PERSONALITIES,
  type HoydPersonalityTier,
  parseBackroomOcrText,
  type ScoutAssignmentMode
} from "@/lib/fm27BackroomRoles";
import { runDualPassBrowserOcr } from "@/lib/fm27StaffOptimizer";
import { Fm27QuickStart, Fm27Shell, safeReadPrefs, safeWritePrefs } from "./Fm27Shell";

function numToLevelIdx(n: number): number {
  const idx = attributeLevels.findIndex((l) => n <= l.maxValue);
  return idx >= 0 ? idx : 7;
}

// Neutral Good (13) defaults across unedited roles, with Physio (selected default) at Outstanding (18)
function buildDefaultNums(): Record<BackroomAttrKey, number> {
  return {
    jpa: 13,
    jpp: 13,
    adaptability: 13,
    wwy: 13,
    physiotherapy: 18,
    sportsScience: 13,
    analyzingData: 13,
    peopleManagement: 13,
    tacticalKnowledge: 13,
    determination: 13,
    motivating: 13
  };
}

const SHORT_BAND_LABELS: Record<string, string> = {
  unsuited: "Unsuit.",
  reasonable: "Reas.",
  competent: "Comp.",
  average: "Avg.",
  good: "Good",
  "very-good": "V. Good",
  outstanding: "Outst.",
  elite: "Elite"
};

// Contrasting default profile for Candidate B (strong domestic Scout/HoYD/Analyst, weaker foreign Adaptability)
function buildDefaultNumsB(): Record<BackroomAttrKey, number> {
  return {
    jpa: 18,
    jpp: 18,
    adaptability: 10,
    wwy: 16,
    physiotherapy: 16,
    sportsScience: 16,
    analyzingData: 16,
    peopleManagement: 16,
    tacticalKnowledge: 16,
    determination: 16,
    motivating: 15
  };
}

function buildDefaultLevels(nums: Record<BackroomAttrKey, number>): Record<BackroomAttrKey, number> {
  const out = {} as Record<BackroomAttrKey, number>;
  (Object.keys(BACKROOM_ATTR_LABELS) as BackroomAttrKey[]).forEach((k) => {
    out[k] = numToLevelIdx(nums[k]);
  });
  return out;
}

export function Fm27BackroomClient({ seoFooter }: { seoFooter: React.ReactNode }) {
  const pathname = usePathname();
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [scale, setScale] = useState<"words" | "nums">("words");
  const [selectedRole, setSelectedRole] = useState<BackroomRoleId>("physio");
  const [scoutMode, setScoutMode] = useState<ScoutAssignmentMode>("foreign");
  const [analystMode, setAnalystMode] = useState<AnalystAssignmentMode>("performance");
  const [nums, setNums] = useState<Record<BackroomAttrKey, number>>(() => buildDefaultNums());
  const [levels, setLevels] = useState<Record<BackroomAttrKey, number>>(() =>
    buildDefaultLevels(buildDefaultNums())
  );
  const [hoydPers, setHoydPers] = useState<HoydPersonalityTier>("model_citizen");
  const [hoydFormationMatch, setHoydFormationMatch] = useState<boolean>(true);
  const [loadedStaffName, setLoadedStaffName] = useState<string | null>(null);
  const [compareMode, setCompareMode] = useState<boolean>(false);
  const [editingSlot, setEditingSlot] = useState<"A" | "B">("A");
  const [numsB, setNumsB] = useState<Record<BackroomAttrKey, number>>(() => buildDefaultNumsB());
  const [levelsB, setLevelsB] = useState<Record<BackroomAttrKey, number>>(() =>
    buildDefaultLevels(buildDefaultNumsB())
  );
  const [hoydPersB, setHoydPersB] = useState<HoydPersonalityTier>("professional");
  const [hoydFormationMatchB, setHoydFormationMatchB] = useState<boolean>(true);
  const [loadedStaffNameB, setLoadedStaffNameB] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const [popover, setPopover] = useState<{ key: BackroomAttrKey; top: number; left: number } | null>(null);

  const [scanOpen, setScanOpen] = useState(false);
  const [scanBusy, setScanBusy] = useState(false);
  const [scanStatus, setScanStatus] = useState("");
  const [scanText, setScanText] = useState("");
  const hashReadyRef = useRef<boolean>(false);
  const scanFileRef = useRef<HTMLInputElement | null>(null);
  const resultPanelRef = useRef<HTMLElement | null>(null);
  const isEditingBRef = useRef<boolean>(false);
  const compareModeRef = useRef<boolean>(false);
  const scanBusyRef = useRef<boolean>(false);

  const isEditingB = compareMode && editingSlot === "B";
  isEditingBRef.current = isEditingB;
  compareModeRef.current = compareMode;
  scanBusyRef.current = scanBusy;

  const editNums = isEditingB ? numsB : nums;
  const editLevels = isEditingB ? levelsB : levels;
  const editHoydPers = isEditingB ? hoydPersB : hoydPers;
  const editHoydFormationMatch = isEditingB ? hoydFormationMatchB : hoydFormationMatch;
  const labelA = loadedStaffName || "Candidate A";
  const labelB = loadedStaffNameB || "Candidate B";
  const hasUrlBandsRef = useRef<boolean>(false);

  const showToast = (msg: string) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToastMsg(msg);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMsg(null);
      toastTimerRef.current = null;
    }, 2100);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const prefs = safeReadPrefs();
    if (prefs.theme === "light") setTheme("light");
    if (prefs.calcScale === "nums") setScale("nums");
    const syncRoleHash = (rawHash?: string) => {
      try {
        const h = (typeof rawHash === "string" ? rawHash : window.location.hash || "").replace(/^#/, "");
        if (!h) return;
        const hp = new URLSearchParams(h);
        const r = hp.get("role") as BackroomRoleId | null;
        if (r && ["scout", "hoyd", "physio", "scientist", "analyst", "loan_manager"].includes(r)) {
          setSelectedRole(r);
        }
        const sm = hp.get("scoutMode");
        if (sm === "foreign" || sm === "domestic") setScoutMode(sm);
        const am = hp.get("analystMode");
        if (am === "performance" || am === "recruitment") setAnalystMode(am);
        const pTier = hp.get("pers") as HoydPersonalityTier | null;
        if (pTier && ["model_citizen", "professional", "perfectionist", "balanced", "poor"].includes(pTier)) {
          setHoydPers(pTier);
        }
        const nm = hp.get("name");
        setLoadedStaffName(nm || null);

        const bandKeys: BackroomAttrKey[] = [
          "wwy",
          "jpa",
          "jpp",
          "adaptability",
          "physiotherapy",
          "sportsScience",
          "analyzingData",
          "peopleManagement",
          "tacticalKnowledge",
          "determination",
          "motivating"
        ];
        let hasBandParam = false;
        const nextNums = buildDefaultNums();
        const nextLvls = buildDefaultLevels(nextNums);
        for (const k of bandKeys) {
          const rawBand = hp.get(k);
          if (rawBand) {
            const idx = attributeLevels.findIndex(
              (l) => l.label.toLowerCase() === rawBand.trim().toLowerCase()
            );
            if (idx >= 0) {
              hasBandParam = true;
              nextLvls[k] = idx;
              nextNums[k] = Math.round(attributeLevels[idx].estimatedValue);
            }
          }
        }
        hasUrlBandsRef.current = hasBandParam;
        if (hasBandParam) {
          // Ensure non-specified tie-breakers start at solid Good (13) rather than skewed defaults
          setNums(nextNums);
          setLevels(nextLvls);
        }
      } catch {
        // ignore hash
      }
    };
    const onCmdk = (ev: Event) => {
      const d = (ev as CustomEvent).detail;
      const hashStr = typeof d === "string" ? d.split("#")[1] || "" : d?.hash || "";
      if (hashStr) syncRoleHash(hashStr);
    };
    const onHash = () => syncRoleHash();
    syncRoleHash();
    const rafReady = window.requestAnimationFrame(() => {
      syncRoleHash();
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
    const isInitialDefault =
      selectedRole === "physio" &&
      scoutMode === "foreign" &&
      analystMode === "performance" &&
      hoydPers === "model_citizen" &&
      !loadedStaffName &&
      !hasUrlBandsRef.current;
    if (isInitialDefault && !window.location.hash) return;
    const params = new URLSearchParams((window.location.hash || "").replace(/^#/, ""));
    params.set("role", selectedRole);
    if (selectedRole === "scout") params.set("scoutMode", scoutMode);
    else params.delete("scoutMode");
    if (selectedRole === "analyst") params.set("analystMode", analystMode);
    else params.delete("analystMode");
    if (selectedRole === "hoyd") params.set("pers", hoydPers);
    else params.delete("pers");
    if (loadedStaffName) {
      params.set("name", loadedStaffName);
    } else {
      params.delete("name");
      if (!hasUrlBandsRef.current) {
        for (const k of [
          "wwy",
          "jpa",
          "jpp",
          "adaptability",
          "physiotherapy",
          "sportsScience",
          "analyzingData",
          "peopleManagement",
          "tacticalKnowledge",
          "determination",
          "motivating"
        ]) {
          params.delete(k);
        }
      }
    }
    try {
      window.history.replaceState(null, "", `#${params.toString()}`);
    } catch {
      // ignore sandbox errors
    }
  }, [selectedRole, scoutMode, analystMode, hoydPers, loadedStaffName]);

  useEffect(() => {
    const closePop = () => setPopover(null);
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setPopover(null);
        setScanOpen(false);
      }
    };
    window.addEventListener("click", closePop);
    window.addEventListener("keydown", onEsc);
    return () => {
      window.removeEventListener("click", closePop);
      window.removeEventListener("keydown", onEsc);
    };
  }, []);

  const resetAllToGood = () => {
    const base = {} as Record<BackroomAttrKey, number>;
    (Object.keys(BACKROOM_ATTR_LABELS) as BackroomAttrKey[]).forEach((k) => {
      base[k] = 13;
    });
    if (isEditingB) {
      setNumsB(base);
      setLevelsB(buildDefaultLevels(base));
      setHoydPersB("model_citizen");
      setLoadedStaffNameB(null);
      setHoydFormationMatchB(true);
    } else {
      hasUrlBandsRef.current = false;
      setNums(base);
      setLevels(buildDefaultLevels(base));
      setHoydPers("model_citizen");
      setLoadedStaffName(null);
      setHoydFormationMatch(true);
    }
  };

  const swapCandidates = () => {
    hasUrlBandsRef.current = false;
    setNums(numsB);
    setLevels(levelsB);
    setHoydPers(hoydPersB);
    setHoydFormationMatch(hoydFormationMatchB);
    setLoadedStaffName(loadedStaffNameB);
    setNumsB(nums);
    setLevelsB(levels);
    setHoydPersB(hoydPers);
    setHoydFormationMatchB(hoydFormationMatch);
    setLoadedStaffNameB(loadedStaffName);
    showToast("Swapped Candidate A and Candidate B");
  };

  const resetCandidateB = () => {
    const base = {} as Record<BackroomAttrKey, number>;
    (Object.keys(BACKROOM_ATTR_LABELS) as BackroomAttrKey[]).forEach((k) => {
      base[k] = 13;
    });
    setNumsB(base);
    setLevelsB(buildDefaultLevels(base));
    setHoydPersB("model_citizen");
    setLoadedStaffNameB(null);
    setHoydFormationMatchB(true);
    setEditingSlot("B");
    showToast("Reset Candidate B to Good baseline");
  };

  const applyScanned = (raw: string) => {
    const res = parseBackroomOcrText(raw);
    if (res.matchedCount === 0) {
      setScanStatus("Could not detect staff attributes yet — crop around the attribute columns or paste text below.");
      return;
    }
    const cleanNums = {} as Record<BackroomAttrKey, number>;
    (Object.keys(BACKROOM_ATTR_LABELS) as BackroomAttrKey[]).forEach((k) => {
      cleanNums[k] = 11;
    });
    const cleanLevels = buildDefaultLevels(cleanNums);
    const editingBNow = isEditingBRef.current;
    const compareNow = compareModeRef.current;
    if (editingBNow) {
      setLevelsB({ ...cleanLevels, ...(res.levels as Record<BackroomAttrKey, number>) });
      setNumsB({ ...cleanNums, ...(res.nums as Record<BackroomAttrKey, number>) });
      setLoadedStaffNameB(null);
    } else {
      hasUrlBandsRef.current = false;
      setLevels({ ...cleanLevels, ...(res.levels as Record<BackroomAttrKey, number>) });
      setNums({ ...cleanNums, ...(res.nums as Record<BackroomAttrKey, number>) });
      setLoadedStaffName(null);
    }
    setScanOpen(false);
    setScanText("");
    setScanStatus("");
    showToast(
      compareNow
        ? `Matched ${res.matchedCount} attributes into Candidate ${editingBNow ? "B" : "A"}`
        : `Matched ${res.matchedCount} staff attributes`
    );
  };

  const runBackroomImageOcr = async (file: File) => {
    setScanBusy(true);
    setScanStatus("Reading staff screenshot in browser...");
    try {
      const { invertedText, rawText } = await runDualPassBrowserOcr(file, (msg) => setScanStatus(msg));
      const invCnt = parseBackroomOcrText(invertedText).matchedCount;
      const rawCnt = parseBackroomOcrText(rawText).matchedCount;
      applyScanned(rawCnt > invCnt ? rawText : invertedText);
    } catch {
      setScanStatus("Screenshot scanner unavailable offline — paste text below.");
    } finally {
      setScanBusy(false);
    }
  };

  useEffect(() => {
    const onGlobalPaste = (e: ClipboardEvent) => {
      if (scanBusyRef.current) return;
      const items = e.clipboardData?.items;
      if (!items) return;
      for (let i = 0; i < items.length; i++) {
        if (items[i].type.startsWith("image/")) {
          const f = items[i].getAsFile();
          if (f) {
            e.preventDefault();
            setScanOpen(true);
            runBackroomImageOcr(f);
            break;
          }
        }
      }
    };
    window.addEventListener("paste", onGlobalPaste);
    return () => window.removeEventListener("paste", onGlobalPaste);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const evaluated = useMemo(
    () =>
      evaluateAllBackroomRoles(
        editNums,
        scale,
        editLevels,
        editHoydPers,
        scoutMode,
        editHoydFormationMatch,
        analystMode
      ),
    [editNums, scale, editLevels, editHoydPers, scoutMode, editHoydFormationMatch, analystMode]
  );

  const comparison = useMemo(
    () =>
      compareTwoBackroomCandidates(
        {
          name: labelA,
          scale,
          nums,
          levels,
          hoydPers,
          hoydFormationMatch
        },
        {
          name: labelB,
          scale,
          nums: numsB,
          levels: levelsB,
          hoydPers: hoydPersB,
          hoydFormationMatch: hoydFormationMatchB
        },
        scoutMode,
        analystMode
      ),
    [
      labelA,
      labelB,
      scale,
      nums,
      levels,
      hoydPers,
      hoydFormationMatch,
      numsB,
      levelsB,
      hoydPersB,
      hoydFormationMatchB,
      scoutMode,
      analystMode
    ]
  );

  const active = useMemo(
    () => evaluated.find((e) => e.role.id === selectedRole) ?? evaluated[0],
    [evaluated, selectedRole]
  );

  const stepAttr = (key: BackroomAttrKey, dir: -1 | 1) => {
    if (isEditingB) setLoadedStaffNameB(null);
    else {
      hasUrlBandsRef.current = false;
      setLoadedStaffName(null);
    }
    if (scale === "words") {
      const next = Math.min(7, Math.max(0, editLevels[key] + dir));
      const est = Math.round(attributeLevels[next].estimatedValue);
      if (isEditingB) {
        setLevelsB((prev) => ({ ...prev, [key]: next }));
        setNumsB((prev) => ({ ...prev, [key]: est }));
      } else {
        setLevels((prev) => ({ ...prev, [key]: next }));
        setNums((prev) => ({ ...prev, [key]: est }));
      }
    } else {
      const next = Math.min(20, Math.max(1, editNums[key] + dir));
      if (isEditingB) {
        setNumsB((prev) => ({ ...prev, [key]: next }));
        setLevelsB((prev) => ({ ...prev, [key]: numToLevelIdx(next) }));
      } else {
        setNums((prev) => ({ ...prev, [key]: next }));
        setLevels((prev) => ({ ...prev, [key]: numToLevelIdx(next) }));
      }
    }
  };

  const renderCard = (key: BackroomAttrKey, tier: "key" | "tie") => {
    const isPrim = tier === "key";
    const lvlIdx = scale === "nums" ? numToLevelIdx(editNums[key]) : editLevels[key];
    const lvlLabel = attributeLevels[lvlIdx]?.label ?? "Average";
    const valColor =
      lvlIdx >= 5 ? "var(--accent-ink)" : lvlIdx <= 1 ? "var(--ink-3)" : "var(--ink-1)";
    const otherTag = compareMode
      ? isEditingB
        ? scale === "nums"
          ? `A: ${nums[key]}`
          : `A: ${SHORT_BAND_LABELS[attributeLevels[levels[key]]?.id ?? "average"]}`
        : scale === "nums"
        ? `B: ${numsB[key]}`
        : `B: ${SHORT_BAND_LABELS[attributeLevels[levelsB[key]]?.id ?? "average"]}`
      : null;

    const openCardPopover = (cardEl: HTMLElement) => {
      const anchor = (cardEl.querySelector(".iw-step-val") as HTMLElement | null) ?? cardEl;
      const r = anchor.getBoundingClientRect();
      setPopover({
        key,
        top: Math.max(8, Math.min(window.innerHeight - 250, r.bottom + 5)),
        left: Math.min(window.innerWidth - 210, Math.max(10, r.left - 12))
      });
    };

    return (
      <div
        key={key}
        className={`iw-attr-card ${isPrim ? "is-primary" : "is-support"}`}
        title={isPrim ? "Must-have Key attribute — click card to pick value" : "Secondary tie-breaker — click card to pick value"}
        onClick={(e) => {
          e.stopPropagation();
          openCardPopover(e.currentTarget);
        }}
      >
        <div className="iw-attr-lbl-wrap">
          <span className="iw-attr-lbl">{BACKROOM_ATTR_LABELS[key]}</span>
          {otherTag && (
            <span
              className="tabular"
              style={{
                fontSize: "0.625rem",
                fontWeight: 600,
                color: isEditingB ? "var(--accent-ink)" : "var(--info-ink)",
                padding: "0.0625rem 0.32rem",
                borderRadius: 5,
                background: isEditingB ? "var(--accent-soft)" : "var(--info-soft)",
                border: `1px solid ${isEditingB ? "var(--accent-line)" : "var(--info-line)"}`,
                whiteSpace: "nowrap"
              }}
            >
              {otherTag}
            </span>
          )}
        </div>
        <div className="iw-stepper">
          <button
            type="button"
            className="iw-step-btn"
            disabled={scale === "nums" ? editNums[key] <= 1 : editLevels[key] <= 0}
            aria-label={`Decrease ${BACKROOM_ATTR_LABELS[key]}`}
            onClick={(e) => {
              e.stopPropagation();
              stepAttr(key, -1);
            }}
          >
            −
          </button>
          <button
            type="button"
            className={`iw-step-val tabular ${scale === "nums" ? "is-nums-band" : ""}`}
            style={{ color: valColor }}
            onClick={(e) => {
              e.stopPropagation();
              openCardPopover(e.currentTarget);
            }}
          >
            <span>{scale === "nums" ? `${editNums[key]} · ${lvlLabel}` : lvlLabel}</span>
            <span style={{ fontSize: 10, opacity: 0.5 }}>▾</span>
          </button>
          <button
            type="button"
            className="iw-step-btn"
            disabled={scale === "nums" ? editNums[key] >= 20 : editLevels[key] >= 7}
            aria-label={`Increase ${BACKROOM_ATTR_LABELS[key]}`}
            onClick={(e) => {
              e.stopPropagation();
              stepAttr(key, 1);
            }}
          >
            +
          </button>
        </div>
      </div>
    );
  };

  const toneColor = (t: "elite" | "good" | "warn" | "bad") =>
    t === "elite"
      ? "var(--accent-ink)"
      : t === "good"
      ? "var(--info-ink)"
      : t === "warn"
      ? "var(--gold-ink)"
      : "var(--danger-ink)";

  const shortVerdict = (t: "elite" | "good" | "warn" | "bad") =>
    t === "elite" ? "Hire (Elite)" : t === "good" ? "Strong" : t === "warn" ? "Backup" : "Avoid";

  return (
    <Fm27Shell activeNav="staffcalc" theme={theme} seoFooter={seoFooter}>
      <header className="iw-top-bar">
        <div className="iw-h1-wrap">
          <h1 className="iw-h1">FM27 Staff Hiring Checker</h1>
          <span className="iw-h1-sub">
            {compareMode
              ? `Comparing ${labelA} vs ${labelB} across FM27's highlighted Key attributes`
              : loadedStaffName
              ? `Loaded FM27 profile: ${loadedStaffName} — adjust bands or scan a screenshot to compare`
              : "FM27 highlighted Key attributes for Scouts, HoYDs, Physios, Scientists, Analysts & Loan Managers"}
          </span>
        </div>

        <div className="iw-pill-toggles">
          <button
            type="button"
            className={`iw-chip ${compareMode ? "is-active" : "is-compare-trigger"}`}
            aria-pressed={compareMode}
            onClick={() => {
              if (!compareMode) {
                setCompareMode(true);
                setEditingSlot("B");
              } else {
                setCompareMode(false);
                setEditingSlot("A");
              }
            }}
            title="Compare two FM27 backroom staff applicants side by side"
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m16 3 4 4-4 4" />
              <path d="M20 7H4" />
              <path d="m8 21-4-4 4-4" />
              <path d="M4 17h16" />
            </svg>
            <span>Compare Candidate</span>
          </button>

          <button
            type="button"
            className="iw-chip"
            onClick={() => {
              setScanOpen(true);
              setScanStatus("");
            }}
          >
            <span>Scan Screenshot</span>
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
          "Pick the backroom job you are hiring for below",
          "Match FM27's highlighted Key stats (Words or Patch 27.2 1–20 Numbers, or Ctrl+V screenshot)",
          "Read the Hire / Avoid verdict — or click Compare Candidate to test two applicants"
        ]}
      />

      {/* 6 Backroom Specialist Tiles — 100% Word-Band Floors, ZERO Fake Numbers or Percentages */}
      <section aria-label="Backroom specialist roles">
        <div className="iw-zones-6">
          {evaluated.map((ev) => {
            const isAct = ev.role.id === selectedRole;
            return (
              <button
                key={ev.role.id}
                type="button"
                className={`iw-zone-tile ${isAct ? "is-active" : ""}`}
                onClick={() => setSelectedRole(ev.role.id)}
              >
                <div className="iw-zone-top">
                  <span className="iw-zone-name">{ev.role.shortName}</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 4 }}>
                  <strong style={{ fontSize: 12, color: toneColor(ev.tone), whiteSpace: "nowrap" }}>
                    {shortVerdict(ev.tone)}
                  </strong>
                  <span className="tabular" style={{ fontSize: "0.6875rem", color: "var(--ink-4)", whiteSpace: "nowrap" }}>
                    {ev.activeKeyKeys.length} Key {ev.activeKeyKeys.length === 1 ? "stat" : "stats"}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {selectedRole === "scout" ? (
          <div className="iw-style-subbar">
            <span className="iw-style-subbar-lbl">Scout Assignment:</span>
            <button
              type="button"
              className={`iw-style-pill ${scoutMode === "foreign" ? "is-active" : ""}`}
              onClick={() => setScoutMode("foreign")}
            >
              Foreign Regions / Chief Scout (Needs Adaptability)
            </button>
            <button
              type="button"
              className={`iw-style-pill ${scoutMode === "domestic" ? "is-active" : ""}`}
              onClick={() => setScoutMode("domestic")}
            >
              Scouting Domestic League Only (Adaptability Not Needed)
            </button>
          </div>
        ) : selectedRole === "analyst" ? (
          <div className="iw-style-subbar">
            <span className="iw-style-subbar-lbl">Analyst Role:</span>
            <button
              type="button"
              className={`iw-style-pill ${analystMode === "performance" ? "is-active" : ""}`}
              onClick={() => setAnalystMode("performance")}
            >
              Performance Analyst (Analysing Data + Tactical Knowledge)
            </button>
            <button
              type="button"
              className={`iw-style-pill ${analystMode === "recruitment" ? "is-active" : ""}`}
              onClick={() => setAnalystMode("recruitment")}
            >
              Recruitment Analyst (Analysing Data + Judging Ability)
            </button>
          </div>
        ) : (
          <div className="iw-style-subbar is-specialist">
            <span className="iw-style-subbar-lbl">In-Game Rule:</span>
            <span style={{ color: "var(--ink-2)", fontSize: 12 }}>{active.role.inGameTruth}</span>
          </div>
        )}
      </section>

      <div className="iw-calc-split">
        <div>
          {compareMode && (
            <div
              role="region"
              aria-label="Backroom candidate selector"
              style={{
                borderRadius: 12,
                padding: "8px 10px",
                background: "var(--bg-elevated)",
                border: "1px solid var(--accent-line)",
                marginBottom: 12,
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 8
              }}
            >
              <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 6, minWidth: 0 }}>
                <span style={{ fontSize: 11.5, color: "var(--ink-3)", fontWeight: 600 }}>
                  Editing applicant:
                </span>
                <button
                  type="button"
                  className={`iw-chip ${editingSlot === "A" ? "is-active" : ""}`}
                  style={{ maxWidth: 196 }}
                  onClick={() => setEditingSlot("A")}
                >
                  <span className="iw-cmp-dot" style={{ background: "var(--accent-ink)" }} aria-hidden="true" />
                  <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    A: {labelA}
                  </span>
                </button>
                <button
                  type="button"
                  className={`iw-chip ${editingSlot === "B" ? "is-info-active" : ""}`}
                  style={{ maxWidth: 196 }}
                  onClick={() => setEditingSlot("B")}
                >
                  <span className="iw-cmp-dot" style={{ background: "var(--info-ink)" }} aria-hidden="true" />
                  <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    B: {labelB}
                  </span>
                </button>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                <button type="button" className="iw-chip" style={{ minHeight: "1.625rem", fontSize: "0.71875rem" }} onClick={swapCandidates}>
                  <span>Swap A↔B</span>
                </button>
                <button type="button" className="iw-chip" style={{ minHeight: "1.625rem", fontSize: "0.71875rem" }} onClick={resetCandidateB}>
                  <span>Reset B</span>
                </button>
                <button type="button" className="iw-chip" style={{ minHeight: "1.625rem", fontSize: "0.71875rem" }} onClick={() => { setCompareMode(false); setEditingSlot("A"); }}>
                  <span>Exit ✕</span>
                </button>
              </div>
            </div>
          )}

          <div className="iw-sec-head">
            <h2 className="iw-sec-title">
              1. Must-Have Key {active.activeKeyKeys.length === 1 ? "Attribute" : "Attributes"} ({active.activeKeyKeys.length}){compareMode ? ` · Candidate ${isEditingB ? "B" : "A"}` : ""}
            </h2>
            <span className="iw-sec-sub">
              <span>Highlighted in green inside FM27</span>
              {!(compareMode && isEditingB) && (
                <button type="button" className="iw-reset-btn" onClick={resetAllToGood}>
                  Reset Stats
                </button>
              )}
            </span>
          </div>
          <div className="iw-attr-grid">
            {active.activeKeyKeys.map((k) => renderCard(k, "key"))}
          </div>

          {selectedRole === "hoyd" && (
            <div
              style={{
                marginTop: 14,
                padding: "13px 15px",
                borderRadius: 12,
                background: "var(--accent-soft)",
                border: "1px solid var(--accent-line)"
              }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: "var(--accent-ink)" }}>
                  2. Must-Check HoYD Youth Intake Rules (Personality &amp; Preferred Formation)
                </div>
                <Link
                  href={`/fm27-personality-calculator#pers=${editHoydPers === "poor" ? "unambitious" : editHoydPers}&age=23plus&real=1`}
                  style={{ fontSize: 11.5, color: "var(--accent-ink)", fontWeight: 600, textDecoration: "none" }}
                >
                  Check HoYD Hidden Personality →
                </Link>
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {HOYD_PERSONALITIES.map((hp) => (
                  <button
                    key={hp.id}
                    type="button"
                    onClick={() => (isEditingB ? setHoydPersB(hp.id) : setHoydPers(hp.id))}
                    className={`iw-chip ${editHoydPers === hp.id ? (isEditingB ? "is-info-active" : "is-active") : ""}`}
                  >
                    <span>{hp.label}</span>
                  </button>
                ))}
                <button
                  type="button"
                  className={`iw-chip ${editHoydFormationMatch ? (isEditingB ? "is-info-active" : "is-active") : ""}`}
                  onClick={() =>
                    isEditingB
                      ? setHoydFormationMatchB((v) => !v)
                      : setHoydFormationMatch((v) => !v)
                  }
                >
                  <span>{editHoydFormationMatch ? "✓ Matches My Club Formation" : "⚠ Different Preferred Formation"}</span>
                </button>
              </div>
              <p style={{ fontSize: 12, color: "var(--ink-2)", margin: "8px 0 0", lineHeight: 1.45 }}>
                {HOYD_PERSONALITIES.find((x) => x.id === editHoydPers)?.note}
              </p>
            </div>
          )}

          {active.activeTieKeys.length > 0 && (
            <>
              <div className="iw-sec-head" style={{ marginTop: 16 }}>
                <h2 className="iw-sec-title">
                  {selectedRole === "hoyd" ? "3." : "2."} Secondary Tie-Breakers (Only if two candidates tie on Key stats)
                </h2>
              </div>
              <div className="iw-attr-grid" style={{ marginBottom: 14 }}>
                {active.activeTieKeys.map((k) => renderCard(k, "tie"))}
              </div>
            </>
          )}

          {/* Sticky Mobile Live Bar */}
          <div
            className="iw-sticky-live"
            role="status"
            aria-live="polite"
            onClick={() =>
              resultPanelRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" })
            }
          >
            <strong style={{ fontSize: 12.5, color: "var(--ink-1)" }}>
              {active.role.fullName}
            </strong>
            {compareMode ? (
              <strong className="tabular" style={{ fontSize: 12, whiteSpace: "nowrap" }}>
                <span style={{ color: "var(--accent-ink)" }}>
                  A: {shortVerdict(comparison.byRole[selectedRole].evalA.tone)}
                </span>
                <span style={{ color: "var(--ink-4)", margin: "0 4px" }}>·</span>
                <span style={{ color: "var(--info-ink)" }}>
                  B: {shortVerdict(comparison.byRole[selectedRole].evalB.tone)}
                </span>
              </strong>
            ) : (
              <strong style={{ fontSize: 13, color: toneColor(active.tone) }}>
                {active.verdict} ↓
              </strong>
            )}
          </div>
        </div>

        {/* Right Sticky Hiring Verdict Panel — Transparent FM Word-Band Floor Rule */}
        <aside ref={resultPanelRef} className="iw-result-panel" aria-label={compareMode ? "Head-to-head backroom hiring verdict" : "Backroom staff hiring verdict"}>
          {compareMode ? (
            (() => {
              const cmp = comparison.byRole[selectedRole];
              const roleHeading =
                selectedRole === "analyst"
                  ? analystMode === "performance"
                    ? "Performance Analyst"
                    : "Recruitment Analyst"
                  : active.role.fullName;
              return (
                <div>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                    <span
                      style={{
                        fontSize: 11,
                        fontWeight: 600,
                        color: "var(--ink-3)",
                        textTransform: "uppercase",
                        letterSpacing: "0.04em"
                      }}
                    >
                      Head-to-Head Verdict
                    </span>
                    <span
                      style={{
                        fontSize: 10.5,
                        fontWeight: 700,
                        padding: "1px 8px",
                        borderRadius: 999,
                        background:
                          cmp.winner === "A"
                            ? "var(--accent-soft)"
                            : cmp.winner === "B"
                            ? "var(--info-soft)"
                            : "var(--bg-pill)",
                        color:
                          cmp.winner === "A"
                            ? "var(--accent-ink)"
                            : cmp.winner === "B"
                            ? "var(--info-ink)"
                            : "var(--ink-3)",
                        border:
                          cmp.winner === "A"
                            ? "1px solid var(--accent-line)"
                            : cmp.winner === "B"
                            ? "1px solid var(--info-line)"
                            : "1px solid var(--line)"
                      }}
                    >
                      {cmp.winner === "A"
                        ? "Candidate A Wins"
                        : cmp.winner === "B"
                        ? "Candidate B Wins"
                        : "Exact Tie"}
                    </span>
                  </div>

                  <div style={{ fontSize: 18, fontWeight: 600, letterSpacing: "-0.015em", marginTop: 3 }}>
                    {roleHeading}
                  </div>

                  <div className="iw-result-kpi-pair" style={{ marginTop: 10, marginBottom: 10 }}>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11, color: "var(--ink-3)" }}>
                        <span className="iw-cmp-dot" style={{ background: "var(--accent-ink)" }} aria-hidden="true" />
                        <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          {labelA}
                        </span>
                      </div>
                      <div style={{ fontSize: "0.95rem", fontWeight: 700, color: toneColor(cmp.evalA.tone), marginTop: 4 }}>
                        {shortVerdict(cmp.evalA.tone)}
                      </div>
                      <div style={{ fontSize: "0.71875rem", color: "var(--ink-3)", marginTop: 2, lineHeight: 1.35 }}>
                        {cmp.evalA.activeKeyKeys.length} Key {cmp.evalA.activeKeyKeys.length === 1 ? "stat" : "stats"} checked
                      </div>
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11, color: "var(--ink-3)" }}>
                        <span className="iw-cmp-dot" style={{ background: "var(--info-ink)" }} aria-hidden="true" />
                        <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          {labelB}
                        </span>
                      </div>
                      <div style={{ fontSize: "0.95rem", fontWeight: 700, color: toneColor(cmp.evalB.tone), marginTop: 4 }}>
                        {shortVerdict(cmp.evalB.tone)}
                      </div>
                      <div style={{ fontSize: "0.71875rem", color: "var(--ink-3)", marginTop: 2, lineHeight: 1.35 }}>
                        {cmp.evalB.activeKeyKeys.length} Key {cmp.evalB.activeKeyKeys.length === 1 ? "stat" : "stats"} checked
                      </div>
                    </div>
                  </div>

                  <div className="iw-tip-box" style={{ marginTop: 8 }}>
                    <strong>Why:</strong> {cmp.reasonLine}
                  </div>

                  <div className="tabular" style={{ marginTop: 10, fontSize: "0.75rem", color: "var(--ink-2)" }}>
                    <strong>6-job tally:</strong>{" "}
                    <span style={{ color: "var(--accent-ink)", fontWeight: 600 }}>A leads {comparison.aWins}</span> ·{" "}
                    <span style={{ color: "var(--info-ink)", fontWeight: 600 }}>B leads {comparison.bWins}</span> ·{" "}
                    {comparison.ties} tied
                  </div>

                  <div style={{ marginTop: 14 }}>
                    <div
                      style={{
                        fontSize: 11,
                        fontWeight: 600,
                        color: "var(--ink-3)",
                        textTransform: "uppercase",
                        letterSpacing: "0.04em",
                        marginBottom: 8
                      }}
                    >
                      All 6 Non-Coach Jobs (A vs B)
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                      {comparison.rows.map((r) => (
                        <button
                          key={r.roleId}
                          type="button"
                          className={`iw-rank-row ${r.roleId === selectedRole ? "is-selected" : ""}`}
                          onClick={() => setSelectedRole(r.roleId)}
                        >
                          <span style={{ fontSize: 12, fontWeight: 500, color: "var(--ink-1)", minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                            {r.roleId === "analyst"
                              ? analystMode === "performance"
                                ? "Performance Analyst"
                                : "Recruitment Analyst"
                              : r.evalA.role.shortName}
                          </span>
                          <span style={{ display: "inline-flex", alignItems: "center", gap: 6, flexShrink: 0 }}>
                            <span className="tabular" style={{ fontSize: 11, color: "var(--ink-3)", whiteSpace: "nowrap" }}>
                              {shortVerdict(r.evalA.tone)} / {shortVerdict(r.evalB.tone)}
                            </span>
                            <span
                              style={{
                                fontSize: 10.5,
                                fontWeight: 700,
                                padding: "1px 6px",
                                borderRadius: 999,
                                color:
                                  r.winner === "A"
                                    ? "var(--accent-ink)"
                                    : r.winner === "B"
                                    ? "var(--info-ink)"
                                    : "var(--ink-3)",
                                background:
                                  r.winner === "A"
                                    ? "var(--accent-soft)"
                                    : r.winner === "B"
                                    ? "var(--info-soft)"
                                    : "var(--bg-pill)",
                                border:
                                  r.winner === "A"
                                    ? "1px solid var(--accent-line)"
                                    : r.winner === "B"
                                    ? "1px solid var(--info-line)"
                                    : "1px solid var(--line)"
                              }}
                            >
                              {r.winner === "tie" ? "Tie" : r.winner}
                            </span>
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })()
          ) : (
            <div>
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 600,
                  color: "var(--ink-3)",
                  textTransform: "uppercase",
                  letterSpacing: "0.04em"
                }}
              >
                Hiring Verdict · {selectedRole === "analyst" ? (analystMode === "performance" ? "Performance Analyst" : "Recruitment Analyst") : active.role.fullName}
              </span>

              <div className="iw-result-hero" style={{ display: "block" }}>
                <div style={{ fontSize: "1.25rem", fontWeight: 700, color: toneColor(active.tone) }}>
                  {active.verdict}
                </div>
                <p style={{ fontSize: "0.8125rem", color: "var(--ink-2)", margin: "6px 0 0", lineHeight: 1.5 }}>
                  {active.summaryLine}
                </p>
              </div>

              <div className="iw-tip-box" style={{ marginTop: 12 }}>
                <strong>What to check in FM27:</strong> {active.actionTip}
              </div>

              <div className="tabular" style={{ marginTop: 10, fontSize: "0.75rem", color: "var(--ink-3)", lineHeight: 1.5 }}>
                <strong>Bands:</strong> All Key stats <em>Outstanding+</em> = World-Class · <em>Very Good+</em> = Strong · <em>Good+</em> = Backup · <em>Average or below</em> = Avoid.
              </div>

              <div style={{ marginTop: 16 }}>
                <div
                  style={{
                    fontSize: 11,
                    fontWeight: 600,
                    color: "var(--ink-3)",
                    textTransform: "uppercase",
                    letterSpacing: "0.04em",
                    marginBottom: 8
                  }}
                >
                  All 6 Non-Coach Jobs for These Stats
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                  {evaluated.map((ev) => (
                    <button
                      key={ev.role.id}
                      type="button"
                      className={`iw-rank-row ${ev.role.id === selectedRole ? "is-selected" : ""}`}
                      onClick={() => setSelectedRole(ev.role.id)}
                    >
                      <span style={{ fontSize: 12.5, fontWeight: 500, color: "var(--ink-1)" }}>
                        {ev.role.id === "analyst"
                          ? analystMode === "performance"
                            ? "Performance Analyst"
                            : "Recruitment Analyst"
                          : ev.role.fullName}
                      </span>
                      <strong style={{ fontSize: 12, color: toneColor(ev.tone) }}>
                        {shortVerdict(ev.tone)}
                      </strong>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </aside>
      </div>

      {scanOpen && (
        <div
          className="iw-mobile-sheet-backdrop"
          onClick={() => !scanBusy && setScanOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Scan backroom staff screenshot"
        >
          <div className="iw-mobile-sheet" style={{ maxWidth: 480, margin: "0 auto" }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <strong style={{ fontSize: 15 }}>Scan Staff Screenshot (Ctrl+V)</strong>
              <button type="button" className="iw-reset-btn" onClick={() => setScanOpen(false)}>
                Close ✕
              </button>
            </div>
            <p style={{ fontSize: 12.5, color: "var(--ink-3)", margin: 0, lineHeight: 1.5 }}>
              Snip the staff member&apos;s attributes in FM27 and press <strong>Ctrl+V</strong>, or upload an image below.
            </p>
            <input
              ref={scanFileRef}
              type="file"
              accept="image/*"
              style={{ display: "none" }}
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) runBackroomImageOcr(f);
                e.target.value = "";
              }}
            />
            <button
              type="button"
              className="iw-primary-btn"
              disabled={scanBusy}
              onClick={() => scanFileRef.current?.click()}
            >
              {scanBusy ? "Scanning..." : "Choose Screenshot"}
            </button>
            {scanStatus && <div style={{ fontSize: 12, color: "var(--accent-ink)" }}>{scanStatus}</div>}
            <textarea
              value={scanText}
              onChange={(e) => setScanText(e.target.value)}
              rows={3}
              className="iw-paste-area"
              placeholder="Or paste attribute lines (e.g. Physiotherapy Elite)..."
            />
            {scanText.trim() && (
              <button type="button" className="iw-chip" onClick={() => applyScanned(scanText)}>
                Apply Pasted Text
              </button>
            )}
          </div>
        </div>
      )}

      {popover && (
        <div
          className="iw-popover"
          style={{ top: popover.top, left: popover.left }}
          onClick={(e) => e.stopPropagation()}
        >
          {scale === "nums" ? (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 4 }}>
              {Array.from({ length: 20 }, (_, i) => i + 1).map((n) => {
                const on = editNums[popover.key] === n;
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
                      if (isEditingB) {
                        setLoadedStaffNameB(null);
                        setNumsB((prev) => ({ ...prev, [popover.key]: n }));
                        setLevelsB((prev) => ({ ...prev, [popover.key]: numToLevelIdx(n) }));
                      } else {
                        hasUrlBandsRef.current = false;
                        setLoadedStaffName(null);
                        setNums((prev) => ({ ...prev, [popover.key]: n }));
                        setLevels((prev) => ({ ...prev, [popover.key]: numToLevelIdx(n) }));
                      }
                      setPopover(null);
                    }}
                  >
                    {n}
                  </button>
                );
              })}
            </div>
          ) : (
            attributeLevels.map((lvl, idx) => {
              const on = editLevels[popover.key] === idx;
              return (
                <button
                  key={lvl.id}
                  type="button"
                  style={{
                    width: "100%",
                    padding: "6px 9px",
                    borderRadius: 8,
                    border: "none",
                    cursor: "pointer",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 12,
                    fontSize: 12,
                    fontWeight: on ? 600 : 500,
                    background: on ? "var(--accent-soft)" : "transparent",
                    color: on ? "var(--accent-ink)" : "var(--ink-1)"
                  }}
                  onClick={() => {
                    if (isEditingB) {
                      setLoadedStaffNameB(null);
                      setLevelsB((prev) => ({ ...prev, [popover.key]: idx }));
                      setNumsB((prev) => ({ ...prev, [popover.key]: Math.round(lvl.estimatedValue) }));
                    } else {
                      hasUrlBandsRef.current = false;
                      setLoadedStaffName(null);
                      setLevels((prev) => ({ ...prev, [popover.key]: idx }));
                      setNums((prev) => ({ ...prev, [popover.key]: Math.round(lvl.estimatedValue) }));
                    }
                    setPopover(null);
                  }}
                >
                  <span>{lvl.label}</span>
                  <span className="tabular" style={{ fontSize: 11, color: "var(--ink-3)" }}>
                    {lvl.minValue === lvl.maxValue ? `${lvl.minValue}` : `${lvl.minValue}–${lvl.maxValue}`}
                  </span>
                </button>
              );
            })
          )}
        </div>
      )}

      {toastMsg && <div className="iw-toast">{toastMsg}</div>}
    </Fm27Shell>
  );
}
