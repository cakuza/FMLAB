"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Command } from "cmdk";
import {
  Award,
  BookOpen,
  Brain,
  Calculator,
  Compass,
  FlaskConical,
  Gem,
  Search,
  Sparkles,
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
import { ATTR_ORDER_12, QUICK_COACH_INDEX, stripAccents } from "@/lib/fm27StaffOptimizer";
import { Fm27Flag } from "./Fm27Flag";

const TOOL_ITEMS = [
  { href: "/", title: "FM27 Coach Star Calculator", keywords: "coach calculator star rating words scan screenshot", meta: "9 Roles + Scan", icon: Calculator },
  { href: "/fm27-staff-optimizer", title: "Auto-Assign Club Coaches", keywords: "auto assign squad table optimizer free agents", meta: "9-Role Lineup", icon: Wand2 },
  { href: "/fm27-staff-calculator", title: "Staff Hiring Checker (Scout, Physio & HoYD)", keywords: "scout physio hoyd head of youth development analyst sports scientist loan manager hiring checker", meta: "6 Specialists", icon: Users },
  { href: "/fm27-personality-calculator", title: "Personality & Hidden Attributes Decoder", keywords: "personality decoder media handling professionalism ambition youth intake", meta: "40 Personalities", icon: Brain },
  { href: "/fm27-role-calculator", title: "Dual-Phase Player Role Fit Calculator", keywords: "dual phase player role fit in possession out of possession roles", meta: `${FM27_DUAL_ROLES.length} Roles`, icon: Compass },
  { href: "/fm27-research-lab", title: "FM27 Meta Attributes & Training Guide", keywords: "meta attributes pace acceleration training intensity 4 gauge", meta: "82.7k+ Sims", icon: FlaskConical },
  { href: "/fm27-best-coaches", title: "FM27 Best Coaches Database", keywords: "best coaches database 321 5 star free agents", meta: "321 Staff", icon: Sparkles },
  { href: "/fm27-best-hoyd-scouts-physios", title: "FM27 Best HoYD, Scouts & Physios", keywords: "hoyd head of youth development scouts chief scout physio sports scientist free agents", meta: "55 Staff", icon: UserCheck },
  { href: "/fm27-football-legends", title: "FM27 Signable Football Legends", keywords: "football legends ex players icons coaches", meta: "32 Legends", icon: Award },
  { href: "/fm27-wonderkids", title: "FM27 Wonderkids & Cheap Bargains", keywords: "wonderkids bargains cheap young players u21 potential ability", meta: "91 U21s", icon: Gem },
  { href: "/fm27-best-free-agents", title: "FM27 Best Free Agents & Bosman 2027", keywords: "free agents expiring contracts bosman benzema mahrez kane neymar son", meta: "80 Players", icon: UserPlus },
  { href: "/fm27-free-agent-coaches-guide", title: "FM27 Free Agent Coaches Guide", keywords: "free agent coaches backroom staff guide zero compensation", meta: "Guide", icon: BookOpen },
  { href: "/fm27-player-personalities-mentoring-guide", title: "FM27 Personalities & Mentoring Guide", keywords: "personalities media handling mentoring professionalism guide", meta: "Guide", icon: BookOpen },
  { href: "/fm27-in-out-of-possession-roles-guide", title: "FM27 In & Out of Possession Roles Guide", keywords: "in possession out of possession dual phase roles guide", meta: "Guide", icon: BookOpen },
  { href: "/fm27-hoyd-youth-intake-scouting-guide", title: "FM27 HoYD, Scouting & Medical Guide", keywords: "hoyd head of youth development scouting physio analyst guide", meta: "Guide", icon: BookOpen },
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
    onOpenChange(false);
    router.push(href);
    if (typeof window !== "undefined" && href.includes("#")) {
      window.setTimeout(() => {
        window.dispatchEvent(new CustomEvent("fmwb-cmdk-jump", { detail: href }));
      }, 25);
    }
  };

  const qNorm = stripAccents(search);

  const matchedTools = useMemo(() => {
    if (!qNorm) return TOOL_ITEMS;
    return TOOL_ITEMS.filter(
      (t) => stripAccents(t.title).includes(qNorm) || t.keywords.includes(qNorm)
    );
  }, [qNorm]);

  const matchedCoaches = useMemo(() => {
    if (!qNorm) return QUICK_COACH_INDEX.filter((c) => c.a12 !== null).slice(0, 10);
    return QUICK_COACH_INDEX.filter(
      (c) => c.normName.includes(qNorm) || stripAccents(c.club).includes(qNorm)
    )
      .sort((a, b) => {
        const aStarts = a.normName.startsWith(qNorm) ? 0 : 1;
        const bStarts = b.normName.startsWith(qNorm) ? 0 : 1;
        return aStarts - bStarts || b.maxStars - a.maxStars;
      })
      .slice(0, 20);
  }, [qNorm]);

  const matchedPersonalities = useMemo(() => {
    if (!qNorm) return PERSONALITIES.slice(0, 8);
    return PERSONALITIES.filter((p) => stripAccents(p.label).includes(qNorm));
  }, [qNorm]);

  const matchedRoles = useMemo(() => {
    const all = FM27_DUAL_ROLES.map((r) => {
      const pShort = POSITION_GROUPS.find((g) => g.id === r.pos)?.short ?? r.pos.toUpperCase();
      return {
        id: r.id,
        label: `${r.name} (${pShort} · ${r.phase === "ip" ? "In Possession" : "Out of Possession"})`,
        norm: stripAccents(`${r.name} ${pShort}`),
        href: `/fm27-role-calculator#pos=${r.pos}&role=${r.id}&phase=${r.phase}`
      };
    });
    if (!qNorm) return all.slice(0, 8);
    return all.filter((r) => r.norm.includes(qNorm)).slice(0, 20);
  }, [qNorm]);

  const matchedRecruitment = useMemo(() => {
    if (!qNorm) return [];
    const out: { id: string; name: string; sub: string; meta: string; natCode: string; href: string }[] = [];
    const wkOut: typeof out = [];
    const faOut: typeof out = [];
    const brOut: typeof out = [];
    for (const w of FM27_WONDERKIDS) {
      if (stripAccents(`${w.name} ${w.club} ${w.clubAlias || ""} ${w.pos}`).includes(qNorm)) {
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
      if (stripAccents(`${f.name} ${f.club} ${f.clubAlias || ""} ${f.pos}`).includes(qNorm)) {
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
      if (stripAccents(`${s.name} ${s.club} ${s.clubAlias || ""} ${s.roleLabel} ${s.knownRegions || ""}`).includes(qNorm)) {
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
    return [...wkOut.slice(0, 6), ...faOut.slice(0, 6), ...brOut.slice(0, 6)];
  }, [qNorm]);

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
              placeholder={`Search tools, 330 coaches, 91 wonderkids, 80 free agents, 55 staff, or roles...`}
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
                No matching FM27 tool, coach, personality, or role found for &ldquo;{search}&rdquo;.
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
              <Command.Group heading={`Wonderkids, Free Agents & Backroom (${matchedRecruitment.length})`} className="iw-cmdk-group">
                {matchedRecruitment.map((r) => (
                  <Command.Item
                    key={r.id}
                    value={`rec-${r.id}`}
                    onSelect={() => navigateTo(r.href)}
                    onClick={() => navigateTo(r.href)}
                    className="iw-cmdk-item"
                  >
                    <span className="iw-cmdk-item-left">
                      <Fm27Flag code={r.natCode} />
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
                    <span className="iw-cmdk-meta">Hidden Stats</span>
                  </Command.Item>
                ))}
              </Command.Group>
            )}

            {matchedRoles.length > 0 && (
              <Command.Group heading="FM27 Dual-Phase Player Roles (40 IP + 39 OOP)" className="iw-cmdk-group">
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
