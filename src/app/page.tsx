import Link from "next/link";
import { Hero } from "@/components/hero/Hero";
import { StatStrip } from "@/components/home/StatStrip";
import { ExperienceStrip } from "@/components/home/ExperienceStrip";
import { SkillsGrid } from "@/components/home/SkillsGrid";
import { Credentials } from "@/components/home/Credentials";
import { Principles } from "@/components/home/Principles";
import { NowSection } from "@/components/home/NowSection";
import { SectionHead } from "@/components/ui/SectionHead";
import { Reveal } from "@/components/ui/Reveal";
import { ShowcaseCard } from "@/components/work/ShowcaseCard";
import { getProject, projects } from "@/content/projects";
import { projectCount, spellOutLower } from "@/content/counts";
import { profile } from "@/content/profile";
import { resumeLink } from "@/lib/resume";

/**
 * The six on the home page, chosen for the strongest measured outcome rather
 * than for size: a leak count driven to zero (Gatekeeper), a recovery time
 * against its target (Enclave), a significance test and a calibrated recall
 * (VoiceDesk), a 190x mount (AdSight), a replay with no duplicates
 * (ShopLite), and a judge validated against human labels (Lincoln). Everything
 * else is one click away on /work, and every case study still exists.
 */
const SHOWCASE = [
  "shoplite",
  "gatekeeper",
  "gatekeeper-enclave",
  "voicedesk",
  "adsight",
  "lincoln-judge-evals",
] as const;
const showcase = SHOWCASE.map((slug) => {
  const p = getProject(slug);
  if (!p) throw new Error(`Showcase project missing: ${slug}`);
  return p;
});

export default function Home() {
  const resume = resumeLink();
  return (
    <>
      <Hero resume={resume} />

      {/* About. Two columns so the paragraph does not float alone in a wide
          empty band, the right column carries the facts a reader wants next. */}
      <section className="shell py-16">
        <SectionHead index="01" label="About" />
        <div className="grid gap-x-14 gap-y-10 lg:grid-cols-[1.5fr_1fr]">
          <div>
            {/* ragged: at display size each word is wide, so a justified line
                has only a handful of gaps to absorb the slack. */}
            <Reveal as="p" className="ragged text-d3 leading-[1.3]">
              {profile.aboutShort}
            </Reveal>
            <Reveal
              as="p"
              delay={0.06}
              className="prose-measure mt-6 text-[1.0625rem] leading-relaxed text-text-dim"
            >
              I care about the unglamorous parts, evaluation, observability,
              failure isolation, because those are what separate a system that
              demos well from one that survives contact with production. I use
              AI coding tools daily and have opinions about where they help and
              where they get in the way.
            </Reveal>
            <Reveal delay={0.1} className="mt-8">
              <Link
                href="/about"
               
                className="group inline-flex items-center gap-3 border-b pb-1 transition-colors"
                style={{ borderColor: "var(--accent)" }}
              >
                <span>Read the longer version</span>
                <span
                  aria-hidden="true"
                  className="transition-transform duration-300 group-hover:translate-x-1"
                  style={{ color: "var(--accent)" }}
                >
                  →
                </span>
              </Link>
            </Reveal>
          </div>

          <Reveal delay={0.08}>
            <dl className="space-y-0">
              {[
                ["Currently", "MS Information Systems, Northeastern. May 2026"],
                ["Based in", `${profile.location} · ${profile.relocation}`],
                ["Focus", "Agentic AI · data engineering · backend infrastructure"],
                ["Daily tools", "Claude Code · Codex · Cursor"],
                ["Looking for", "New grad & mid-level software engineering roles"],
              ].map(([k, v]) => (
                <div key={k} className="border-t border-line py-3.5">
                  <dt className="label mb-1.5">{k}</dt>
                  <dd className="text-[0.9375rem] leading-relaxed text-text-dim">
                    {v}
                  </dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </section>

      <StatStrip />

      {/* Selected work. Six cards, each led by its architecture, two
          numbers apiece. This was fifteen text cards in a row, each with a
          paragraph, four facts and a stack list, which is a wall rather than
          a shortlist. */}
      <section id="work" className="shell py-16">
        <SectionHead
          index="02"
          label="Selected work"
          title="Six systems, each with a number I can point at"
          intro={`Each card shows the system's real topology, drawn from the code, with the request path in green. Every number links back to something checkable in the repository. The full index has all ${spellOutLower(projectCount)}.`}
          action={
            <Link
              href="/work"
              className="label transition-colors hover:text-text"
              style={{ color: "var(--accent)" }}
            >
              All {projects.length} →
            </Link>
          }
        />

        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {showcase.map((p, i) => (
            <Reveal key={p.slug} delay={(i % 3) * 0.05} className="h-full">
              <ShowcaseCard project={p} />
            </Reveal>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
          <Link
            href="/work"
            className="group flex h-11 items-center gap-2 border px-5 font-medium transition-colors hover:bg-[color-mix(in_oklab,var(--accent)_12%,transparent)]"
            style={{ borderColor: "var(--accent)", color: "var(--accent)" }}
          >
            See all {projects.length} projects
            <span
              aria-hidden="true"
              className="transition-transform duration-300 group-hover:translate-x-1"
            >
              →
            </span>
          </Link>
          <p className="ragged text-[0.9375rem] text-text-dim">
            Including Argus, ObserveAI, SecSignal and DocIntel, each with its
            own case study.
          </p>
        </div>
      </section>

      <ExperienceStrip />
      <Principles />
      <SkillsGrid />
      <Credentials />
      <NowSection />
    </>
  );
}
