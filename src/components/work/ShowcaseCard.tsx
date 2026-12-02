import Link from "next/link";
import type { Project } from "@/content/types";
import { LANES } from "@/content/types";
import { getTopology } from "@/content/topology";
import { TopologyPreview, flowLabels } from "@/components/diagram/TopologyPreview";

const laneLabel = new Map(LANES.map((l) => [l.id, l.label]));

/**
 * Home-page card for one of the six lead projects. Built for a 30-second skim:
 * the architecture first, then the name and one line, then the two strongest
 * numbers, then the way in. The long summary and the full stack live on the
 * case study, one click away.
 */
export function ShowcaseCard({ project }: { project: Project }) {
  const topo = getTopology(project.slug);
  const path = topo ? flowLabels(topo) : [];

  return (
    <Link
      href={`/work/${project.slug}`}
      className="group flex h-full flex-col border border-line bg-[var(--bg-raised)] transition-colors duration-500 hover:border-line-strong"
    >
      {topo && (
        <div className="border-b border-line px-4 pt-4 pb-3 sm:px-5">
          <TopologyPreview topo={topo} className="h-40 w-full sm:h-48" />
          {path.length > 1 && (
            <p className="ragged mt-3 font-mono text-[0.75rem] leading-snug text-muted">
              <span className="sr-only">Request path: </span>
              {path.map((label, i) => (
                <span key={`${label}-${i}`}>
                  {i > 0 && (
                    <span aria-hidden="true" style={{ color: "var(--accent)" }}>
                      {" → "}
                    </span>
                  )}
                  <span className="whitespace-nowrap">{label}</span>
                </span>
              ))}
            </p>
          )}
        </div>
      )}

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h3 className="text-d3 leading-tight">{project.name}</h3>
          <span className="label">{laneLabel.get(project.lane)}</span>
        </div>

        <p className="ragged mb-6 text-[0.9375rem] leading-relaxed text-text-dim">
          {project.tagline}
        </p>

        {project.facts.length > 0 && (
          <dl className="mb-6 grid grid-cols-2 gap-x-6 gap-y-4">
            {project.facts.slice(0, 2).map((f) => (
              <div key={f.label} title={f.source}>
                <dt
                  className="font-display text-[clamp(1.375rem,1.9vw,1.75rem)] font-semibold leading-none tracking-tight"
                  style={{ color: "var(--accent)" }}
                >
                  {f.value}
                </dt>
                {/* Sentence case at body size, not 11px uppercase in an 18ch
                    box: that is what broke labels mid-word. */}
                <dd className="metric-label mt-2 text-[0.875rem] leading-snug text-text-dim">
                  {f.label}
                </dd>
              </div>
            ))}
          </dl>
        )}

        <div className="mt-auto flex items-center gap-3 border-t border-line pt-4">
          <span className="text-[0.9375rem] font-medium transition-colors group-hover:text-[var(--accent)]">
            Read the case study
          </span>
          <span
            aria-hidden="true"
            className="transition-transform duration-300 group-hover:translate-x-1"
            style={{ color: "var(--accent)" }}
          >
            →
          </span>
          {project.live && (
            <span className="label ml-auto" style={{ color: "var(--accent)" }}>
              ● Live demo
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
