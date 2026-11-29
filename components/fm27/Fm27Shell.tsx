"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";

export type Fm27ActiveNav =
  | "calculator"
  | "coaches"
  | "legends"
  | "shortlist"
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

  useEffect(() => {
    setStoredShortCnt(safeReadShortlist().length);
  }, []);

  const shortCnt =
    typeof shortlistCountOverride === "number"
      ? shortlistCountOverride
      : storedShortCnt;

  return (
    <div className="iw-root" data-iw-theme={theme}>
      <div className="iw-shell">
        <aside className="iw-rail">
          <Link href="/" className="iw-brand" aria-label="FM Workbench home">
            <span className="iw-brand-dot">FM</span>
            <span className="iw-brand-name">FM Workbench</span>
            <span className="iw-brand-tag">FM27</span>
          </Link>

          <div className="iw-rail-lbl">Workspace</div>
          <nav className="iw-rail-nav" aria-label="Primary workspace navigation">
            <Link
              href="/"
              className={`iw-rail-item ${activeNav === "calculator" ? "is-active" : ""}`}
              aria-current={activeNav === "calculator" ? "page" : undefined}
            >
              <span>Coach Calculator</span>
            </Link>
            <Link
              href="/fm27-best-coaches"
              className={`iw-rail-item ${activeNav === "coaches" ? "is-active" : ""}`}
              aria-current={activeNav === "coaches" ? "page" : undefined}
            >
              <span>Best Coaches</span>
              <span className="iw-rail-badge tabular">321</span>
            </Link>
            <Link
              href="/fm27-football-legends"
              className={`iw-rail-item ${activeNav === "legends" ? "is-active" : ""}`}
              aria-current={activeNav === "legends" ? "page" : undefined}
            >
              <span>Football Legends</span>
              <span className="iw-rail-badge tabular">92</span>
            </Link>
            {onSelectShortlistTab ? (
              <button
                type="button"
                onClick={onSelectShortlistTab}
                className={`iw-rail-item ${activeNav === "shortlist" ? "is-active" : ""}`}
              >
                <span>Saved Shortlist</span>
                <span className="iw-rail-badge tabular">{shortCnt}</span>
              </button>
            ) : (
              <Link
                href="/fm27-best-coaches#shortlist"
                className={`iw-rail-item ${activeNav === "shortlist" ? "is-active" : ""}`}
              >
                <span>Saved Shortlist</span>
                <span className="iw-rail-badge tabular">{shortCnt}</span>
              </Link>
            )}
          </nav>

          <div className="iw-rail-footer">
            <div className="iw-rail-lbl">Reference</div>
            <Link
              href="/methodology"
              className={`iw-rail-item ${activeNav === "methodology" ? "is-active" : ""}`}
              aria-current={activeNav === "methodology" ? "page" : undefined}
              style={{ height: 32, fontSize: 12.5, color: activeNav === "methodology" ? "var(--ink-1)" : "var(--ink-3)" }}
            >
              <span>Methodology</span>
            </Link>
            <Link
              href="/fm26-staff-attributes-explained"
              className={`iw-rail-item ${activeNav === "attributes" ? "is-active" : ""}`}
              aria-current={activeNav === "attributes" ? "page" : undefined}
              style={{ height: 32, fontSize: 12.5, color: activeNav === "attributes" ? "var(--ink-1)" : "var(--ink-3)" }}
            >
              <span>Attributes Guide</span>
            </Link>
            <Link
              href="/fm26-coach-star-ratings-guide"
              className={`iw-rail-item ${activeNav === "starguide" ? "is-active" : ""}`}
              aria-current={activeNav === "starguide" ? "page" : undefined}
              style={{ height: 32, fontSize: 12.5, color: activeNav === "starguide" ? "var(--ink-1)" : "var(--ink-3)" }}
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
    </div>
  );
}
