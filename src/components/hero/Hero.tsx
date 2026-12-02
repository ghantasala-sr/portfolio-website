"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { useTheme } from "next-themes";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { scrollState } from "@/lib/scroll/scrollState";
import { profile } from "@/content/profile";
import { HeroFallback } from "./HeroFallback";
import { HeroCanvasGate } from "./HeroCanvasGate";
import { ServiceBurst } from "./ServiceBurst";
import { HeroLabels } from "./HeroLabels";
import type { ResumeLink } from "@/lib/resume";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * The LCP contract:
 *  - the <h1> is real DOM text, server-rendered, and never hidden. Not by
 *    opacity and not by clip-path: an unpainted element is either not counted
 *    as the LCP candidate or counted whenever JS finally runs. It animates
 * transform only, via `.enter-rise`, see globals.css.
 *  - the SVG fallback ships in the HTML and reserves the box, so CLS is 0.
 *  - the canvas mounts later, on idle, and only then does the SVG fade.
 */
export function Hero({ resume }: { resume: ResumeLink }) {
  const scope = useRef<HTMLElement>(null);
  const [sceneReady, setSceneReady] = useState(false);
  const { resolvedTheme } = useTheme();

  // The scene is built on additive blending, which is a no-op against a
  // near-white ground. You cannot add light to white. In blueprint (light)
  // mode the canvas rendered nothing and the hero was an empty grid.
  //
  // Rather than maintain a second set of materials with normal blending and
  // inverted colours, light mode keeps the server-rendered SVG topology. That
  // reads as a deliberate split rather than a compromise: blueprint mode shows
  // the flat drawn diagram, instrument mode shows the glowing live scene.
  const isDark = resolvedTheme !== "light";

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // NOTE: the headline and meta entrances are CSS keyframes, not GSAP
        // see .enter-rise / .enter-fade in globals.css. GSAP owns only the
        // scroll-driven work below.

        // The pin. The topology no longer morphs on scroll: it opens resolved,
        // because the scattered first state read as loose bubbles rather than
        // a system. The pin now only hands the stage from the copy to the
        // labelled diagram.
        //
        // Kept deliberately short. Every extra percent is dead scroll: the
        // pin-spacer's padding is empty page. At +170% this was 1224px of
        // nothing on a 720px viewport (measured at 24% content fill).
        gsap.to(scrollState, {
          heroProgress: 1,
          ease: "none",
          scrollTrigger: {
            trigger: scope.current,
            start: "top top",
            end: "+=60%",
            pin: true,
            pinSpacing: true,
            scrub: 1,
            invalidateOnRefresh: true,
          },
        });

        // Copy recedes so the graph gets the stage, but only partly, and only
        // near the end, so there is never a stretch of pure emptiness.
        gsap.to("[data-hero-copy]", {
          opacity: 0,
          y: -30,
          ease: "none",
          scrollTrigger: {
            trigger: scope.current,
            start: "top -25%",
            end: "+=35%",
            scrub: 1,
          },
        });

        // The caption shows from the start when the viewport has room for it
        // under the call-to-action row. Where it does not (a laptop at 720px,
        // any phone) it would sit on top of the buttons, so it crossfades in
        // as the copy leaves instead.
        if (!captionHasRoom(scope.current)) {
          gsap.fromTo(
            "[data-hero-resolved]",
            { opacity: 0, y: 16 },
            {
              opacity: 1,
              y: 0,
              ease: "none",
              scrollTrigger: {
                trigger: scope.current,
                start: "top -30%",
                end: "top -50%",
                scrub: 1,
              },
            },
          );
        }
      });

      mm.add("(prefers-reduced-motion: reduce)", () => {
        // No pin and no fade, so a caption without room would cover the
        // buttons for good. Put it in the flow under them instead.
        const cap = scope.current?.querySelector<HTMLElement>("[data-hero-resolved]");
        if (cap && !captionHasRoom(scope.current)) {
          cap.style.position = "relative";
          cap.style.bottom = "auto";
          cap.style.marginTop = "2.5rem";
        }
      });

      return () => mm.revert();
    },
    { scope },
  );

  return (
    <section
      ref={scope}
      data-hero-root
      className="relative isolate flex min-h-svh flex-col justify-center overflow-hidden"
    >
      {/* Visual layer, behind the text. One viewport tall rather than the
          section's height, so on a phone, where the copy runs past the fold,
          the diagram is still framed to the screen it is seen on. */}
      <div className="absolute inset-x-0 top-0 z-0 h-svh">
        <HeroFallback visible={!isDark || !sceneReady} />
        {isDark && <HeroCanvasGate onSceneReady={setSceneReady} />}
        {/* Legibility scrim: the graph runs behind the headline */}
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(120% 85% at 22% 46%, color-mix(in oklab, var(--bg) 90%, transparent) 0%, color-mix(in oklab, var(--bg) 55%, transparent) 42%, transparent 78%)",
          }}
        />
        <HeroLabels />
      </div>

      <ServiceBurst />

      <div className="shell relative z-30 pt-24">
        <div data-hero-copy>
          <div className="enter-lift mb-8 flex flex-wrap items-center gap-3">
            <span
              className="label-accent inline-flex items-center gap-2 border px-2.5 py-1.5"
              style={{ borderColor: "var(--accent)" }}
            >
              <span
                className="pulse-dot block h-1.5 w-1.5 rounded-full"
                style={{ background: "var(--accent)" }}
              />
              {profile.status.label}
            </span>
            <span className="label" style={{ color: "var(--text-dim)" }}>
              {profile.location}
            </span>
          </div>

          <h1 className="text-d1">
            {profile.headline.map((line) => (
              <span key={line} className="enter-rise block pb-[0.04em]">
                <span>{line}</span>
              </span>
            ))}
            <span className="enter-rise block pb-[0.04em]">
              <span
                className="italic"
                style={{ color: "var(--headline-tail)", fontWeight: 500 }}
              >
                {profile.headlineTail}
              </span>
            </span>
          </h1>

          <p
            className="enter-fade prose-measure mt-10 text-[1.0625rem] leading-relaxed text-text-dim"
            data-delay="1"
          >
            {profile.subhead}
          </p>

          <div
            className="enter-fade mt-10 flex flex-wrap items-center gap-3"
            data-delay="2"
          >
            <a
              href="#work"
              className="group flex h-11 items-center gap-2 px-5 font-medium transition-colors"
              style={{ background: "var(--accent)", color: "var(--bg)" }}
            >
              View the work
              <span
                aria-hidden="true"
                className="transition-transform duration-300 group-hover:translate-y-0.5"
              >
                ↓
              </span>
            </a>
            <a
              href={resume.href}
              {...(resume.download ? { download: "Srinivasa-Rithik-Ghantasala-Resume.pdf" } : {})}
              className="group flex h-11 items-center gap-2 border px-5 font-medium transition-colors hover:bg-[color-mix(in_oklab,var(--accent)_12%,transparent)]"
              style={{ borderColor: "var(--accent)", color: "var(--accent)" }}
            >
              {resume.label}
              <span aria-hidden="true">{resume.download ? "↓" : "→"}</span>
            </a>
            <a
              href={profile.links.github}
              target="_blank"
              rel="noreferrer noopener"
              className="flex h-11 items-center border border-line-strong px-5 font-medium transition-colors hover:border-[var(--muted)]"
            >
              GitHub ↗
            </a>
            <a
              href={`mailto:${profile.email}`}
              className="flex h-11 items-center border border-line-strong px-5 font-medium transition-colors hover:border-[var(--muted)]"
            >
              Email
            </a>
          </div>
        </div>
      </div>

      {/* Caption and legend for the diagram. Its bottom edge is pinned to the
          bottom of the first screen (100svh), not to the bottom of the
          section: when the copy runs past the fold the section is taller than
          the screen, and a section-bottom caption sat off screen while the
          hero was pinned. Positioned with `bottom` rather than a translate,
          because the scroll tween below owns this element's transform. */}
      <div
        data-hero-resolved
        className="shell pointer-events-none absolute inset-x-0 bottom-[calc(100%-100svh)] z-30 pb-5 sm:pb-6"
      >
        <div className="border-t border-line pt-3">
          <p className="ragged max-w-[96ch] text-[0.8125rem] leading-snug text-text-dim">
            <span className="font-medium text-text">Argus</span>, one of my
            systems: a pull request fans out to four specialist agents on
            separate queues, and their findings merge into one review. Hover or
            tap a node to name it.{" "}
            <Link
              href="/work/argus"
              className="pointer-events-auto whitespace-nowrap border-b transition-colors hover:text-text"
              style={{ borderColor: "var(--accent)", color: "var(--accent)" }}
            >
              Read the case study →
            </Link>
          </p>
          <ul
            aria-label="Diagram legend"
            className="mt-2.5 flex flex-wrap items-center gap-x-5 gap-y-1.5"
          >
            <li className="label flex items-center gap-2">
              <svg aria-hidden="true" width="14" height="14" viewBox="0 0 14 14">
                <circle cx="7" cy="7" r="5" fill="none" stroke="var(--accent)" strokeWidth="1.6" />
              </svg>
              Service or agent
            </li>
            <li className="label flex items-center gap-2">
              <svg aria-hidden="true" width="22" height="14" viewBox="0 0 22 14">
                <line x1="1" y1="7" x2="21" y2="7" stroke="var(--diagram-line)" strokeWidth="2" />
              </svg>
              Message path
            </li>
            <li className="label flex items-center gap-2">
              <svg aria-hidden="true" width="14" height="14" viewBox="0 0 14 14">
                <circle cx="7" cy="7" r="3" fill="var(--accent)" />
              </svg>
              Event in flight
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}

/** Whether the caption fits under the hero copy on the first screen. */
function captionHasRoom(section: HTMLElement | null): boolean {
  if (!section) return false;
  const copy = section.querySelector<HTMLElement>("[data-hero-copy]");
  const cap = section.querySelector<HTMLElement>("[data-hero-resolved]");
  if (!copy || !cap) return false;
  const top = section.getBoundingClientRect().top;
  const copyBottom = copy.getBoundingClientRect().bottom - top;
  const capTop = cap.getBoundingClientRect().top - top;
  return capTop - copyBottom > 24;
}
