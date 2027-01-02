import type { Metadata } from "next";
import Link from "next/link";
import { defaultOgImage, siteUrl } from "@/lib/siteMetadata";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with FM Workbench — feedback, bug reports, or questions about the FM27 and FM26 coaching and scouting tools.",
  alternates: { canonical: "/contact" },
  openGraph: {
    type: "website",
    url: `${siteUrl}/contact`,
    title: "Contact | FM Workbench",
    description: "Get in touch with FM Workbench — feedback, bug reports, and questions.",
    images: [defaultOgImage]
  },
  twitter: {
    card: "summary_large_image",
    title: "Contact | FM Workbench",
    description: "Get in touch with FM Workbench — feedback, bug reports, and questions.",
    images: [defaultOgImage.url]
  }
};

// Update this constant before deploy
const CONTACT_EMAIL = "contact@fmworkbench.com";

export default function ContactPage() {
  return (
    <div className="content-page">
      <div className="content-body">
        <h1>Contact</h1>
        <p className="content-sub">Feedback, bug reports, and questions</p>

        <h2>Get in touch</h2>
        <p>
          FM Workbench is built and maintained independently by the{" "}
          <strong>FM Workbench Team</strong>. If you have spotted a bug, found a rating
          or player profile that looks out of date after a patch, or want to suggest an
          FM27 tool improvement, reach us directly by email:
        </p>
        <p>
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
        </p>
        <p>
          We review incoming reports regularly as part of ongoing Football Manager 27
          (Patch 27.2 mechanics; Data: 27.1 directories) maintenance. You can read how we verify tools and update logs on our{" "}
          <Link href="/about">About page</Link>.
        </p>

        <h2>Bug reports</h2>
        <p>
          If the calculator produces a star rating that does not match your
          in-game value, it helps to include:
        </p>
        <ul>
          <li>The attribute word levels you entered</li>
          <li>The assignment you were checking</li>
          <li>The in-game star rating or attribute screen you saw in FM27 or FM26</li>
          <li>The Football Manager version or patch number if known</li>
        </ul>
        <p>
          Results can differ slightly from in-game values due to coach workload,
          squad size, or attributes sitting at the edge of their word band.
          See the <Link href="/methodology">Methodology page</Link> for more
          detail on known accuracy limits.
        </p>

        <h2>Data: 27.1 Database Corrections</h2>
        <p>
          Player contracts, club budgets, staff roles, and free-agent availability shift
          after official Football Manager updates and transfers. When flagging an entry in
          our coaches, legends, wonderkids, free-agent, or club save directories, please
          mention the person or club name, the FM27 page URL, and what your active game
          database displays (for example, club transfer fee, wage demand, or retirement
          notice).
        </p>

        <h2>General &amp; Editorial Inquiries</h2>
        <p>
          Questions about calculator calibration, site policies, citation permissions for
          content creators, or accessibility feedback are also welcome at{" "}
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. Please review our{" "}
          <Link href="/terms">Terms of Use</Link> and{" "}
          <Link href="/privacy">Privacy Policy</Link> before emailing about reuse or
          privacy topics.
        </p>
        <p>
          If you are reporting a dual-phase role mismatch or an unexpected hidden
          attribute range inside the Personality Decoder, attach the exact role name,
          formation shape, Personality label, and Media Handling Style shown on the
          player profile so the FM Workbench Team can reproduce it cleanly inside
          Football Manager 27 (Patch 27.2) and note any verified update on our{" "}
          <Link href="/about">release log</Link>.
        </p>

        <h2>Disclaimer</h2>
        <p>
          FM Workbench is an unofficial fan-made tool and is not affiliated with
          Sports Interactive, SEGA, or Football Manager. We cannot assist with
          in-game technical issues or official Football Manager support — please
          use the{" "}
          <a href="https://community.sigames.com" target="_blank" rel="noopener noreferrer">
            Sports Interactive community forums
          </a>{" "}
          for those.
        </p>

        <Link href="/" className="content-back-link">← Back to the calculator</Link>
      </div>
    </div>
  );
}
