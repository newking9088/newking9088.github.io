import { useId, useRef, useState, type KeyboardEvent } from "react";

type Layer = {
  id: string;
  label: string;
  short: string;
  box: { x: number; y: number; w: number; h: number; shape?: "store" };
  does: string;
  guarantees: string;
  failure: string;
};

const LAYERS: Layer[] = [
  {
    id: "sources",
    label: "Sources",
    short: "Sources",
    box: { x: 20, y: 96, w: 170, h: 132 },
    does: "The system of record, usage evidence and market evidence. Each is owned by another team and lands as raw data.",
    guarantees: "The system of record is read and never written. Every value served traces back to the record it came from.",
    failure: "A late or missing source leaves its fields unknown. No field is filled from another record, a similar item or a model guess.",
  },
  {
    id: "knowledge",
    label: "Knowledge base",
    short: "Knowledge",
    box: { x: 20, y: 262, w: 170, h: 64, shape: "store" },
    does: "Verified properties taken from primary sources, each with its citation, reviewed by subject-matter experts and versioned with every release.",
    guarantees: "Every repair the pipeline makes points to a primary source or a recorded expert judgment.",
    failure: "A disagreement is recorded on the entry as a contradiction with its evidence. An expert verdict is never flipped silently.",
  },
  {
    id: "pipelines",
    label: "Pipelines",
    short: "Pipelines",
    box: { x: 250, y: 136, w: 150, h: 56 },
    does: "Clean a copy of the source data in fixed stages, join the evidence and run the decision rules.",
    guarantees: "A repair with one possible reading is applied and counted. A repair that needs judgment goes to a data steward's worklist with the evidence.",
    failure: "A pipeline fault publishes nothing. A data problem becomes a steward finding, not a failed run.",
  },
  {
    id: "published",
    label: "Published data",
    short: "Published",
    box: { x: 450, y: 132, w: 150, h: 64, shape: "store" },
    does: "One validated, versioned data product per domain. It carries the decision and the evidence behind it.",
    guarantees: "Candidate, validate, then publish, with a run record. Consumers only ever see complete versions.",
    failure: "A candidate that fails validation is never published, and the previous version stays in place.",
  },
  {
    id: "application",
    label: "Application",
    short: "Application",
    box: { x: 650, y: 136, w: 150, h: 56 },
    does: "Search, review and explanation over a snapshot pinned to one data version. It never writes the data.",
    guarantees: "What the screen shows is what the data holds. Caches carry the snapshot, the caller's access and every input that changes the answer.",
    failure: "An invalid or oversized snapshot is rejected, never sampled, and the last good one keeps serving. A new instance reports not-ready until it can answer for every domain.",
  },
  {
    id: "assistant",
    label: "Assistant",
    short: "Assistant",
    box: { x: 650, y: 262, w: 150, h: 56 },
    does: "Turns a question into a structured query and explains the result, using an open-weight model hosted in-house.",
    guarantees: "Code runs the query against governed fields. The model never runs a query or writes a decision, and answers say what the data cannot answer.",
    failure: "At capacity it returns a clear busy response instead of slowing every answer.",
  },
  {
    id: "governance",
    label: "Rule governance",
    short: "Governance",
    box: { x: 450, y: 16, w: 150, h: 64, shape: "store" },
    does: "Rule changes, held as an append-only event log that the application and the pipeline both read.",
    guarantees: "Impact analysis and golden cases come before submission, and a different person approves. A promotion applies in the application at once and in the data at the next build.",
    failure: "Stale analysis or a broken golden case blocks submission. Identity and role checks fail closed.",
  },
  {
    id: "delivery",
    label: "Delivery",
    short: "Delivery",
    box: { x: 250, y: 350, w: 550, h: 44 },
    does: "GitOps to Kubernetes. One registry file defines every component, image and CI path.",
    guarantees: "Images are built once and deployed by digest, and production has one promotion workflow.",
    failure: "Every deployed state is a reviewed commit, so restoring one is the same reviewed change in reverse.",
  },
];

const EDGES: { from: string; to: string; d: string; label?: string; dashed?: boolean }[] = [
  { from: "sources", to: "pipelines", d: "M190 162 H250" },
  { from: "knowledge", to: "pipelines", d: "M190 294 H220 V178 H250" },
  { from: "pipelines", to: "published", d: "M400 164 H450" },
  { from: "published", to: "application", d: "M600 164 H650" },
  { from: "application", to: "assistant", d: "M725 192 V262" },
  { from: "application", to: "governance", d: "M725 136 V48 H600", label: "promoted rule" },
  { from: "governance", to: "pipelines", d: "M450 48 H325 V136" },
  { from: "delivery", to: "pipelines", d: "M325 350 V192", dashed: true },
  { from: "delivery", to: "application", d: "M770 350 V318 M770 262 V192", dashed: true },
];

export default function ArchitectureExplorer() {
  const [active, setActive] = useState("pipelines");
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const baseId = useId();
  const layer = LAYERS.find((l) => l.id === active)!;
  const index = LAYERS.findIndex((l) => l.id === active);

  function onKey(e: KeyboardEvent<HTMLDivElement>) {
    const keys: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
    let next = -1;
    if (e.key in keys) next = (index + keys[e.key] + LAYERS.length) % LAYERS.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = LAYERS.length - 1;
    if (next < 0) return;
    e.preventDefault();
    setActive(LAYERS[next].id);
    tabRefs.current[next]?.focus();
  }

  const connected = (edge: (typeof EDGES)[number]) => edge.from === active || edge.to === active;

  return (
    <div className="ax">
      <div className="ax-tabs" role="tablist" aria-label="Architecture layers" onKeyDown={onKey}>
        {LAYERS.map((l, i) => (
          <button
            key={l.id}
            ref={(el) => {
              tabRefs.current[i] = el;
            }}
            role="tab"
            type="button"
            id={`${baseId}-tab-${l.id}`}
            aria-selected={l.id === active}
            aria-controls={`${baseId}-panel`}
            tabIndex={l.id === active ? 0 : -1}
            className="ax-tab"
            onClick={() => setActive(l.id)}
          >
            {l.short}
          </button>
        ))}
      </div>

      <div className="ax-body">
        <svg className="ax-diagram" viewBox="0 0 820 410" aria-hidden="true">
          <defs>
            <marker id={`${baseId}-arrow`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0 0 L10 5 L0 10 z" fill="var(--ax-edge)" />
            </marker>
            <marker id={`${baseId}-arrow-on`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0 0 L10 5 L0 10 z" fill="var(--accent)" />
            </marker>
          </defs>

          {EDGES.map((e, i) => {
            const on = connected(e);
            return (
              <g key={i}>
                <path
                  d={e.d}
                  className={`ax-edge${on ? " on" : ""}${e.dashed ? " dashed" : ""}`}
                  markerEnd={`url(#${baseId}-${on ? "arrow-on" : "arrow"})`}
                />
                {e.label && (
                  <text x="612" y="40" className="ax-edge-label">
                    {e.label}
                  </text>
                )}
              </g>
            );
          })}

          {LAYERS.map((l) => {
            const { x, y, w, h, shape } = l.box;
            const on = l.id === active;
            return (
              <g key={l.id} className={`ax-node${on ? " on" : ""}`} onClick={() => setActive(l.id)}>
                {shape === "store" ? (
                  <>
                    <path d={`M${x} ${y + 8} v${h - 16} a${w / 2} 8 0 0 0 ${w} 0 v${-(h - 16)}`} className="ax-shape" />
                    <ellipse cx={x + w / 2} cy={y + 8} rx={w / 2} ry={8} className="ax-shape" />
                  </>
                ) : (
                  <rect x={x} y={y} width={w} height={h} rx={10} className="ax-shape" />
                )}
                {l.id === "sources" ? (
                  <>
                    <text x={x + w / 2} y={y + 24} className="ax-label">Sources</text>
                    {["System of record", "Usage evidence", "Market evidence"].map((s, i) => (
                      <text key={s} x={x + w / 2} y={y + 58 + i * 24} className="ax-sub">{s}</text>
                    ))}
                  </>
                ) : (
                  <text x={x + w / 2} y={y + h / 2 + (shape === "store" ? 9 : 5)} className="ax-label">{l.label}</text>
                )}
              </g>
            );
          })}
        </svg>

        <div className="ax-panel" role="tabpanel" id={`${baseId}-panel`} aria-labelledby={`${baseId}-tab-${active}`} aria-live="polite">
          <p className="ax-kicker">Layer {index + 1} of {LAYERS.length}</p>
          <h3>{layer.label}</h3>
          <dl>
            <dt>What it does</dt>
            <dd>{layer.does}</dd>
            <dt>What it guarantees</dt>
            <dd>{layer.guarantees}</dd>
            <dt>When something goes wrong</dt>
            <dd>{layer.failure}</dd>
          </dl>
        </div>
      </div>

      <style>{`
        .ax { --ax-edge: var(--border-strong); border: 1px solid var(--border); border-radius: var(--radius); background: var(--surface); overflow: hidden; }
        .ax-tabs { display: flex; flex-wrap: wrap; gap: 6px; padding: 12px; border-bottom: 1px solid var(--border); background: var(--bg-subtle); }
        .ax-tab {
          font: inherit; font-size: 0.875rem; font-weight: 500; color: var(--text-muted);
          padding: 6px 12px; border-radius: 999px; border: 1px solid var(--border); background: var(--surface); cursor: pointer;
          min-height: 32px;
        }
        .ax-tab:hover { color: var(--text); border-color: var(--border-strong); }
        .ax-tab[aria-selected="true"] { color: #fff; background: var(--accent); border-color: var(--accent); }
        :root[data-theme="dark"] .ax-tab[aria-selected="true"] { color: #0d1117; }
        @media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) .ax-tab[aria-selected="true"] { color: #0d1117; } }
        .ax-body { display: grid; gap: 0; }
        @media (min-width: 960px) { .ax-body { grid-template-columns: minmax(0, 1.55fr) minmax(0, 1fr); } }
        .ax-diagram { display: block; width: 100%; padding: 20px; }
        @media (max-width: 639px) { .ax-diagram { display: none; } }
        .ax-panel { padding: 24px; border-top: 1px solid var(--border); }
        @media (min-width: 960px) { .ax-panel { border-top: 0; border-left: 1px solid var(--border); } }
        .ax-kicker { font-size: 0.75rem; letter-spacing: 0.06em; text-transform: uppercase; color: var(--text-faint); font-weight: 600; margin: 0 0 6px; }
        .ax-panel h3 { margin: 0 0 16px; font-size: 1.25rem; }
        .ax-panel dl { margin: 0; }
        .ax-panel dt { font-size: 0.8125rem; font-weight: 600; color: var(--text); margin-top: 14px; }
        .ax-panel dd { margin: 4px 0 0; color: var(--text-muted); font-size: 0.9375rem; line-height: 1.55; }
        .ax-edge { fill: none; stroke: var(--ax-edge); stroke-width: 1.6; }
        .ax-edge.dashed { stroke-dasharray: 4 5; }
        .ax-edge.on { stroke: var(--accent); stroke-width: 2; stroke-dasharray: 6 6; animation: ax-flow 1.2s linear infinite; }
        @keyframes ax-flow { to { stroke-dashoffset: -24; } }
        .ax-edge-label { font-size: 12px; fill: var(--text-faint); }
        .ax-node { cursor: pointer; }
        .ax-shape { fill: var(--surface); stroke: var(--border-strong); stroke-width: 1.5; transition: fill 150ms, stroke 150ms; }
        .ax-node:hover .ax-shape { stroke: var(--accent); }
        .ax-node.on .ax-shape { fill: var(--accent-soft); stroke: var(--accent); stroke-width: 2; }
        .ax-label { font-size: 14px; font-weight: 600; fill: var(--text); text-anchor: middle; }
        .ax-sub { font-size: 12.5px; fill: var(--text-muted); text-anchor: middle; }
      `}</style>
    </div>
  );
}
