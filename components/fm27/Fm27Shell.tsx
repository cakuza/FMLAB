"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import * as Tooltip from "@radix-ui/react-tooltip";
import {
  Award,
  Bookmark,
  Brain,
  Calculator,
  Compass,
  FlaskConical,
  Gauge,
  Gem,
  Layers,
  Menu,
  Search,
  Sparkles,
  Trophy,
  UserCheck,
  UserPlus,
  Users,
  Wand2
} from "lucide-react";
import { Fm27CommandPalette } from "./Fm27CommandPalette";
import {
  handleWorkspaceChangeCapture,
  handleWorkspaceClickCapture,
  trackNavSwitch,
  trackShareCopy,
  trackShortlistSave,
  trackToolInteract
} from "@/lib/fm27Analytics";
import { FM27_RAW_PAYLOAD } from "@/lib/fm27StaffData";
import {
  FM27_BACKROOM_STAFF,
  FM27_FREE_AGENTS,
  FM27_WONDERKIDS
} from "@/lib/fm27RecruitmentData";

export type Fm27ActiveNav =
  | "calculator"
  | "optimizer"
  | "staffcalc"
  | "coaches"
  | "legends"
  | "backroomdb"
  | "freeagents"
  | "wonderkids"
  | "saves"
  | "tactics"
  | "shortlist"
  | "personality"
  | "rolecalc"
  | "cacalc"
  | "research"
  | "methodology"
  | "attributes"
  | "starguide"
  | "freeagentguide"
  | "mentoringguide"
  | "rolesguide"
  | "hoydguide"
  | "guides"
  | "wonderkidstudy"
  | "bosmanstudy"
  | "rebuildstudy"
  | "about"
  | "contact"
  | "privacy"
  | "terms"
  | "info";

const PREFS_KEY = "fmwb_fm27_prefs_v1";
const SHORTLIST_KEY = "fmwb_fm27_shortlist_v1";
export const REC_SAVED_KEY = "fmwb_fm27_rec_saved_v1";

const VALID_COACH_IDS = new Set<string>([
  ...FM27_RAW_PAYLOAD.coaches.map((c) => c.id),
  ...FM27_RAW_PAYLOAD.extraIcons.map((l) => l.id)
]);

const VALID_REC_IDS = new Set<string>([
  ...FM27_WONDERKIDS.map((w) => w.id),
  ...FM27_FREE_AGENTS.map((f) => f.id),
  ...FM27_BACKROOM_STAFF.map((b) => b.id)
]);

export function safeReadRecSaved(): string[] {
  try {
    const arr = JSON.parse(localStorage.getItem(REC_SAVED_KEY) || "[]");
    if (!Array.isArray(arr)) return [];
    return Array.from(new Set(arr.filter((id): id is string => typeof id === "string" && VALID_REC_IDS.has(id))));
  } catch {
    return [];
  }
}

export function safeWriteRecSaved(ids: string[]) {
  try {
    const prevLen = safeReadRecSaved().length;
    const clean = Array.from(new Set(ids.filter((id) => VALID_REC_IDS.has(id))));
    localStorage.setItem(REC_SAVED_KEY, JSON.stringify(clean));
    if (clean.length > prevLen) {
      trackShortlistSave("recruitment", clean.length);
    }
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("fmwb-shortlist-sync"));
    }
  } catch {
    // sandbox safe
  }
}

export function safeReadPrefs(): Record<string, string> {
  try {
    return JSON.parse(localStorage.getItem(PREFS_KEY) || "{}") || {};
  } catch {
    return {};
  }
}

export function safeWritePrefs(patch: Record<string, string>) {
  try {
    const cur = safeReadPrefs();
    const merged = { ...cur, ...patch };
    localStorage.setItem(PREFS_KEY, JSON.stringify(merged));
    if (typeof document !== "undefined" && merged.theme) {
      const t = merged.theme === "light" ? "light" : "dark";
      const root = document.documentElement;
      if (root.getAttribute("data-iw-theme") !== t) {
        // Suppress per-element colour transitions for one beat so the whole UI flips theme at once.
        root.classList.add("iw-theme-swap");
        window.setTimeout(() => root.classList.remove("iw-theme-swap"), 320);
      }
      root.setAttribute("data-iw-theme", t);
      root.style.colorScheme = t;
    }
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("fmwb-prefs-sync"));
    }
  } catch {
    // sandbox safe
  }
}

export function safeReadShortlist(): string[] {
  try {
    const arr = JSON.parse(localStorage.getItem(SHORTLIST_KEY) || "[]");
    if (!Array.isArray(arr)) return [];
    return Array.from(new Set(arr.filter((id): id is string => typeof id === "string" && VALID_COACH_IDS.has(id))));
  } catch {
    return [];
  }
}

export function safeWriteShortlist(ids: string[]) {
  try {
    const prevLen = safeReadShortlist().length;
    const clean = Array.from(new Set(ids.filter((id) => VALID_COACH_IDS.has(id))));
    localStorage.setItem(SHORTLIST_KEY, JSON.stringify(clean));
    if (clean.length > prevLen) {
      trackShortlistSave("coach", clean.length);
    }
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("fmwb-shortlist-sync"));
    }
  } catch {
    // sandbox safe
  }
}

export function copyPlainText(txt: string) {
  trackShareCopy(txt);
  const fallbackCopy = (val: string) => {
    try {
      const ta = document.createElement("textarea");
      ta.value = val;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
      } catch {
        // ignore
      }
      document.body.removeChild(ta);
    } catch {
      // ignore
    }
  };
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).catch(() => fallbackCopy(txt));
    } else {
      fallbackCopy(txt);
    }
  } catch {
    fallbackCopy(txt);
  }
}

const MOBILE_DRAWER_ITEMS: {
  href: string;
  nav: Fm27ActiveNav;
  title: string;
  desc: string;
}[] = [
  { href: "/", nav: "calculator", title: "Coach Calculator", desc: "Check any coach's 0.5★–5★ rating from FM27 words or screenshot" },
  { href: "/fm27-best-coaches", nav: "coaches", title: "Best Coaches (321)", desc: "4.0★–5★ FM27 specialists (incl. 89 free-agent coaches)" },
  { href: "/fm27-best-hoyd-scouts-physios", nav: "backroomdb", title: "HoYD, Scouts & Physios (55)", desc: "Academy leads, scouts & Elite physios (incl. free agents)" },
  { href: "/fm27-football-legends", nav: "legends", title: "Football Legends (32)", desc: "Iconic ex-players signable as first-team coaches" },
  { href: "/fm27-staff-optimizer", nav: "optimizer", title: "Auto-Assign Staff", desc: "Add coaches or import a staff table to solve all 9 roles" },
  { href: "/fm27-staff-calculator", nav: "staffcalc", title: "Staff Hiring Checker", desc: "Evaluate Scout, HoYD youth intake, Physio & Analyst key stats" },
  { href: "/fm27-wonderkids", nav: "wonderkids", title: "Wonderkids & Bargains (91)", desc: "27.1.0 U21 wonderkids filtered by budget & free gems" },
  { href: "/fm27-best-free-agents", nav: "freeagents", title: `Free Agents & Bosman (${FM27_FREE_AGENTS.length})`, desc: "Day-1 free players (Benzema, Eriksen) & 2026/27 Bosman deals" },
  { href: "/fm27-teams-to-manage", nav: "saves", title: "Teams & Save Ideas (34)", desc: "Fallen giants, youth factories, starting budgets & Day-1 blueprints" },
  { href: "/fm27-best-tactics", nav: "tactics", title: "Best Tactics & Shapes (8)", desc: "Dual-phase IP/OOP pitch board, team instructions & FM24→27 role converter" },
  { href: "/fm27-personality-calculator", nav: "personality", title: "Personality Decoder", desc: "Pick Personality + Media Style to reveal hidden Professionalism" },
  { href: "/fm27-role-calculator", nav: "rolecalc", title: "Player Role Fit", desc: "1–20 Key & Preferable averages across In & Out of Possession roles" },
  { href: "/fm27-ca-calculator", nav: "cacalc", title: "CA & Meta Calculator", desc: "Compare Estimated CA (1–200) vs 1–100 Match-Engine Meta Score & traps" },
  { href: "/fm27-research-lab", nav: "research", title: "Meta & Training Guide", desc: "Published sim attribute gains, Training Intensity & Tactical guide" },
  { href: "/fm27-best-coaches#shortlist", nav: "shortlist", title: "Saved Shortlist", desc: "Your bookmarked coaches, wonderkids, free agents & staff" }
];

export function Fm27QuickStart({
  steps,
  rightAction
}: {
  steps: [string, string, string];
  rightAction?: React.ReactNode;
}) {
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const prefs = safeReadPrefs();
    if (prefs.hideQuickStart === "1") setDismissed(true);
  }, []);

  if (dismissed) {
    return (
      <div className="iw-quickstart-collapsed">
        <button
          type="button"
          className="iw-reset-btn"
          onClick={() => {
            setDismissed(false);
            safeWritePrefs({ hideQuickStart: "0" });
          }}
        >
          How to use ▾
        </button>
        {rightAction && (
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            {rightAction}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="iw-quickstart-wrap">
      <div className="iw-quickstart-bar">
        <div className="iw-quickstart-steps">
          {steps.map((txt, idx) => (
            <React.Fragment key={idx}>
              <span className="iw-qs-item">
                <span className="iw-qs-num tabular">{idx + 1}</span>
                <span className="iw-qs-txt">{txt}</span>
              </span>
              {idx < 2 && <span className="iw-qs-arrow" aria-hidden="true">→</span>}
            </React.Fragment>
          ))}
        </div>
        {rightAction ? (
          <div className="iw-quickstart-actions" style={{ display: "inline-flex", alignItems: "center", gap: 10, flexWrap: "wrap", flexShrink: 0 }}>
            {rightAction}
            <button
              type="button"
              className="iw-qs-dismiss"
              onClick={() => {
                setDismissed(true);
                safeWritePrefs({ hideQuickStart: "1" });
              }}
              aria-label="Hide quick steps"
              title="Hide quick steps"
            >
              ✕
            </button>
          </div>
        ) : (
          <button
            type="button"
            className="iw-qs-dismiss"
            style={{ flexShrink: 0 }}
            onClick={() => {
              setDismissed(true);
              safeWritePrefs({ hideQuickStart: "1" });
            }}
            aria-label="Hide quick steps"
            title="Hide quick steps"
          >
            ✕
          </button>
        )}
      </div>
    </div>
  );
}

export function Fm27Shell({
  activeNav,
  shortlistCountOverride,
  onSelectShortlistTab,
  onSelectPrimaryNav,
  theme,
  children,
  seoFooter
}: {
  activeNav: Fm27ActiveNav;
  shortlistCountOverride?: number;
  onSelectShortlistTab?: () => void;
  onSelectPrimaryNav?: (target: "coaches" | "legends") => void;
  theme: "dark" | "light";
  children: React.ReactNode;
  seoFooter?: React.ReactNode;
}) {
  const [storedShortCnt, setStoredShortCnt] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [cmdkOpen, setCmdkOpen] = useState(false);
  const [isMac, setIsMac] = useState(false);
  const navRef = useRef<HTMLElement | null>(null);
  const hasMountedThemeRef = useRef(false);

  useEffect(() => {
    if (typeof navigator !== "undefined" && /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent)) {
      setIsMac(true);
    }
    const syncShort = () => {
      const merged = new Set([...safeReadShortlist(), ...safeReadRecSaved()]);
      setStoredShortCnt(merged.size);
    };
    syncShort();
    window.addEventListener("fmwb-shortlist-sync", syncShort);
    window.addEventListener("storage", syncShort);
    return () => {
      window.removeEventListener("fmwb-shortlist-sync", syncShort);
      window.removeEventListener("storage", syncShort);
    };
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileMenuOpen]);

  useEffect(() => {
    if (typeof document !== "undefined") {
      if (!hasMountedThemeRef.current) {
        hasMountedThemeRef.current = true;
        const stored = safeReadPrefs().theme === "light" ? "light" : "dark";
        if (stored === "light" && theme === "dark") {
          document.documentElement.setAttribute("data-iw-theme", "light");
          document.documentElement.style.colorScheme = "light";
          return;
        }
      }
      document.documentElement.setAttribute("data-iw-theme", theme);
      document.documentElement.style.colorScheme = theme;
    }
  }, [theme]);

  useEffect(() => {
    if (typeof window !== "undefined" && window.innerWidth <= 900 && navRef.current) {
      const activeEl = navRef.current.querySelector(".iw-rail-item.is-active") as HTMLElement | null;
      if (activeEl && typeof activeEl.scrollIntoView === "function") {
        activeEl.scrollIntoView({ block: "nearest", inline: "center" });
      }
    }
  }, [activeNav]);

  const shortCnt =
    typeof shortlistCountOverride === "number"
      ? shortlistCountOverride
      : storedShortCnt;

  return (
    <Tooltip.Provider delayDuration={120}>
      <div className="iw-root" data-iw-theme={theme}>
        <div className="iw-shell">
          <aside className="iw-rail">
            <div className="iw-brand-row">
              <Link href="/" className="iw-brand" aria-label="FM Workbench home">
                <span className="iw-brand-dot">FM</span>
                <span className="iw-brand-name">FM Workbench</span>
                <span className="iw-brand-tag">FM27</span>
              </Link>
              <div style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                <button
                  type="button"
                  className="iw-mobile-all-btn"
                  onClick={() => {
                    trackToolInteract(activeNav, "cmdk_open", 2000);
                    setCmdkOpen(true);
                  }}
                  aria-label="Quick search all tools, coaches, personalities, and roles"
                >
                  <Search size={12} strokeWidth={2.2} />
                  <span>Search</span>
                </button>
                <button
                  type="button"
                  className="iw-mobile-all-btn"
                  onClick={() => setMobileMenuOpen(true)}
                  aria-label="Open all FM27 tools and guides menu"
                >
                  <Menu size={13} strokeWidth={2.2} />
                  <span>Menu</span>
                </button>
              </div>
            </div>

            {/* Desktop ⌘K Quick Jump Trigger */}
            <button
              type="button"
              className="iw-cmdk-trigger"
              onClick={() => {
                trackToolInteract(activeNav, "cmdk_open", 2000);
                setCmdkOpen(true);
              }}
              aria-label="Open global FM27 search palette (Ctrl+K or Command+K)"
            >
              <span style={{ display: "inline-flex", alignItems: "center", gap: 7, whiteSpace: "nowrap" }}>
                <Search size={13} strokeWidth={2} style={{ color: "var(--ink-3)", flexShrink: 0 }} />
                <span>Search…</span>
              </span>
              <kbd className="iw-kbd" style={{ flexShrink: 0 }}>{isMac ? "⌘K" : "Ctrl K"}</kbd>
            </button>

            <div className="iw-rail-lbl">Coaching &amp; Staff</div>
            <nav
              ref={navRef}
              className="iw-rail-nav"
              aria-label="Primary workspace navigation"
              onClickCapture={(e) => {
                const a = (e.target as Element | null)?.closest?.("a[href]");
                if (a) trackNavSwitch("rail", a.getAttribute("href") || "", activeNav);
              }}
            >
              <Link
                href="/"
                className={`iw-rail-item ${activeNav === "calculator" ? "is-active" : ""}`}
                aria-current={activeNav === "calculator" ? "page" : undefined}
              >
                <span className="iw-rail-item-lbl">
                  <Calculator size={14} strokeWidth={1.85} />
                  <span>Coach Calculator</span>
                </span>
              </Link>
              <Link
                href="/fm27-best-coaches"
                onClick={() => onSelectPrimaryNav?.("coaches")}
                className={`iw-rail-item ${activeNav === "coaches" ? "is-active" : ""}`}
                aria-current={activeNav === "coaches" ? "page" : undefined}
              >
                <span className="iw-rail-item-lbl">
                  <Sparkles size={14} strokeWidth={1.85} />
                  <span>Best Coaches (321)</span>
                </span>
              </Link>
              <Link
                href="/fm27-best-hoyd-scouts-physios"
                className={`iw-rail-item ${activeNav === "backroomdb" ? "is-active" : ""}`}
                aria-current={activeNav === "backroomdb" ? "page" : undefined}
              >
                <span className="iw-rail-item-lbl">
                  <UserCheck size={14} strokeWidth={1.85} />
                  <span>HoYD, Scouts &amp; Physios (55)</span>
                </span>
              </Link>
              <Link
                href="/fm27-football-legends"
                onClick={() => onSelectPrimaryNav?.("legends")}
                className={`iw-rail-item ${activeNav === "legends" ? "is-active" : ""}`}
                aria-current={activeNav === "legends" ? "page" : undefined}
              >
                <span className="iw-rail-item-lbl">
                  <Award size={14} strokeWidth={1.85} />
                  <span>Football Legends (32)</span>
                </span>
              </Link>
              <Link
                href="/fm27-staff-optimizer"
                className={`iw-rail-item ${activeNav === "optimizer" ? "is-active" : ""}`}
                aria-current={activeNav === "optimizer" ? "page" : undefined}
              >
                <span className="iw-rail-item-lbl">
                  <Wand2 size={14} strokeWidth={1.85} />
                  <span>Auto-Assign Staff</span>
                </span>
              </Link>
              <Link
                href="/fm27-staff-calculator"
                className={`iw-rail-item ${activeNav === "staffcalc" ? "is-active" : ""}`}
                aria-current={activeNav === "staffcalc" ? "page" : undefined}
              >
                <span className="iw-rail-item-lbl">
                  <Users size={14} strokeWidth={1.85} />
                  <span>Staff Hiring Checker</span>
                </span>
              </Link>

              <div className="iw-rail-lbl iw-rail-sub-lbl">Players &amp; Tactics</div>
              <Link
                href="/fm27-wonderkids"
                className={`iw-rail-item ${activeNav === "wonderkids" ? "is-active" : ""}`}
                aria-current={activeNav === "wonderkids" ? "page" : undefined}
              >
                <span className="iw-rail-item-lbl">
                  <Gem size={14} strokeWidth={1.85} />
                  <span>Wonderkids &amp; Bargains (91)</span>
                </span>
              </Link>
              <Link
                href="/fm27-best-free-agents"
                className={`iw-rail-item ${activeNav === "freeagents" ? "is-active" : ""}`}
                aria-current={activeNav === "freeagents" ? "page" : undefined}
              >
                <span className="iw-rail-item-lbl">
                  <UserPlus size={14} strokeWidth={1.85} />
                  <span>Free Agents &amp; Bosman ({FM27_FREE_AGENTS.length})</span>
                </span>
              </Link>
              <Link
                href="/fm27-teams-to-manage"
                className={`iw-rail-item ${activeNav === "saves" ? "is-active" : ""}`}
                aria-current={activeNav === "saves" ? "page" : undefined}
              >
                <span className="iw-rail-item-lbl">
                  <Trophy size={14} strokeWidth={1.85} />
                  <span>Teams &amp; Save Ideas (34)</span>
                </span>
              </Link>
              <Link
                href="/fm27-best-tactics"
                className={`iw-rail-item ${activeNav === "tactics" ? "is-active" : ""}`}
                aria-current={activeNav === "tactics" ? "page" : undefined}
              >
                <span className="iw-rail-item-lbl">
                  <Layers size={14} strokeWidth={1.85} />
                  <span>Best Tactics &amp; Shapes (8)</span>
                </span>
              </Link>
              <Link
                href="/fm27-personality-calculator"
                className={`iw-rail-item ${activeNav === "personality" ? "is-active" : ""}`}
                aria-current={activeNav === "personality" ? "page" : undefined}
              >
                <span className="iw-rail-item-lbl">
                  <Brain size={14} strokeWidth={1.85} />
                  <span>Personality Decoder</span>
                </span>
              </Link>
              <Link
                href="/fm27-role-calculator"
                className={`iw-rail-item ${activeNav === "rolecalc" ? "is-active" : ""}`}
                aria-current={activeNav === "rolecalc" ? "page" : undefined}
              >
                <span className="iw-rail-item-lbl">
                  <Compass size={14} strokeWidth={1.85} />
                  <span>Player Role Fit</span>
                </span>
              </Link>
              <Link
                href="/fm27-ca-calculator"
                className={`iw-rail-item ${activeNav === "cacalc" ? "is-active" : ""}`}
                aria-current={activeNav === "cacalc" ? "page" : undefined}
              >
                <span className="iw-rail-item-lbl">
                  <Gauge size={14} strokeWidth={1.85} />
                  <span>CA &amp; Meta Calculator</span>
                </span>
              </Link>
              <Link
                href="/fm27-research-lab"
                className={`iw-rail-item ${activeNav === "research" ? "is-active" : ""}`}
                aria-current={activeNav === "research" ? "page" : undefined}
              >
                <span className="iw-rail-item-lbl">
                  <FlaskConical size={14} strokeWidth={1.85} />
                  <span>Meta &amp; Training Guide</span>
                </span>
              </Link>

              <div className="iw-rail-lbl iw-rail-sub-lbl">Your Workspace</div>
              {onSelectShortlistTab ? (
                <button
                  type="button"
                  onClick={onSelectShortlistTab}
                  className={`iw-rail-item ${activeNav === "shortlist" ? "is-active" : ""}`}
                  title="Saved coaches, wonderkids, free agents & backroom staff (stored in this browser)"
                >
                  <span className="iw-rail-item-lbl">
                    <Bookmark size={14} strokeWidth={1.85} />
                    <span>Saved Shortlist</span>
                  </span>
                  {shortCnt > 0 && <span className="iw-rail-badge tabular">{shortCnt}</span>}
                </button>
              ) : (
                <Link
                  href="/fm27-best-coaches#shortlist"
                  className={`iw-rail-item ${activeNav === "shortlist" ? "is-active" : ""}`}
                  title="Saved coaches, wonderkids, free agents & backroom staff (stored in this browser)"
                >
                  <span className="iw-rail-item-lbl">
                    <Bookmark size={14} strokeWidth={1.85} />
                    <span>Saved Shortlist</span>
                  </span>
                  {shortCnt > 0 && <span className="iw-rail-badge tabular">{shortCnt}</span>}
                </Link>
              )}
            </nav>

            <div
              className="iw-rail-footer"
              onClickCapture={(e) => {
                const a = (e.target as Element | null)?.closest?.("a[href]");
                if (a) trackNavSwitch("rail_guide", a.getAttribute("href") || "", activeNav);
              }}
            >
              <div className="iw-rail-lbl">Guides &amp; Reference</div>
              <Link
                href="/guides"
                className={`iw-rail-item ${activeNav === "guides" ? "is-active" : ""}`}
                aria-current={activeNav === "guides" ? "page" : undefined}
                style={{ fontSize: 12.5, fontWeight: 600, color: activeNav === "guides" ? "var(--ink-1)" : "var(--ink-2)" }}
              >
                <span>All Guides &amp; Studies (10)</span>
              </Link>
              <Link
                href="/fm27-wonderkid-bargains-pa-brackets-guide"
                className={`iw-rail-item ${activeNav === "wonderkidstudy" ? "is-active" : ""}`}
                aria-current={activeNav === "wonderkidstudy" ? "page" : undefined}
                style={{ fontSize: 12.5, color: activeNav === "wonderkidstudy" ? "var(--ink-1)" : "var(--ink-3)" }}
              >
                <span>Wonderkid Bargains Study</span>
              </Link>
              <Link
                href="/fm27-bosman-expiring-contracts-calendar-guide"
                className={`iw-rail-item ${activeNav === "bosmanstudy" ? "is-active" : ""}`}
                aria-current={activeNav === "bosmanstudy" ? "page" : undefined}
                style={{ fontSize: 12.5, color: activeNav === "bosmanstudy" ? "var(--ink-1)" : "var(--ink-3)" }}
              >
                <span>Bosman &amp; Expiry Calendar</span>
              </Link>
              <Link
                href="/fm27-day-one-club-rebuild-budgets-guide"
                className={`iw-rail-item ${activeNav === "rebuildstudy" ? "is-active" : ""}`}
                aria-current={activeNav === "rebuildstudy" ? "page" : undefined}
                style={{ fontSize: 12.5, color: activeNav === "rebuildstudy" ? "var(--ink-1)" : "var(--ink-3)" }}
              >
                <span>Day-1 Club Rebuild Study</span>
              </Link>
              <Link
                href="/fm27-free-agent-coaches-guide"
                className={`iw-rail-item ${activeNav === "freeagentguide" ? "is-active" : ""}`}
                aria-current={activeNav === "freeagentguide" ? "page" : undefined}
                style={{ fontSize: 12.5, color: activeNav === "freeagentguide" ? "var(--ink-1)" : "var(--ink-3)" }}
              >
                <span>Free Agent Staff Guide</span>
              </Link>
              <Link
                href="/fm27-player-personalities-mentoring-guide"
                className={`iw-rail-item ${activeNav === "mentoringguide" ? "is-active" : ""}`}
                aria-current={activeNav === "mentoringguide" ? "page" : undefined}
                style={{ fontSize: 12.5, color: activeNav === "mentoringguide" ? "var(--ink-1)" : "var(--ink-3)" }}
              >
                <span>Personalities &amp; Mentoring</span>
              </Link>
              <Link
                href="/fm27-in-out-of-possession-roles-guide"
                className={`iw-rail-item ${activeNav === "rolesguide" ? "is-active" : ""}`}
                aria-current={activeNav === "rolesguide" ? "page" : undefined}
                style={{ fontSize: 12.5, color: activeNav === "rolesguide" ? "var(--ink-1)" : "var(--ink-3)" }}
              >
                <span>Dual-Phase Roles Guide</span>
              </Link>
              <Link
                href="/fm27-hoyd-youth-intake-scouting-guide"
                className={`iw-rail-item ${activeNav === "hoydguide" ? "is-active" : ""}`}
                aria-current={activeNav === "hoydguide" ? "page" : undefined}
                style={{ fontSize: 12.5, color: activeNav === "hoydguide" ? "var(--ink-1)" : "var(--ink-3)" }}
              >
                <span>HoYD &amp; Scouting Guide</span>
              </Link>
              <Link
                href="/fm26-coach-star-ratings-guide"
                className={`iw-rail-item ${activeNav === "starguide" ? "is-active" : ""}`}
                aria-current={activeNav === "starguide" ? "page" : undefined}
                style={{ fontSize: 12.5, color: activeNav === "starguide" ? "var(--ink-1)" : "var(--ink-3)" }}
              >
                <span>Star Ratings Guide</span>
              </Link>
              <Link
                href="/fm26-staff-attributes-explained"
                className={`iw-rail-item ${activeNav === "attributes" ? "is-active" : ""}`}
                aria-current={activeNav === "attributes" ? "page" : undefined}
                style={{ fontSize: 12.5, color: activeNav === "attributes" ? "var(--ink-1)" : "var(--ink-3)" }}
              >
                <span>Attributes Guide</span>
              </Link>
              <Link
                href="/methodology"
                className={`iw-rail-item ${activeNav === "methodology" ? "is-active" : ""}`}
                aria-current={activeNav === "methodology" ? "page" : undefined}
                style={{ fontSize: 12.5, color: activeNav === "methodology" ? "var(--ink-1)" : "var(--ink-3)" }}
              >
                <span>Methodology</span>
              </Link>
            </div>
          </aside>

          <main
            className="iw-workspace"
            onClickCapture={(e) => handleWorkspaceClickCapture(e.target, activeNav)}
            onChangeCapture={(e) => handleWorkspaceChangeCapture(e.target, activeNav)}
          >
            {children}
            {seoFooter}
          </main>
        </div>

        <Fm27CommandPalette open={cmdkOpen} onOpenChange={setCmdkOpen} />

        {mobileMenuOpen && (
          <div
            className="iw-mobile-sheet-backdrop"
            onClick={() => setMobileMenuOpen(false)}
            role="dialog"
            aria-modal="true"
            aria-label="All FM27 tools and reference guides"
          >
            <div
              className="iw-mobile-sheet"
              onClick={(e) => e.stopPropagation()}
              onClickCapture={(e) => {
                const a = (e.target as Element | null)?.closest?.("a[href]");
                if (a) trackNavSwitch("mobile_drawer", a.getAttribute("href") || "", activeNav);
              }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <strong style={{ fontSize: 15, color: "var(--ink-1)" }}>All FM27 Tools &amp; Guides</strong>
                <button
                  type="button"
                  className="iw-reset-btn"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Close ✕
                </button>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                {MOBILE_DRAWER_ITEMS.map((item) => {
                  const isAct = activeNav === item.nav;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 10,
                        padding: "9px 12px",
                        borderRadius: 11,
                        textDecoration: "none",
                        background: isAct ? "var(--accent-soft)" : "var(--bg-elevated)",
                        border: `1px solid ${isAct ? "var(--accent-line)" : "var(--line)"}`
                      }}
                    >
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: 13.5, fontWeight: 600, color: "var(--ink-1)" }}>
                          {item.title}
                        </div>
                        <div style={{ fontSize: 11.5, color: "var(--ink-3)", marginTop: 1 }}>
                          {item.desc}
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, paddingTop: 6, borderTop: "1px solid var(--line)", fontSize: 12 }}>
                <Link href="/guides" onClick={() => setMobileMenuOpen(false)} style={{ color: "var(--ink-1)", fontWeight: 600 }}>
                  All Guides (10)
                </Link>
                <span style={{ color: "var(--ink-4)" }}>·</span>
                <Link href="/fm27-free-agent-coaches-guide" onClick={() => setMobileMenuOpen(false)} style={{ color: "var(--ink-3)" }}>
                  Free Agent Staff
                </Link>
                <span style={{ color: "var(--ink-4)" }}>·</span>
                <Link href="/fm27-player-personalities-mentoring-guide" onClick={() => setMobileMenuOpen(false)} style={{ color: "var(--ink-3)" }}>
                  Personalities
                </Link>
                <span style={{ color: "var(--ink-4)" }}>·</span>
                <Link href="/fm27-in-out-of-possession-roles-guide" onClick={() => setMobileMenuOpen(false)} style={{ color: "var(--ink-3)" }}>
                  Dual-Phase Roles
                </Link>
                <span style={{ color: "var(--ink-4)" }}>·</span>
                <Link href="/fm27-hoyd-youth-intake-scouting-guide" onClick={() => setMobileMenuOpen(false)} style={{ color: "var(--ink-3)" }}>
                  HoYD &amp; Scouting
                </Link>
                <span style={{ color: "var(--ink-4)" }}>·</span>
                <Link href="/fm26-coach-star-ratings-guide" onClick={() => setMobileMenuOpen(false)} style={{ color: "var(--ink-3)" }}>
                  Star Ratings
                </Link>
                <span style={{ color: "var(--ink-4)" }}>·</span>
                <Link href="/fm26-staff-attributes-explained" onClick={() => setMobileMenuOpen(false)} style={{ color: "var(--ink-3)" }}>
                  Staff Attributes
                </Link>
                <span style={{ color: "var(--ink-4)" }}>·</span>
                <Link href="/methodology" onClick={() => setMobileMenuOpen(false)} style={{ color: "var(--ink-3)" }}>
                  Methodology
                </Link>
                <span style={{ color: "var(--ink-4)" }}>·</span>
                <Link href="/about" onClick={() => setMobileMenuOpen(false)} style={{ color: "var(--ink-3)" }}>
                  About
                </Link>
                <span style={{ color: "var(--ink-4)" }}>·</span>
                <Link href="/terms" onClick={() => setMobileMenuOpen(false)} style={{ color: "var(--ink-3)" }}>
                  Terms
                </Link>
                <span style={{ color: "var(--ink-4)" }}>·</span>
                <Link href="/privacy" onClick={() => setMobileMenuOpen(false)} style={{ color: "var(--ink-3)" }}>
                  Privacy
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </Tooltip.Provider>
  );
}
