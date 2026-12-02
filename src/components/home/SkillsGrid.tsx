import { SectionHead } from "@/components/ui/SectionHead";
import { Reveal } from "@/components/ui/Reveal";
import { coreSkills, skillGroupOrder, skills } from "@/content/skills";

/**
 * The stack, weighted by priority rather than printed as one flat cloud.
 *
 *  1. Core: a short list, large, the tools most of these projects run on.
 *  2. The three hiring tracks (AI, data, backend) at body size.
 *  3. Everything else, compact.
 *
 * Nothing is dropped. Core items are pulled out of their groups rather than
 * repeated, so every tool still appears exactly once.
 */
const core = new Set<string>(coreSkills);
const byLabel = new Map(skills.map((g) => [g.label, g]));
const ordered = [
  ...skillGroupOrder.map((l) => byLabel.get(l)).filter((g) => g !== undefined),
  // Any group added to skills.ts later but not to the order still shows.
  ...skills.filter((g) => !(skillGroupOrder as readonly string[]).includes(g.label)),
].map((g) => ({ ...g, items: g.items.filter((i) => !core.has(i)) }));
const tracks = ordered.slice(0, 3);
const supporting = ordered.slice(3).filter((g) => g.items.length > 0);

function InlineList({
  items,
  dim,
  className,
}: {
  items: string[];
  dim?: boolean;
  className: string;
}) {
  return (
    <dd className={`flex flex-wrap gap-x-2.5 gap-y-1 ${className}`}>
      {items.map((item, j) => (
        <span key={item} className="leading-relaxed">
          <span style={{ color: dim ? "var(--muted)" : "var(--text-dim)" }}>
            {item}
          </span>
          {j < items.length - 1 && (
            // Non-breaking space, so the separator cannot wrap onto a line of
            // its own after a long entry like the AWS/GCP lists.
            <span aria-hidden="true" style={{ color: "var(--faint)" }}>
              {" ·"}
            </span>
          )}
        </span>
      ))}
    </dd>
  );
}

export function SkillsGrid() {
  return (
    <section className="shell py-14">
      <SectionHead
        index="05"
        label="Stack"
        title="What I actually use"
        intro="Everything here appears in at least one linked repository. The core list is what most of these projects are built on; the rest is grouped by the kind of role it supports."
      />

      <Reveal className="mb-10 border border-line bg-[var(--bg-raised)] p-5 sm:p-6">
        <p className="label-accent mb-4">Core</p>
        <ul className="flex flex-wrap gap-2.5">
          {coreSkills.map((item) => (
            <li
              key={item}
              className="border px-3 py-1.5 text-[1.0625rem] font-medium leading-tight text-text"
              style={{
                borderColor: "color-mix(in oklab, var(--accent) 45%, var(--line))",
              }}
            >
              {item}
            </li>
          ))}
        </ul>
      </Reveal>

      <dl className="grid gap-x-12 gap-y-0 lg:grid-cols-3">
        {tracks.map((group, i) => (
          <Reveal
            key={group.label}
            delay={i * 0.05}
            className="border-t border-line py-5"
          >
            <dt className="label mb-3" style={{ color: "var(--accent)" }}>
              {group.label}
            </dt>
            <InlineList items={group.items} className="text-[0.9375rem]" />
          </Reveal>
        ))}
      </dl>

      <dl className="mt-4 grid gap-x-12 gap-y-0 md:grid-cols-2 lg:grid-cols-3">
        {supporting.map((group, i) => (
          <Reveal
            key={group.label}
            delay={(i % 3) * 0.05}
            className="border-t border-line py-4"
          >
            <dt className="label mb-2">{group.label}</dt>
            <InlineList items={group.items} dim className="text-[0.875rem]" />
          </Reveal>
        ))}
      </dl>
    </section>
  );
}
