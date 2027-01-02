"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Dices, Layers } from "lucide-react";
import {
  buildClubSaveRecommendations,
  CLUB_TIER_PLAYBOOKS,
  type ClubBudgetTierId,
  type ClubStoryArchetype,
  findMatchingTacticIdForClub,
  FM27_SAVE_CLUBS,
  type Fm27SaveClubRecord,
  localizeCurrencyText,
  STORY_ARCHETYPES
} from "@/lib/fm27ClubPlannerData";
import { stripAccents } from "@/lib/fm27StaffOptimizer";
import { trackClubSelect } from "@/lib/fm27Analytics";
import { Fm27Flag } from "./Fm27Flag";
import {
  copyPlainText,
  Fm27QuickStart,
  Fm27Shell,
  safeReadPrefs,
  safeReadRecSaved,
  safeReadShortlist,
  safeWritePrefs,
  safeWriteRecSaved,
  safeWriteShortlist
} from "./Fm27Shell";

const COUNTRY_GROUPS = [
  { id: "ALL", label: "All Nations (10)" },
  { id: "ENG_WAL", label: "England & Wales" },
  { id: "Türkiye", label: "Türkiye" },
  { id: "Spain", label: "Spain" },
  { id: "Italy", label: "Italy" },
  { id: "Germany", label: "Germany" },
  { id: "France", label: "France" },
  { id: "OTHER_EU_SA", label: "Netherlands / Denmark / Brazil" }
] as const;

type CountryFilterId = (typeof COUNTRY_GROUPS)[number]["id"];

export function Fm27ClubPlannerClient({ seoFooter }: { seoFooter: React.ReactNode }) {
  const pathname = usePathname();
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [curr, setCurr] = useState<"GBP" | "EUR">("GBP");
  const [tier, setTier] = useState<"all" | ClubBudgetTierId>("all");
  const [story, setStory] = useState<"all" | ClubStoryArchetype>("all");
  const [country, setCountry] = useState<CountryFilterId>("ALL");
  const [sortBy, setSortBy] = useState<"featured" | "budget_desc" | "budget_asc" | "tier_desc">("featured");
  const [q, setQ] = useState<string>("");
  const [selectedClubId, setSelectedClubId] = useState<string>("cl_leicester");
  const hashReadyRef = useRef<boolean>(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const blueprintRef = useRef<HTMLElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = (msg: string) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToastMsg(msg);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMsg(null);
      toastTimerRef.current = null;
    }, 2200);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const syncPrefs = () => {
      const prefs = safeReadPrefs();
      setTheme(prefs.theme === "light" ? "light" : "dark");
      setCurr(prefs.currency === "EUR" ? "EUR" : "GBP");
    };
    syncPrefs();

    const applyHash = (rawInput?: string) => {
      try {
        const raw = typeof rawInput === "string" ? rawInput : window.location.hash || "";
        const h = raw.includes("#") ? raw.split("#")[1] || "" : raw.replace(/^#/, "");
        if (!h) return;
        const hp = new URLSearchParams(h);
        const cParam = hp.get("club");
        if (cParam && FM27_SAVE_CLUBS.some((x) => x.id === cParam)) {
          setSelectedClubId(cParam);
          setTier("all");
          setStory("all");
          setCountry("ALL");
          setQ("");
        }
        const tParam = hp.get("tier") as "all" | ClubBudgetTierId | null;
        if (tParam && (tParam === "all" || CLUB_TIER_PLAYBOOKS.some((x) => x.id === tParam))) {
          setTier(tParam);
        }
        const sParam = hp.get("story") as "all" | ClubStoryArchetype | null;
        if (sParam && STORY_ARCHETYPES.some((x) => x.id === sParam)) {
          setStory(sParam);
        }
        const nParam = hp.get("country") as CountryFilterId | null;
        if (nParam && COUNTRY_GROUPS.some((x) => x.id === nParam)) {
          setCountry(nParam);
        }
        const qParam = hp.get("q");
        if (qParam !== null) setQ(qParam);
      } catch {
        // ignore malformed hash
      }
    };

    const onHashChange = () => applyHash();
    const onCmdk = (ev: Event) => {
      const d = (ev as CustomEvent).detail;
      const hashStr = typeof d === "string" ? d.split("#")[1] || "" : d?.hash || "";
      if (hashStr) applyHash(hashStr);
    };

    applyHash();
    const rafReady = window.requestAnimationFrame(() => {
      applyHash();
      hashReadyRef.current = true;
    });

    window.addEventListener("hashchange", onHashChange);
    window.addEventListener("fmwb-cmdk-jump", onCmdk as EventListener);
    window.addEventListener("fmwb-prefs-sync", syncPrefs);
    return () => {
      window.cancelAnimationFrame(rafReady);
      window.removeEventListener("hashchange", onHashChange);
      window.removeEventListener("fmwb-cmdk-jump", onCmdk as EventListener);
      window.removeEventListener("fmwb-prefs-sync", syncPrefs);
    };
  }, [pathname]);

  const sym = curr === "EUR" ? "€" : "£";
  const rate = curr === "EUR" ? 1.17 : 1;

  const fmtBudget = (budgetM: number): string => {
    if (budgetM <= 0) return `${sym}0`;
    const val = budgetM * rate;
    if (val < 1) return `${sym}${Math.round(val * 1000)}k`;
    return `${sym}${val >= 20 ? val.toFixed(1).replace(/\.0$/, "") : val.toFixed(2).replace(/\.00$/, "").replace(/(\.\d)0$/, "$1")}M`;
  };

  const fmtAsking = (askMinM: number, askMaxM: number): string => {
    if (askMaxM <= 0) return "Free";
    const lo = Math.round(askMinM * rate * 10) / 10;
    const hi = Math.round(askMaxM * rate * 10) / 10;
    return lo === hi ? `~${sym}${hi}M` : `${sym}${lo}M–${sym}${hi}M`;
  };

  const matchesClubFilters = (
    c: Fm27SaveClubRecord,
    nextTier: "all" | ClubBudgetTierId,
    nextStory: "all" | ClubStoryArchetype,
    nextCountry: CountryFilterId,
    nextQ: string
  ) => {
    if (nextTier !== "all" && c.tier !== nextTier) return false;
    if (nextStory !== "all" && c.story !== nextStory) return false;
    if (nextCountry === "ENG_WAL" && c.natCode !== "ENG" && c.natCode !== "WAL") return false;
    else if (nextCountry === "OTHER_EU_SA" && !["NED", "DEN", "BRA"].includes(c.natCode)) return false;
    else if (nextCountry !== "ALL" && nextCountry !== "ENG_WAL" && nextCountry !== "OTHER_EU_SA" && c.country !== nextCountry) {
      return false;
    }
    const nq = stripAccents(nextQ);
    if (nq) {
      const hay = stripAccents(`${c.name} ${c.clubAlias || ""} ${c.league} ${c.country} ${c.storyTag} ${c.whyManage}`);
      if (!hay.includes(nq)) return false;
    }
    return true;
  };

  const applyFilterUpdate = (
    nextTier: "all" | ClubBudgetTierId,
    nextStory: "all" | ClubStoryArchetype,
    nextCountry: CountryFilterId,
    nextQ: string
  ) => {
    const nextList = FM27_SAVE_CLUBS.filter((c) => matchesClubFilters(c, nextTier, nextStory, nextCountry, nextQ));
    if (nextList.length > 0 && !nextList.some((c) => c.id === selectedClubId)) {
      setSelectedClubId(nextList[0].id);
    }
  };

  const filteredClubs = useMemo(() => {
    return FM27_SAVE_CLUBS.filter((c) => matchesClubFilters(c, tier, story, country, q)).sort((a, b) => {
      if (sortBy === "budget_desc") return b.budgetM - a.budgetM || a.tierLevel - b.tierLevel;
      if (sortBy === "budget_asc") return a.budgetM - b.budgetM || b.tierLevel - a.tierLevel;
      if (sortBy === "tier_desc") return b.tierLevel - a.tierLevel || a.budgetM - b.budgetM;
      return 0;
    });
  }, [tier, story, country, q, sortBy]);

  const activeClub: Fm27SaveClubRecord | null = useMemo(() => {
    const exactInFiltered = filteredClubs.find((c) => c.id === selectedClubId);
    if (exactInFiltered) return exactInFiltered;
    if (filteredClubs.length > 0) return filteredClubs[0];
    return null;
  }, [filteredClubs, selectedClubId]);

  useEffect(() => {
    if (!hashReadyRef.current) return;
    const params = new URLSearchParams();
    if (activeClub && activeClub.id !== "cl_leicester") params.set("club", activeClub.id);
    if (tier !== "all") params.set("tier", tier);
    if (story !== "all") params.set("story", story);
    if (country !== "ALL") params.set("country", country);
    if (q.trim()) params.set("q", q.trim());
    const qs = params.toString();
    if (!qs && !window.location.hash) return;
    try {
      const basePath = window.location.pathname + window.location.search;
      window.history.replaceState(null, "", qs ? `#${qs}` : basePath);
    } catch {
      // ignore sandbox history errors
    }
  }, [activeClub, tier, story, country, q]);

  const blueprint = useMemo(
    () => buildClubSaveRecommendations(activeClub, tier === "all" ? "second_tier_climb" : tier),
    [activeClub, tier]
  );

  const pickRandomSave = () => {
    const pool = filteredClubs.length > 1 ? filteredClubs : FM27_SAVE_CLUBS;
    const candidates = pool.filter((c) => c.id !== activeClub?.id);
    const chosen = candidates[Math.floor(Math.random() * candidates.length)] || pool[0];
    if (!chosen) return;
    setSelectedClubId(chosen.id);
    trackClubSelect(chosen.name, chosen.tier, "random");
    showToast(`Selected save idea: ${chosen.name} (${chosen.league})`);
    blueprintRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  };

  const selectClub = (club: Fm27SaveClubRecord) => {
    setSelectedClubId(club.id);
    trackClubSelect(club.name, club.tier, "pick");
    blueprintRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  };

  const saveDay1PackToShortlist = () => {
    const existingCoaches = safeReadShortlist();
    const existingRec = safeReadRecSaved();
    const coachSet = new Set(existingCoaches);
    const recSet = new Set(existingRec);

    let added = 0;
    for (const fc of blueprint.freeCoachTargets) {
      if (!coachSet.has(fc.id)) {
        coachSet.add(fc.id);
        added++;
      }
    }
    for (const wk of blueprint.wonderkidTargets) {
      if (!recSet.has(wk.id)) {
        recSet.add(wk.id);
        added++;
      }
    }
    for (const fa of blueprint.freeAgentTargets) {
      if (!recSet.has(fa.id)) {
        recSet.add(fa.id);
        added++;
      }
    }
    for (const br of blueprint.backroomTargets) {
      if (!recSet.has(br.id)) {
        recSet.add(br.id);
        added++;
      }
    }

    safeWriteShortlist(Array.from(coachSet));
    safeWriteRecSaved(Array.from(recSet));
    const clubLabel = activeClub ? activeClub.name : blueprint.playbook.shortName;
    showToast(
      added > 0
        ? `Saved ${added} Day-1 targets for ${clubLabel} to Shortlist`
        : `All ${clubLabel} Day-1 targets are already in your Shortlist`
    );
  };

  return (
    <Fm27Shell activeNav="saves" theme={theme} seoFooter={seoFooter}>
      <header className="iw-top-bar">
        <div className="iw-h1-wrap">
          <h1 className="iw-h1">FM27 Teams to Manage &amp; Day-1 Save Planner</h1>
          <span className="iw-h1-sub tabular">
            {FM27_SAVE_CLUBS.length} 2026–27 club storylines · Data: 27.1 · starting budgets, Day-1 checklist, budget-matched signings &amp; dual-phase roles
          </span>
        </div>

        <div className="iw-pill-toggles">
          <button
            type="button"
            className="iw-chip is-active"
            data-fm-track="skip"
            onClick={pickRandomSave}
            title="Pick a random club storyline from the current filter"
          >
            <Dices size={13} strokeWidth={2} />
            <span>Random Save</span>
          </button>

          <div className="iw-soft-seg" role="group" aria-label="Currency">
            <button
              type="button"
              aria-pressed={curr === "GBP"}
              className={curr === "GBP" ? "is-active" : ""}
              onClick={() => {
                setCurr("GBP");
                safeWritePrefs({ currency: "GBP" });
              }}
            >
              £ GBP
            </button>
            <button
              type="button"
              aria-pressed={curr === "EUR"}
              className={curr === "EUR" ? "is-active" : ""}
              onClick={() => {
                setCurr("EUR");
                safeWritePrefs({ currency: "EUR" });
              }}
            >
              € EUR
            </button>
          </div>

          <div className="iw-soft-seg" role="group" aria-label="Theme">
            <button
              type="button"
              aria-pressed={theme === "dark"}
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
              aria-pressed={theme === "light"}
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
          "Pick a Club Size / Budget Tier below or filter by Storyline & Country",
          "Click any of the 34 clubs (or Random Save) to inspect its Day-1 Blueprint",
          "Jump straight to budget-matched Wonderkids, Free Agents, Staff & Role Pairs"
        ]}
      />

      {/* Top 6 Club Size & Budget Tier Playbook Tiles */}
      <section aria-label="Club size and transfer budget tier filters">
        <div className="iw-zones-6">
          <button
            type="button"
            aria-pressed={tier === "all"}
            className={`iw-zone-tile ${tier === "all" ? "is-active" : ""}`}
            onClick={() => {
              setTier("all");
              applyFilterUpdate("all", story, country, q);
            }}
          >
            <div className="iw-zone-top">
              <span className="iw-zone-name">All {FM27_SAVE_CLUBS.length} Clubs</span>
              <span className="iw-zone-cnt tabular">{FM27_SAVE_CLUBS.length}</span>
            </div>
            <div className="iw-zone-sub">Tier 1 to Tier 4 saves</div>
          </button>

          {CLUB_TIER_PLAYBOOKS.map((pb) => {
            const cnt = FM27_SAVE_CLUBS.filter((c) => c.tier === pb.id).length;
            return (
              <button
                key={pb.id}
                type="button"
                aria-pressed={tier === pb.id}
                className={`iw-zone-tile ${tier === pb.id ? "is-active" : ""}`}
                onClick={() => {
                  setTier(pb.id);
                  applyFilterUpdate(pb.id, story, country, q);
                }}
              >
                <div className="iw-zone-top">
                  <span className="iw-zone-name">{pb.shortName}</span>
                  <span className="iw-zone-cnt tabular">{cnt}</span>
                </div>
                <div className="iw-zone-sub">
                  {localizeCurrencyText(pb.budgetBandLabel, curr)}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Storyline Chips + Country / Sort / Search */}
      <section className="iw-smart-bar" aria-label="Filter clubs by storyline and league">
        <div className="iw-chips">
          {STORY_ARCHETYPES.map((st) => {
            const cnt =
              st.id === "all"
                ? FM27_SAVE_CLUBS.length
                : FM27_SAVE_CLUBS.filter((c) => c.story === st.id).length;
            return (
              <button
                key={st.id}
                type="button"
                aria-pressed={story === st.id}
                className={`iw-chip ${story === st.id ? "is-active" : ""}`}
                onClick={() => {
                  setStory(st.id);
                  applyFilterUpdate(tier, st.id, country, q);
                }}
              >
                <span>
                  {st.label} ({cnt})
                </span>
              </button>
            );
          })}
        </div>

        <div className="iw-search-sort">
          <select
            value={country}
            onChange={(e) => {
              const nextCountry = e.target.value as CountryFilterId;
              setCountry(nextCountry);
              applyFilterUpdate(tier, story, nextCountry, q);
            }}
            aria-label="Filter by country"
            className="iw-sort-pill"
          >
            {COUNTRY_GROUPS.map((cg) => (
              <option key={cg.id} value={cg.id}>
                {cg.label}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            aria-label="Sort clubs"
            className="iw-sort-pill"
          >
            <option value="featured">Featured Storylines</option>
            <option value="budget_desc">Highest Budget</option>
            <option value="budget_asc">{`Lowest Budget (${sym}0 First)`}</option>
            <option value="tier_desc">Lower Divisions First</option>
          </select>

          <div className="iw-search-wrap" style={{ position: "relative" }}>
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search club, league, story..."
              aria-label="Search clubs, leagues, or storylines"
              className="iw-search-pill iw-search-pill-plain"
            />
          </div>
        </div>
      </section>

      {/* Active Club / Tier Day-1 Blueprint */}
      <section
        ref={blueprintRef}
        aria-label="Day-1 Save Blueprint"
        style={{
          marginBottom: 16,
          padding: "16px 18px",
          borderRadius: 14,
          background: "var(--bg-elevated)",
          border: "1px solid var(--accent-line)"
        }}
      >
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: "10px 14px",
            paddingBottom: 12,
            borderBottom: "1px solid var(--line)"
          }}
        >
          <div style={{ minWidth: 0, flex: "1 1 280px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
              {activeClub && <Fm27Flag code={activeClub.natCode} />}
              <h2 style={{ margin: 0, fontSize: "1.0625rem", fontWeight: 700, color: "var(--ink-1)" }}>
                {activeClub ? activeClub.name : `${blueprint.playbook.name} Playbook`}
              </h2>
              {activeClub?.clubAlias && (
                <span className="iw-pers-tag">FM27 Search: {activeClub.clubAlias}</span>
              )}
              {activeClub && (
                <span className="iw-pers-tag" style={{ color: "var(--accent-ink)", borderColor: "var(--accent-line)" }}>
                  {localizeCurrencyText(activeClub.storyTag, curr)}
                </span>
              )}
              {activeClub && !activeClub.playableOutOfBox && activeClub.customDbNote && (
                <span className="iw-pers-tag" style={{ color: "var(--gold-ink)", borderColor: "var(--gold-line)" }}>
                  {activeClub.customDbNote}
                </span>
              )}
            </div>
            <div style={{ fontSize: 12.5, color: "var(--ink-3)", marginTop: 4 }}>
              {activeClub
                ? `${activeClub.league} (${activeClub.country}) · ${blueprint.playbook.name}`
                : `${localizeCurrencyText(blueprint.playbook.budgetBandLabel, curr)} · Generic tier strategy blueprint`}
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 11, color: "var(--ink-3)" }}>
                Start Transfer Budget{" "}
                {activeClub?.budgetVerifiedExact ? "(27.1 Verified)" : "(27.1 Est.)"}
              </div>
              <div className="tabular" style={{ fontSize: "1.125rem", fontWeight: 700, color: "var(--accent-ink)" }}>
                {fmtBudget(blueprint.effectiveBudgetM)}
              </div>
            </div>
            {activeClub && (
              <>
                <button
                  type="button"
                  className="iw-chip is-active"
                  data-fm-track="skip"
                  onClick={saveDay1PackToShortlist}
                >
                  <span>Save Day-1 Pack to Shortlist</span>
                </button>
                <Link
                  href={`/fm27-best-coaches#shortlist&club=${activeClub.id}`}
                  className="iw-chip"
                  style={{ textDecoration: "none" }}
                >
                  <span>Open Budgeted Shortlist →</span>
                </Link>
                <button
                  type="button"
                  className="iw-chip"
                  data-fm-track="skip"
                  onClick={() => {
                    const target = activeClub.clubAlias || activeClub.name;
                    copyPlainText(target);
                    showToast(`Copied "${target}" for FM27 New Save search`);
                  }}
                >
                  <span>Copy Club Name</span>
                </button>
              </>
            )}
          </div>
        </div>

        {activeClub && (
          <div style={{ marginTop: 10, fontSize: 13, color: "var(--ink-2)", lineHeight: 1.55 }}>
            <p style={{ margin: "0 0 6px" }}>
              <strong style={{ color: "var(--ink-1)" }}>Why manage {activeClub.name}:</strong>{" "}
              {localizeCurrencyText(activeClub.whyManage, curr)}
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "6px 18px", fontSize: 12.5 }}>
              <span>
                <strong style={{ color: "var(--accent-ink)" }}>3-Year Goal:</strong>{" "}
                {localizeCurrencyText(activeClub.threeYearGoal, curr)}
              </span>
              <span>
                <strong style={{ color: "var(--gold-ink)" }}>Day-1 Focus:</strong>{" "}
                {localizeCurrencyText(activeClub.day1Priority, curr)}
              </span>
            </div>
          </div>
        )}

        {/* 4-Panel Action Blueprint Grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(255px, 1fr))",
            gap: 12,
            marginTop: 14
          }}
        >
          {/* 1. Day-1 Checklist */}
          <div
            style={{
              padding: "11px 13px",
              borderRadius: 11,
              background: "var(--bg-canvas)",
              border: "1px solid var(--line)"
            }}
          >
            <div style={{ fontSize: 12, fontWeight: 700, color: "var(--ink-1)", marginBottom: 7 }}>
              1. Day-1 Save Checklist
            </div>
            <ol style={{ margin: 0, paddingLeft: 17, fontSize: 12, color: "var(--ink-2)", lineHeight: 1.5, display: "flex", flexDirection: "column", gap: 5 }}>
              {blueprint.playbook.day1Checklist.map((step, idx) => (
                <li key={idx}>{localizeCurrencyText(step, curr)}</li>
              ))}
            </ol>
          </div>

          {/* 2. Budget-Matched Player Targets */}
          <div
            style={{
              padding: "11px 13px",
              borderRadius: 11,
              background: "var(--bg-canvas)",
              border: "1px solid var(--line)",
              display: "flex",
              flexDirection: "column",
              gap: 8
            }}
          >
            <div style={{ fontSize: 12, fontWeight: 700, color: "var(--ink-1)" }}>
              2. Signings Fitted to {fmtBudget(blueprint.effectiveBudgetM)} Budget
            </div>

            {blueprint.inHouseWonderkids.length > 0 && (
              <div>
                <div style={{ fontSize: 11, color: "var(--gold-ink)", fontWeight: 600, marginBottom: 4 }}>
                  In-House Wonderkids to Protect
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
                  {blueprint.inHouseWonderkids.map((wk) => (
                    <Link
                      key={wk.id}
                      href={`/fm27-wonderkids#q=${encodeURIComponent(wk.name)}`}
                      className="iw-role-pill is-best"
                      style={{ textDecoration: "none" }}
                    >
                      <Fm27Flag code={wk.natCode} />
                      <span>{wk.name}</span>
                      <strong className="tabular">PA {wk.pa}</strong>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {activeClub?.restrictionNote ? (
              <p style={{ margin: 0, fontSize: 12, color: "var(--ink-3)", lineHeight: 1.5 }}>
                {activeClub.restrictionNote}
              </p>
            ) : (
              <>
                {blueprint.wonderkidTargets.length > 0 && (
                  <div>
                    <div style={{ fontSize: 11, color: "var(--ink-3)", fontWeight: 600, marginBottom: 4 }}>
                      Wonderkid Targets (Ask Fee ≤ {fmtBudget(blueprint.effectiveBudgetM)})
                    </div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
                      {blueprint.wonderkidTargets.map((wk) => (
                        <Link
                          key={wk.id}
                          href={`/fm27-wonderkids#q=${encodeURIComponent(wk.name)}`}
                          className="iw-role-pill"
                          style={{ textDecoration: "none" }}
                        >
                          <Fm27Flag code={wk.natCode} />
                          <span>{wk.name}</span>
                          <strong className="tabular" style={{ color: "var(--accent-ink)" }}>
                            {fmtAsking(wk.askMinM, wk.askMaxM)}
                          </strong>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                {blueprint.freeAgentTargets.length > 0 && (
                  <div>
                    <div style={{ fontSize: 11, color: "var(--ink-3)", fontWeight: 600, marginBottom: 4 }}>
                      Free Agent &amp; Bosman Fits
                    </div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
                      {blueprint.freeAgentTargets.map((fa) => (
                        <Link
                          key={fa.id}
                          href={`/fm27-best-free-agents#q=${encodeURIComponent(fa.name)}`}
                          className="iw-role-pill"
                          style={{ textDecoration: "none" }}
                        >
                          <Fm27Flag code={fa.natCode} />
                          <span>{fa.name}</span>
                          <strong className="tabular" style={{ color: "var(--accent-ink)" }}>
                            CA {fa.ca}
                          </strong>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          {/* 3. Zero-Fee Backroom Upgrades */}
          <div
            style={{
              padding: "11px 13px",
              borderRadius: 11,
              background: "var(--bg-canvas)",
              border: "1px solid var(--line)",
              display: "flex",
              flexDirection: "column",
              gap: 8
            }}
          >
            <div style={{ fontSize: 12, fontWeight: 700, color: "var(--ink-1)" }}>
              3. Day-1 Staff &amp; Backroom Upgrades
            </div>

            <div>
              <div style={{ fontSize: 11, color: "var(--ink-3)", fontWeight: 600, marginBottom: 4 }}>
                {`Free-Agent Coaches (${sym}0 Comp)`}
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
                {blueprint.freeCoachTargets.map((fc) => (
                  <Link
                    key={fc.id}
                    href={`/fm27-best-coaches#q=${encodeURIComponent(fc.name)}`}
                    className="iw-role-pill"
                    style={{ textDecoration: "none" }}
                  >
                    <Fm27Flag code={fc.natCode} />
                    <span>{fc.name}</span>
                    <strong className="tabular" style={{ color: "var(--accent-ink)" }}>
                      {fc.maxStars.toFixed(1)}★
                    </strong>
                  </Link>
                ))}
              </div>
            </div>

            <div>
              <div style={{ fontSize: 11, color: "var(--ink-3)", fontWeight: 600, marginBottom: 4 }}>
                HoYD, Scouts &amp; Medical Realistic for Tier
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
                {blueprint.backroomTargets.map((br) => (
                  <Link
                    key={br.id}
                    href={`/fm27-best-hoyd-scouts-physios#q=${encodeURIComponent(br.name)}`}
                    className="iw-role-pill"
                    style={{ textDecoration: "none" }}
                  >
                    <Fm27Flag code={br.natCode} />
                    <span>{br.name}</span>
                    <strong style={{ color: br.isFree ? "var(--accent-ink)" : "var(--ink-3)" }}>
                      {br.isFree ? "Free" : br.roleLabel.split(" ")[0]}
                    </strong>
                  </Link>
                ))}
              </div>
            </div>

            <Link
              href="/fm27-staff-optimizer"
              style={{ fontSize: 11.5, fontWeight: 600, color: "var(--accent-ink)", textDecoration: "none", marginTop: "auto" }}
            >
              Auto-assign your club&apos;s 9 coaching slots →
            </Link>
          </div>

          {/* 4. Dual-Phase (IP + OOP) Tactical Blueprint */}
          <div
            style={{
              padding: "11px 13px",
              borderRadius: 11,
              background: "var(--bg-canvas)",
              border: "1px solid var(--line)",
              display: "flex",
              flexDirection: "column",
              gap: 7
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6 }}>
              <span style={{ fontSize: 12, fontWeight: 700, color: "var(--ink-1)" }}>
                4. Dual-Phase Tactical Plan
              </span>
              <span className="iw-pers-tag" style={{ color: "var(--accent-ink)", borderColor: "var(--accent-line)" }}>
                {blueprint.tactical.formation}
              </span>
            </div>

            <div style={{ fontSize: 11.5, fontWeight: 600, color: "var(--ink-2)" }}>
              {blueprint.tactical.styleLabel}
            </div>
            <p style={{ margin: 0, fontSize: 11.5, color: "var(--ink-3)", lineHeight: 1.45 }}>
              {blueprint.tactical.summary}
            </p>

            <div style={{ display: "flex", flexDirection: "column", gap: 5, marginTop: 2 }}>
              {blueprint.tactical.rolePairs.map((rp) => (
                <Link
                  key={`${rp.label}-${rp.ipRole.id}`}
                  href={`/fm27-role-calculator#pos=${rp.pos}&role=${rp.ipRole.id}&phase=ip&template=1`}
                  className="iw-role-pill"
                  style={{ textDecoration: "none", justifyContent: "space-between" }}
                >
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 5, minWidth: 0 }}>
                    <Layers size={11} style={{ color: "var(--accent-ink)", flexShrink: 0 }} />
                    <span style={{ color: "var(--ink-1)", fontWeight: 600 }}>{rp.ipRole.name}</span>
                    <span style={{ color: "var(--ink-4)" }}>/ {rp.oopRole.name}</span>
                  </span>
                  <span style={{ color: "var(--accent-ink)", fontWeight: 600, flexShrink: 0 }}>Fit →</span>
                </Link>
              ))}
            </div>
            {activeClub && (
              <Link
                href={`/fm27-best-tactics#tactic=${findMatchingTacticIdForClub(activeClub)}`}
                style={{ fontSize: 11.5, fontWeight: 600, color: "var(--accent-ink)", textDecoration: "none", marginTop: "auto" }}
              >
                Open matching 11-slot tactic board →
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Clean 34-Club Directory Table */}
      <section className="iw-table-wrap" aria-label="FM27 Teams to Manage directory">
        <table className="iw-clean-table" data-fm-track="skip">
          <thead>
            <tr>
              <th>Club &amp; 2026–27 Division</th>
              <th>Save Storyline</th>
              <th style={{ textAlign: "right" }}>Start Budget</th>
              <th className="iw-col-club">3-Year Save Goal</th>
              <th className="iw-col-act" style={{ textAlign: "right" }}>Plan</th>
            </tr>
          </thead>
          <tbody>
            {filteredClubs.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ textAlign: "center", padding: "32px 14px", color: "var(--ink-3)" }}>
                  No clubs match this filter combination.{" "}
                  <button
                    type="button"
                    className="iw-reset-btn"
                    onClick={() => {
                      setTier("all");
                      setStory("all");
                      setCountry("ALL");
                      setQ("");
                    }}
                  >
                    Reset filters
                  </button>
                </td>
              </tr>
            ) : (
              filteredClubs.map((c) => {
                const isSel = activeClub?.id === c.id;
                return (
                  <tr
                    key={c.id}
                    tabIndex={0}
                    onClick={() => selectClub(c)}
                    onKeyDown={(e) => {
                      if (e.target !== e.currentTarget) return;
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        selectClub(c);
                      }
                    }}
                    style={{
                      cursor: "pointer",
                      background: isSel ? "var(--accent-soft)" : undefined
                    }}
                  >
                    <td>
                      <div className="iw-meta-flag">
                        <Fm27Flag code={c.natCode} />
                        <div style={{ minWidth: 0 }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                            <strong style={{ fontSize: 13.5, color: "var(--ink-1)" }}>{c.name}</strong>
                            {!c.playableOutOfBox && (
                              <span className="iw-pers-tag" style={{ color: "var(--gold-ink)", borderColor: "var(--gold-line)" }}>
                                Custom DB
                              </span>
                            )}
                          </div>
                          <div style={{ fontSize: 11.5, color: "var(--ink-3)" }}>
                            {c.league} · {c.country}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="iw-role-pill">{localizeCurrencyText(c.storyTag, curr)}</span>
                    </td>
                    <td className="tabular" style={{ textAlign: "right", fontWeight: 700, color: c.budgetM >= 20 ? "var(--accent-ink)" : "var(--ink-1)", whiteSpace: "nowrap" }}>
                      {fmtBudget(c.budgetM)}
                    </td>
                    <td className="iw-col-club" style={{ fontSize: 12, color: "var(--ink-2)" }}>
                      {localizeCurrencyText(c.threeYearGoal, curr)}
                    </td>
                    <td className="iw-col-act" style={{ textAlign: "right", whiteSpace: "nowrap" }}>
                      <button
                        type="button"
                        className={`iw-chip ${isSel ? "is-active" : ""}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          selectClub(c);
                        }}
                      >
                        <span>{isSel ? "Active" : "Open"}</span>
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </section>

      {toastMsg && (
        <div className="iw-toast" role="status" aria-live="polite">
          {toastMsg}
        </div>
      )}
    </Fm27Shell>
  );
}
