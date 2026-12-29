#!/usr/bin/env node
/**
 * FM Workbench Repo-Level Full-Site Audit Gate (Kapı 1, 2, 4)
 *
 * Scans 100% of compiled HTML pages in `out/` and `.tsx` source files in `app/` and `components/`.
 *
 * Enforces (exit code 1 on any FAIL):
 *   - Kapı 1: Accessible names for all <button>, <a>, <input>/<select>/<textarea>, <img alt>,
 *             0 duplicate DOM id attributes, exactly 1 <h1>, and 0 skipped heading levels.
 *   - Kapı 2: <link rel="icon"> & <link rel="apple-touch-icon"> on every indexable HTML page,
 *             plus non-empty physical files for favicon.ico, icon.svg, apple-touch-icon.png,
 *             og:image, robots.txt, sitemap.xml, and ads.txt.
 *   - Kapı 4: Intra-page & cross-page Data: 27.1 version parity (no 27.2 claims in <title>,
 *             .iw-h1-sub, or .iw-seo-badge on 27.1 database routes) and aggregate count parity
 *             against live lib/*.ts source datasets (no stale counts like "13 tools" / "9 guides").
 *
 * Explicitly does NOT fail on Organization JSON-LD, llms.txt format, dangling @id, or meta
 * description length.
 */

import fs from "node:fs";
import path from "node:path";
import ts from "typescript";

const root = process.cwd();
const outDir = path.join(root, "out");
const publicDir = path.join(root, "public");

if (!fs.existsSync(outDir)) {
  console.error("[FAIL] out/ directory missing. Run `npm run build` first.");
  process.exit(1);
}

const failures = [];
const warnings = [];
const fail = (code, msg) => failures.push({ code, msg });
const warn = (code, msg) => warnings.push({ code, msg });

function walk(dir, predicate, acc = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, predicate, acc);
    else if (predicate(full, entry.name)) acc.push(full);
  }
  return acc;
}

function relToRoute(absFile) {
  const rel = path.relative(outDir, absFile).replace(/\\/g, "/");
  if (rel === "index.html") return "/";
  if (rel.endsWith("/index.html")) return "/" + rel.slice(0, -"/index.html".length);
  if (rel.endsWith(".html")) return "/" + rel.slice(0, -".html".length);
  return "/" + rel;
}

function extractAttr(tag, name) {
  const re = new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i");
  const m = re.exec(tag);
  return m ? (m[1] ?? m[2] ?? m[3] ?? "").trim() : null;
}

function resolveLocalAsset(urlPath) {
  let clean = urlPath.trim();
  if (/^https?:\/\/www\.fmworkbench\.com\//i.test(clean)) {
    clean = clean.replace(/^https?:\/\/www\.fmworkbench\.com/i, "");
  }
  if (!clean.startsWith("/")) return null;
  const rel = clean.split("?")[0].split("#")[0].slice(1);
  if (!rel) return null;
  for (const base of [outDir, publicDir]) {
    const full = path.join(base, rel);
    if (fs.existsSync(full) && fs.statSync(full).isFile() && fs.statSync(full).size > 0) {
      return full;
    }
  }
  return false;
}

// Minimal TS module loader for live lib/*.ts count parity checks
const tsCache = {};
function loadTs(relPath) {
  const full = path.resolve(root, relPath.endsWith(".ts") ? relPath : `${relPath}.ts`);
  if (tsCache[full]) return tsCache[full].exports;
  const src = fs.readFileSync(full, "utf8");
  const out = ts.transpileModule(src, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true
    }
  }).outputText;
  const mod = { exports: {} };
  tsCache[full] = mod;
  const fn = new Function("exports", "require", "module", "__filename", "__dirname", out);
  fn(
    mod.exports,
    (req) => {
      if (req.startsWith(".")) {
        return loadTs(path.relative(root, path.resolve(path.dirname(full), req)));
      }
      if (req.startsWith("@/")) return loadTs(req.slice(2));
      throw new Error(`Unexpected external require inside lib module: ${req}`);
    },
    mod,
    full,
    path.dirname(full)
  );
  return mod.exports;
}

// ── Kapı 1 & Kapı 2: Scan 100% of compiled HTML files ───────────────────────
const htmlFiles = walk(outDir, (_, name) => name.endsWith(".html"));
let indexableCount = 0;

for (const file of htmlFiles) {
  const route = relToRoute(file);
  if (route === "/404" || route === "/_not-found" || route === "/500") continue;
  const html = fs.readFileSync(file, "utf8");
  const isNoindex = /<meta\s[^>]*name="robots"[^>]*noindex/i.test(html);
  if (isNoindex) continue;
  indexableCount++;

  // Kapı 2: Head icons & local asset existence
  const linkTags = html.match(/<link\s[^>]*>/gi) || [];
  let hasIcon = false;
  let hasAppleIcon = false;
  for (const tag of linkTags) {
    const rel = (extractAttr(tag, "rel") || "").toLowerCase();
    const href = extractAttr(tag, "href");
    if (rel === "icon" || rel === "shortcut icon") {
      hasIcon = true;
      if (href) {
        const resolved = resolveLocalAsset(href);
        if (resolved === false) fail("MISSING_HEAD_ASSET", `${route} icon asset missing or empty: ${href}`);
      }
    }
    if (rel === "apple-touch-icon") {
      hasAppleIcon = true;
      if (href) {
        const resolved = resolveLocalAsset(href);
        if (resolved === false) fail("MISSING_HEAD_ASSET", `${route} apple-touch-icon asset missing or empty: ${href}`);
      }
    }
  }
  if (!hasIcon) fail("MISSING_ICON_LINK", `${route} missing <link rel="icon">`);
  if (!hasAppleIcon) fail("MISSING_APPLE_ICON_LINK", `${route} missing <link rel="apple-touch-icon">`);

  const ogImgMatch = /<meta\s[^>]*property="og:image"[^>]*>/i.exec(html);
  if (ogImgMatch) {
    const ogImg = extractAttr(ogImgMatch[0], "content");
    if (ogImg) {
      const resolved = resolveLocalAsset(ogImg);
      if (resolved === false) fail("MISSING_HEAD_ASSET", `${route} og:image missing or empty: ${ogImg}`);
    }
  }

  // Body-only Kapı 1 checks
  const bodyIdx = html.indexOf("<body");
  const body = bodyIdx >= 0 ? html.slice(bodyIdx) : html;
  const noScript = body
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "");

  // Duplicate DOM ids
  const idCounts = new Map();
  let m;
  const idRe = /\bid="([^"]+)"/gi;
  while ((m = idRe.exec(noScript)) !== null) {
    idCounts.set(m[1], (idCounts.get(m[1]) || 0) + 1);
  }
  for (const [id, count] of idCounts) {
    if (count > 1) fail("DUPLICATE_DOM_ID", `${route} duplicate id="${id}" (${count}x)`);
  }

  // Collect <label for="...">
  const labelForSet = new Set();
  const lfRe = /<label\b[^>]*\bfor="([^"]+)"/gi;
  while ((m = lfRe.exec(noScript)) !== null) labelForSet.add(m[1]);

  // Unnamed <button>
  const btnRe = /<button\b([^>]*)>([\s\S]*?)<\/button>/gi;
  while ((m = btnRe.exec(noScript)) !== null) {
    const attrs = m[1];
    const inner = m[2].replace(/<svg[\s\S]*?<\/svg>/gi, "").replace(/<[^>]+>/g, " ").trim();
    const hasName =
      /\baria-label="[^"]+"/i.test(attrs) ||
      /\baria-labelledby="[^"]+"/i.test(attrs) ||
      /\btitle="[^"]+"/i.test(attrs);
    if (!inner && !hasName) fail("UNNAMED_BUTTON", `${route} unnamed <button ${attrs.slice(0, 80)}>`);
  }

  // Unnamed <a>
  const aRe = /<a\b([^>]*)>([\s\S]*?)<\/a>/gi;
  while ((m = aRe.exec(noScript)) !== null) {
    const attrs = m[1];
    if (!/\bhref=/i.test(attrs)) continue;
    const inner = m[2].replace(/<svg[\s\S]*?<\/svg>/gi, "").replace(/<[^>]+>/g, " ").trim();
    const hasImgAlt = /<img\b[^>]*\balt="[^"]+"/i.test(m[2]);
    const hasName =
      /\baria-label="[^"]+"/i.test(attrs) ||
      /\baria-labelledby="[^"]+"/i.test(attrs) ||
      /\btitle="[^"]+"/i.test(attrs);
    if (!inner && !hasImgAlt && !hasName) fail("UNNAMED_LINK", `${route} unnamed <a ${attrs.slice(0, 80)}>`);
  }

  // Unlabeled <input>/<select>/<textarea> outside wrapping <label>
  const noWrapped = noScript.replace(/<label\b[^>]*>[\s\S]*?<\/label>/gi, "");
  const ctrlRe = /<(input|select|textarea)\b([^>]*)>/gi;
  while ((m = ctrlRe.exec(noWrapped)) !== null) {
    const tag = m[1].toLowerCase();
    const attrs = m[2];
    if (tag === "input" && /\btype="(?:hidden|submit|button|reset)"/i.test(attrs)) continue;
    const idm = /\bid="([^"]+)"/i.exec(attrs);
    const hasFor = Boolean(idm && labelForSet.has(idm[1]));
    const hasName =
      /\baria-label="[^"]+"/i.test(attrs) ||
      /\baria-labelledby="[^"]+"/i.test(attrs) ||
      /\btitle="[^"]+"/i.test(attrs);
    if (!hasFor && !hasName) fail("UNLABELED_CONTROL", `${route} unlabeled <${tag} ${attrs.slice(0, 80)}>`);
  }

  // Missing alt on <img>
  const imgRe = /<img\b([^>]*)>/gi;
  while ((m = imgRe.exec(noScript)) !== null) {
    if (!/\balt=/i.test(m[1])) fail("MISSING_IMG_ALT", `${route} <img> missing alt attribute`);
  }

  // Heading hierarchy
  const hRe = /<h([1-6])\b[^>]*>/gi;
  const levels = [];
  while ((m = hRe.exec(noScript)) !== null) levels.push(Number(m[1]));
  const h1Count = levels.filter((x) => x === 1).length;
  if (h1Count !== 1) fail("INVALID_H1_COUNT", `${route} has ${h1Count} <h1> elements (expected 1)`);
  for (let i = 1; i < levels.length; i++) {
    if (levels[i] > levels[i - 1] + 1) {
      fail("SKIPPED_HEADING_LEVEL", `${route} heading jumps h${levels[i - 1]} -> h${levels[i]}`);
      break;
    }
  }
}

// Required root static files (Kapı 2)
for (const reqFile of ["favicon.ico", "icon.svg", "apple-touch-icon.png", "robots.txt", "sitemap.xml", "ads.txt"]) {
  const full = path.join(outDir, reqFile);
  if (!fs.existsSync(full) || fs.statSync(full).size === 0) {
    fail("MISSING_STATIC_FILE", `out/${reqFile} is missing or empty`);
  }
}

// Kapı 1 (TSX source check for conditional modals/drawers/branches)
const tsxFiles = [
  ...walk(path.join(root, "app"), (_, n) => n.endsWith(".tsx")),
  ...walk(path.join(root, "components"), (_, n) => n.endsWith(".tsx"))
];
for (const f of tsxFiles) {
  const rel = path.relative(root, f).replace(/\\/g, "/");
  const src = fs.readFileSync(f, "utf8");
  for (const m of src.matchAll(/<button\b([\s\S]*?)>([\s\S]*?)<\/button>/g)) {
    const attrs = m[1];
    const stripped = m[2]
      .replace(/<svg[\s\S]*?<\/svg>/g, "")
      .replace(/<[A-Z][A-Za-z0-9]*[^>]*\/>/g, "")
      .replace(/<[^>]+>/g, "")
      .trim();
    if (!stripped && !/aria-label=|aria-labelledby=|title=/.test(attrs)) {
      const line = src.slice(0, m.index).split("\n").length;
      fail("TSX_UNNAMED_BUTTON", `${rel}:${line} icon-only <button> lacks aria-label/title`);
    }
  }
}

// ── Kapı 4: Intra-page & cross-page Data: 27.1 version & count parity ───────
const db271Routes = [
  "/fm27-best-coaches",
  "/fm27-wonderkids",
  "/fm27-best-free-agents",
  "/fm27-best-hoyd-scouts-physios",
  "/fm27-football-legends",
  "/fm27-teams-to-manage"
];
for (const route of db271Routes) {
  const htmlPath = path.join(outDir, `${route.slice(1)}.html`);
  if (!fs.existsSync(htmlPath)) {
    fail("MISSING_DB_ROUTE", `Expected built page missing: ${route}`);
    continue;
  }
  const html = fs.readFileSync(htmlPath, "utf8");
  const titleMatch = /<title>([^<]*)<\/title>/i.exec(html);
  if (titleMatch && /27\.2/.test(titleMatch[1])) {
    fail("VERSION_MISMATCH_TITLE", `${route} <title> claims 27.2 on a Data: 27.1 route: "${titleMatch[1]}"`);
  }
  const subMatch = /class="[^"]*\biw-h1-sub\b[^"]*"[^>]*>([\s\S]*?)<\/(?:span|p|div)>/i.exec(html);
  if (subMatch && /27\.2/.test(subMatch[1])) {
    fail("VERSION_MISMATCH_SUBTITLE", `${route} .iw-h1-sub claims 27.2 on a Data: 27.1 route`);
  }
  const badgeMatch = /class="[^"]*\biw-seo-badge\b[^"]*"[^>]*>([\s\S]*?)<\/(?:span|p|div)>/i.exec(html);
  if (badgeMatch && /27\.2/.test(badgeMatch[1])) {
    fail("VERSION_MISMATCH_BADGE", `${route} .iw-seo-badge claims 27.2 on a Data: 27.1 route`);
  }
  if (!/Data:\s*27\.1/i.test(html)) {
    fail("MISSING_DATA_VERSION_LABEL", `${route} does not display explicit "Data: 27.1" provenance`);
  }
}

// Compute live ground-truth counts from lib/*.ts
const sd = loadTs("lib/fm27StaffData.ts");
const rec = loadTs("lib/fm27RecruitmentData.ts");
const cp = loadTs("lib/fm27ClubPlannerData.ts");
const pr = loadTs("lib/fm27PlayerRoles.ts");
const ps = loadTs("lib/fm27PersonalitySolver.ts");
const tac = loadTs("lib/fm27TacticsData.ts");

const coaches = sd.FM27_RAW_PAYLOAD.coaches;
const extraIcons = sd.FM27_RAW_PAYLOAD.extraIcons;
const legendsFromCoaches = coaches.filter((c) => Boolean(c.st));
const sigExtra = extraIcons.filter((i) => Boolean(i.sig));
const uniqueSignableLegends = [
  ...legendsFromCoaches,
  ...sigExtra.filter((i) => !legendsFromCoaches.some((c) => c.n.toLowerCase() === i.n.toLowerCase()))
];
const ipRoleCount = new Set(pr.FM27_DUAL_ROLES.filter((r) => r.phase === "ip").map((r) => r.name)).size;
const oopRoleCount = new Set(pr.FM27_DUAL_ROLES.filter((r) => r.phase === "oop").map((r) => r.name)).size;

const expectedCounts = {
  coaches: coaches.length,
  freeCoaches: coaches.filter((c) => c.c === "Free Agent").length,
  legends: uniqueSignableLegends.length,
  backroom: rec.FM27_BACKROOM_STAFF.length,
  wonderkids: rec.FM27_WONDERKIDS.length,
  freeAgents: rec.FM27_FREE_AGENTS.length,
  clubs: cp.FM27_SAVE_CLUBS.length,
  rolesIp: ipRoleCount,
  rolesOop: oopRoleCount,
  rolesTotal: ipRoleCount + oopRoleCount,
  personalities: ps.PERSONALITIES.length,
  tactics: tac.FM27_TACTICS.length,
  tools: 14,
  guides: 10
};

const guidesHtml = fs.readFileSync(path.join(outDir, "guides.html"), "utf8");
const aboutHtml = fs.readFileSync(path.join(outDir, "about.html"), "utf8");

for (const [label, html] of [
  ["/guides", guidesHtml],
  ["/about", aboutHtml]
]) {
  const vis = html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ");

  const requiredPhrases = [
    [String(expectedCounts.coaches), /coaches/i],
    [String(expectedCounts.wonderkids), /wonderkids/i],
    [String(expectedCounts.freeAgents), /free agents/i],
    [String(expectedCounts.backroom), /HoYD|medical|scouts/i],
    [String(expectedCounts.clubs), /club|budgets|save ideas/i],
    [String(expectedCounts.rolesTotal), /roles/i]
  ];
  for (const [num] of requiredPhrases) {
    if (!new RegExp(`\\b${num}\\b`).test(vis)) {
      fail("COUNT_PARITY_MISSING", `${label} missing live source count ${num}`);
    }
  }
}

// Check ALL indexable HTML pages for stale aggregate counts
for (const file of htmlFiles) {
  const route = relToRoute(file);
  if (route === "/404" || route === "/_not-found" || route === "/500") continue;
  const html = fs.readFileSync(file, "utf8");
  const vis = html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ");

  if (/\b13\s+(?:interactive\s+)?(?:tools|calculators)\b/i.test(vis)) {
    fail("STALE_TOOL_COUNT", `${route} references stale count "13 tools/calculators" (expected ${expectedCounts.tools})`);
  }
  if (/\b9\s+(?:verified\s+)?(?:guides|data studies)\b/i.test(vis)) {
    fail("STALE_GUIDE_COUNT", `${route} references stale count "9 guides/data studies" (expected ${expectedCounts.guides})`);
  }
  // Also catch explicit mismatch on key numeric claims like "320 coaches" or "90 wonderkids"
  const countPatterns = [
    { re: /\b(\d{2,3})\s+(?:verified\s+)?(?:elite\s+)?(?:senior\s+)?coaches\b/gi, expected: [expectedCounts.coaches, expectedCounts.freeCoaches, expectedCounts.coaches + 9], allowSmall: true },
    { re: /\b(\d{2,3})\s+(?:verified\s+)?(?:U21\s+)?wonderkids\b/gi, expected: [expectedCounts.wonderkids], allowSmall: true },
    { re: /\b(\d{2,3})\s+dual-phase\s+(?:player\s+)?roles\b/gi, expected: [expectedCounts.rolesTotal], allowSmall: false }
  ];
  for (const pat of countPatterns) {
    for (const cm of vis.matchAll(pat.re)) {
      const val = Number(cm[1]);
      if (pat.allowSmall && val < 30) continue; // ignore small cohorts like "4 coaches"
      if (!pat.expected.includes(val)) {
        warn("CHECK_COUNT_PHRASE", `${route} mentions "${cm[0]}" (expected one of ${pat.expected.join("/")})`);
      }
    }
  }
}

console.log("=== FM Workbench Repo Audit Gate (Kapı 1, 2, 4) ===");
console.log(`Indexable HTML : ${indexableCount}`);
console.log(`TSX Files      : ${tsxFiles.length}`);
console.log(`Live Counts    : coaches=${expectedCounts.coaches} (free=${expectedCounts.freeCoaches}), legends=${expectedCounts.legends}, backroom=${expectedCounts.backroom}, wk=${expectedCounts.wonderkids}, fa=${expectedCounts.freeAgents}, clubs=${expectedCounts.clubs}, roles=${expectedCounts.rolesTotal} (${expectedCounts.rolesIp}+${expectedCounts.rolesOop}), pers=${expectedCounts.personalities}, tactics=${expectedCounts.tactics}`);
console.log(`FAIL Count     : ${failures.length}`);
console.log(`WARN Count     : ${warnings.length}`);

if (failures.length > 0) {
  console.log("\n--- FAILURES ---");
  for (const f of failures) console.log(`[FAIL:${f.code}] ${f.msg}`);
}
if (warnings.length > 0) {
  console.log("\n--- WARNINGS ---");
  for (const w of warnings) console.log(`[WARN:${w.code}] ${w.msg}`);
}

if (failures.length > 0) {
  process.exit(1);
}
console.log("\n[PASS] Repo audit gate passed (0 FAIL).");
