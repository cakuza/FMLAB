"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Command } from "cmdk";
import {
  Award,
  Bookmark,
  BookOpen,
  Brain,
  Calculator,
  Compass,
  FlaskConical,
  Gauge,
  Gem,
  Layers,
  Search,
  Sparkles,
  Trophy,
  UserCheck,
  UserPlus,
  Users,
  Wand2
} from "lucide-react";
import { PERSONALITIES } from "@/lib/fm27PersonalitySolver";
import { FM27_DUAL_ROLES, POSITION_GROUPS } from "@/lib/fm27PlayerRoles";
import {
  FM27_BACKROOM_STAFF,
  FM27_FREE_AGENTS,
  FM27_WONDERKIDS
} from "@/lib/fm27RecruitmentData";
import { FM27_SAVE_CLUBS } from "@/lib/fm27ClubPlannerData";
import { FM27_LEGACY_ROLE_MAP, FM27_TACTICS, resolveTacticRole } from "@/lib/fm27TacticsData";
import { trackCommandPaletteSelect, trackToolInteract } from "@/lib/fm27Analytics";
import { ATTR_ORDER_12, QUICK_COACH_INDEX, stripAccents } from "@/lib/fm27StaffOptimizer";
import { Fm27Flag } from "./Fm27Flag";

const TOOL_ITEMS = [
  { href: "/", title: "Coach Calculator", keywords: "fm27 coach calculator star rating words scan screenshot training", meta: "9 Training Roles", icon: Calculator },
  { href: "/fm27-staff-optimizer", title: "Auto-Assign Staff", keywords: "auto assign staff coaches squad table optimizer free agents", meta: "9-Slot Lineup", icon: Wand2 },
  { href: "/fm27-staff-calculator", title: "Staff Hiring Checker", keywords: "staff hiring checker scout physio hoyd head of youth development analyst sports scientist loan manager", meta: "Scouts, HoYD & Medical", icon: Users },
  { href: "/fm27-personality-calculator", title: "Personality Decoder", keywords: "personality decoder hidden attributes media handling professionalism ambition youth intake", meta: "40 Personalities", icon: Brain },
  { href: "/fm27-role-calculator", title: "Player Role Fit", keywords: "player role fit dual phase in possession out of possession roles", meta: "79 Roles", icon: Compass },
  { href: "/fm27-ca-calculator", title: "CA & Meta Calculator", keywords: "ca calculator current ability meta score weak foot trap jumping reach pace efficiency regen compare", meta: "1–200 CA & Meta", icon: Gauge },
  { href: "/fm27-research-lab", title: "Meta & Training Guide", keywords: "meta attributes pace acceleration training intensity tactical effectiveness guide full rest injury ai co manager pack", meta: "Match Engine & AI Pack", icon: FlaskConical },
  { href: "/fm27-best-coaches", title: "Best Coaches (321)", keywords: "best coaches database 321 5 star free agent coaches", meta: "321 Coaches", icon: Sparkles },
  { href: "/fm27-best-hoyd-scouts-physios", title: "HoYD, Scouts & Physios (55)", keywords: "hoyd head of youth development scouts chief scout physio sports scientist free agents", meta: "55 Specialists", icon: UserCheck },
  { href: "/fm27-football-legends", title: "Football Legends (32)", keywords: "football legends ex players icons signable coaches", meta: "32 Legends", icon: Award },
  { href: "/fm27-wonderkids", title: "Wonderkids & Bargains (91)", keywords: "wonderkids bargains cheap young players u21 potential ability", meta: "91 U21 Targets", icon: Gem },
  { href: "/fm27-best-free-agents", title: `Free Agents & Bosman (${FM27_FREE_AGENTS.length})`, keywords: "free agents expiring contracts bosman 2027 benzema eriksen kane neymar son", meta: `${FM27_FREE_AGENTS.length} Players`, icon: UserPlus },
  { href: "/fm27-teams-to-manage", title: "Teams & Save Ideas (34)", keywords: "teams to manage save ideas fallen giants transfer budgets club planner rebuild lower league youth academy", meta: "34 Clubs", icon: Trophy },
  { href: "/fm27-best-tactics", title: "Best Tactics & Shapes (8)", keywords: "best tactics formations 4231 433 424 3421 442 gegenpress possession counter dual phase instructions role converter", meta: "8 Blueprints", icon: Layers },
  { href: "/fm27-best-coaches#shortlist", title: "Saved Shortlist", keywords: "saved shortlist bookmarks targets coaches wonderkids free agents", meta: "Browser Saved", icon: Bookmark },
  { href: "/guides", title: "All Guides & Data Studies (10)", keywords: "guides articles patch 27.1 data studies hub editorial", meta: "10 Guides", icon: BookOpen },
  { href: "/fm27-wonderkid-bargains-pa-brackets-guide", title: "Wonderkid Bargains & PA Brackets Study", keywords: "wonderkids bargains negative pa brackets -10 -95 fee vs wage study", meta: "Data Study", icon: BookOpen },
  { href: "/fm27-bosman-expiring-contracts-calendar-guide", title: "Bosman & Free-Agent Calendar Guide", keywords: "bosman free agent expiring contracts dec 2026 june 2027 calendar window", meta: "Data Study", icon: BookOpen },
  { href: "/fm27-day-one-club-rebuild-budgets-guide", title: "Day-1 Club Rebuild Budgets Guide", keywords: "day 1 club rebuild transfer budgets psr tier playbook", meta: "Data Study", icon: BookOpen },
  { href: "/fm27-free-agent-coaches-guide", title: "Free Agent Staff Guide", keywords: "free agent coaches backroom staff guide zero compensation", meta: "Guide", icon: BookOpen },
  { href: "/fm27-player-personalities-mentoring-guide", title: "Mentoring Simulator & Personalities Guide", keywords: "personalities media handling mentoring groups simulator ppm player traits risk professionalism guide", meta: "Simulator + Guide", icon: BookOpen },
  { href: "/fm27-in-out-of-possession-roles-guide", title: "Dual-Phase Roles Guide", keywords: "in possession out of possession dual phase roles guide", meta: "Guide", icon: BookOpen },
  { href: "/fm27-hoyd-youth-intake-scouting-guide", title: "HoYD & Scouting Guide", keywords: "hoyd head of youth development scouting physio analyst guide", meta: "Guide", icon: BookOpen },
  { href: "/methodology", title: "Methodology & Reference Guides", keywords: "methodology reference attributes star ratings guide", meta: "Docs", icon: BookOpen }
];

export function Fm27CommandPalette({
  open,
  onOpenChange
}: {
  open: boolean;
  onOpenChange: (next: boolean) => void;
}) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (!open) trackToolInteract("cmdk", "shortcut_open", 2000);
        onOpenChange(!open);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onOpenChange]);

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (open && !dlg.open) {
      setSearch("");
      try {
        dlg.showModal();
      } catch {
        dlg.setAttribute("open", "");
      }
    } else if (!open && dlg.open) {
      dlg.close();
    }
  }, [open]);

  const lastNavRef = useRef<number>(0);
  const navigateTo = (href: string) => {
    const now = Date.now();
    if (now - lastNavRef.current < 120) return;
    lastNavRef.current = now;
    trackCommandPaletteSelect(href);
    onOpenChange(false);
    router.push(href);
    if (typeof window !== "undefined" && href.includes("#")) {
      window.setTimeout(() => {
        window.dispatchEvent(new CustomEvent("fmwb-cmdk-jump", { detail: href }));
      }, 25);
    }
  };

  const qNorm = stripAccents(search);
  const qTokens = useMemo(() => qNorm.split(/\s+/).filter(Boolean), [qNorm]);

  const matchesAllTokens = (haystack: string) =>
    qTokens.length > 0 && qTokens.every((tok) => haystack.includes(tok));

  const matchedTools = useMemo(() => {
    if (!qNorm) return TOOL_ITEMS;
    return TOOL_ITEMS.filter((t) =>
      matchesAllTokens(`${stripAccents(t.title)} ${t.keywords}`)
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [qNorm, qTokens]);

  const matchedCoaches = useMemo(() => {
    if (!qNorm) return QUICK_COACH_INDEX.filter((c) => c.a12 !== null).slice(0, 10);
    return QUICK_COACH_INDEX.filter((c) =>
      matchesAllTokens(`${c.normName} ${stripAccents(c.club)} ${c.isFree ? "free agent" : ""}`)
    )
      .sort((a, b) => {
        const aStarts = a.normName.startsWith(qNorm) ? 0 : 1;
        const bStarts = b.normName.startsWith(qNorm) ? 0 : 1;
        return aStarts - bStarts || b.maxStars - a.maxStars;
      })
      .slice(0, 20);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [qNorm, qTokens]);

  const matchedPersonalities = useMemo(() => {
    if (!qNorm) return PERSONALITIES.slice(0, 8);
    return PERSONALITIES.filter((p) => matchesAllTokens(stripAccents(p.label)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [qNorm, qTokens]);

  const matchedRoles = useMemo(() => {
    const all = FM27_DUAL_ROLES.map((r) => {
      const pShort = POSITION_GROUPS.find((g) => g.id === r.pos)?.short ?? r.pos.toUpperCase();
      return {
        id: r.id,
        label: `${r.name} (${pShort} · ${r.phase === "ip" ? "In Possession" : "Out of Possession"})`,
        norm: stripAccents(`${r.name} ${pShort} ${r.phase === "ip" ? "in possession" : "out of possession"}`),
        href: `/fm27-role-calculator#pos=${r.pos}&role=${r.id}&phase=${r.phase}`
      };
    });
    if (!qNorm) return all.slice(0, 8);
    return all.filter((r) => matchesAllTokens(r.norm)).slice(0, 20);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [qNorm, qTokens]);

  const matchedRecruitment = useMemo(() => {
    if (!qNorm) return [];
    const out: { id: string; name: string; sub: string; meta: string; natCode?: string; href: string }[] = [];
    const wkOut: typeof out = [];
    const faOut: typeof out = [];
    const brOut: typeof out = [];
    for (const w of FM27_WONDERKIDS) {
      if (matchesAllTokens(stripAccents(`${w.name} ${w.club} ${w.clubAlias || ""} ${w.pos} wonderkid`))) {
        wkOut.push({
          id: `wk-${w.id}`,
          name: w.name,
          sub: `${w.pos} · ${w.club}`,
          meta: `PA ${w.pa}`,
          natCode: w.natCode,
          href: `/fm27-wonderkids#q=${encodeURIComponent(w.name)}`
        });
      }
    }
    for (const f of FM27_FREE_AGENTS) {
      if (matchesAllTokens(stripAccents(`${f.name} ${f.club} ${f.clubAlias || ""} ${f.pos} free agent bosman`))) {
        faOut.push({
          id: `fa-${f.id}`,
          name: f.name,
          sub: `${f.pos} · ${f.club === "Free Agent" ? "Free Agent" : `Ends ${f.expiryLabel}`}`,
          meta: `CA ${f.ca}`,
          natCode: f.natCode,
          href: `/fm27-best-free-agents#q=${encodeURIComponent(f.name)}`
        });
      }
    }
    for (const s of FM27_BACKROOM_STAFF) {
      if (matchesAllTokens(stripAccents(`${s.name} ${s.club} ${s.clubAlias || ""} ${s.roleLabel} ${s.knownRegions || ""} staff`))) {
        const kb = s.keyBands[0];
        brOut.push({
          id: `br-${s.id}`,
          name: s.name,
          sub: `${s.roleLabel} · ${s.club}`,
          meta: s.personality || (kb ? `${kb.shortLabel}: ${kb.band}` : "Staff"),
          natCode: s.natCode,
          href: `/fm27-best-hoyd-scouts-physios#q=${encodeURIComponent(s.name)}`
        });
      }
    }
    const clOut: typeof out = [];
    for (const c of FM27_SAVE_CLUBS) {
      if (matchesAllTokens(stripAccents(`${c.name} ${c.clubAlias || ""} ${c.league} ${c.country} ${c.storyTag} save budget`))) {
        clOut.push({
          id: `cl-${c.id}`,
          name: c.name,
          sub: `${c.league} · ${c.storyTag}`,
          meta: c.budgetM <= 0 ? "£0" : `£${c.budgetM}M`,
          natCode: c.natCode,
          href: `/fm27-teams-to-manage#club=${c.id}`
        });
      }
    }
    const tacOut: typeof out = [];
    for (const t of FM27_TACTICS) {
      if (matchesAllTokens(stripAccents(`${t.name} ${t.ipShape} ${t.oopShape} ${t.inGameStyle} tactic formation`))) {
        tacOut.push({
          id: `tac-${t.id}`,
          name: t.name,
          sub: `${t.ipShape} → ${t.oopShape}`,
          meta: t.inGameStyle,
          href: `/fm27-best-tactics#tactic=${t.id}`
        });
      }
    }
    const convOut: typeof out = [];
    for (const m of FM27_LEGACY_ROLE_MAP) {
      const ip = resolveTacticRole(m.ipRoleId);
      const oop = resolveTacticRole(m.oopRoleId);
      if (matchesAllTokens(stripAccents(`${m.oldRole} ${ip.name} ${oop.name} fm24 role converter`))) {
        convOut.push({
          id: `conv-${m.oldRole}`,
          name: `${m.oldRole} → ${ip.name}`,
          sub: `OOP: ${oop.name}`,
          meta: "FM24→27",
          href: `/fm27-best-tactics#view=converter&q=${encodeURIComponent(m.oldRole)}`
        });
      }
    }
    return [...tacOut.slice(0, 4), ...convOut.slice(0, 4), ...clOut.slice(0, 5), ...wkOut.slice(0, 6), ...faOut.slice(0, 6), ...brOut.slice(0, 6)];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [qNorm, qTokens]);

  const totalMatches =
    matchedTools.length +
    matchedCoaches.length +
    matchedRecruitment.length +
    matchedPersonalities.length +
    matchedRoles.length;

  const buildCoachHref = (c: (typeof QUICK_COACH_INDEX)[number]) =>
    c.a12
      ? `/#attrs=${ATTR_ORDER_12.map((_, i) => c.a12![i] ?? 10).join(",")}&role=${c.bestRole}&name=${encodeURIComponent(c.name)}`
      : `/fm27-best-coaches#q=${encodeURIComponent(c.name)}`;

  return (
    <dialog
      ref={dialogRef}
      className="iw-cmdk-dialog"
      aria-label="Global FM27 Command & Search Palette"
      onClose={() => onOpenChange(false)}
      onClick={(e) => {
        if (e.target === dialogRef.current) {
          onOpenChange(false);
        }
      }}
    >
      {open && (
        <Command className="iw-cmdk-root" shouldFilter={false}>
          <div className="iw-cmdk-input-row">
            <Search size={15} strokeWidth={2} style={{ color: "var(--ink-3)", flexShrink: 0 }} />
            <Command.Input
              autoFocus
              value={search}
              onValueChange={setSearch}
              placeholder="Search tools, coaches, wonderkids, free agents, clubs & roles..."
              className="iw-cmdk-input"
            />
            <button
              type="button"
              className="iw-reset-btn"
              onClick={() => onOpenChange(false)}
              aria-label="Close search palette"
            >
              Esc
            </button>
          </div>

          <Command.List className="iw-cmdk-list">
            {totalMatches === 0 && (
              <div className="iw-cmdk-empty">
                No matching FM27 tool, coach, wonderkid, free agent, staff member, personality, or role found for &ldquo;{search}&rdquo;.
              </div>
            )}

            {qNorm && matchedCoaches.length > 0 && (
              <Command.Group heading={`Coaches & Legends (${matchedCoaches.length})`} className="iw-cmdk-group">
                {matchedCoaches.map((c) => (
                  <Command.Item
                    key={c.id}
                    value={`coach-${c.id}`}
                    onSelect={() => navigateTo(buildCoachHref(c))}
                    onClick={() => navigateTo(buildCoachHref(c))}
                    className="iw-cmdk-item"
                  >
                    <span className="iw-cmdk-item-left">
                      <Fm27Flag code={c.natCode} />
                      <span>{c.name}</span>
                      <span style={{ fontSize: 11, color: "var(--ink-4)" }}>· {c.club}</span>
                    </span>
                    <span className="iw-cmdk-meta tabular">{c.maxStars.toFixed(1)}★</span>
                  </Command.Item>
                ))}
              </Command.Group>
            )}

            {qNorm && matchedRecruitment.length > 0 && (
              <Command.Group heading={`Clubs, Tactics, Wonderkids & Staff (${matchedRecruitment.length})`} className="iw-cmdk-group">
                {matchedRecruitment.map((r) => (
                  <Command.Item
                    key={r.id}
                    value={`rec-${r.id}`}
                    onSelect={() => navigateTo(r.href)}
                    onClick={() => navigateTo(r.href)}
                    className="iw-cmdk-item"
                  >
                    <span className="iw-cmdk-item-left">
                      {r.natCode ? (
                        <Fm27Flag code={r.natCode} />
                      ) : (
                        <Layers size={13} style={{ color: "var(--accent-ink)" }} />
                      )}
                      <span>{r.name}</span>
                      <span style={{ fontSize: 11, color: "var(--ink-4)" }}>· {r.sub}</span>
                    </span>
                    <span className="iw-cmdk-meta tabular">{r.meta}</span>
                  </Command.Item>
                ))}
              </Command.Group>
            )}

            {matchedTools.length > 0 && (
              <Command.Group heading="FM27 Tools & Databases" className="iw-cmdk-group">
                {matchedTools.map((t) => {
                  const Icon = t.icon;
                  return (
                    <Command.Item
                      key={t.href}
                      value={`tool-${t.href}`}
                      onSelect={() => navigateTo(t.href)}
                      onClick={() => navigateTo(t.href)}
                      className="iw-cmdk-item"
                    >
                      <span className="iw-cmdk-item-left">
                        <Icon size={14} />
                        <span>{t.title}</span>
                      </span>
                      <span className="iw-cmdk-meta">{t.meta}</span>
                    </Command.Item>
                  );
                })}
              </Command.Group>
            )}

            {!qNorm && matchedCoaches.length > 0 && (
              <Command.Group heading="Featured Coaches with Full 1–20 Profiles" className="iw-cmdk-group">
                {matchedCoaches.map((c) => (
                  <Command.Item
                    key={c.id}
                    value={`coach-def-${c.id}`}
                    onSelect={() => navigateTo(buildCoachHref(c))}
                    onClick={() => navigateTo(buildCoachHref(c))}
                    className="iw-cmdk-item"
                  >
                    <span className="iw-cmdk-item-left">
                      <Fm27Flag code={c.natCode} />
                      <span>{c.name}</span>
                      <span style={{ fontSize: 11, color: "var(--ink-4)" }}>· {c.club}</span>
                    </span>
                    <span className="iw-cmdk-meta tabular">{c.maxStars.toFixed(1)}★</span>
                  </Command.Item>
                ))}
              </Command.Group>
            )}

            {matchedPersonalities.length > 0 && (
              <Command.Group heading="Player Personalities (40)" className="iw-cmdk-group">
                {matchedPersonalities.map((p) => (
                  <Command.Item
                    key={p.id}
                    value={`pers-${p.id}`}
                    onSelect={() => navigateTo(`/fm27-personality-calculator#pers=${p.id}`)}
                    onClick={() => navigateTo(`/fm27-personality-calculator#pers=${p.id}`)}
                    className="iw-cmdk-item"
                  >
                    <span className="iw-cmdk-item-left">
                      <Brain size={13} style={{ color: "var(--accent-ink)" }} />
                      <span>{p.label}</span>
                    </span>
                    <span className="iw-cmdk-meta">Personality</span>
                  </Command.Item>
                ))}
              </Command.Group>
            )}

            {matchedRoles.length > 0 && (
              <Command.Group heading="Player Tactical Roles (In & Out of Possession)" className="iw-cmdk-group">
                {matchedRoles.map((r) => (
                  <Command.Item
                    key={r.id}
                    value={`role-${r.id}`}
                    onSelect={() => navigateTo(r.href)}
                    onClick={() => navigateTo(r.href)}
                    className="iw-cmdk-item"
                  >
                    <span className="iw-cmdk-item-left">
                      <Compass size={13} style={{ color: "var(--info-ink)" }} />
                      <span>{r.label}</span>
                    </span>
                    <span className="iw-cmdk-meta">1–20 Fit</span>
                  </Command.Item>
                ))}
              </Command.Group>
            )}
          </Command.List>
        </Command>
      )}
    </dialog>
  );
}
