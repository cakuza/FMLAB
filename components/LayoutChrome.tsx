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
  "/fm27-personality-calculator",
  "/fm27-staff-optimizer",
  "/fm27-staff-calculator",
  "/fm27-role-calculator",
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
    const prefs = safeReadPrefs();
    if (prefs.theme === "light") setTheme("light");
  }, []);

  if (SELF_SHELLED_ROUTES.has(cleanPath)) {
    return <>{children}</>;
  }

  let activeNav: Fm27ActiveNav = "info";
  if (cleanPath === "/methodology") activeNav = "methodology";
  else if (cleanPath === "/fm26-staff-attributes-explained") activeNav = "attributes";
  else if (cleanPath === "/fm26-coach-star-ratings-guide") activeNav = "starguide";

  return (
    <Fm27Shell
      activeNav={activeNav}
      theme={theme}
      seoFooter={
        <footer className="iw-micro-foot">
          <div className="iw-micro-links">
            <nav aria-label="Footer navigation">
              <Link href="/">FM27 Calculator</Link>
              <Link href="/fm27-best-coaches">Best Coaches (321)</Link>
              <Link href="/fm27-football-legends">Football Legends (92)</Link>
              <Link href="/methodology">Methodology</Link>
              <Link href="/fm26-staff-attributes-explained">Attributes Guide</Link>
              <Link href="/fm26-coach-star-ratings-guide">Star Ratings Guide</Link>
              <Link href="/about">About</Link>
              <Link href="/privacy">Privacy</Link>
              <Link href="/contact">Contact</Link>
            </nav>
            <span>
              Unofficial fan-made tool · Not affiliated with Sports Interactive or SEGA.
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
        <Link href="/" className="iw-chip" style={{ height: 28, fontSize: 12 }}>
          <span>← Back to Workspace</span>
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
