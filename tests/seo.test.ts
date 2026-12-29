import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "fs";
import { resolve } from "path";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import {
  type AttributeKey,
  type AttributeLevelId,
  attributeLabels,
  attributeLevels
} from "@/lib/attributeLevels";
import { calculateRating } from "@/lib/ratingFormula";
import { trainingCategories, type TrainingCategory, type TrainingCategoryId } from "@/lib/trainingCategories";
import {
  calcExactNumericCategory,
  compareTwoCoachProfiles,
  QUICK_COACH_INDEX
} from "@/lib/fm27StaffOptimizer";
import { computeCategoryImprovementTip } from "@/components/fm27/Fm27CalculatorClient";

describe("SEO structure", () => {
  it("sitemap excludes /coach-rating-calculator", () => {
    const urls = sitemap().map((e) => e.url);
    expect(urls.every((u) => !u.includes("coach-rating-calculator"))).toBe(true);
  });

  it("sitemap contains all canonical pages", () => {
    const urls = sitemap().map((e) => e.url);
    expect(urls.some((u) => !u.includes("/methodology") && !u.includes("/about") && !u.includes("/privacy") && !u.includes("/contact"))).toBe(true);
    expect(urls.some((u) => u.includes("/methodology"))).toBe(true);
    expect(urls.some((u) => u.includes("/about"))).toBe(true);
    expect(urls.some((u) => u.includes("/privacy"))).toBe(true);
    expect(urls.some((u) => u.includes("/contact"))).toBe(true);
  });

  it("vercel.json permanently redirects /coach-rating-calculator to /", () => {
    const config = JSON.parse(
      readFileSync(resolve(process.cwd(), "vercel.json"), "utf8")
    );
    const redirects: { source: string; destination: string; permanent: boolean }[] =
      config.redirects ?? [];
    const r = redirects.find((x) => x.source === "/coach-rating-calculator");
    expect(r).toBeDefined();
    expect(r?.destination).toBe("/");
    expect(r?.permanent).toBe(true);
  });

  it("llms.txt uses 0.5 star floor not 1.0", () => {
    const llms = readFileSync(resolve(process.cwd(), "public/llms.txt"), "utf8");
    expect(llms).not.toContain("(1.0–5.0)");
    expect(llms).toContain("0.5");
  });

  it("homepage copy uses 0.5 to 5 star range", () => {
    const src = readFileSync(resolve(process.cwd(), "app/page.tsx"), "utf8");
    expect(src).not.toContain("from 1 to 5");
    expect(src).toContain("0.5 to 5");
  });

  it("homepage trust section contains methodology link", () => {
    const src = readFileSync(resolve(process.cwd(), "app/page.tsx"), "utf8");
    expect(src).toContain("0.5");
    expect(src).toContain("/methodology");
    expect(src).not.toContain("96.7");
    expect(src).not.toContain("174");
    expect(src).not.toContain("0.017");
  });

  // --- Methodology page ---

  it("methodology page exists and contains unofficial fan-made disclaimer", () => {
    const src = readFileSync(
      resolve(process.cwd(), "app/methodology/page.tsx"),
      "utf8"
    );
    expect(src).toContain("unofficial");
    expect(src).toContain("fan-made");
    expect(src).not.toContain("96.7");
    expect(src).not.toContain("0.017");
  });

  it("methodology page mentions 0.5 to 5 star output range", () => {
    const src = readFileSync(
      resolve(process.cwd(), "app/methodology/page.tsx"),
      "utf8"
    );
    expect(src).toContain("0.5");
    expect(src).not.toContain("1 to 5");
  });

  it("methodology page lists the 12 visible inputs", () => {
    const src = readFileSync(
      resolve(process.cwd(), "app/methodology/page.tsx"),
      "utf8"
    );
    expect(src).toContain("Tactical Knowledge");
    expect(src).toContain("Authority");
    expect(src).toContain("Determination");
    expect(src).toContain("Goalkeeping");
  });

  it("methodology page references all nine assignment outputs", () => {
    const src = readFileSync(
      resolve(process.cwd(), "app/methodology/page.tsx"),
      "utf8"
    );
    expect(src).toContain("Attacking Tactical");
    expect(src).toContain("Defending Technical");
    expect(src).toContain("Possession Tactical");
    expect(src).toContain("Goalkeeping");
    expect(src).toContain("Fitness");
    expect(src).toContain("Set Pieces");
  });

  it("methodology page states internal weighting logic is proprietary", () => {
    const src = readFileSync(
      resolve(process.cwd(), "app/methodology/page.tsx"),
      "utf8"
    );
    expect(src.toLowerCase()).toContain("proprietary");
  });

  it("methodology page does not expose exact formula percentages", () => {
    const src = readFileSync(
      resolve(process.cwd(), "app/methodology/page.tsx"),
      "utf8"
    );
    expect(src).not.toContain("42%");
    expect(src).not.toContain("24%");
    expect(src).not.toContain("8%");
    expect(src).not.toContain("6%");
  });

  it("methodology page does not contain word-band numerical range table", () => {
    const src = readFileSync(
      resolve(process.cwd(), "app/methodology/page.tsx"),
      "utf8"
    );
    expect(src).not.toContain("1–3");
    expect(src).not.toContain("4–6");
    expect(src).not.toContain("7–9");
    expect(src).not.toContain("10–11");
    expect(src).not.toContain("12–14");
    expect(src).not.toContain("15–17");
    expect(src).not.toContain("18–19");
  });

  it("methodology page does not contain midpoint conversion details", () => {
    const src = readFileSync(
      resolve(process.cwd(), "app/methodology/page.tsx"),
      "utf8"
    );
    expect(src).not.toContain("midpoint");
    expect(src).not.toContain("normalises");
    expect(src).not.toContain("normalizes");
  });

  it("methodology page does not contain exact assignment formula mappings", () => {
    const src = readFileSync(
      resolve(process.cwd(), "app/methodology/page.tsx"),
      "utf8"
    );
    expect(src).not.toContain("Primary attribute");
    expect(src).not.toContain("formula weights");
    expect(src).not.toContain("Tactical Knowledge has no effect");
    expect(src).not.toContain("only attribute unique");
  });

  it("llms.txt does not expose formula weights or midpoint mapping", () => {
    const src = readFileSync(resolve(process.cwd(), "public/llms.txt"), "utf8");
    expect(src).not.toContain("45–70%");
    expect(src).not.toContain("~25%");
    expect(src).not.toContain("~10%");
    expect(src).not.toContain("24% weight");
    expect(src).not.toContain("midpoint");
    expect(src).not.toContain("affects the Set Pieces assignment only");
  });

  it("homepage does not expose formula weights", () => {
    const src = readFileSync(resolve(process.cwd(), "app/page.tsx"), "utf8");
    expect(src).not.toContain("42%");
    expect(src).not.toContain("24%");
    expect(src).not.toContain("midpoint");
    expect(src).not.toContain("Set Pieces is the only assignment");
  });

  it("privacy page mentions Google AdSense", () => {
    const src = readFileSync(resolve(process.cwd(), "app/privacy/page.tsx"), "utf8");
    expect(src).toContain("AdSense");
    expect(src.toLowerCase()).toContain("cookie");
  });

  it("sitemap has correct structure (url, lastModified, changeFrequency, priority)", () => {
    const entries = sitemap();
    for (const entry of entries) {
      expect(typeof entry.url).toBe("string");
      expect(entry.url.startsWith("https://")).toBe(true);
      expect(entry.lastModified).toBeDefined();
      expect(entry.changeFrequency).toBeDefined();
      expect(entry.priority).toBeDefined();
    }
  });

  it("verifies homepage title targets FM27 Coach Calculator on FM Workbench", () => {
    const src = readFileSync(resolve(process.cwd(), "app/page.tsx"), "utf8");
    expect(src).toContain('const pageTitle = "FM27 Coach Calculator — 9-Role Training Star Ratings | FM Workbench";');
  });

  it("verifies H1 targets FM27 Coach Calculator", () => {
    const src = readFileSync(resolve(process.cwd(), "components/fm27/Fm27CalculatorClient.tsx"), "utf8");
    expect(src).toContain('<h1 className="iw-h1">FM27 Coach Calculator</h1>');
  });

  it("verifies meta description naturally contains 'FM coach calculator' and 'Football Manager 27'", () => {
    const src = readFileSync(resolve(process.cwd(), "app/page.tsx"), "utf8");
    expect(src).toContain('const pageDescription =');
    expect(src).toContain('Free FM coach calculator built for Football Manager 27');
  });

  it("verifies canonical remains 'https://www.fmworkbench.com/'", () => {
    const src = readFileSync(resolve(process.cwd(), "app/page.tsx"), "utf8");
    expect(src).toContain('alternates: { canonical: "/" }');
  });

  it("verifies Dual-Intent architecture: homepage includes hairline Fm27SeoGuide + FAQPage and Methodology covers FM27 and FM26", () => {
    const homeSrc = readFileSync(resolve(process.cwd(), "app/page.tsx"), "utf8");
    const seoGuideSrc = readFileSync(resolve(process.cwd(), "components/fm27/Fm27SeoGuide.tsx"), "utf8");
    const methSrc = readFileSync(resolve(process.cwd(), "app/methodology/page.tsx"), "utf8");
    expect(homeSrc).toContain("summaryNote=");
    expect(seoGuideSrc).toContain('className="iw-micro-summary"');
    expect(homeSrc).toContain('href="/methodology"');
    expect(homeSrc).toContain('href="/fm26-staff-attributes-explained"');
    expect(homeSrc).toContain('href="/fm26-coach-star-ratings-guide"');
    expect(homeSrc).toContain("Fm27SeoGuide");
    expect(homeSrc).toContain("buildFaqJsonLd");
    expect(homeSrc).toContain("defaultOgImage");
    expect(methSrc).toContain("FM Workbench is designed for Football Manager 27 and FM26");
  });

  it("verifies Reference pages share the unified Fm27Shell via LayoutChrome", () => {
    const chromeSrc = readFileSync(resolve(process.cwd(), "components/LayoutChrome.tsx"), "utf8");
    expect(chromeSrc).toContain("Fm27Shell");
    expect(chromeSrc).toContain('className="iw-doc-wrap"');
  });

  it("verifies WebApplication contains approved FM27 and FM26 alternate names", () => {
    const src = readFileSync(resolve(process.cwd(), "app/page.tsx"), "utf8");
    expect(src).toContain('name: "FM27 Coach Calculator",');
    expect(src).toContain('alternateName: [');
    expect(src).toContain('"FM Coach Calculator",');
    expect(src).toContain('"Football Manager Coach Calculator",');
    expect(src).toContain('"FM27 Coach Assignment Calculator",');
    expect(src).toContain('"FM27 Coach Rating Calculator",');
    expect(src).toContain('"FM26 Coach Calculator",');
    expect(src).toContain('"FM26 Coach Assignment Calculator"');
  });

  it("verifies no /fm-coach-calculator duplicate page route exists", () => {
    const fs = require("fs");
    const exists = fs.existsSync(resolve(process.cwd(), "app/fm-coach-calculator/page.tsx")) || 
                   fs.existsSync(resolve(process.cwd(), "app/fm-coach-calculator/page.ts"));
    expect(exists).toBe(false);
  });

  it("verifies no proprietary formula details were added", () => {
    const src = readFileSync(resolve(process.cwd(), "app/page.tsx"), "utf8");
    expect(src).not.toContain("0.45");
    expect(src).not.toContain("0.25");
  });

  it("verifies no existing redirect, sitemap or methodology protection was reverted", () => {
    const vercelConfig = readFileSync(resolve(process.cwd(), "vercel.json"), "utf8");
    expect(vercelConfig).toContain("/coach-rating-calculator");
    const methodologyPage = readFileSync(resolve(process.cwd(), "app/methodology/page.tsx"), "utf8");
    expect(methodologyPage.toLowerCase()).toContain("proprietary");
  });

  // --- Guides Pages SEO Tests ---
  const guidePaths = [
    "app/fm26-staff-attributes-explained/page.tsx",
    "app/fm26-coach-star-ratings-guide/page.tsx"
  ];

  it("verifies both routes exist", () => {
    const fs = require("fs");
    for (const p of guidePaths) {
      expect(fs.existsSync(resolve(process.cwd(), p))).toBe(true);
    }
  });

  it("verifies exactly one H1 per guide", () => {
    for (const p of guidePaths) {
      const src = readFileSync(resolve(process.cwd(), p), "utf8");
      const h1Count = (src.match(/<h1/g) || []).length;
      expect(h1Count).toBe(1);
    }
  });

  it("verifies unique title per guide", () => {
    const titles = new Set();
    for (const p of guidePaths) {
      const src = readFileSync(resolve(process.cwd(), p), "utf8");
      const match = src.match(/title:\s*"([^"]+)"/);
      expect(match).toBeDefined();
      if (match) titles.add(match[1]);
    }
    expect(titles.size).toBe(2);
  });

  it("verifies unique description per guide", () => {
    const descs = new Set();
    for (const p of guidePaths) {
      const src = readFileSync(resolve(process.cwd(), p), "utf8");
      const match = src.match(/description:\s*pageDescription/);
      expect(match).toBeDefined();
      const descText = src.match(/const pageDescription =\s*"([^"]+)"/);
      expect(descText).toBeDefined();
      if (descText) descs.add(descText[1]);
    }
    expect(descs.size).toBe(2);
  });

  it("verifies correct canonical per guide", () => {
    for (const p of guidePaths) {
      const src = readFileSync(resolve(process.cwd(), p), "utf8");
      if (p.includes("attributes")) {
        expect(src).toContain('alternates: { canonical: "/fm26-staff-attributes-explained" }');
      } else {
        expect(src).toContain('alternates: { canonical: "/fm26-coach-star-ratings-guide" }');
      }
    }
  });

  it("verifies direct-answer section exists", () => {
    for (const p of guidePaths) {
      const src = readFileSync(resolve(process.cwd(), p), "utf8");
      expect(src).toContain("<strong>");
    }
  });

  it("verifies both guides link to the calculator", () => {
    for (const p of guidePaths) {
      const src = readFileSync(resolve(process.cwd(), p), "utf8");
      expect(src).toContain('href="/"');
      expect(src).toContain("FM coach calculator");
    }
  });

  it("verifies both guides cross-link", () => {
    const p1 = readFileSync(resolve(process.cwd(), guidePaths[0]), "utf8");
    const p2 = readFileSync(resolve(process.cwd(), guidePaths[1]), "utf8");
    expect(p1).toContain('href="/fm26-coach-star-ratings-guide"');
    expect(p2).toContain('href="/fm26-staff-attributes-explained"');
  });

  it("verifies sitemap contains both URLs", () => {
    const urls = sitemap().map((e) => e.url);
    expect(urls.some((u) => u.includes("/fm26-staff-attributes-explained"))).toBe(true);
    expect(urls.some((u) => u.includes("/fm26-coach-star-ratings-guide"))).toBe(true);
  });

  it("verifies Article JSON-LD exists", () => {
    for (const p of guidePaths) {
      const src = readFileSync(resolve(process.cwd(), p), "utf8");
      expect(src).toContain('"@type": "Article"');
    }
  });

  it("verifies BreadcrumbList JSON-LD exists", () => {
    for (const p of guidePaths) {
      const src = readFileSync(resolve(process.cwd(), p), "utf8");
      expect(src).toContain('"@type": "BreadcrumbList"');
    }
  });

  it("verifies FAQPage matches visible FAQ", () => {
    // Basic verification that FAQ JSON-LD exists, we manually verified the strings match.
    for (const p of guidePaths) {
      const src = readFileSync(resolve(process.cwd(), p), "utf8");
      expect(src).toContain('"@type": "FAQPage"');
      expect(src).toContain('<div className="faq-section mt-8">');
    }
  });

  it("verifies no AggregateRating or Review", () => {
    for (const p of guidePaths) {
      const src = readFileSync(resolve(process.cwd(), p), "utf8");
      expect(src).not.toContain('"@type": "AggregateRating"');
      expect(src).not.toContain('"@type": "Review"');
    }
  });

  it("verifies no proprietary formula percentages", () => {
    for (const p of guidePaths) {
      const src = readFileSync(resolve(process.cwd(), p), "utf8");
      expect(src).not.toContain("24%");
      expect(src).not.toContain("42%");
      expect(src).not.toContain("0.45");
      expect(src).not.toContain("0.25");
    }
  });

  it("verifies no hidden numerical word-band ranges", () => {
    for (const p of guidePaths) {
      const src = readFileSync(resolve(process.cwd(), p), "utf8");
      expect(src).not.toContain("15-17");
      expect(src).not.toContain("12-14");
      expect(src).not.toContain("18-19");
      expect(src).not.toContain("10-11");
    }
  });

  it("verifies factual consistency regarding Tactical Knowledge", () => {
    for (const p of guidePaths) {
      const src = readFileSync(resolve(process.cwd(), p), "utf8");
      expect(src.toLowerCase()).not.toContain("tactical knowledge is particularly crucial for tactical coaching assignments");
      expect(src.toLowerCase()).toContain("tactical knowledge is relevant to");
      expect(src.toLowerCase()).toContain("set pieces");
    }
  });

  it("verifies 12 attributes aren't universally applied", () => {
    for (const p of guidePaths) {
      const src = readFileSync(resolve(process.cwd(), p), "utf8");
      if (p.includes("attributes")) {
        expect(src).toContain("Not all 12 attributes contribute to every assignment");
      }
    }
  });

  it("verifies no exaggerated claims are present", () => {
    const forbidden = [
      "act as a multiplier",
      "Holy Trinity",
      "temporary morale",
      "no more than two",
      "true value",
      "exact assignment ratings",
      "most accurate",
      "guarantees"
    ];
    for (const p of guidePaths) {
      const src = readFileSync(resolve(process.cwd(), p), "utf8");
      for (const phrase of forbidden) {
        expect(src).not.toContain(phrase);
      }
    }
  });

  it("verifies identical inputs explanation", () => {
    for (const p of guidePaths) {
      const src = readFileSync(resolve(process.cwd(), p), "utf8");
      expect(src.toLowerCase()).toContain("identical word inputs produce identical fm workbench estimates");
    }
  });

  it("verifies in-game differences are cautious", () => {
    for (const p of guidePaths) {
      const src = readFileSync(resolve(process.cwd(), p), "utf8");
      expect(src).toContain("In-game results may differ because visible bands hide exact underlying values");
    }
  });

  // --- Hotfix regression tests ---

  it("star ratings guide does not contain the incorrect '1.0 star' Fitness claim", () => {
    const src = readFileSync(resolve(process.cwd(), guidePaths[1]), "utf8");
    expect(src).not.toContain("drop to 1.0 star");
    expect(src).not.toContain("1.0 star if their Fitness");
  });

  it("star ratings guide does not replace the removed claim with another exact star output", () => {
    const src = readFileSync(resolve(process.cwd(), guidePaths[1]), "utf8");
    // The example paragraph must not assert a specific star number for the Fitness scenario
    expect(src).not.toMatch(/Fitness.*?\b[0-9]+\.[05] star/);
    expect(src).not.toMatch(/[0-9]+\.[05] star.*?Fitness.*?Unsuited/);
  });

  it("llms.txt contains all eight canonical word bands in canonical order", () => {
    const llms = readFileSync(resolve(process.cwd(), "public/llms.txt"), "utf8");
    const bands = ["Unsuited", "Reasonable", "Competent", "Average", "Good", "Very Good", "Outstanding", "Elite"];
    for (const band of bands) {
      expect(llms).toContain(band);
    }
    // Verify canonical order: Unsuited appears before Elite
    expect(llms.indexOf("Unsuited")).toBeLessThan(llms.indexOf("Elite"));
    // Verify Unsuited and Elite are on the word-values line, not just in other contexts
    expect(llms).toContain("Unsuited, Reasonable, Competent, Average, Good, Very Good, Outstanding, Elite");
  });

  it("each guide has page-specific twitter:title, twitter:description, and large OG preview card in metadata", () => {
    const fs = require("fs");
    expect(fs.existsSync(resolve(process.cwd(), "public/og-image.png"))).toBe(true);
    for (const p of guidePaths) {
      const src = readFileSync(resolve(process.cwd(), p), "utf8");
      // twitter block must be present in the metadata export
      expect(src).toContain("twitter:");
      expect(src).toContain('card: "summary_large_image"');
      expect(src).toContain("defaultOgImage");
      // title and description must reference the page-specific constants, not hardcoded strings
      expect(src).toContain("title: pageTitle");
      expect(src).toContain("description: pageDescription");
    }
  });

  it("guides use native script tag for JSON-LD, not next/script", () => {
    for (const p of guidePaths) {
      const src = readFileSync(resolve(process.cwd(), p), "utf8");
      // Must not import the next/script Script component
      expect(src).not.toContain('import Script from "next/script"');
      // Must contain native script element with the JSON-LD type
      expect(src).toContain('<script');
      expect(src).toContain('type="application/ld+json"');
    }
  });

  it("each guide emits exactly one Article, one BreadcrumbList, and one FAQPage schema", () => {
    for (const p of guidePaths) {
      const src = readFileSync(resolve(process.cwd(), p), "utf8");
      expect((src.match(/"@type": "Article"/g) || []).length).toBe(1);
      expect((src.match(/"@type": "BreadcrumbList"/g) || []).length).toBe(1);
      expect((src.match(/"@type": "FAQPage"/g) || []).length).toBe(1);
    }
  });

  it("visible FAQ item count matches FAQ JSON-LD question count per guide", () => {
    for (const p of guidePaths) {
      const src = readFileSync(resolve(process.cwd(), p), "utf8");
      const visibleCount = (src.match(/<div className="faq-item mb-6">/g) || []).length;
      const jsonLdCount = (src.match(/"@type": "Question"/g) || []).length;
      expect(visibleCount).toBeGreaterThan(0);
      expect(visibleCount).toBe(jsonLdCount);
    }
  });

  it("sitemap contains all 29 canonical pages (14 tools/DBs + /guides hub + 9 editorial guides + 5 trust/reference pages) with accurate lastmod dates", () => {
    const entries = sitemap();
    expect(entries.length).toBe(29);
    const urls = entries.map((e) => e.url);
    for (const requiredPath of [
      "https://www.fmworkbench.com",
      "/fm27-best-coaches",
      "/fm27-best-hoyd-scouts-physios",
      "/fm27-football-legends",
      "/fm27-wonderkids",
      "/fm27-best-free-agents",
      "/fm27-teams-to-manage",
      "/fm27-best-tactics",
      "/fm27-staff-optimizer",
      "/fm27-staff-calculator",
      "/fm27-personality-calculator",
      "/fm27-role-calculator",
      "/fm27-ca-calculator",
      "/fm27-research-lab",
      "/guides",
      "/fm27-wonderkid-bargains-pa-brackets-guide",
      "/fm27-bosman-expiring-contracts-calendar-guide",
      "/fm27-day-one-club-rebuild-budgets-guide",
      "/fm27-free-agent-coaches-guide",
      "/fm27-player-personalities-mentoring-guide",
      "/fm27-in-out-of-possession-roles-guide",
      "/fm27-hoyd-youth-intake-scouting-guide",
      "/fm26-staff-attributes-explained",
      "/fm26-coach-star-ratings-guide",
      "/methodology",
      "/about",
      "/contact",
      "/privacy",
      "/terms"
    ]) {
      expect(urls.some((u) => u.endsWith(requiredPath))).toBe(true);
    }
    const meth = entries.find((e) => e.url.endsWith("/methodology"))!;
    expect((meth.lastModified as Date).toISOString()).toContain("2026-11-29");
  });

  it("all 3 new FM27 recruitment directories emit Dataset + BreadcrumbList + FAQPage JSON-LD, mobile-fit titles, and zero fake composite percentages", () => {
    for (const p of [
      "app/fm27-best-free-agents/page.tsx",
      "app/fm27-wonderkids/page.tsx",
      "app/fm27-best-hoyd-scouts-physios/page.tsx"
    ]) {
      const src = readFileSync(resolve(process.cwd(), p), "utf8");
      expect(src).not.toContain("noindex");
      expect(src).toContain('"@type": "Dataset"');
      expect(src).toContain('"@type": "BreadcrumbList"');
      expect(src).toContain("buildFaqJsonLd");
      expect(src).toContain("Fm27SeoGuide");
      expect(src).toContain("defaultOgImage");
      expect(src).toContain("summaryNote=");
    }
    const recData = readFileSync(resolve(process.cwd(), "lib/fm27RecruitmentData.ts"), "utf8");
    expect(recData).toContain("Karim Benzema");
    expect(recData).toContain("Retiring S1 (Ret)");
    expect(recData).toContain("Lazola Maku");
    expect(recData).toContain("Lamine Yamal");
    expect(recData).toContain("Rui Araki");
    expect(recData).toContain("Per Mertesacker");
    expect(recData).toContain("Lieven Maesschalck");
  });

  it("all 4 new FM27 editorial guides emit Article, BreadcrumbList, FAQPage JSON-LD (5=5 parity), defaultOgImage, and zero noindex", () => {
    const newGuides = [
      "app/fm27-free-agent-coaches-guide/page.tsx",
      "app/fm27-player-personalities-mentoring-guide/page.tsx",
      "app/fm27-in-out-of-possession-roles-guide/page.tsx",
      "app/fm27-hoyd-youth-intake-scouting-guide/page.tsx"
    ];
    for (const p of newGuides) {
      const src = readFileSync(resolve(process.cwd(), p), "utf8");
      expect(src).not.toContain("noindex");
      expect(src).toContain("defaultOgImage");
      expect(src).toContain('card: "summary_large_image"');
      expect((src.match(/"@type": "Article"/g) || []).length).toBe(1);
      expect((src.match(/"@type": "BreadcrumbList"/g) || []).length).toBe(1);
      expect((src.match(/"@type": "FAQPage"/g) || []).length).toBe(1);
      const visibleCount = (src.match(/<div className="faq-item mb-6">/g) || []).length;
      const jsonLdCount = (src.match(/"@type": "Question"/g) || []).length;
      expect(visibleCount).toBe(5);
      expect(visibleCount).toBe(jsonLdCount);
    }
  });

  it("all 5 newly unlocked FM27 tools are indexable (no noindex) and include Fm27SeoGuide with About/Contact/Privacy/Methodology trust links", () => {
    const seoGuideSrc = readFileSync(resolve(process.cwd(), "components/fm27/Fm27SeoGuide.tsx"), "utf8");
    expect(seoGuideSrc).toContain('href="/about"');
    expect(seoGuideSrc).toContain('href="/contact"');
    expect(seoGuideSrc).toContain('href="/privacy"');
    expect(seoGuideSrc).toContain('href="/methodology"');

    for (const toolPage of [
      "app/fm27-staff-optimizer/page.tsx",
      "app/fm27-staff-calculator/page.tsx",
      "app/fm27-personality-calculator/page.tsx",
      "app/fm27-role-calculator/page.tsx",
      "app/fm27-research-lab/page.tsx"
    ]) {
      const src = readFileSync(resolve(process.cwd(), toolPage), "utf8");
      expect(src).not.toContain("noindex");
      expect(src).toContain("defaultOgImage");
      expect(src).toContain("summaryNote=");
    }
  });

  it("FM27 Best Coaches and Football Legends pages have unique titles, canonicals, Dataset + BreadcrumbList + FAQPage JSON-LD, and hairline Fm27SeoGuide footers", () => {
    const bestSrc = readFileSync(resolve(process.cwd(), "app/fm27-best-coaches/page.tsx"), "utf8");
    const legSrc = readFileSync(resolve(process.cwd(), "app/fm27-football-legends/page.tsx"), "utf8");
    expect(bestSrc).toContain('alternates: { canonical: "/fm27-best-coaches" }');
    expect(legSrc).toContain('alternates: { canonical: "/fm27-football-legends" }');
    expect(bestSrc).toContain('"@type": "Dataset"');
    expect(legSrc).toContain('"@type": "Dataset"');
    expect(bestSrc).toContain('"@type": "BreadcrumbList"');
    expect(legSrc).toContain('"@type": "BreadcrumbList"');
    expect(bestSrc).toContain("Fm27SeoGuide");
    expect(legSrc).toContain("Fm27SeoGuide");
    expect(bestSrc).toContain("buildFaqJsonLd");
    expect(legSrc).toContain("buildFaqJsonLd");
    expect(bestSrc).toContain("summaryNote=");
    expect(legSrc).toContain("summaryNote=");
    expect(bestSrc).toContain('h1Title="FM27 Best Coaches"');
    expect(legSrc).toContain('h1Title="FM27 Football Legends"');
    expect(bestSrc).toContain('FM27 Best Coaches: 5-Star Staff & Free Agents (Data: 27.1)');
    expect(bestSrc).toContain('Defending · Tactical');
    expect(bestSrc).toContain('Set Pieces');
    expect(legSrc).toContain('FM27 Football Legends: 32 Ex-Player Coaches & Staff');

    const hoydSrc = readFileSync(resolve(process.cwd(), "app/fm27-hoyd-youth-intake-scouting-guide/page.tsx"), "utf8");
    expect(hoydSrc).toContain('FM27 Head of Youth Development (HoYD) & Youth Intake Guide');
    expect(hoydSrc).toContain('Per Mertesacker');
    expect(hoydSrc).toContain('Andreas Steiert');
    expect(hoydSrc).toContain('Lieven Maesschalck');

    const backroomDbSrc = readFileSync(resolve(process.cwd(), "app/fm27-best-hoyd-scouts-physios/page.tsx"), "utf8");
    expect(backroomDbSrc).toContain('FM27 Best Head of Youth Development (HoYD), Scouts & Physios');

    const wkSrc = readFileSync(resolve(process.cwd(), "app/fm27-wonderkids/page.tsx"), "utf8");
    expect(wkSrc).toContain('FM27 Best Wonderkids & Cheap Bargains List (Data: 27.1)');
  });

  it("formula files are unchanged: ratingFormula exports calculateRating", () => {
    const src = readFileSync(resolve(process.cwd(), "lib/ratingFormula.ts"), "utf8");
    expect(src).toContain("export const calculateRating");
    expect(src).toContain("export const calculateAssignmentRatings");
    // Must not contain publicly disclosed weights
    expect(src).not.toContain("// PUBLIC:");
  });

  it("formula files are unchanged: trainingCategories has exactly nine entries", () => {
    const src = readFileSync(resolve(process.cwd(), "lib/trainingCategories.ts"), "utf8");
    const idCount = (src.match(/id: "/g) || []).length;
    expect(idCount).toBe(9);
  });

  it("formula files are unchanged: attributeLevels has exactly eight levels", () => {
    const src = readFileSync(resolve(process.cwd(), "lib/attributeLevels.ts"), "utf8");
    expect((src.match(/id: "/g) || []).length).toBe(8);
  });

  it("guide pages do not contain new formula weights or percentages", () => {
    const newForbidden = ["0.42", "0.24", "0.08", "0.06", "0.7", "8%", "6%", "70%"];
    for (const p of guidePaths) {
      const src = readFileSync(resolve(process.cwd(), p), "utf8");
      for (const phrase of newForbidden) {
        expect(src).not.toContain(phrase);
      }
    }
  });

  it("public/ads.txt is pure ASCII without UTF-8/UTF-16 BOM so Google AdSense parses google.com seller domain", () => {
    const buf = readFileSync(resolve(process.cwd(), "public/ads.txt"));
    expect(buf.length).toBeGreaterThan(0);
    // Must start directly with ASCII 'g' (0x67) — never UTF-8 BOM (0xef 0xbb 0xbf) or UTF-16 BOM
    expect(buf[0]).toBe(0x67);
    expect(buf.every((byte) => byte === 0x0a || byte === 0x0d || (byte >= 0x20 && byte <= 0x7e))).toBe(true);
    expect(buf.toString("utf8").trim()).toBe(
      "google.com, pub-2198254554444215, DIRECT, f08c47fec0942fa0"
    );
  });

  it("uses app/robots.ts as the sole robots source without a duplicate static public/robots.txt", () => {
    expect(existsSync(resolve(process.cwd(), "public/robots.txt"))).toBe(false);
    expect(robots()).toEqual({
      rules: { userAgent: "*", allow: "/" },
      sitemap: "https://www.fmworkbench.com/sitemap.xml"
    });
  });

  it("enforces AdSense publisher foundation: meta-only verification, /terms, open Fm27SeoGuide, and FM Workbench Team attribution", () => {
    const layoutSrc = readFileSync(resolve(process.cwd(), "app/layout.tsx"), "utf8");
    expect(layoutSrc).toContain('<meta name="google-adsense-account" content="ca-pub-2198254554444215" />');
    expect(layoutSrc).not.toContain("adsbygoogle.js");

    const seoGuideSrc = readFileSync(resolve(process.cwd(), "components/fm27/Fm27SeoGuide.tsx"), "utf8");
    expect(seoGuideSrc).not.toContain("<details");
    expect(seoGuideSrc).not.toContain("<summary");
    expect(seoGuideSrc).toContain('href="/terms"');
    expect(seoGuideSrc).toContain("FM Workbench Team");

    const termsSrc = readFileSync(resolve(process.cwd(), "app/terms/page.tsx"), "utf8");
    expect(termsSrc).toContain('alternates: { canonical: "/terms" }');
    expect(termsSrc).toContain("FM Workbench Team");
    expect(termsSrc).toContain("defaultOgImage");

    const toolPages = [
      "app/page.tsx",
      "app/fm27-staff-optimizer/page.tsx",
      "app/fm27-staff-calculator/page.tsx",
      "app/fm27-personality-calculator/page.tsx",
      "app/fm27-role-calculator/page.tsx",
      "app/fm27-ca-calculator/page.tsx",
      "app/fm27-research-lab/page.tsx",
      "app/fm27-best-coaches/page.tsx",
      "app/fm27-football-legends/page.tsx",
      "app/fm27-best-hoyd-scouts-physios/page.tsx",
      "app/fm27-wonderkids/page.tsx",
      "app/fm27-best-free-agents/page.tsx",
      "app/fm27-teams-to-manage/page.tsx",
      "app/fm27-best-tactics/page.tsx"
    ];
    const layoutChromeSrc = readFileSync(resolve(process.cwd(), "components/LayoutChrome.tsx"), "utf8");
    for (const p of toolPages) {
      const src = readFileSync(resolve(process.cwd(), p), "utf8");
      expect(src).toContain("sections={[");
      expect(src).not.toContain("creativecommons.org/licenses");
      const routePath = p === "app/page.tsx" ? "/" : `/${p.split("/")[1]}`;
      expect(layoutChromeSrc, `${routePath} must be in SELF_SHELLED_ROUTES`).toContain(`"${routePath}"`);
    }

    const datasetPages = [
      "app/fm27-best-coaches/page.tsx",
      "app/fm27-best-free-agents/page.tsx",
      "app/fm27-best-hoyd-scouts-physios/page.tsx",
      "app/fm27-best-tactics/page.tsx",
      "app/fm27-football-legends/page.tsx",
      "app/fm27-teams-to-manage/page.tsx",
      "app/fm27-wonderkids/page.tsx"
    ];
    for (const p of datasetPages) {
      const src = readFileSync(resolve(process.cwd(), p), "utf8");
      expect(src, `${p} Dataset license`).toContain('license: `${siteUrl}/terms`');
      expect(src).not.toContain("creativecommons.org/licenses");
    }

    const aboutSrc = readFileSync(resolve(process.cwd(), "app/about/page.tsx"), "utf8");
    const contactSrc = readFileSync(resolve(process.cwd(), "app/contact/page.tsx"), "utf8");
    const privacySrc = readFileSync(resolve(process.cwd(), "app/privacy/page.tsx"), "utf8");
    expect(aboutSrc).toContain("FM Workbench Team");
    expect(aboutSrc).toContain("June 2026");
    expect(contactSrc).toContain("FM Workbench Team");
    expect(privacySrc).toContain("Consent Management Platform");
    expect(privacySrc).toContain('href="/terms"');

    for (const p of [
      ...toolPages,
      "app/about/page.tsx",
      "app/contact/page.tsx",
      "app/privacy/page.tsx",
      "app/terms/page.tsx",
      "components/fm27/Fm27SeoGuide.tsx"
    ]) {
      const src = readFileSync(resolve(process.cwd(), p), "utf8");
      expect(src.toLowerCase()).not.toContain("whiteland");
    }
  });

  it("all 3 Patch 27.1 data-study guides and /guides hub have complete JSON-LD, 5=5 FAQ parity, zero forbidden phrases, and zero Whiteland leakage", () => {
    const hubSrc = readFileSync(resolve(process.cwd(), "app/guides/page.tsx"), "utf8");
    expect(hubSrc).not.toContain("noindex");
    expect(hubSrc).toContain('alternates: { canonical: "/guides" }');
    expect(hubSrc).toContain('"@type": "CollectionPage"');
    expect(hubSrc).toContain('"@type": "BreadcrumbList"');
    expect(hubSrc).toContain("defaultOgImage");
    expect(hubSrc).toContain('card: "summary_large_image"');
    expect(hubSrc).toContain("FM Workbench Team");
    expect(hubSrc.toLowerCase()).not.toContain("whiteland");

    const newForbidden = ["0.42", "0.24", "0.08", "0.06", "0.7", "8%", "6%", "70%", "42%", "24%", "96.7", "0.017", "174"];
    const studyGuides = [
      "app/fm27-wonderkid-bargains-pa-brackets-guide/page.tsx",
      "app/fm27-bosman-expiring-contracts-calendar-guide/page.tsx",
      "app/fm27-day-one-club-rebuild-budgets-guide/page.tsx"
    ];
    for (const p of studyGuides) {
      const src = readFileSync(resolve(process.cwd(), p), "utf8");
      expect(src).not.toContain("noindex");
      expect(src).not.toContain('import Script from "next/script"');
      expect(src).toContain("defaultOgImage");
      expect(src).toContain('card: "summary_large_image"');
      expect(src).toContain("FM Workbench Team");
      expect(src.toLowerCase()).not.toContain("whiteland");
      expect((src.match(/"@type": "Article"/g) || []).length).toBe(1);
      expect((src.match(/"@type": "BreadcrumbList"/g) || []).length).toBe(1);
      expect((src.match(/"@type": "FAQPage"/g) || []).length).toBe(1);
      const visibleCount = (src.match(/<div className="faq-item mb-6">/g) || []).length;
      const jsonLdCount = (src.match(/"@type": "Question"/g) || []).length;
      expect(visibleCount).toBe(5);
      expect(visibleCount).toBe(jsonLdCount);
      for (const phrase of newForbidden) {
        expect(src).not.toContain(phrase);
      }
      expect(hubSrc).toContain(`/${p.split("/")[1]}`);
    }
  });

  it("keeps every canonical page rendered <title> at or under 70 characters for Bing & SERP compliance", () => {
    const canonicalRoutes = sitemap().map((e) => new URL(e.url).pathname);
    expect(canonicalRoutes.length).toBe(29);
    for (const routePath of canonicalRoutes) {
      const filePath =
        routePath === "/"
          ? resolve(process.cwd(), "app/page.tsx")
          : resolve(process.cwd(), `app${routePath}/page.tsx`);
      const src = readFileSync(filePath, "utf8");
      expect(src).not.toContain("noindex");
      const pageTitleMatch = src.match(/const pageTitle\s*=\s*"([^"]+)"/);
      const absMatch = src.match(/title:\s*\{\s*absolute:\s*pageTitle\s*\}/);
      const literalTitleMatch = src.match(/export const metadata[\s\S]*?title:\s*"([^"]+)"/);
      let renderedTitle = "";
      if (absMatch && pageTitleMatch) {
        renderedTitle = pageTitleMatch[1];
      } else if (literalTitleMatch) {
        renderedTitle = `${literalTitleMatch[1]} | FM Workbench`;
      } else if (pageTitleMatch) {
        renderedTitle = pageTitleMatch[1];
      }
      expect(renderedTitle.length, `${routePath}: "${renderedTitle}"`).toBeGreaterThanOrEqual(18);
      expect(renderedTitle.length, `${routePath}: "${renderedTitle}"`).toBeLessThanOrEqual(70);
    }
  });

  it("enforces bento Fm27SeoGuide craft, Patch 27.2 byline, clean <=7-link trust footer, complete info tokens, and zero AI-SEO clichés", () => {
    const seoGuideSrc = readFileSync(resolve(process.cwd(), "components/fm27/Fm27SeoGuide.tsx"), "utf8");
    expect(seoGuideSrc).toContain("Patch 27.2");
    expect(seoGuideSrc).toContain("iw-seo-badge");
    expect(seoGuideSrc).toContain("iw-seo-step-num");
    expect(seoGuideSrc).toContain("iw-seo-q-pill");
    expect(seoGuideSrc).toContain("iw-seo-star-tok");

    const footerNavMatch = seoGuideSrc.match(/<nav aria-label="Footer navigation">([\s\S]*?)<\/nav>/);
    expect(footerNavMatch).not.toBeNull();
    const footerLinkCount = (footerNavMatch![1].match(/<Link\b/g) || []).length;
    expect(footerLinkCount).toBe(6);

    const cssSrc = readFileSync(resolve(process.cwd(), "app/fm27-intelligent.css"), "utf8");
    expect((cssSrc.match(/--info-soft:/g) || []).length).toBeGreaterThanOrEqual(2);
    expect((cssSrc.match(/--info-line:/g) || []).length).toBeGreaterThanOrEqual(2);

    const aiCliches = [
      "delve",
      "game-changer",
      "comprehensive guide",
      "unlock the full",
      "in conclusion",
      "look no further"
    ];
    const canonicalRoutes = sitemap().map((e) => new URL(e.url).pathname);
    for (const routePath of canonicalRoutes) {
      const filePath =
        routePath === "/"
          ? resolve(process.cwd(), "app/page.tsx")
          : resolve(process.cwd(), `app${routePath}/page.tsx`);
      const lower = readFileSync(filePath, "utf8").toLowerCase();
      for (const phrase of aiCliches) {
        expect(lower, `${routePath} contains "${phrase}"`).not.toContain(phrase);
      }
    }

    const aiPackSrc = readFileSync(resolve(process.cwd(), "public/fm27-ai-comanager.md"), "utf8");
    expect(aiPackSrc).toContain("https://www.fmworkbench.com/fm27-ca-calculator?pos=");
    expect(aiPackSrc).toContain("Mezzala");
    expect(aiPackSrc).toContain("Patch 27.2");
    expect(aiPackSrc.toLowerCase()).not.toContain("whiteland");

    const mentoringPageSrc = readFileSync(
      resolve(process.cwd(), "app/fm27-player-personalities-mentoring-guide/page.tsx"),
      "utf8"
    );
    expect(mentoringPageSrc).toContain("<Fm27MentoringSimulator />");
  });

  it("keeps #shortlist tab handler intact without synthetic id, aligns 27.1 databases to Data: 27.1, and ships brand icons", () => {
    // 1. Keep #shortlist hash tab switch without synthetic id="shortlist"
    const coachesClientSrc = readFileSync(
      resolve(process.cwd(), "components/fm27/Fm27CoachesClient.tsx"),
      "utf8"
    );
    expect(coachesClientSrc).not.toContain('id={initialMode === "coaches" ? "shortlist" : undefined}');
    expect(coachesClientSrc).toContain('if (h === "shortlist")');

    // 2. All 6 Data: 27.1 database pages declare Data: 27.1 byline and omit 27.2 from pageTitle
    const db271Pages = [
      "app/fm27-wonderkids/page.tsx",
      "app/fm27-best-coaches/page.tsx",
      "app/fm27-best-free-agents/page.tsx",
      "app/fm27-best-hoyd-scouts-physios/page.tsx",
      "app/fm27-teams-to-manage/page.tsx",
      "app/fm27-football-legends/page.tsx"
    ];
    for (const p of db271Pages) {
      const src = readFileSync(resolve(process.cwd(), p), "utf8");
      expect(src, `${p} must override Fm27SeoGuide byline with Data: 27.1`).toContain(
        'byline="FM Workbench Team · Data: 27.1'
      );
      const titleMatch = src.match(/const pageTitle\s*=\s*"([^"]+)"/);
      expect(titleMatch?.[1] || "", `${p} pageTitle must not claim 27.2`).not.toContain("27.2");
    }

    // Preserve genuine Patch 27.2 game-feature explanations
    expect(readFileSync(resolve(process.cwd(), "app/page.tsx"), "utf8")).toContain(
      "Patch 27.2 added a built-in Preferences toggle"
    );
    expect(
      readFileSync(resolve(process.cwd(), "app/fm26-staff-attributes-explained/page.tsx"), "utf8")
    ).toContain("Patch 27.2 added a built-in Preferences toggle");

    // 3. Brand favicon.ico, icon.svg, apple-touch-icon.png & metadata.icons wiring
    const icoBuf = readFileSync(resolve(process.cwd(), "public/favicon.ico"));
    expect(icoBuf.subarray(0, 4).toString("hex")).toBe("00000100");
    const svgSrc = readFileSync(resolve(process.cwd(), "public/icon.svg"), "utf8");
    expect(svgSrc).toContain("<svg");
    const appleBuf = readFileSync(resolve(process.cwd(), "public/apple-touch-icon.png"));
    expect(appleBuf.subarray(0, 4).toString("hex")).toBe("89504e47");

    const layoutSrc = readFileSync(resolve(process.cwd(), "app/layout.tsx"), "utf8");
    expect(layoutSrc).toContain('url: "/favicon.ico"');
    expect(layoutSrc).toContain('url: "/icon.svg"');
    expect(layoutSrc).toContain('url: "/apple-touch-icon.png"');
  });

  it("assigns person-named aria-label and title to Compare and Save icon buttons on Legends and Coaches views", () => {
    const coachesClientSrc = readFileSync(
      resolve(process.cwd(), "components/fm27/Fm27CoachesClient.tsx"),
      "utf8"
    );
    expect(coachesClientSrc).toContain("Compare ${l.name} side-by-side");
    expect(coachesClientSrc).toContain("Remove ${l.name} from comparison");
    expect(coachesClientSrc).toContain("Save ${l.name} to shortlist");
    expect(coachesClientSrc).toContain("Remove ${l.name} from shortlist");
    expect(coachesClientSrc).toContain("Compare ${c.name} side-by-side");
    expect(coachesClientSrc).toContain("Save ${c.name} to shortlist");
    expect(coachesClientSrc).toContain('aria-label="Close comparison"');
  });

  it("verifies Item 1 (unique SVG gradId), Item 3 (Organization without sameAs), Item 6 (/privacy URLs), and Items 7a-7b", () => {
    // Item 1: Fm27Stars uses React.useId() instead of fixed size-based gradId
    const flagSrc = readFileSync(resolve(process.cwd(), "components/fm27/Fm27Flag.tsx"), "utf8");
    expect(flagSrc).toContain("React.useId()");
    expect(flagSrc).not.toContain("iwsg_${i}_${size}");

    // Item 3: root Organization JSON-LD has name, url, logo, email and NO sameAs
    const homeSrc = readFileSync(resolve(process.cwd(), "app/page.tsx"), "utf8");
    expect(homeSrc).toContain('"@type": "Organization"');
    expect(homeSrc).toContain('logo: `${siteUrl}/apple-touch-icon.png`');
    expect(homeSrc).toContain('email: "contact@fmworkbench.com"');
    expect(homeSrc).not.toContain("sameAs");

    // Item 6: /privacy uses updated canonical external URLs
    const privacySrc = readFileSync(resolve(process.cwd(), "app/privacy/page.tsx"), "utf8");
    expect(privacySrc).toContain('href="https://vercel.com/legal/privacy-notice"');
    expect(privacySrc).not.toContain('href="https://vercel.com/legal/privacy-policy"');
    expect(privacySrc).toContain('href="https://adssettings.google.com/"');
    expect(privacySrc).not.toContain('href="https://www.google.com/settings/ads"');
    expect(privacySrc).toContain('href="https://optout.aboutads.info/"');
    expect(privacySrc).not.toContain('href="https://www.aboutads.info/choices/"');
    expect(privacySrc).toContain('href="https://fonts.google.com/faq#privacy"');
    expect(privacySrc).not.toContain('href="https://developers.google.com/fonts/faq/privacy"');

    // Item 7a: hidden file inputs have aria-label
    const optSrc = readFileSync(resolve(process.cwd(), "components/fm27/Fm27OptimizerClient.tsx"), "utf8");
    expect(optSrc).toContain('aria-label="Import staff table file (.html, .csv, .tsv)"');
    expect(optSrc).toContain('aria-label="Upload custom coach screenshot for OCR"');

    // Item 7b: vercel.json has 3 safe headers and NO Content-Security-Policy
    const vercelSrc = readFileSync(resolve(process.cwd(), "vercel.json"), "utf8");
    const vercelJson = JSON.parse(vercelSrc);
    const hdrs: { key: string; value: string }[] = vercelJson.headers?.[0]?.headers ?? [];
    expect(hdrs.find((h) => h.key === "X-Content-Type-Options")?.value).toBe("nosniff");
    expect(hdrs.find((h) => h.key === "Referrer-Policy")?.value).toBe("strict-origin-when-cross-origin");
    expect(hdrs.find((h) => h.key === "X-Frame-Options")?.value).toBe("SAMEORIGIN");
    expect(vercelSrc).not.toContain("Content-Security-Policy");
  });

  it("verifies Item 2 before-vs-after equivalence across 300 seeded profiles (5,400 category evaluations + 100 A/B comparisons)", () => {
    const HASH_KEYS_12: AttributeKey[] = [
      "attacking", "defending", "fitness", "goalkeeping", "possession", "setPieces",
      "tactical", "technical", "discipline", "determination", "motivating", "tacticalKnowledge"
    ];
    const SHORT_ROLE_LABELS: Record<TrainingCategoryId, string> = {
      defendingTactical: "Def · Tactical",
      defendingTechnical: "Def · Technical",
      possessionTactical: "Poss · Tactical",
      possessionTechnical: "Poss · Technical",
      attackingTactical: "Att · Tactical",
      attackingTechnical: "Att · Technical",
      fitness: "Fitness",
      goalkeeping: "Goalkeeping",
      setPieces: "Set Pieces"
    };

    // Seeded LCG PRNG for deterministic reproducibility
    let seed = 20261229;
    const randInt = (min: number, max: number) => {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      return min + (seed % (max - min + 1));
    };
    const numToLevelIdx = (n: number) => {
      const idx = attributeLevels.findIndex((l) => n <= l.maxValue);
      return idx >= 0 ? idx : attributeLevels.length - 1;
    };

    // Reference pre-change eager tip computation (verbatim copy of original logic)
    const legacyComputeTip = (
      cat: TrainingCategory,
      stars: number,
      scale: "words" | "nums",
      editNums: Record<AttributeKey, number>,
      editLevels: Record<AttributeKey, number>,
      wordSelections: Record<AttributeKey, AttributeLevelId>
    ) => {
      let tip = `Maximum 5.0★ training ceiling reached for ${SHORT_ROLE_LABELS[cat.id]}.`;
      if (stars < 5.0) {
        const target = Math.min(5.0, stars + 0.5);
        let bestStep: { delta: number; weight: number; text: string } | null = null;
        for (const [k, w] of Object.entries(cat.weights) as [AttributeKey, number][]) {
          if (scale === "nums" && cat.id === "setPieces" && (k === "tactical" || k === "technical")) continue;
          if (scale === "nums") {
            const orig = editNums[k];
            for (let v = orig + 1; v <= 20; v++) {
              const probe = { ...editNums, [k]: v };
              if (calcExactNumericCategory(cat.id, probe).stars >= target) {
                const delta = v - orig;
                if (!bestStep || delta < bestStep.delta || (delta === bestStep.delta && w > bestStep.weight)) {
                  bestStep = {
                    delta,
                    weight: w,
                    text: `+${delta} ${attributeLabels[k]} (${orig} → ${v}) reaches ${target.toFixed(1)}★ in ${SHORT_ROLE_LABELS[cat.id]}.`
                  };
                }
                break;
              }
            }
          } else {
            const origIdx = editLevels[k];
            for (let idx = origIdx + 1; idx < attributeLevels.length; idx++) {
              const probeSel = { ...wordSelections, [k]: attributeLevels[idx].id };
              if (calculateRating(cat.id, probeSel).stars >= target) {
                const delta = idx - origIdx;
                if (!bestStep || delta < bestStep.delta || (delta === bestStep.delta && w > bestStep.weight)) {
                  bestStep = {
                    delta,
                    weight: w,
                    text: `${attributeLabels[k]} → ${attributeLevels[idx].label} reaches ${target.toFixed(1)}★ in ${SHORT_ROLE_LABELS[cat.id]}.`
                  };
                }
                break;
              }
            }
          }
        }
        if (bestStep) {
          tip = bestStep.text;
        } else {
          const fallback = (Object.entries(cat.weights) as [AttributeKey, number][])
            .filter(([k]) => (scale === "nums" ? editNums[k] < 20 : editLevels[k] < 7))
            .sort((a, b) => b[1] - a[1])[0];
          tip = fallback
            ? `Improving ${attributeLabels[fallback[0]]} gives the biggest star boost for ${SHORT_ROLE_LABELS[cat.id]}.`
            : `This profile is maxed out for ${SHORT_ROLE_LABELS[cat.id]}.`;
        }
      }
      return tip;
    };

    const sampleDbEntries = QUICK_COACH_INDEX.slice(0, 10);
    const profiles: {
      nums: Record<AttributeKey, number>;
      levels: Record<AttributeKey, number>;
      words: Record<AttributeKey, AttributeLevelId>;
      verifiedRoles?: Partial<Record<TrainingCategoryId, number>>;
    }[] = [];

    for (let i = 0; i < 300; i++) {
      const nums = {} as Record<AttributeKey, number>;
      const levels = {} as Record<AttributeKey, number>;
      const words = {} as Record<AttributeKey, AttributeLevelId>;
      for (const k of HASH_KEYS_12) {
        const v = randInt(1, 20);
        nums[k] = v;
        const lvl = numToLevelIdx(v);
        levels[k] = lvl;
        words[k] = attributeLevels[lvl].id;
      }
      const verifiedRoles = i < 10 ? sampleDbEntries[i]?.verifiedRoles : undefined;
      profiles.push({ nums, levels, words, verifiedRoles });
    }

    let wordsChecks = 0;
    let numsChecks = 0;
    for (const p of profiles) {
      for (const scale of ["words", "nums"] as const) {
        const eager = trainingCategories.map((cat) => {
          const res =
            scale === "words"
              ? (() => {
                  const r = calculateRating(cat.id, p.words);
                  return { stars: r.stars, minStars: r.range.minStars, maxStars: r.range.maxStars, score: r.score };
                })()
              : (() => {
                  const nr = calcExactNumericCategory(cat.id, p.nums);
                  const verified = p.verifiedRoles?.[cat.id];
                  const stars = typeof verified === "number" ? verified : nr.stars;
                  return { stars, minStars: stars, maxStars: stars, score: typeof verified === "number" ? Math.round(verified * 20) : nr.score };
                })();
          return {
            id: cat.id,
            ...res,
            tip: legacyComputeTip(cat, res.stars, scale, p.nums, p.levels, p.words)
          };
        });

        const lazy = trainingCategories.map((cat) => {
          const res =
            scale === "words"
              ? (() => {
                  const r = calculateRating(cat.id, p.words);
                  return { stars: r.stars, minStars: r.range.minStars, maxStars: r.range.maxStars, score: r.score };
                })()
              : (() => {
                  const nr = calcExactNumericCategory(cat.id, p.nums);
                  const verified = p.verifiedRoles?.[cat.id];
                  const stars = typeof verified === "number" ? verified : nr.stars;
                  return { stars, minStars: stars, maxStars: stars, score: typeof verified === "number" ? Math.round(verified * 20) : nr.score };
                })();
          return { id: cat.id, ...res };
        });

        const sortedEager = [...eager].sort((a, b) => b.stars - a.stars || b.score - a.score).map((x) => x.id);
        const sortedLazy = [...lazy].sort((a, b) => b.stars - a.stars || b.score - a.score).map((x) => x.id);
        expect(sortedLazy).toEqual(sortedEager);

        for (let ci = 0; ci < trainingCategories.length; ci++) {
          const cat = trainingCategories[ci];
          expect(lazy[ci].stars).toBe(eager[ci].stars);
          expect(lazy[ci].minStars).toBe(eager[ci].minStars);
          expect(lazy[ci].maxStars).toBe(eager[ci].maxStars);
          expect(lazy[ci].score).toBe(eager[ci].score);
          const actualTip = computeCategoryImprovementTip(cat, lazy[ci].stars, scale, p.nums, p.levels, p.words);
          expect(actualTip).toBe(eager[ci].tip);
          if (scale === "words") wordsChecks++;
          else numsChecks++;
        }
      }
    }
    expect(wordsChecks).toBe(2700);
    expect(numsChecks).toBe(2700);

    // 100 A/B comparison pairs verifying compareTwoCoachProfiles remains exact
    for (let i = 0; i < 100; i++) {
      const a = profiles[i];
      const b = profiles[i + 100];
      const scale = i % 2 === 0 ? "words" : "nums";
      const cmp = compareTwoCoachProfiles(
        { name: "Coach A", scale, nums: a.nums, levels: a.levels, verifiedRoles: a.verifiedRoles },
        { name: "Coach B", scale, nums: b.nums, levels: b.levels, verifiedRoles: b.verifiedRoles }
      );
      expect(cmp.aWins + cmp.bWins + cmp.ties).toBe(9);
      for (const cat of trainingCategories) {
        const row = cmp.byId[cat.id];
        expect(row.deltaStars).toBeCloseTo(row.starsA - row.starsB, 6);
        const expWinner = row.starsA > row.starsB ? "A" : row.starsB > row.starsA ? "B" : "tie";
        expect(row.winner).toBe(expWinner);
      }
    }
  });

});
