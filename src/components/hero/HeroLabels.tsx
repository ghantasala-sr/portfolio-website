"use client";

import { useEffect, useRef, useState } from "react";
import { scrollState } from "@/lib/scroll/scrollState";
import { heroFrame, projectToScreen, type HeroFrame } from "./heroFrame";
import { PINNED_LABELS, heroNodes, labelledNodes } from "./topology";

/**
 * DOM labels over the hero diagram, for both renderers.
 *
 *  - The four specialist agents are labelled at all times.
 *  - Any other named node gets a label on hover, or on tap, since a phone has
 *    no hover. Tapping empty space clears it.
 *
 * Positions come from heroFrame.ts, the same framing the WebGL camera and the
 * SVG fallback use, so a label lands on its node whichever one is showing.
 *
 * A pinned label that would sit on top of the headline or subhead is held back
 * while that copy is on screen, and fades in as the copy scrolls away. Labels
 * are plain text in the DOM, aria-hidden like the diagram itself; the caption
 * below the hero carries the same information for assistive tech.
 */

const nodeById = new Map(heroNodes.map((n) => [n.id, n]));
const PINNED = [...PINNED_LABELS.keys()];
const HIT_MOUSE = 34;
const HIT_TOUCH = 46;

interface Rect {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

function nodeScreen(f: HeroFrame, id: string): [number, number] | null {
  const n = nodeById.get(id);
  if (!n) return null;
  const m = scrollState.morph;
  return projectToScreen(
    f,
    n.a[0] + (n.b[0] - n.a[0]) * m,
    n.a[1] + (n.b[1] - n.a[1]) * m,
    n.a[2] + (n.b[2] - n.a[2]) * m,
  );
}

/** Line boxes of the hero copy, relative to the hero section. */
function measureCopy(section: HTMLElement): Rect[] {
  const copy = section.querySelector<HTMLElement>("[data-hero-copy]");
  if (!copy) return [];
  const base = section.getBoundingClientRect();
  const out: Rect[] = [];
  const range = document.createRange();
  for (const el of Array.from(copy.querySelectorAll("h1 span span, p, a, span.label, span.label-accent"))) {
    range.selectNodeContents(el);
    for (const r of Array.from(range.getClientRects())) {
      if (r.width < 2) continue;
      out.push({
        left: r.left - base.left - 6,
        right: r.right - base.left + 6,
        top: r.top - base.top - 6,
        bottom: r.bottom - base.top + 6,
      });
    }
  }
  return out;
}

const hits = (a: Rect, list: Rect[]) =>
  list.some(
    (b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top,
  );

export function HeroLabels() {
  const layerRef = useRef<HTMLDivElement>(null);
  const pinnedRefs = useRef<(HTMLDivElement | null)[]>([]);
  const hoverRef = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<{ label: string; meta: string } | null>(null);

  useEffect(() => {
    const layer = layerRef.current;
    const section = layer?.closest<HTMLElement>("[data-hero-root]");
    if (!layer || !section) return;

    let frame = heroFrame(section.clientWidth, section.clientHeight);
    let copyRects = measureCopy(section);
    let hovered: string | null = null;
    let raf = 0;
    let running = true;

    const remeasure = () => {
      frame = heroFrame(section.clientWidth, section.clientHeight);
      copyRects = measureCopy(section);
    };
    const ro = new ResizeObserver(remeasure);
    ro.observe(section);
    document.fonts?.ready.then(remeasure).catch(() => {});

    const copyEl = section.querySelector<HTMLElement>("[data-hero-copy]");
    const copyOpacity = () => {
      const v = copyEl ? parseFloat(copyEl.style.opacity) : 1;
      return Number.isFinite(v) ? v : 1;
    };

    const setHovered = (id: string | null) => {
      if (id === hovered) return;
      hovered = id;
      scrollState.hoverId = id;
      const n = id ? nodeById.get(id) : null;
      // Pinned nodes already carry a label; hovering them only highlights.
      setHover(n && !PINNED_LABELS.has(n.id) ? { label: n.label, meta: n.meta } : null);
    };

    const nearest = (x: number, y: number, radius: number) => {
      let best: string | null = null;
      let bestD = radius;
      for (const id of labelledNodes) {
        const p = nodeScreen(frame, id);
        if (!p) continue;
        const d = Math.hypot(p[0] - x, p[1] - y);
        if (d < bestD) {
          bestD = d;
          best = id;
        }
      }
      return best;
    };

    const local = (e: PointerEvent) => {
      const r = section.getBoundingClientRect();
      return [e.clientX - r.left, e.clientY - r.top, r] as const;
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      // Pointer parallax for the WebGL scene, normalised to -1..1.
      scrollState.pointerX = (e.clientX / window.innerWidth) * 2 - 1;
      scrollState.pointerY = -((e.clientY / window.innerHeight) * 2 - 1);

      const [x, y, r] = local(e);
      const inside = x >= 0 && y >= 0 && x <= r.width && y <= r.height;
      const overCopy =
        copyOpacity() > 0.5 &&
        hits({ left: x, right: x, top: y, bottom: y }, copyRects);
      setHovered(inside && !overCopy ? nearest(x, y, HIT_MOUSE) : null);
    };

    const onDown = (e: PointerEvent) => {
      if (e.pointerType === "mouse") return;
      const [x, y, r] = local(e);
      if (x < 0 || y < 0 || x > r.width || y > r.height) return;
      if (e.target instanceof Element && e.target.closest("a, button")) return;
      setHovered(nearest(x, y, HIT_TOUCH));
    };

    const tick = () => {
      if (!running) return;
      const fade = 1 - copyOpacity();
      const W = frame.width;

      PINNED.forEach((id, i) => {
        const el = pinnedRefs.current[i];
        const p = nodeScreen(frame, id);
        if (!el || !p) return;
        const w = el.offsetWidth;
        const h = el.offsetHeight;
        // Right of the node by default; flip left if it would leave the screen.
        const right = p[0] + 16 + w < W - 8;
        let left = right ? p[0] + 16 : p[0] - 16 - w;
        const top = p[1] - h / 2;
        let rect = { left, right: left + w, top, bottom: top + h };
        // If a line of the headline ends just under the label, slide the label
        // clear of it rather than hiding it, as long as it stays close enough
        // to read as belonging to its node.
        const under = copyRects.filter(
          (b) => rect.left < b.right && rect.right > b.left && rect.top < b.bottom && rect.bottom > b.top,
        );
        if (right && under.length) {
          const clear = Math.max(...under.map((b) => b.right)) + 2;
          if (clear - left < 96 && clear + w < W - 8) {
            left = clear;
            rect = { left, right: left + w, top, bottom: top + h };
          }
        }
        el.style.transform = `translate3d(${left}px, ${top}px, 0)`;
        const blocked = hits(rect, copyRects);
        el.style.opacity = String(blocked ? fade : 1);
      });

      const hl = hoverRef.current;
      if (hl) {
        const p = hovered ? nodeScreen(frame, hovered) : null;
        if (p && !PINNED_LABELS.has(hovered!)) {
          // Centred above the node, clamped inside the screen so a label on
          // the outermost nodes never runs off a phone's edge; below the node
          // if there is no room above.
          const w = hl.offsetWidth;
          const h = hl.offsetHeight;
          const x = Math.min(Math.max(8, p[0] - w / 2), W - 8 - w);
          const above = p[1] - 16 - h;
          const y = above < 68 ? p[1] + 16 : above;
          hl.style.transform = `translate3d(${x}px, ${y}px, 0)`;
          hl.style.opacity = "1";
        } else {
          hl.style.opacity = "0";
        }
      }
      raf = requestAnimationFrame(tick);
    };

    // Only animate while the hero is on screen.
    const io = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf);
      running = entry.isIntersecting;
      if (running) raf = requestAnimationFrame(tick);
    });
    io.observe(section);

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      scrollState.hoverId = null;
    };
  }, []);

  return (
    <div
      ref={layerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-20"
    >
      {PINNED.map((id, i) => (
        <div
          key={id}
          ref={(el) => {
            pinnedRefs.current[i] = el;
          }}
          className="absolute left-0 top-0 whitespace-nowrap border px-2 py-1 transition-opacity duration-300"
          style={{
            opacity: 0,
            borderColor: "color-mix(in oklab, var(--accent) 55%, transparent)",
            background: "color-mix(in oklab, var(--bg) 86%, transparent)",
          }}
        >
          <div className="font-mono text-[0.75rem] font-medium leading-tight text-text">
            {PINNED_LABELS.get(id)}
          </div>
          <div className="font-mono text-[0.75rem] leading-tight" style={{ color: "var(--muted)" }}>
            {nodeById.get(id)?.meta}
          </div>
        </div>
      ))}

      <div
        ref={hoverRef}
        className="absolute left-0 top-0 whitespace-nowrap border px-2.5 py-1.5 transition-opacity duration-200"
        style={{
          opacity: 0,
          borderColor: "var(--accent)",
          background: "color-mix(in oklab, var(--bg) 90%, transparent)",
        }}
      >
        <div className="font-mono text-[0.8125rem] font-medium leading-tight text-text">
          {hover?.label}
        </div>
        {hover?.meta && (
          <div className="font-mono text-[0.75rem] leading-tight" style={{ color: "var(--muted)" }}>
            {hover.meta}
          </div>
        )}
      </div>
    </div>
  );
}
