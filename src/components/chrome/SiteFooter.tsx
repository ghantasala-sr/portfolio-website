import Link from "next/link";
import { profile } from "@/content/profile";
import { resumeLink } from "@/lib/resume";

// The address itself appears once in this section, as the primary link. It
// used to be printed three times (the link, an "Email" row repeating it, and
// a résumé row that was another mailto), which read as padding.
const elsewhere = [
  { label: "GitHub", href: profile.links.github, value: "ghantasala-sr" },
  { label: "LinkedIn", href: profile.links.linkedin, value: "in/srithik" },
] as const;

export function SiteFooter() {
  const resume = resumeLink();
  return (
    <footer id="contact" className="relative z-10 mt-10 rule-t">
      <div className="shell pt-12 pb-12">
        <div className="grid gap-12 md:grid-cols-[1.4fr_1fr]">
          <div>
            <p className="label mb-6">Contact</p>
            <h2 className="mb-6 max-w-[24ch] text-d3">
              Currently looking for my next role.
            </h2>
            <p className="prose-measure mb-8 text-[0.9375rem] text-text-dim">
              {profile.location} · {profile.relocation}. The fastest way to
              reach me is email, and I read everything.
            </p>
            <a
              href={`mailto:${profile.email}`}
              className="group inline-flex items-center gap-3 border-b pb-1 text-lg transition-colors"
              style={{ borderColor: "var(--accent)" }}
            >
              <span>{profile.email}</span>
              <span
                aria-hidden="true"
                className="transition-transform duration-300 group-hover:translate-x-1"
                style={{ color: "var(--accent)" }}
              >
                →
              </span>
            </a>
            <div className="mt-8">
              <a
                href={resume.href}
                {...(resume.download
                  ? { download: "Srinivasa-Rithik-Ghantasala-Resume.pdf" }
                  : {})}
                className="inline-flex h-11 items-center gap-2 px-5 font-medium transition-opacity hover:opacity-90"
                style={{ background: "var(--accent)", color: "var(--bg)" }}
              >
                {resume.label}
                <span aria-hidden="true">{resume.download ? "↓" : "→"}</span>
              </a>
            </div>
          </div>

          <div>
            <p className="label mb-6">Elsewhere</p>
            <ul className="space-y-0">
              {elsewhere.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="group flex items-baseline justify-between gap-4 border-b border-line py-3 transition-colors hover:border-line-strong"
                  >
                    <span className="label transition-colors group-hover:text-text">
                      {link.label}
                    </span>
                    <span className="font-mono text-[0.8125rem] text-text-dim transition-colors group-hover:text-text">
                      {link.value}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="label">
            © {new Date().getFullYear()} {profile.name}
          </p>
          <p className="label">
            Built with Next.js, three.js and GSAP ·{" "}
            <Link href="/work" className="transition-colors hover:text-text">
              See the work
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
