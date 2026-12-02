import { projects } from "./projects";
import type { SkillGroup } from "./types";

/**
 * Ordered by how central each group is to the work shown on this site, not
 * alphabetically. Anything listed here appears in at least one linked repo.
 */
export const skills: SkillGroup[] = [
  {
    label: "Languages",
    items: [
      "Python",
      "TypeScript",
      "JavaScript",
      "SQL",
      "Go",
      "Java",
      "Swift",
      "C#",
      "R",
    ],
  },
  {
    label: "AI & LLM Systems",
    items: [
      "LangGraph",
      "LangChain",
      "DSPy",
      "RAG pipelines",
      "MCP servers",
      "agent orchestration",
      "tool & function calling",
      "LLM-as-judge evaluation",
      "judge validation",
      "chunking & embeddings",
      "prompt engineering",
      "Claude API",
      "OpenAI API",
      "Amazon Bedrock",
      "Vertex AI",
      "Snowflake Cortex",
      "Pinecone",
    ],
  },
  {
    label: "Data Engineering",
    items: [
      "Airflow",
      "dbt",
      "Snowflake",
      "BigQuery",
      "Kafka / Redpanda",
      "Spark & PySpark",
      "Databricks",
      "ETL & ELT",
      "dimensional modelling",
      "medallion architecture",
      "data lineage",
      "Great Expectations",
      "data quality",
    ],
  },
  {
    label: "Backend & Full-Stack",
    items: [
      "FastAPI",
      "Node.js",
      "Express",
      "Spring Boot",
      "Flask",
      "Django",
      "REST",
      "gRPC",
      "SSE streaming",
      "React",
      "Next.js",
      "PostgreSQL",
      "MySQL",
      "MongoDB",
      "Redis",
      "microservices",
    ],
  },
  {
    label: "Cloud & DevOps",
    items: [
      "AWS (Lambda, SNS, SQS, DynamoDB, ECS, EC2, RDS, S3, Bedrock)",
      "GCP (Cloud Run, Cloud Functions, Pub/Sub, Firestore, BigQuery, Vertex AI, GKE)",
      "Azure Blob Storage",
      "Terraform",
      "AWS CDK",
      "Docker",
      "Kubernetes",
      "GitHub Actions",
      "Cloud Build",
      "Git",
    ],
  },
  {
    label: "Observability & Quality",
    items: [
      "OpenTelemetry",
      "SigNoz",
      "ClickHouse",
      "distributed tracing",
      "trace context propagation",
      "structured logging",
      "metrics & alerting",
      "SLOs",
      "unit & integration testing",
      "code review",
      "root-cause analysis",
    ],
  },
  {
    label: "Security & Governance",
    items: [
      "RBAC",
      "least-privilege IAM",
      "PII & PHI masking (Presidio)",
      "input/output guardrails",
      "citation faithfulness checks",
      "audit logging",
      "approval-gated automation",
      "secure coding",
      "GDPR & CCPA awareness",
    ],
  },
  {
    label: "ML",
    items: [
      "PyTorch",
      "Hugging Face",
      "scikit-learn",
      "Pandas",
      "NumPy",
      "PEFT & LoRA fine-tuning",
      "feature engineering",
      "model evaluation",
      "Cohen's kappa",
      "NLP",
    ],
  },
  {
    label: "BI & Analytics",
    items: [
      "Power BI",
      "Tableau",
      "semantic layers",
      "self-serve analytics",
      "metric definition governance",
    ],
  },
  {
    label: "AI Development Tools",
    items: ["Claude Code", "Codex", "Cursor"],
  },
];

/**
 * The short "core" list at the top of the Stack section: the tools the most
 * projects on this site are built on, and the ones I want to be hired for.
 * Chosen by counting how many linked repos list each one (Python in 15 of 21,
 * FastAPI in 10, and so on down), then keeping the ones that sit on the AI
 * systems, data engineering and backend tracks.
 *
 * TODO(rithik): confirm this is the list you use day to day, and reorder if
 * not. Every entry must match an item in `skills` exactly; the check below
 * fails the build otherwise, so the core list can never name a tool that the
 * full list does not.
 */
export const coreSkills = [
  "Python",
  "SQL",
  "TypeScript",
  "FastAPI",
  "PostgreSQL",
  "LangGraph",
  "RAG pipelines",
  "dbt",
  "Airflow",
  "Snowflake",
  "Docker",
  "Terraform",
  "OpenTelemetry",
] as const;

{
  const all = new Set(skills.flatMap((g) => g.items));
  const missing = coreSkills.filter((c) => !all.has(c));
  if (missing.length) {
    throw new Error(`coreSkills not in skills: ${missing.join(", ")}`);
  }
}

/**
 * Display order for the supporting groups, by what I want to be hired for
 * rather than by how the list happens to be written. The first three are the
 * hiring tracks and get more weight on the page.
 */
export const skillGroupOrder = [
  "AI & LLM Systems",
  "Data Engineering",
  "Backend & Full-Stack",
  "Cloud & DevOps",
  "Observability & Quality",
  "Security & Governance",
  "Languages",
  "ML",
  "BI & Analytics",
  "AI Development Tools",
] as const;

/** Headline numbers for the home page strip. Each one is checkable. */
export const verifiedStats = [
  {
    value: "4.0",
    suffix: "/4.0",
    label: "GPA, MS Information Systems",
    detail: "Northeastern University",
  },
  {
    // Derived, because a hand-written count here went stale the first time a
    // project was added: the strip claimed 16 while the grid rendered 17.
    value: String(projects.length),
    suffix: "",
    label: "public repositories shipped",
    detail: "every project on this site links to its source",
  },
  {
    value: "2",
    suffix: "",
    label: "peer-reviewed publications",
    detail: "network threat detection, both with DOIs",
  },
  {
    value: "26",
    suffix: "",
    label: "engineers taught as TA",
    detail: "across 9 concurrent team projects",
  },
] as const;

export interface NowItem {
  label: string;
  body: string;
  href?: string;
}

/**
 * What I'm working on now.
 *
 * Checked against GitHub on 2 December 2026, rather than guessed:
 *   - Shoplite: last pushed 2026-12-01 (Kafka backbone, analytics worker,
 *     KEDA on Kafka lag, deployed to prod). The most recent work, so it leads.
 *   - DocIntel: last pushed 2026-08-11. It was the "Building" entry when this
 *     section said July; it is no longer the most recent repo.
 *   - Argus: last pushed 2026-03-04. No timing harness committed yet, so it
 *     stays under "Next" rather than moving up to "Building".
 *
 * TODO(rithik): confirm Building and Thinking about. If DocIntel is still in
 * active development off GitHub, swap it back in. "Thinking about" is
 * unchanged from July because it is an opinion, not a fact I can check.
 */
export const now: { updated: string; items: NowItem[] } = {
  updated: "December 2026",
  items: [
    {
      label: "Building",
      body: "ShopLite, a small order platform kept deliberately simple so that operating it is the point. Most recently moved its event backbone from Redis Streams to Kafka on Strimzi, added an analytics consumer, and put the notification workers on KEDA scaling by consumer lag.",
      href: "https://github.com/ghantasala-sr/Shoplite",
    },
    {
      label: "Thinking about",
      body: "How to make evaluation harnesses cheap enough that they get built before the system rather than after it. The Lincoln judge-validation work convinced me most LLM-as-judge numbers are unexamined.",
      href: "https://github.com/ghantasala-sr/Lincoln-Scraping-AI-Judge-Evals",
    },
    {
      label: "Next",
      body: "Adding a timing harness to Argus so its end-to-end review latency becomes a measured number instead of one I decline to publish.",
      href: "https://github.com/ghantasala-sr/Argus---Event-Driven-Agent-Architecture",
    },
    {
      label: "Looking for",
      body: "New grad and mid-level software engineering roles in AI systems, data engineering or backend infrastructure. Based in the USA, open to relocation.",
    },
  ],
};
