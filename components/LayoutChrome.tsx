"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import NavBar from "./NavBar";

const INTELLIGENT_ROUTES = new Set([
  "/",
  "/fm27-best-coaches",
  "/fm27-football-legends"
]);

export function LayoutChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || "/";
  const cleanPath =
    pathname.length > 1
      ? pathname.replace(/\/$/, "").replace(/\.html$/, "")
      : "/";

  if (INTELLIGENT_ROUTES.has(cleanPath)) {
    return <>{children}</>;
  }

  return (
    <div className="fm-legacy-chrome" style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      <NavBar />
      <main style={{ flex: 1 }}>{children}</main>
      <footer className="fm-legacy-footer" style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}>
        <div className="fm-footer">
          <nav className="fm-footer-nav" aria-label="Footer navigation">
            <Link href="/" className="fm-footer-nav-link">
              FM27 Calculator
            </Link>
            <Link href="/fm27-best-coaches" className="fm-footer-nav-link">
              Best Coaches
            </Link>
            <Link href="/fm27-football-legends" className="fm-footer-nav-link">
              Football Legends
            </Link>
            <Link href="/methodology" className="fm-footer-nav-link">
              Methodology
            </Link>
            <Link href="/fm26-staff-attributes-explained" className="fm-footer-nav-link">
              Attributes Guide
            </Link>
            <Link href="/fm26-coach-star-ratings-guide" className="fm-footer-nav-link">
              Star Ratings Guide
            </Link>
            <Link href="/about" className="fm-footer-nav-link">
              About
            </Link>
            <Link href="/privacy" className="fm-footer-nav-link">
              Privacy
            </Link>
            <Link href="/contact" className="fm-footer-nav-link">
              Contact
            </Link>
          </nav>
          <p className="fm-footer-disclaimer">
            FM Workbench is an unofficial, fan-made tool and is not affiliated with Sports Interactive, SEGA, or Football Manager. All trademarks belong to their respective owners. Ratings are estimates for comparison only.
          </p>
          <p className="fm-footer-sub">
            FM27 Coach Calculator &amp; Staff Database · {new Date().getFullYear()}
          </p>
        </div>
      </footer>
    </div>
  );
}
