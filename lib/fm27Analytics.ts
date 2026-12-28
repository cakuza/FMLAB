import { track } from "@vercel/analytics";

export type Fm27AnalyticsEventName =
  | "tool_interact"
  | "cross_tool_jump"
  | "club_select"
  | "shortlist_save"
  | "share_copy"
  | "palette_select"
  | "nav_switch";

export type Fm27Primitive = string | number | boolean;

const WORD_BAND_SET = new Set([
  "unsuited",
  "reasonable",
  "competent",
  "average",
  "good",
  "very good",
  "outstanding",
  "elite"
]);

export const ROUTE_TO_TOOL: Record<string, string> = {
  "/": "calculator",
  "/fm27-best-coaches": "coaches",
  "/fm27-best-hoyd-scouts-physios": "backroomdb",
  "/fm27-football-legends": "legends",
  "/fm27-staff-optimizer": "optimizer",
  "/fm27-staff-calculator": "staffcalc",
  "/fm27-wonderkids": "wonderkids",
  "/fm27-best-free-agents": "freeagents",
  "/fm27-teams-to-manage": "saves",
  "/fm27-best-tactics": "tactics",
  "/fm27-personality-calculator": "personality",
  "/fm27-role-calculator": "rolecalc",
  "/fm27-ca-calculator": "cacalc",
  "/fm27-research-lab": "research",
  "/guides": "guides",
  "/fm27-wonderkid-bargains-pa-brackets-guide": "wonderkidstudy",
  "/fm27-bosman-expiring-contracts-calendar-guide": "bosmanstudy",
  "/fm27-day-one-club-rebuild-budgets-guide": "rebuildstudy",
  "/fm27-free-agent-coaches-guide": "freeagentguide",
  "/fm27-player-personalities-mentoring-guide": "mentoringguide",
  "/fm27-in-out-of-possession-roles-guide": "rolesguide",
  "/fm27-hoyd-youth-intake-scouting-guide": "hoydguide",
  "/fm26-coach-star-ratings-guide": "starguide",
  "/fm26-staff-attributes-explained": "attributes",
  "/methodology": "methodology",
  "/about": "about",
  "/contact": "contact",
  "/privacy": "privacy",
  "/terms": "terms"
};

const recentEventMap = new Map<string, number>();

export function sanitizeAnalyticsToken(raw: string, maxLen = 48): string {
  return raw
    .replace(/[\r\n\t]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLen);
}

/**
 * Enforce Vercel Pro's 2-property limit and flat primitive values.
 */
export function sanitizeEventProps(
  props: Record<string, Fm27Primitive | null | undefined>
): Record<string, Fm27Primitive> {
  const out: Record<string, Fm27Primitive> = {};
  let count = 0;
  for (const [k, v] of Object.entries(props)) {
    if (v === null || v === undefined) continue;
    if (typeof v !== "string" && typeof v !== "number" && typeof v !== "boolean") continue;
    out[k] = typeof v === "string" ? sanitizeAnalyticsToken(v, 56) : v;
    count += 1;
    if (count >= 2) break;
  }
  return out;
}

export function shouldEmitThrottled(
  bucketKey: string,
  cooldownMs: number,
  now = Date.now()
): boolean {
  if (cooldownMs > 0) {
    const prev = recentEventMap.get(bucketKey);
    if (prev !== undefined && now - prev < cooldownMs) {
      return false;
    }
  }
  if (recentEventMap.size > 300) {
    recentEventMap.forEach((ts, k) => {
      if (now - ts > 60_000) recentEventMap.delete(k);
    });
    if (recentEventMap.size > 300) recentEventMap.clear();
  }
  recentEventMap.set(bucketKey, now);
  return true;
}

export function emitFm27Event(
  name: Fm27AnalyticsEventName,
  props: Record<string, Fm27Primitive>,
  cooldownMs = 1500,
  dedupeKey?: string,
  now = Date.now()
): boolean {
  if (typeof window === "undefined") return false;
  const cleanProps = sanitizeEventProps(props);
  const key =
    dedupeKey ??
    `${name}:${Object.entries(cleanProps)
      .map(([k, v]) => `${k}=${String(v)}`)
      .join("&")}`;
  if (!shouldEmitThrottled(key, cooldownMs, now)) return false;

  if (typeof window.va !== "function") {
    window.va = function (...params: unknown[]) {
      (window.vaq = window.vaq || []).push(params as [string, unknown?]);
    };
  }
  try {
    track(name, cleanProps);
    return true;
  } catch {
    return false;
  }
}

export function resolveRouteToolId(hrefOrPath: string): string {
  if (hrefOrPath.includes("#shortlist")) return "shortlist";
  const withoutHash = hrefOrPath.split("#")[0] || "/";
  const rawPath = withoutHash.split("?")[0] || "/";
  const path = rawPath.replace(/\/+$/, "") || "/";
  return (
    ROUTE_TO_TOOL[path] ??
    sanitizeAnalyticsToken(path.replace(/^\//, "") || "calculator", 36)
  );
}

export function classifyCopyFormat(
  txt: string
): "share_url" | "export_list" | "fm_search_name" {
  if (/^https?:\/\//i.test(txt.trim())) return "share_url";
  if (txt.includes("\n")) return "export_list";
  return "fm_search_name";
}

export function classifyFileImportAction(
  acceptAttr: string | null | undefined
): "screenshot_ocr" | "staff_table_import" | "file_import" {
  const a = (acceptAttr || "").toLowerCase();
  if (a.includes("image")) return "screenshot_ocr";
  if (
    a.includes("html") ||
    a.includes("htm") ||
    a.includes("rtf") ||
    a.includes("txt") ||
    a.includes("tsv")
  ) {
    return "staff_table_import";
  }
  return "file_import";
}

export function classifyCommandPaletteHref(href: string): {
  kind: string;
  target: string;
} {
  const [pathPart = "/", hashPart = ""] = href.split("#");
  const hp = new URLSearchParams(hashPart);

  const club = hp.get("club");
  if (pathPart === "/fm27-teams-to-manage" && club) {
    return { kind: "club", target: sanitizeAnalyticsToken(club, 44) };
  }
  const tactic = hp.get("tactic");
  if (pathPart === "/fm27-best-tactics" && tactic) {
    return { kind: "tactic", target: sanitizeAnalyticsToken(tactic, 44) };
  }
  const q = hp.get("q");
  if (pathPart === "/fm27-wonderkids" && q) {
    return { kind: "wonderkid", target: sanitizeAnalyticsToken(q, 44) };
  }
  if (pathPart === "/fm27-best-free-agents" && q) {
    return { kind: "free_agent", target: sanitizeAnalyticsToken(q, 44) };
  }
  if (pathPart === "/fm27-best-hoyd-scouts-physios" && q) {
    return { kind: "staff", target: sanitizeAnalyticsToken(q, 44) };
  }
  const name = hp.get("name");
  if ((pathPart === "/" && name) || (pathPart === "/fm27-best-coaches" && q)) {
    return { kind: "coach", target: sanitizeAnalyticsToken((name || q)!, 44) };
  }
  const role = hp.get("role");
  if (pathPart === "/fm27-role-calculator" && role) {
    return { kind: "role", target: sanitizeAnalyticsToken(role, 44) };
  }
  const pers = hp.get("pers");
  if (pathPart === "/fm27-personality-calculator" && pers) {
    return { kind: "personality", target: sanitizeAnalyticsToken(pers, 44) };
  }

  return { kind: "tool", target: resolveRouteToolId(href) };
}

export function normalizeButtonActionLabel(rawLabel: string): string | null {
  if (rawLabel.startsWith("zone:")) {
    const suffix = rawLabel
      .slice(5)
      .replace(/\bAll \d+\s+/i, "All ")
      .replace(/\s*\(\d+\)\s*$/g, "")
      .trim();
    return suffix ? sanitizeAnalyticsToken(`zone:${suffix}`, 44) : null;
  }

  const cleaned = rawLabel
    .replace(/^[✕×▾▴▸◂→←★☆•·\s]+/, "")
    .replace(/[✕×▾▴▸◂→←★☆•·\s]+$/, "")
    .replace(/\s+/g, " ")
    .trim();

  if (!cleaned) return null;
  if (/^(?:[1-9]|1\d|20|[+-])$/.test(cleaned)) return "attr_change";

  const low = cleaned.toLowerCase();
  if (
    WORD_BAND_SET.has(low) ||
    low.startsWith("increase ") ||
    low.startsWith("decrease ") ||
    low.startsWith("select 1 to 20 value for ")
  ) {
    return "attr_change";
  }

  if (
    low === "close" ||
    low === "esc" ||
    low === "cancel" ||
    low.startsWith("hide quick") ||
    low.startsWith("how to use") ||
    low.includes("shortlist") ||
    low === "save" ||
    low === "saved" ||
    low.startsWith("save ") ||
    low.startsWith("unsave") ||
    low.startsWith("bookmark") ||
    low.startsWith("remove saved") ||
    low.startsWith("copy") ||
    low.startsWith("share link") ||
    low === "search" ||
    low.startsWith("search tools") ||
    low.startsWith("open global fm27 search") ||
    low.startsWith("quick search all") ||
    low.startsWith("open all fm27 tools")
  ) {
    return null;
  }

  if (low.startsWith("clear search")) return "clear_search";
  if (
    low === "dark" ||
    low === "light" ||
    low.includes("gbp") ||
    low.includes("eur") ||
    low === "/wk" ||
    low === "/yr" ||
    low === "weekly" ||
    low === "yearly"
  ) {
    return "pref_toggle";
  }

  if (/^player a\b/i.test(cleaned)) return "Player A";
  if (/^player b\b/i.test(cleaned)) return "Player B";

  const normalized = cleaned
    .replace(/\bShow All \d+\s+/i, "Show All ")
    .replace(/\bAll \d+\s+/i, "All ")
    .replace(/\s*\(\d+\)\s*$/g, "")
    .replace(/^([A-Za-z][A-Za-z0-9 &/·-]+?)\s+\d+$/, "$1")
    .trim();

  return normalized ? sanitizeAnalyticsToken(normalized, 44) : null;
}

export function trackToolInteract(
  tool: string,
  action: string,
  cooldownMs = 2500,
  now?: number
): boolean {
  return emitFm27Event(
    "tool_interact",
    { tool, action },
    cooldownMs,
    `tool_interact:${tool}:${action}`,
    now
  );
}

export function trackCrossToolJump(
  from: string,
  to: string,
  now?: number
): boolean {
  if (!from || !to || from === to) return false;
  return emitFm27Event(
    "cross_tool_jump",
    { from, to },
    1500,
    `cross_tool_jump:${from}:${to}`,
    now
  );
}

export function trackClubSelect(
  club: string,
  tier: string,
  mode: "pick" | "random",
  now?: number
): boolean {
  return emitFm27Event(
    "club_select",
    { club, source: `${mode}:${tier}` },
    800,
    `club_select:${club}:${mode}`,
    now
  );
}

export function trackShortlistSave(
  kind: "coach" | "recruitment",
  count: number,
  now?: number
): boolean {
  return emitFm27Event(
    "shortlist_save",
    { kind, count },
    600,
    `shortlist_save:${kind}:${count}`,
    now
  );
}

export function trackShareCopy(
  txt: string,
  explicitTool?: string,
  now?: number
): boolean {
  const tool =
    explicitTool ||
    (typeof window !== "undefined"
      ? resolveRouteToolId(window.location.pathname)
      : "calculator");
  const format = classifyCopyFormat(txt);
  return emitFm27Event(
    "share_copy",
    { tool, format },
    1000,
    `share_copy:${tool}:${format}`,
    now
  );
}

export function trackCommandPaletteSelect(href: string, now?: number): boolean {
  const { kind, target } = classifyCommandPaletteHref(href);
  return emitFm27Event(
    "palette_select",
    { kind, target },
    600,
    `palette_select:${kind}:${target}`,
    now
  );
}

export function trackNavSwitch(
  via: "rail" | "rail_guide" | "mobile_drawer",
  href: string,
  currentNav?: string,
  now?: number
): boolean {
  const to = resolveRouteToolId(href);
  if (!to || to === currentNav) return false;
  return emitFm27Event(
    "nav_switch",
    { via, to },
    1000,
    `nav_switch:${via}:${to}`,
    now
  );
}

export function handleWorkspaceClickCapture(
  target: EventTarget | null,
  activeNav: string
): void {
  try {
    if (!target || typeof (target as Element).closest !== "function") return;
    const el = target as Element;

    const anchor = el.closest("a[href]") as HTMLAnchorElement | null;
    if (anchor) {
      if (anchor.closest('[data-fm-track="skip"]')) return;
      if (anchor.hasAttribute("download")) {
        trackToolInteract(activeNav, "file_download", 1000);
        return;
      }
      const href = anchor.getAttribute("href") || "";
      if (href.startsWith("/")) {
        const to = resolveRouteToolId(href);
        trackCrossToolJump(activeNav, to);
      }
      return;
    }

    if (el.closest('[data-fm-track="skip"]')) return;

    const summary = el.closest("summary");
    if (summary) {
      trackToolInteract(activeNav, "guide_toggle", 2500);
      return;
    }

    const btn = el.closest("button");
    if (btn) {
      const zoneName = btn.querySelector(".iw-zone-name")?.textContent?.trim();
      const rawLabel = zoneName
        ? `zone:${zoneName}`
        : btn.getAttribute("aria-label") || btn.textContent || "";
      const action = normalizeButtonActionLabel(rawLabel);
      if (action) {
        trackToolInteract(
          activeNav,
          action,
          action === "attr_change" ? 10_000 : 2500
        );
      }
      return;
    }

    const row = el.closest("tbody tr");
    if (row && !row.querySelector("td[colspan]")) {
      trackToolInteract(activeNav, "row_inspect", 3000);
    }
  } catch {
    // telemetry must never break user interactions
  }
}

export function handleWorkspaceChangeCapture(
  target: EventTarget | null,
  activeNav: string
): void {
  try {
    if (!target || typeof (target as Element).closest !== "function") return;
    const el = target as HTMLInputElement & HTMLSelectElement;
    if (el.closest('[data-fm-track="skip"]')) return;

    const tag = el.tagName?.toUpperCase();
    if (tag === "SELECT") {
      const rawName = el.getAttribute("aria-label") || el.name || "select";
      const action = sanitizeAnalyticsToken(
        `filter:${rawName.replace(/^Filter by\s+/i, "").toLowerCase()}`,
        44
      );
      trackToolInteract(activeNav, action, 1500);
      return;
    }

    if (tag === "INPUT") {
      const type = (el.type || "").toLowerCase();
      if (type === "file") {
        if (!el.files || el.files.length === 0) return;
        const action = classifyFileImportAction(el.getAttribute("accept"));
        trackToolInteract(activeNav, action, 1000);
        return;
      }
      if (type === "search") {
        const val = (el.value || "").trim();
        if (val.length >= 3) {
          trackToolInteract(activeNav, "search_used", 20_000);
        }
        return;
      }
      if (type === "number" || type === "range") {
        trackToolInteract(activeNav, "attr_change", 10_000);
      }
    }
  } catch {
    // telemetry must never break user interactions
  }
}
