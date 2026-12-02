# AGENTS.md

> Authoritative context for AI agents in this project.
> Keep this in sync with the code and the specification. If behavior, commands,
> layout, or dependencies change, update this file — it is read before anything else.
> Section 5 (Dependencies) is derived from `pyproject.toml`; keep the manifest current
> instead of editing that section by hand.

## 1. What this is

DYP ("Do your project", pronounced "dwipe") is a project management application that
combines WBS, OBS, Gantt, PERT, RACI, and FMEA in one linked model, with real-time
collaboration. It is built in Python with a PySide6 desktop client and a server that
runs with an Urwid TUI or headless. The repository is currently **specification-first**:
the design lives in `docs/docs/specification/`, and application code under `src/` is
added by the build phase.

## 2. Tech stack

- Languages: Python 3.11–3.13 (3.14 is not supported until PySide6 wheels exist).
- Frameworks: PySide6 (Qt 6) desktop client; FastAPI + uvicorn server; Urwid TUI;
  pycrdt + pycrdt-websocket for CRDT collaboration; SQLAlchemy 2.0 + Alembic on
  SQLite; pydantic for wire schemas; lxml for MSPDI; boto3 for S3.
- Tooling: `uv` (environment and lock), `ruff` (format and lint), `mypy` (types),
  `pytest` + `hypothesis` + `pytest-qt` (tests), `import-linter` (architecture),
  `PyInstaller` (packaging), Docusaurus (docs).

## 3. Commands

| Task | Command |
|------|---------|
| Install | `uv sync --all-groups` |
| Test | `uv run pytest` |
| Lint | `uv run ruff check . && uv run ruff format --check .` |
| Typecheck | `uv run mypy src/dyp` |
| Run (client) | `uv run dyp client` |
| Run (server, TUI) | `uv run dyp server serve` |
| Run (server, headless) | `uv run dyp server serve --no-tui` |
| Build executables | `uv run pyinstaller packaging/dyp.spec` (and `dyp-client.spec`, `dyp-server.spec`) |
| Docs (install) | `npm --prefix docs ci` |
| Docs (build) | `npm --prefix docs run build` |

Always run through `uv run` so the locked environment is used. Do not add a second
package manager or a requirements file.

## 4. Project layout

```text
.
├── AGENTS.md                  # this file
├── pyproject.toml             # metadata, dependencies, tool configuration
├── uv.lock                    # locked dependency graph
├── src/dyp/
│   ├── core/                  # pure model, scheduling, derivation, validation
│   │   ├── model/             # entities, value objects, invariants
│   │   ├── schedule/          # calendar, forward/backward pass, PERT
│   │   ├── derive/            # WBS codes, rollups, RACI, links
│   │   ├── validation/        # integrity checks and diagnostics
│   │   ├── importers/         # MSPDI, JSON, and single-file .dyp readers
│   │   └── exporters/         # MSPDI, JSON, single-file .dyp, CSV writers
│   ├── diagrams/              # module contract, registry, query, extensions
│   ├── layout/                # Graphviz adapter, deterministic fallback, cache
│   ├── plugins/               # manifest, allowlist, loader, client plugin API
│   ├── collab/                # CRDT document mapping, migrations, awareness
│   ├── protocol/              # pydantic wire schemas and error envelopes
│   ├── client/                # PySide6 app, diagrams, views, models, services
│   │   └── export/            # image/PDF renderers and XLSX writer
│   ├── server/                # FastAPI app, API, rooms, TUI, CLI
│   ├── storage/               # metadata DB, YStores, blob backends
│   ├── config/                # TOML loading, env overrides, validation
│   └── resources/             # icons, templates, default config
├── tests/                     # unit, integration, ui, performance, fixtures
├── packaging/                 # PyInstaller specs and build scripts
└── docs/                      # Docusaurus site (specification and reference)
```

## 5. Dependencies / libraries

| Library | Purpose | Notes |
|---------|---------|-------|
| `pycrdt` | Shared document CRDT | Yrs binding; document schema in `collab/` |
| `pycrdt-websocket` | Rooms, sync, awareness | Uses its `YStore` protocol |
| `fastapi` / `uvicorn` | HTTP and WebSocket server | One worker only; rooms are in memory |
| `pydantic` | Request/response and config schemas | Boundary layer only, not core |
| `PySide6` | Desktop GUI | Qt 6; no QtWebEngine; imageformats PNG/JPEG/WEBP are required by export |
| `qasync` | asyncio + Qt event loop | Client-side only |
| `httpx` | REST client | Async; used by client services |
| `openpyxl` | XLSX table export | Client-only; written from a frozen snapshot; neutralizes formula prefixes |
| `urwid` | Terminal UI | SSH- and tmux-safe |
| `sqlalchemy` / `alembic` | Metadata database and migrations | SQLite, WAL |
| `boto3` | S3 blob backend | Optional extra |
| `lxml` | MSPDI parsing | Hardened parser settings |
| `argon2-cffi` | Password hashing | Argon2id |
| `pyjwt` | Access tokens | Signed JWT |
| `platformdirs` | Config and data paths | Per-OS locations |
| `pytest`, `hypothesis`, `pytest-qt` | Tests | UI tests need `QT_QPA_PLATFORM=offscreen` |
| `ruff`, `mypy`, `import-linter` | Quality gates | Run in CI |
| `graphviz` (external `dot`) | Diagram layout | Bundled EPL-1.0 runtime in client/full builds; `dot -Tjson` on stdin; server never bundles or runs it |
| `pyinstaller` | Frozen executables | onefile release; onedir is development-only |

## 6. Conventions

- Style: PEP 8 via `ruff format`; line length and rules are in `pyproject.toml`.
- Types: full annotations on public functions; `mypy` strict for `core`, `collab`,
  and `protocol`.
- Core purity: `core/` uses the standard library only and performs no I/O, no network,
  and no clock reads beyond injected values. This is enforced by `import-linter`.
- Boundaries: dataclasses in the core, pydantic models in `protocol/` and `server/api/`.
- Identifiers: UUIDv7 strings generated through the injectable factory; composite keys
  are `item_id:member_id` and `predecessor_id:successor_id`.
- Time: UTC RFC 3339 for timestamps, `YYYY-MM-DD` for dates, working days for
  durations, integer minutes for effort.
- Derived values are never stored: dates, floats, WBS codes, RACI results, and RPN are
  recomputed.
- Tombstones: deletions set `deleted = true`; do not remove records on edit paths.
- Tests: new behavior needs unit tests; API and WebSocket changes need integration
  tests; UI changes need offscreen tests.
- Architecture decisions live in `docs/docs/specification/architecture.mdx` (ADR-01 to
  ADR-18). Do not contradict them without updating the document.
- Diagrams are modules: read a frozen snapshot through `DiagramQuery`, return an
  `EditPlan`, never import another module or touch the CRDT document directly.
- Graphviz output is geometry only. Render it with Qt graphics items; do not add a web
  view or a second window.
- Plugins are optional, client-only, disabled by default, and never loaded by the
  server. Unknown extension namespaces must survive every save.
- Exports are client-side and read from a frozen snapshot: diagrams/tables to
  PNG/JPEG/WEBP/PDF, tables also to XLSX. Modules declare `ExportSpec`; the shared
  `ExportService` owns the dialog, rendering, and atomic file write. Never write a
  destination from a module, and never add a server-side renderer.

## 7. Architecture

One CRDT document per project stores the work items, organization, members,
dependencies, assignments, failure modes, comments, and baselines. Every view (WBS,
OBS, Gantt, PERT, RACI, FMEA) is a **projection** of that document; cross-methodology
links such as WBS + OBS → RACI are computed by `core/derive`, never stored. The Gantt
and PERT share one precedence network, but not one schedule. PERT is a duration-only
layer: it reads estimates and dependencies, produces expected duration, duration float,
logical critical path, and probability for a target duration, and never reads the
calendar or assigns dates. The Gantt is the calendar layer and is the only view that
assigns dates. PERT can be drawn activity-on-node or activity-on-arrow; the project
setting `pert_notation` selects the drawing and never changes durations or the critical
path. The Gantt calendar supports a working week, a weekends toggle (on by default),
one-off and recurring days off, and seven disabled-by-default holiday packs; PERT is
never affected by them. RACI `R` holders
feed the optional responsibility-overlap policy, whose `prevent` sequencing is derived
(never stored as dependencies). FMEA uses one project-wide O/S/D integer scale
(`fmea_scale_min` … `fmea_scale_max`, default 1–10) and ordered criticality bands;
RPN, normalized percentage, and band are derived. Per-user action-column visibility is
a view preference, never a data deletion. Every view exports through the client-side
`ExportService`: PNG/JPEG/WEBP/PDF for all diagrams and tables, plus XLSX for table
surfaces; diagram exports cover the full extent, and table exports use the current
view or the full table. Core modules must support every format their surface offers;
plugins may support a subset. All roles, including viewers, export locally; the server
never logs a local export, and only `dyp-server project export` is audited.

The client is local-first: it edits a local `pycrdt` document and syncs over a Yjs
binary WebSocket to a room on the server. The server authenticates, authorizes, relays
updates, persists them in a per-project SQLite `YStore`, and serves the REST API for
accounts, projects, imports, exports, and backups. The same server process can run a
TUI or run headless; the combined binary embeds the server for desktop-only use.

A project export is **one SQLite `.dyp` file** containing the manifest, document, and
attachment BLOBs — no ZIP, directory, or sidecars. Runtime storage is deliberately
multi-file (metadata DB, per-project CRDT stores, blobs, backups) to isolate write
contention and corruption; portability is always the single-file export/import path.

Diagrams are registered modules, not a static list in `MainWindow`. A module declares
a descriptor and implements build, commands, validation, and an edit plan; built-ins and
plugins use the same registry. Graph-shaped modules send deterministic DOT to
`dot -Tjson` in a worker and render the returned geometry with Qt inside the project
window; a deterministic layered fallback covers a missing or slow Graphviz. Module data
that is not core-affecting lives in a namespaced top-level `extensions` collection,
which the server preserves but never interprets. Optional client plugins are disabled by
default and allowlisted; they never run on the server.

Read `docs/docs/specification/architecture.mdx` before changing module boundaries.

## 8. Where to find information

- Goals, scope, open decisions → `docs/docs/specification/vision-and-scope.mdx`
- Numbered requirements and acceptance criteria → `docs/docs/specification/requirements.mdx`
- PERT notation and localized method vocabulary → `docs/docs/specification/localization.mdx`
- Diagram module contract, Graphviz layout, plugins, export spec → `docs/docs/specification/diagram-platform.mdx`
- View/table export formats, scopes, limits → `docs/docs/reference/exporting.mdx`
- Architecture and ADRs → `docs/docs/specification/architecture.mdx`
- Entities and invariants → `docs/docs/specification/domain-model.mdx`
- WBS/OBS → RACI and other links → `docs/docs/specification/methodology-links.mdx`
- Scheduling, constraints, PERT math → `docs/docs/specification/scheduling.mdx`
- Collaboration protocol and roles → `docs/docs/specification/collaboration.mdx`
- REST and WebSocket API → `docs/docs/specification/api.mdx`
- Data directory, SQLite, blobs → `docs/docs/specification/storage.mdx`
- Client structure → `docs/docs/specification/client.mdx`
- Server modes and deployment → `docs/docs/specification/server.mdx`
- Packaging → `docs/docs/specification/packaging.mdx`
- MSPDI → `docs/docs/specification/interoperability.mdx`
- Security → `docs/docs/specification/security.mdx`
- Tests and CI → `docs/docs/specification/testing.mdx`
- Config keys → `docs/docs/reference/configuration.mdx`
- Commands → `docs/docs/reference/cli.mdx`
- File formats → `docs/docs/reference/file-formats.mdx`
- Holiday packs → `docs/docs/reference/holiday-packs.mdx`
- Terms → `docs/docs/reference/glossary.mdx`
- Published site → <https://guillaume.github.io/dyp/>

## 9. Gotchas

- **Python 3.14 is not a target.** PySide6 wheels lag; use 3.11–3.13. `uv` may pick a
  newer interpreter if the constraint is not pinned.
- **One server worker.** Rooms live in process memory; running multiple uvicorn workers
  diverges CRDT state. Scale by project, not by worker.
- **Do not store derived data.** Schedule dates, WBS codes, RACI rows, RPN, normalized
  FMEA risk, and criticality bands are computed on read. Persisting them creates two
  sources of truth.
- **PERT has no dates.** Do not pass a calendar or date into the PERT layer; a change
  that makes Gantt dates is a bug in the layer boundary.
- **Days off are shared calendar data.** Weekends are non-working by default; a pack is
  disabled until enabled, and a disabled holiday key must survive pack disable/re-enable.
- **FMEA scale changes are validated, never clamped.** One scale applies to O, S, and D;
  a change that leaves a stored score out of range is rejected with the offenders
  listed. Hiding action columns must not remove action data from the document; view and
  table exports omit hidden columns, while CSV and project-file exports retain the
  stored actions.
- **CRDT keys are deterministic.** Assignments and dependencies use composite string
  keys; random keys create duplicates under concurrency.
- **Tombstones are permanent until purge.** Filter `deleted` on read, never delete from
  the map on a user action.
- **Docs build fails on broken links.** `onBrokenLinks: 'throw'` is intentional; fix
  links rather than relaxing it. MDX treats raw `<` in prose as JSX — escape it or use
  backticks.
- **PlantUML renders in the browser.** The docs build does not validate PlantUML or
  contact the rendering server; a diagram can break only when viewed.
- **No cross-compilation.** Build Windows artefacts on Windows, macOS on macOS, Linux on
  Linux; the CI matrix does this.
- **Config is not in the data directory.** It is resolved through `platformdirs`; the
  data directory holds databases, attachments, backups, and logs.
- **Migrations back up first.** Never run Alembic against a live data directory without
  the pre-migration backup path.
- **Graphviz is geometry, not UI.** Bundle `dot` with its plugins/config; parse
  `-Tjson` and draw in Qt. A bare copied `dot` fails when it cannot find its plugins.
- **Plugin code is trusted, not sandboxed.** `plugins.enabled=false` and the allowlist
  are the consent boundary; never load plugin code in the server or from a project file.
- **Extensions are opaque.** Preserve unknown namespaces through load, merge, `.dyp`,
  and JSON; do not feed them into core schedule or RACI computation.
- **AOA is read-only.** Do not write event nodes or dummy arrows on a notation switch;
  only the drawing changes.
- **Export needs Qt writers.** PNG/JPEG/WEBP are separate Qt plugins, PDF uses
  `QPdfWriter`, and XLSX needs `openpyxl`/`et_xmlfile` in the frozen client. Test all
  formats on a clean bundle; a running client can still lack an image writer.
- **Exported strings are untrusted.** Spreadsheet cells beginning `=`, `+`, `-`, or `@`
  must be neutralized; never create hyperlinks, formulas, or external links from
  project text.
- **Import is hardened by default.** Do not relax `lxml` parser flags or `.dyp`
  container limits without a security review.

## 10. Agent setup (opencode)

No repository-specific opencode configuration exists yet. When adding subagents or
commands, keep them in `.opencode/` and document required MCP servers here. The docs
workflow uses the Context7 MCP server for library API verification; it is optional for
code work. The build-orchestrator, not the architect, runs implementation and
verification.
