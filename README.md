# AutomataWiki (`KnowYourControl`)

[![React](https://img.shields.io/badge/React-19.1-61DAFB)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6.3-646CFF)](https://vite.dev/)
[![Ontology](https://img.shields.io/badge/Knowledge_Graph-MDX_%2B_SQL_Ontology-10A37F)](#architecture--knowledge-graph-pipeline)

**AutomataWiki** is an interactive, three-pane **Controls Engineering Knowledge Workbench & Concept Graph** designed for PLC, motion control, and industrial automation engineers—as well as AI coding agents that require structured, citation-backed domain knowledge.

Rather than burying troubleshooting procedures and PLCopen motion rules inside static PDF manuals, AutomataWiki compiles structured MDX engineering notes into a navigable **1-hop / 2-hop concept ontology** (`public/graph.json`) where every relationship between signals, function blocks, hardware modules, and fault modes is explicitly typed and linked.

---

## Key Capabilities

- **Three-Pane Technical Workbench**:
  1. **Domain Taxonomy & Search Sidebar (`260px`)**: Instant full-text and tag filtering across core industrial control categories, plus quick-filter chips and a `⌘K` / `Ctrl+K` command search modal.
  2. **Structured Technical Reading Canvas (`760px`)**: High-contrast engineering articles featuring Quick Facts cards, I/O signal tables, IEC 61131-3 / PLCopen code blocks, callouts, and interactive `[[WikiLinks]]`.
  3. **Interactive Concept Graph & Evidence Inspector (`380px`)**: Force-free radial/layered SVG knowledge graph (`1-hop` and `2-hop` neighborhood views) paired with an Evidence Panel that explains *why* two industrial concepts are connected and jumps directly to the supporting section.
- **Build-Time Ontology Compilation (`scripts/generate-graph.mjs`)**: Parses MDX frontmatter, `[[WikiLinks]]`, and section anchors at build time to emit a validated `public/graph.json` node/edge topology.
- **Relational Ontology Schema (`docs/ontology-sql-design.sql`)**: Includes a production-ready SQL ontology schema for persisting concept nodes, typed directed edges, hardware specifications, and troubleshooting evidence for RAG / AI agent retrieval.

---

## Domain Coverage

| Category ID | Domain Area | Core Topics Covered |
| :--- | :--- | :--- |
| `digital-io` | **Digital I/O** | Discrete signal wiring, sinking vs. sourcing modules, debounce filtering, field reliability |
| `plc-fundamentals` | **PLC Fundamentals** | Cyclic scan behavior, deterministic task scheduling, IEC 61131-3 function blocks, state patterns |
| `analog-signals` | **Analog Signals** | `4–20 mA` current loops, `0–10 V` voltage signals, ADC scaling, resolution, shielding & noise |
| `motion-control` | **Motion Control** | PLCopen axis state machines, homing sequences, `MC_Power` / `MC_MoveAbsolute`, servo drive faults |
| `troubleshooting` | **Troubleshooting** | Systematic field checks for alarms, safety interlocks, sensor bounce, and axis following error |

---

## Architecture & Knowledge Graph Pipeline

```mermaid
flowchart LR
    MDX["Structured MDX Articles<br/>(src/content/articles/*.mdx)"] --> Parser["Graph Compiler<br/>(scripts/generate-graph.mjs)"]
    Parser --> JSON["Static Ontology Artifact<br/>(public/graph.json)"]
    MDX --> Loader["Runtime MDX & WikiLink Parser<br/>(src/content/markdown.ts)"]
    JSON --> GraphEngine["1-Hop / 2-Hop Neighborhood Engine<br/>(src/content/graph.ts)"]
    Loader --> UI["3-Pane React 19 Workbench<br/>(Index | Article | Graph + Evidence)"]
    GraphEngine --> UI
```

---

## Quick Start

### Prerequisites
- **Node.js** 20+
- **npm** 9+

### Installation & Development

```bash
# Clone the repository
git clone https://github.com/controlguy-ys/AutomataWiki.git
cd AutomataWiki

# Install dependencies
npm install

# Generate the concept graph and start the Vite development server
npm run dev
```

### Build & Verification

```bash
# Regenerate public/graph.json, run TypeScript typechecking, and build production bundle
npm run build

# Run the search & ontology unit test suite
npm test
```

---

## Project Structure

```text
AutomataWiki/
├── docs/
│   └── ontology-sql-design.sql    # Relational SQL schema for industrial concept ontology
├── public/
│   └── graph.json                 # Generated concept graph nodes & typed edges
├── scripts/
│   └── generate-graph.mjs         # Build-time MDX -> graph.json compiler
├── src/
│   ├── content/
│   │   ├── articles/              # Domain MDX articles (Digital IO, PLC, Analog, Motion, Troubleshooting)
│   │   ├── articles.ts            # Eager MDX module loader
│   │   ├── categories.ts          # Domain taxonomy definitions
│   │   ├── graph.ts               # Concept graph builder & neighborhood traversal
│   │   ├── markdown.ts            # Frontmatter, WikiLink, and section parser
│   │   └── types.ts               # TypeScript contracts for articles, nodes, and edges
│   ├── App.tsx                    # 3-pane workbench UI & keyboard navigation
│   ├── search.ts                  # Deterministic ranking & query engine
│   ├── search.test.ts             # Automated unit tests for search & filtering
│   └── styles.css                 # Technical documentation design system
├── DESIGN.md                      # UI/UX and typography specification
└── package.json
```

---

## Companion Projects

- **[`br-automation-pvi-mcp-server`](https://github.com/controlguy-ys/br-automation-pvi-mcp-server)** — 38-tool MCP server connecting AI agents to B&R Automation Studio and live PVI targets.
- **[`OpenDigitalTwin`](https://github.com/controlguy-ys/OpenDigitalTwin)** — Browser-first 3D multi-robot workcell and OPC UA digital twin simulator.
- **[`automation-engineering-with-codex`](https://github.com/controlguy-ys/automation-engineering-with-codex)** — Reference architecture for verifiable AI agent harnesses in industrial automation.
