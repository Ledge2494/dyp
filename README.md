# DYP

**Do your project.** DYP is a project-management application built around one linked
project model rather than a collection of separate tools. WBS, OBS, Gantt, PERT, RACI,
and FMEA are projections of the same work items, dependencies, people, and assignments,
so cross-method views such as WBS + OBS → RACI are derived instead of maintained by
hand.

DYP is designed for single users and small teams: a local-first PySide6 desktop client,
real-time collaborative editing, a server that can run as an SSH/tmux-friendly TUI or
headless, and a portable project that fits in one file.

> **Status: specification-first.** The repository currently contains the documentation
> and specification under `docs/`; application code under `src/` is added by the build
> phase. The commands below describe the intended development workflow.

## What it does

- **Six linked methodologies**: WBS, OBS, Gantt, PERT, RACI, and FMEA.
- **Cross-method derivation**: WBS + OBS produce RACI; PERT estimates feed the Gantt;
  FMEA actions can become work packages; every view shares selection and identifiers.
- **Collaboration**: CRDT documents (`pycrdt`), Yjs WebSocket sync, presence, offline
  editing, and role-based access.
- **One project, one file**: a `.dyp` export is a single SQLite database containing the
  manifest, document, and attachments. There are no sidecars.
- **Diagrams that fit the desktop**: Graphviz computes layout geometry; the client
  renders it inside the Qt window with `QGraphicsView`.
- **Export anywhere**: every diagram and table to PNG, JPEG, WEBP, or PDF; tables also
  to Excel `.xlsx`.
- **Calendars that match reality**: working weeks, weekends, one-off and recurring days
  off, and optional national holiday packs.
- **Interoperability**: MS Project XML (MSPDI) and ProjectLibre import/export, plus
  JSON and CSV.

## Architecture

DYP is Python 3.11–3.13 and follows a client-server design:

| Layer | Technology |
|---|---|
| Desktop client | PySide6 / Qt 6, qasync, Graphviz geometry |
| Server | FastAPI + uvicorn, Urwid TUI or headless |
| Collaboration | pycrdt + pycrdt-websocket over a Yjs binary WebSocket |
| Storage | SQLite metadata DB, per-project CRDT stores, filesystem/FTP/S3 blobs |
| Packaging | PyInstaller onefile: full, client-only, server-only |

The combined binary embeds the server for desktop-only use; the split binaries support
a GUI client against a remote or local server. Runtime storage is deliberately
multi-file for isolation and recovery; portability is always the single-file `.dyp`
export/import path.

## Repository layout

```text
.
├── AGENTS.md       # context and conventions for AI agents
├── docs/           # Docusaurus site: specification, reference, decisions
├── src/            # application code (added by the build phase)
└── tests/          # unit, integration, UI, and performance tests
```

## Documentation

The documentation is a Docusaurus site. To run it locally:

```bash
npm --prefix docs ci
npm --prefix docs start
```

Build the static site with:

```bash
npm --prefix docs run build
```

Start here:

- [Introduction](docs/docs/introduction.mdx)
- [Vision and scope](docs/docs/specification/vision-and-scope.mdx)
- [Requirements](docs/docs/specification/requirements.mdx)
- [Architecture](docs/docs/specification/architecture.mdx)
- [Domain model](docs/docs/specification/domain-model.mdx)
- [Diagram platform](docs/docs/specification/diagram-platform.mdx)
- [Desktop client](docs/docs/specification/client.mdx)
- [Configuration](docs/docs/reference/configuration.mdx)
- [CLI](docs/docs/reference/cli.mdx)
- [File formats](docs/docs/reference/file-formats.mdx)

Published site: <https://guillaume.github.io/dyp/>

## Development

The implementation phase uses `uv`, `ruff`, `mypy`, and `pytest`; the full command
set and architecture rules are in [AGENTS.md](AGENTS.md). In short:

```bash
uv sync --all-groups
uv run pytest
uv run ruff check . && uv run ruff format --check .
uv run mypy src/dyp
```

Read [AGENTS.md](AGENTS.md) before changing code, and the relevant specification page
before changing behavior. Architecture decisions are recorded as ADRs in
[docs/docs/specification/architecture.mdx](docs/docs/specification/architecture.mdx).

## License

Not yet finalized. See open decision D1 in
[vision-and-scope.mdx](docs/docs/specification/vision-and-scope.mdx); Apache-2.0 is the
current proposal.
