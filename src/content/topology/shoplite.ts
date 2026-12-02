import type { Topology } from "./types";

/**
 * The runtime path, drawn around the one design choice that decided how the
 * worst incident ended: the order and its event are written in the same
 * transaction, and a relay publishes from the outbox afterwards. When
 * notifications silently stopped, every missed event was still sitting in
 * that table, so recovery was a replay rather than a reconstruction.
 *
 * The backbone is drawn as Kafka because that is what the code runs today.
 * The incident drills happened earlier, on Redis Streams; the README still
 * describes that design, and the commits are where the switch is recorded.
 */
export const shopliteTopology: Topology = {
  id: "shoplite",
  width: 1240,
  height: 580,
  groups: [
    {
      id: "events",
      label: "Event backbone · Redis Streams, now Kafka",
      x: 740,
      y: 262,
      width: 470,
      height: 290,
    },
  ],
  nodes: [
    { id: "customers", label: "Customers", meta: "orders API", x: 90, y: 260, kind: "source", key: true },
    { id: "prom", label: "Prometheus", meta: "SLO and end-to-end alerts", x: 300, y: 90, kind: "observe", key: true },
    { id: "order", label: "order-service", meta: "FastAPI · HPA 3 to 8", x: 300, y: 260, kind: "compute", key: true },
    { id: "inv", label: "inventory-service", meta: "retries · circuit breaker", x: 540, y: 120, kind: "compute", key: true },
    { id: "invdb", label: "inventory-db", meta: "Postgres · StatefulSet", x: 800, y: 120, kind: "store" },
    { id: "orderdb", label: "order-db", meta: "orders + outbox, one transaction", x: 540, y: 400, kind: "store", key: true },
    { id: "kafka", label: "Kafka · Strimzi", meta: "orders topic", x: 820, y: 400, kind: "topic", key: true },
    { id: "notif", label: "notification-worker", meta: "KEDA on consumer lag", x: 1080, y: 330, kind: "compute", key: true },
    { id: "analytics", label: "analytics-worker", meta: "added with the move", x: 1080, y: 480, kind: "compute" },
  ],
  edges: [
    { from: "customers", to: "order", kind: "sync" },
    { from: "order", to: "prom", kind: "async" },
    { from: "order", to: "inv", kind: "sync" },
    { from: "inv", to: "invdb", kind: "sync" },
    { from: "order", to: "orderdb", kind: "data" },
    { from: "orderdb", to: "kafka", kind: "async" },
    { from: "kafka", to: "notif", kind: "async" },
    { from: "kafka", to: "analytics", kind: "async" },
  ],
  flow: ["customers", "order", "orderdb", "kafka", "notif"],
};
