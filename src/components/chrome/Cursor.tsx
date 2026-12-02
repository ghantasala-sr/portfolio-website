"use client";

import { useEffect, useRef } from "react";

/**
 * A small trailing ring, for empty space only.
 *
 * It used to grow to 3.4x with a "VIEW" label and sit on top of whatever it
 * was over, which on this site meant headlines, card text and the theme
 * toggle. The native cursor already does the job over content, so the ring now
 * gets out of the way:
 *
 *  - 14px, never scales, never carries a label
 *  - hidden over interactive controls and over anything that holds text
 *  - never mounted on touch, and hidden the moment a touch or pen pointer
 *    shows up on a hybrid device
 *  - off under reduced motion
 *
 * mix-blend-mode: difference means it needs no per-theme colour.
 */

const INTERACTIVE =
  "a, button, input, select, textarea, label, summary, [role='button'], [role='link'], [tabindex]:not([tabindex='-1'])";

/** True when the pointer is over a control, or over an element that directly
 *  contains visible text. Cheap: one closest() and a scan of child nodes. */
function overContent(target: Element | null): boolean {
  if (!target) return false;
  if (target.closest(INTERACTIVE)) return true;
  // SVG text inside diagrams counts as text too.
  if (target.closest("text")) return true;
  for (const node of Array.from(target.childNodes)) {
    if (node.nodeType === Node.TEXT_NODE && node.textContent?.trim()) {
      return true;
    }
  }
  return false;
}

export function Cursor() {
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!fine.matches || reduce.matches) return;

    const ring = ringRef.current;
    if (!ring) return;

    let targetX = -100;
    let targetY = -100;
    let x = targetX;
    let y = targetY;
    let raf = 0;
    let shown = false;
    let disabled = false;

    const show = (on: boolean) => {
      if (on === shown) return;
      shown = on;
      ring.style.opacity = on ? "1" : "0";
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") {
        // A touch screen or pen on a hybrid laptop: the ring would only lag
        // behind a finger, so stop for the rest of the visit.
        disabled = true;
        show(false);
        return;
      }
      if (disabled) return;
      if (!shown) {
        // Jump rather than glide in from the last position.
        x = e.clientX;
        y = e.clientY;
      }
      targetX = e.clientX;
      targetY = e.clientY;
      show(!overContent(e.target as Element | null));
    };

    const onLeave = () => show(false);

    const tick = () => {
      x += (targetX - x) * 0.22;
      y += (targetY - y) * 0.22;
      ring.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
      raf = requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    raf = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onMove);
      document.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div
      ref={ringRef}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[100] hidden opacity-0 transition-opacity duration-200 md:block"
      style={{ mixBlendMode: "difference", willChange: "transform" }}
    >
      <div
        className="rounded-full border"
        style={{ width: 14, height: 14, borderColor: "#ffffff" }}
      />
    </div>
  );
}
