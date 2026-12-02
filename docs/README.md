# DYP documentation site

The DYP specification and reference are a [Docusaurus](https://docusaurus.io/) site.
From the repository root, the content lives in `docs/docs/`:

- `docs/docs/introduction.mdx` — entry point and reading order.
- `docs/docs/specification/` — vision, requirements, architecture, domain model, and
  the methodology, collaboration, API, storage, client, server, packaging,
  interoperability, security, testing, and roadmap pages.
- `docs/docs/reference/` — configuration, CLI, file formats, and glossary.

## Local development

```bash
npm ci
npm run start
```

The dev server prints its URL; edits reload in the browser.

## Build

```bash
npm run build
```

The build treats broken internal links as errors (`onBrokenLinks: 'throw'`) and
writes static files to `build/`. Preview them with `npm run serve`.

## Diagrams

Mermaid fences render from `@docusaurus/theme-mermaid`. PlantUML fences tagged
`plantuml` render in the browser through the public PlantUML server; the build itself
does not contact it. To use a self-hosted server, set `serverUrlLight` and
`serverUrlDark` in the `plantuml` theme options in `docusaurus.config.ts`.

## Deployment

The site is configured for GitHub Pages at `https://guillaume.github.io/dyp/`:

```bash
GIT_USER=guillaume npm run deploy
```

Change `url`, `baseUrl`, `organizationName`, and `projectName` in
`docusaurus.config.ts` if the repository moves.
