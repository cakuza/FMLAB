import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/siteMetadata";

const routes = [
  { path: "",                                            changeFrequency: "weekly",  priority: 1.0, lastModified: "2026-12-26" },
  { path: "/fm27-best-coaches",                          changeFrequency: "weekly",  priority: 0.9, lastModified: "2026-12-18" },
  { path: "/fm27-best-hoyd-scouts-physios",              changeFrequency: "weekly",  priority: 0.9, lastModified: "2026-12-18" },
  { path: "/fm27-football-legends",                      changeFrequency: "weekly",  priority: 0.9, lastModified: "2026-12-18" },
  { path: "/fm27-wonderkids",                            changeFrequency: "weekly",  priority: 0.9, lastModified: "2026-12-26" },
  { path: "/fm27-best-free-agents",                      changeFrequency: "weekly",  priority: 0.9, lastModified: "2026-12-18" },
  { path: "/fm27-teams-to-manage",                       changeFrequency: "weekly",  priority: 0.9, lastModified: "2026-12-26" },
  { path: "/fm27-best-tactics",                          changeFrequency: "weekly",  priority: 0.9, lastModified: "2026-12-26" },
  { path: "/fm27-staff-optimizer",                       changeFrequency: "weekly",  priority: 0.9, lastModified: "2026-12-26" },
  { path: "/fm27-staff-calculator",                      changeFrequency: "weekly",  priority: 0.9, lastModified: "2026-12-26" },
  { path: "/fm27-personality-calculator",                changeFrequency: "weekly",  priority: 0.9, lastModified: "2026-12-26" },
  { path: "/fm27-role-calculator",                       changeFrequency: "weekly",  priority: 0.9, lastModified: "2026-12-26" },
  { path: "/fm27-ca-calculator",                         changeFrequency: "weekly",  priority: 0.9, lastModified: "2026-12-26" },
  { path: "/fm27-research-lab",                          changeFrequency: "monthly", priority: 0.85, lastModified: "2026-12-26" },
  { path: "/guides",                                     changeFrequency: "weekly",  priority: 0.88, lastModified: "2026-12-26" },
  { path: "/fm27-wonderkid-bargains-pa-brackets-guide",  changeFrequency: "monthly", priority: 0.85, lastModified: "2026-12-18" },
  { path: "/fm27-bosman-expiring-contracts-calendar-guide", changeFrequency: "monthly", priority: 0.85, lastModified: "2026-12-18" },
  { path: "/fm27-day-one-club-rebuild-budgets-guide",    changeFrequency: "monthly", priority: 0.85, lastModified: "2026-12-18" },
  { path: "/fm27-free-agent-coaches-guide",              changeFrequency: "monthly", priority: 0.85, lastModified: "2026-12-09" },
  { path: "/fm27-player-personalities-mentoring-guide",  changeFrequency: "monthly", priority: 0.85, lastModified: "2026-12-26" },
  { path: "/fm27-in-out-of-possession-roles-guide",      changeFrequency: "monthly", priority: 0.85, lastModified: "2026-12-09" },
  { path: "/fm27-hoyd-youth-intake-scouting-guide",      changeFrequency: "monthly", priority: 0.85, lastModified: "2026-12-11" },
  { path: "/fm26-staff-attributes-explained",            changeFrequency: "monthly", priority: 0.8, lastModified: "2026-12-26" },
  { path: "/fm26-coach-star-ratings-guide",              changeFrequency: "monthly", priority: 0.8, lastModified: "2026-12-26" },
  { path: "/methodology",                                changeFrequency: "monthly", priority: 0.8, lastModified: "2026-11-29" },
  { path: "/about",                                      changeFrequency: "monthly", priority: 0.7, lastModified: "2026-12-26" },
  { path: "/contact",                                    changeFrequency: "yearly",  priority: 0.4, lastModified: "2026-12-18" },
  { path: "/privacy",                                    changeFrequency: "yearly",  priority: 0.3, lastModified: "2026-12-18" },
  { path: "/terms",                                      changeFrequency: "yearly",  priority: 0.3, lastModified: "2026-12-18" }
] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  return routes.map((route) => ({
    url: `${siteUrl}${route.path}`,
    lastModified: new Date(route.lastModified),
    changeFrequency: route.changeFrequency,
    priority: route.priority
  }));
}
