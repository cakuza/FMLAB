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
  Search,
  Sparkles,
  Users,
  Wand2
} from "lucide-react";
import { PERSONALITIES } from "@/lib/fm27PersonalitySolver";
import { FM27_DUAL_ROLES, POSITION_GROUPS } from "@/lib/fm27PlayerRoles";
import { ATTR_ORDER_12, QUICK_COACH_INDEX, stripAccents } from "@/lib/fm27StaffOptimizer";
import { Fm27Flag } from "./Fm27Flag";

const TOOL_ITEMS = [
  { href: "/", title: "FM27 Coach Star Calculator", keywords: "coach calculator star rating words ocr", meta: "9 Roles + OCR", icon: Calculator },
  { href: "/fm27-staff-optimizer", title: "Auto-Assign Squad Optimizer (.html)", keywords: "auto assign squad html ctrl+p optimizer free agents", meta: "HTML", icon: Wand2 },
  { href: "/fm27-staff-calculator", title: "Scout, Physio & HoYD Evaluator", keywords: "scout physio hoyd head of youth development analyst sports scientist", meta: "6 Specialists", icon: Users },
  { href: "/fm27-personality-calculator", title: "Personality & Hidden Attributes Decoder", keywords: "personality decoder media handling professionalism ambition youth intake", meta: "40 Personalities", icon: Brain },
  { href: "/fm27-role-calculator", title: "Dual-Phase Player Role Fit Calculator", keywords: "dual phase player role fit in possession out of possession 79 roles", meta: "79 Roles", icon: Compass },
  { href: "/fm27-research-lab", title: "FM27 Match Engine Research Lab", keywords: "engine research lab meta attributes pace acceleration training 4 bar", meta: "446k Sims", icon: FlaskConical },
  { href: "/fm27-best-coaches", title: "FM27 Best Coaches Database", keywords: "best coaches database 321 5 star free agents", meta: "321 Staff", icon: Sparkles },
  { href: "/fm27-football-legends", title: "FM27 Signable Football Legends", keywords: "football legends ex players icons coaches", meta: "92 Icons", icon: Award },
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

  const navigateTo = (href: string) => {
    onOpenChange(false);
    router.push(href);
  };

  const qNorm = stripAccents(search);

  const matchedTools = useMemo(() => {
    if (!qNorm) return TOOL_ITEMS;
    return TOOL_ITEMS.filter(
      (t) => stripAccents(t.title).includes(qNorm) || t.keywords.includes(qNorm)
    );
  }, [qNorm]);

  const matchedCoaches = useMemo(() => {
    if (!qNorm) return QUICK_COACH_INDEX.slice(0, 10);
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

  const totalMatches =
    matchedTools.length + matchedCoaches.length + matchedPersonalities.length + matchedRoles.length;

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
              placeholder="Search tools, 390 coaches & legends, 40 personalities, or 79 roles..."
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

            {/* When searching a specific coach/role/personality, show exact entity matches FIRST! */}
            {qNorm && matchedCoaches.length > 0 && (
              <Command.Group heading={`Coaches & Legends (${matchedCoaches.length})`} className="iw-cmdk-group">
                {matchedCoaches.map((c) => {
                  const href = `/#attrs=${ATTR_ORDER_12.map((_, i) => c.a12[i] ?? 12).join(",")}&role=${c.bestRole}&name=${encodeURIComponent(c.name)}`;
                  return (
                    <Command.Item
                      key={c.id}
                      value={`coach-${c.id}`}
                      onSelect={() => navigateTo(href)}
                      className="iw-cmdk-item"
                    >
                      <span className="iw-cmdk-item-left">
                        <Fm27Flag code={c.natCode} />
                        <span>{c.name}</span>
                        <span style={{ fontSize: 11, color: "var(--ink-4)" }}>· {c.club}</span>
                      </span>
                      <span className="iw-cmdk-meta tabular">{c.maxStars.toFixed(1)}★</span>
                    </Command.Item>
                  );
                })}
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
              <Command.Group heading="Featured Coaches & Legends (390 Unique Profiles)" className="iw-cmdk-group">
                {matchedCoaches.map((c) => {
                  const href = `/#attrs=${ATTR_ORDER_12.map((_, i) => c.a12[i] ?? 12).join(",")}&role=${c.bestRole}&name=${encodeURIComponent(c.name)}`;
                  return (
                    <Command.Item
                      key={c.id}
                      value={`coach-def-${c.id}`}
                      onSelect={() => navigateTo(href)}
                      className="iw-cmdk-item"
                    >
                      <span className="iw-cmdk-item-left">
                        <Fm27Flag code={c.natCode} />
                        <span>{c.name}</span>
                        <span style={{ fontSize: 11, color: "var(--ink-4)" }}>· {c.club}</span>
                      </span>
                      <span className="iw-cmdk-meta tabular">{c.maxStars.toFixed(1)}★</span>
                    </Command.Item>
                  );
                })}
              </Command.Group>
            )}

            {matchedPersonalities.length > 0 && (
              <Command.Group heading="Player Personalities (40)" className="iw-cmdk-group">
                {matchedPersonalities.map((p) => (
                  <Command.Item
                    key={p.id}
                    value={`pers-${p.id}`}
                    onSelect={() => navigateTo(`/fm27-personality-calculator#pers=${p.id}`)}
                    className="iw-cmdk-item"
                  >
                    <span className="iw-cmdk-item-left">
                      <Brain size={13} style={{ color: "var(--accent-ink)" }} />
                      <span>{p.label}</span>
                    </span>
                    <span className="iw-cmdk-meta">Decode Pro/Amb</span>
                  </Command.Item>
                ))}
              </Command.Group>
            )}

            {matchedRoles.length > 0 && (
              <Command.Group heading="FM27 Dual-Phase Player Roles (79)" className="iw-cmdk-group">
                {matchedRoles.map((r) => (
                  <Command.Item
                    key={r.id}
                    value={`role-${r.id}`}
                    onSelect={() => navigateTo(r.href)}
                    className="iw-cmdk-item"
                  >
                    <span className="iw-cmdk-item-left">
                      <Compass size={13} style={{ color: "#60a5fa" }} />
                      <span>{r.label}</span>
                    </span>
                    <span className="iw-cmdk-meta">Role Fit</span>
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
