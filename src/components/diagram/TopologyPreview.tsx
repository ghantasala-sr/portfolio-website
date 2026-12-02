import { edgePaths, flowEdges, nodeMap, type Topology } from "@/content/topology/types";
import { isFilled, shapePath, strokeForEdge } from "./nodeShape";

/**
 * Card-scale architecture render: the same topology the case study draws, at
 * the size of a card header rather than a corner glyph. Boundaries, every
 * edge, and the request path picked out in accent, so even unlabelled it
 * reads as "this is how a request moves through the system". The names along
 * that path are printed under it by the card, as text, so they stay legible
 * at phone width where SVG labels would shrink to nothing.
 *
 * Server-rendered and static.
 */
export function TopologyPreview({
  topo,
  className = "",
}: {
  topo: Topology;
  className?: string;
}) {
  const nodes = nodeMap(topo);
  const paths = edgePaths(topo);
  const onFlow = new Set(flowEdges(topo));
  const flowNodes = new Set(topo.flow ?? []);
  const pad = 30;

  return (
    <svg
      viewBox={`${-pad} ${-pad} ${topo.width + pad * 2} ${topo.height + pad * 2}`}
      className={className}
      fill="none"
      aria-hidden="true"
      preserveAspectRatio="xMidYMid meet"
    >
      {topo.groups?.map((g) => (
        <rect
          key={g.id}
          x={g.x}
          y={g.y}
          width={g.width}
          height={g.height}
          rx={3}
          stroke="var(--line-strong)"
          strokeDasharray={g.solid ? undefined : "4 6"}
          strokeWidth={1}
          vectorEffect="non-scaling-stroke"
          fill="var(--surface)"
          fillOpacity={0.5}
        />
      ))}

      {paths.map(({ edge, d }, i) => {
        const hot = onFlow.has(edge);
        const { dash } = strokeForEdge(edge.kind);
        return (
          <path
            key={`e${i}`}
            d={d}
            stroke={
              hot
                ? "var(--accent)"
                : edge.kind === "dlq"
                  ? "var(--warn)"
                  : "var(--diagram-line)"
            }
            strokeWidth={hot ? 2 : 1.4}
            strokeDasharray={dash}
            vectorEffect="non-scaling-stroke"
            opacity={hot ? 1 : 0.85}
          />
        );
      })}

      {topo.nodes.map((n) => {
        const node = nodes.get(n.id)!;
        const hot = flowNodes.has(n.id);
        const filled = isFilled(n.kind);
        return (
          <g key={n.id} transform={`translate(${node.x} ${node.y})`}>
            <path
              d={shapePath(n.kind, 1.9)}
              stroke={filled ? "none" : hot ? "var(--accent)" : "var(--muted)"}
              strokeWidth={1.6}
              vectorEffect="non-scaling-stroke"
              fill={filled ? "var(--accent)" : "var(--bg)"}
            />
          </g>
        );
      })}
    </svg>
  );
}

/** The labels along the topology's request path, in order. */
export function flowLabels(topo: Topology): string[] {
  const nodes = nodeMap(topo);
  return (topo.flow ?? [])
    .map((id) => nodes.get(id)?.label)
    .filter((l): l is string => Boolean(l));
}
