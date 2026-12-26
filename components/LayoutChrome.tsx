"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  type Fm27ActiveNav,
  Fm27Shell,
  safeReadPrefs,
  safeWritePrefs
} from "./fm27/Fm27Shell";

const SELF_SHELLED_ROUTES = new Set([
  "/",
  "/fm27-best-coaches",
  "/fm27-football-legends",
  "/fm27-best-hoyd-scouts-physios",
  "/fm27-best-free-agents",
  "/fm27-wonderkids",
  "/fm27-teams-to-manage",
  "/fm27-best-tactics",
  "/fm27-personality-calculator",
  "/fm27-staff-optimizer",
  "/fm27-staff-calculator",
  "/fm27-role-calculator",
  "/fm27-ca-calculator",
  "/fm27-research-lab"
]);

export function LayoutChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || "/";
  const rawClean =
    pathname.length > 1
      ? pathname.replace(/\/$/, "").replace(/\.html$/, "")
      : "/";
  const cleanPath = rawClean === "/index" ? "/" : rawClean;

  const [theme, setTheme] = useState<"dark" | "light">("dark");

  useEffect(() => {
    const syncPrefs = () => {
      const prefs = safeReadPrefs();
      setTheme(prefs.theme === "light" ? "light" : "dark");
    };
    syncPrefs();
    window.addEventListener("fmwb-prefs-sync", syncPrefs);
    return () => window.removeEventListener("fmwb-prefs-sync", syncPrefs);
  }, [cleanPath]);

  if (SELF_SHELLED_ROUTES.has(cleanPath)) {
    return <>{children}</>;
  }

  let activeNav: Fm27ActiveNav = "info";
  if (cleanPath === "/methodology") activeNav = "methodology";
  else if (cleanPath === "/fm26-staff-attributes-explained") activeNav = "attributes";
  else if (cleanPath === "/fm26-coach-star-ratings-guide") activeNav = "starguide";
  else if (cleanPath === "/fm27-free-agent-coaches-guide") activeNav = "freeagentguide";
  else if (cleanPath === "/fm27-player-personalities-mentoring-guide") activeNav = "mentoringguide";
  else if (cleanPath === "/fm27-in-out-of-possession-roles-guide") activeNav = "rolesguide";
  else if (cleanPath === "/fm27-hoyd-youth-intake-scouting-guide") activeNav = "hoydguide";
  else if (cleanPath === "/guides") activeNav = "guides";
  else if (cleanPath === "/fm27-wonderkid-bargains-pa-brackets-guide") activeNav = "wonderkidstudy";
  else if (cleanPath === "/fm27-bosman-expiring-contracts-calendar-guide") activeNav = "bosmanstudy";
  else if (cleanPath === "/fm27-day-one-club-rebuild-budgets-guide") activeNav = "rebuildstudy";
  else if (cleanPath === "/about") activeNav = "about";
  else if (cleanPath === "/contact") activeNav = "contact";
  else if (cleanPath === "/privacy") activeNav = "privacy";
  else if (cleanPath === "/terms") activeNav = "terms";

  return (
    <Fm27Shell
      activeNav={activeNav}
      theme={theme}
      seoFooter={
        <footer className="iw-micro-foot">
          <div className="iw-micro-links">
            <nav aria-label="Footer navigation">
              <Link href="/">Coach Calculator</Link>
              <Link href="/fm27-staff-optimizer">Auto-Assign Staff</Link>
              <Link href="/fm27-staff-calculator">Staff Hiring Checker</Link>
              <Link href="/fm27-personality-calculator">Personality Decoder</Link>
              <Link href="/fm27-role-calculator">Player Role Fit</Link>
              <Link href="/fm27-ca-calculator">CA &amp; Meta Calculator</Link>
              <Link href="/fm27-research-lab">Meta &amp; Training Guide</Link>
              <Link href="/fm27-best-coaches">Best Coaches (321)</Link>
              <Link href="/fm27-best-hoyd-scouts-physios">Best HoYD, Scouts &amp; Physios (55)</Link>
              <Link href="/fm27-football-legends">Football Legends (32)</Link>
              <Link href="/fm27-wonderkids">Wonderkids (91)</Link>
              <Link href="/fm27-best-free-agents">Free Agents &amp; Bosman (82)</Link>
              <Link href="/fm27-teams-to-manage">Teams &amp; Save Ideas (34)</Link>
              <Link href="/fm27-best-tactics">Best Tactics &amp; Shapes (8)</Link>
              <Link href="/guides">Guides (10)</Link>
              <Link href="/methodology">Methodology</Link>
              <Link href="/about">About</Link>
              <Link href="/privacy">Privacy</Link>
              <Link href="/terms">Terms</Link>
              <Link href="/contact">Contact</Link>
            </nav>
            <span>
              Unofficial fan-made tool · Not affiliated with Sports Interactive, SEGA, or Football Manager.
            </span>
          </div>
        </footer>
      }
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
          marginBottom: 18
        }}
      >
        <Link href="/" className="iw-chip" style={{ minHeight: "1.75rem", fontSize: "0.75rem" }}>
          <span>← Back to FM27 Tools</span>
        </Link>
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

      <div className="iw-doc-wrap">{children}</div>
    </Fm27Shell>
  );
}
