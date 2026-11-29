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
  Menu,
  Search,
  Sparkles,
  Users,
  Wand2
} from "lucide-react";
import { Fm27CommandPalette } from "./Fm27CommandPalette";

export type Fm27ActiveNav =
  | "calculator"
  | "optimizer"
  | "staffcalc"
  | "coaches"
  | "legends"
  | "shortlist"
  | "personality"
  | "rolecalc"
  | "research"
  | "methodology"
  | "attributes"
  | "starguide"
  | "info";

const PREFS_KEY = "fmwb_fm27_prefs_v1";
const SHORTLIST_KEY = "fmwb_fm27_shortlist_v1";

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
    localStorage.setItem(PREFS_KEY, JSON.stringify({ ...cur, ...patch }));
  } catch {
    // sandbox safe
  }
}

export function safeReadShortlist(): string[] {
  try {
    const arr = JSON.parse(localStorage.getItem(SHORTLIST_KEY) || "[]");
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

export function safeWriteShortlist(ids: string[]) {
  try {
    localStorage.setItem(SHORTLIST_KEY, JSON.stringify(ids));
  } catch {
    // sandbox safe
  }
}

export function copyPlainText(txt: string) {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).catch(() => {});
    } else {
      const ta = document.createElement("textarea");
      ta.value = txt;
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
    }
  } catch {
    // ignore
  }
}

const MOBILE_DRAWER_ITEMS: {
  href: string;
  nav: Fm27ActiveNav;
  title: string;
  desc: string;
}[] = [
  { href: "/", nav: "calculator", title: "Coach Star Calculator", desc: "Check any coach's 0.5★–5★ rating from FM27 words or screenshot" },
  { href: "/fm27-best-coaches", nav: "coaches", title: "Best Coaches (321)", desc: "Verified 4.5★ & 5★ FM27 coaches & 95 free agents" },
  { href: "/fm27-football-legends", nav: "legends", title: "Football Legends (92)", desc: "Iconic ex-players signable for your backroom staff" },
  { href: "/fm27-staff-optimizer", nav: "optimizer", title: "Auto-Assign Club Staff", desc: "Drop your FM27 Staff .html file to solve all 9 roles automatically" },
  { href: "/fm27-staff-calculator", nav: "staffcalc", title: "Scout, Physio & HoYD", desc: "Check Scout, HoYD youth intake, Physio & Analyst key stats" },
  { href: "/fm27-personality-calculator", nav: "personality", title: "Personality Decoder", desc: "Pick Personality + Media Style to reveal hidden Professionalism" },
  { href: "/fm27-role-calculator", nav: "rolecalc", title: "Player Role Fit", desc: "Best In-Possession + Out-of-Possession role pair for any player" },
  { href: "/fm27-research-lab", nav: "research", title: "Meta & Training Guide", desc: "Which attributes win matches, best training schedule & 4-bar check" },
  { href: "/fm27-best-coaches#shortlist", nav: "shortlist", title: "Saved Shortlist", desc: "Your bookmarked coaches & free-agent targets" }
];

export function Fm27QuickStart({
  steps,
  htmlHelpMode,
  rightAction
}: {
  steps: [string, string, string];
  htmlHelpMode?: "staff" | "players";
  rightAction?: React.ReactNode;
}) {
  const [helpOpen, setHelpOpen] = useState(false);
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
        <div style={{ display: "inline-flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          {htmlHelpMode && (
            <button
              type="button"
              className="iw-qs-help-btn"
              onClick={() => setHelpOpen((v) => !v)}
              aria-expanded={helpOpen}
            >
              {helpOpen ? "Hide .html guide ▴" : "How do I export .html in FM27?"}
            </button>
          )}
          {rightAction}
        </div>
      </div>

      {htmlHelpMode && helpOpen && (
        <div className="iw-qs-drawer">
          <div className="iw-qs-drawer-step">
            <strong>1. Open screen in FM27</strong>
            <span>
              {htmlHelpMode === "staff"
                ? "Go to Staff → Overview (make sure Coaching & Mental columns are visible)."
                : "Go to Youth Intake or Squad → Players list (with Personality & Media Handling columns)."}
            </span>
          </div>
          <div className="iw-qs-drawer-step">
            <strong>2. Press Ctrl + P (Cmd + P on Mac)</strong>
            <span>FM&apos;s built-in Print dialog opens immediately — no external tools or mods needed.</span>
          </div>
          <div className="iw-qs-drawer-step">
            <strong>3. Choose &ldquo;Web Page (.html)&rdquo; → Save</strong>
            <span>Drop that saved .html file onto this page. Everything runs 100% locally in your browser.</span>
          </div>
        </div>
      )}
    </div>
  );
}

export function Fm27Shell({
  activeNav,
  shortlistCountOverride,
  onSelectShortlistTab,
  theme,
  children,
  seoFooter
}: {
  activeNav: Fm27ActiveNav;
  shortlistCountOverride?: number;
  onSelectShortlistTab?: () => void;
  theme: "dark" | "light";
  children: React.ReactNode;
  seoFooter?: React.ReactNode;
}) {
  const [storedShortCnt, setStoredShortCnt] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [cmdkOpen, setCmdkOpen] = useState(false);
  const navRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    setStoredShortCnt(safeReadShortlist().length);
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined" && window.innerWidth <= 640 && navRef.current) {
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
                  onClick={() => setCmdkOpen(true)}
                  aria-label="Quick search all tools, coaches, personalities, and roles"
                >
                  <Search size={12} strokeWidth={2.2} />
                  <span>Search</span>
                </button>
                <button
                  type="button"
                  className="iw-mobile-all-btn"
                  onClick={() => setMobileMenuOpen(true)}
                  aria-label="Open all FM27 tools menu"
                >
                  <Menu size={13} strokeWidth={2.2} />
                  <span>All Tools (9)</span>
                </button>
              </div>
            </div>

            {/* Desktop ⌘K Quick Jump Trigger */}
            <button
              type="button"
              className="iw-cmdk-trigger"
              onClick={() => setCmdkOpen(true)}
              aria-label="Open global FM27 search palette (Ctrl+K)"
            >
              <span style={{ display: "inline-flex", alignItems: "center", gap: 7 }}>
                <Search size={13} strokeWidth={2} style={{ color: "var(--ink-3)" }} />
                <span>Quick jump...</span>
              </span>
              <kbd className="iw-kbd">Ctrl K</kbd>
            </button>

            <div className="iw-rail-lbl">Coaching &amp; Staff</div>
            <nav ref={navRef} className="iw-rail-nav" aria-label="Primary workspace navigation">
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
                className={`iw-rail-item ${activeNav === "coaches" ? "is-active" : ""}`}
                aria-current={activeNav === "coaches" ? "page" : undefined}
              >
                <span className="iw-rail-item-lbl">
                  <Sparkles size={14} strokeWidth={1.85} />
                  <span>Best Coaches</span>
                </span>
              </Link>
              <Link
                href="/fm27-football-legends"
                className={`iw-rail-item ${activeNav === "legends" ? "is-active" : ""}`}
                aria-current={activeNav === "legends" ? "page" : undefined}
              >
                <span className="iw-rail-item-lbl">
                  <Award size={14} strokeWidth={1.85} />
                  <span>Football Legends</span>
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
                  <span>Scout, Physio &amp; HoYD</span>
                </span>
              </Link>
              {onSelectShortlistTab ? (
                <button
                  type="button"
                  onClick={onSelectShortlistTab}
                  className={`iw-rail-item ${activeNav === "shortlist" ? "is-active" : ""}`}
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
                >
                  <span className="iw-rail-item-lbl">
                    <Bookmark size={14} strokeWidth={1.85} />
                    <span>Saved Shortlist</span>
                  </span>
                  {shortCnt > 0 && <span className="iw-rail-badge tabular">{shortCnt}</span>}
                </Link>
              )}

              <div className="iw-rail-lbl iw-rail-sub-lbl">Players &amp; Tactics</div>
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
                href="/fm27-research-lab"
                className={`iw-rail-item ${activeNav === "research" ? "is-active" : ""}`}
                aria-current={activeNav === "research" ? "page" : undefined}
              >
                <span className="iw-rail-item-lbl">
                  <FlaskConical size={14} strokeWidth={1.85} />
                  <span>Meta &amp; Training Guide</span>
                </span>
              </Link>
            </nav>

            <div className="iw-rail-footer">
              <div className="iw-rail-lbl">Reference</div>
              <Link
                href="/methodology"
                className={`iw-rail-item ${activeNav === "methodology" ? "is-active" : ""}`}
                aria-current={activeNav === "methodology" ? "page" : undefined}
                style={{ fontSize: 12.5, color: activeNav === "methodology" ? "var(--ink-1)" : "var(--ink-3)" }}
              >
                <span>Methodology</span>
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
                href="/fm26-coach-star-ratings-guide"
                className={`iw-rail-item ${activeNav === "starguide" ? "is-active" : ""}`}
                aria-current={activeNav === "starguide" ? "page" : undefined}
                style={{ fontSize: 12.5, color: activeNav === "starguide" ? "var(--ink-1)" : "var(--ink-3)" }}
              >
                <span>Star Ratings Guide</span>
              </Link>
            </div>
          </aside>

          <main className="iw-workspace">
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
            <div className="iw-mobile-sheet" onClick={(e) => e.stopPropagation()}>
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
                <Link href="/methodology" onClick={() => setMobileMenuOpen(false)} style={{ color: "var(--ink-3)" }}>
                  Methodology
                </Link>
                <span style={{ color: "var(--ink-4)" }}>·</span>
                <Link href="/fm26-staff-attributes-explained" onClick={() => setMobileMenuOpen(false)} style={{ color: "var(--ink-3)" }}>
                  Attributes Guide
                </Link>
                <span style={{ color: "var(--ink-4)" }}>·</span>
                <Link href="/fm26-coach-star-ratings-guide" onClick={() => setMobileMenuOpen(false)} style={{ color: "var(--ink-3)" }}>
                  Star Ratings Guide
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </Tooltip.Provider>
  );
}
