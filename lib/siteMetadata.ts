export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ??
  "https://www.fmworkbench.com";

export const siteName = "FM Workbench";
export const defaultDescription =
  "Estimate Football Manager 2027 and FM26 coach star ratings across all 9 training assignments and scout 321 elite coaches & 32 signable football legends.";

export const defaultOgImage = {
  url: "/og-image.png",
  width: 1200,
  height: 630,
  alt: "FM Workbench — FM27 & FM26 Coach Star Rating Calculator & Verified Staff Database"
};
