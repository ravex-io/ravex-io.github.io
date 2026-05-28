# ravex-docs

Documentation site for [ravex](https://github.com/ravex-io/ravex) — a type-safe, plug-and-play real-time chat system for any Node.js server.

Built with [Next.js](https://nextjs.org) and [Fumadocs](https://fumadocs.dev), exported as a fully static site.

## Stack

- **Framework**: Next.js 16 (static export)
- **Docs engine**: Fumadocs (MDX, search, TOC, LLM routes)
- **Styling**: Tailwind CSS v4 + Fumadocs UI (black theme)
- **3D hero**: React Three Fiber + `@react-three/drei`
- **Package manager**: pnpm

## Project structure

```
content/docs/        # MDX source files (edit these to update docs)
src/app/             # Next.js App Router pages and route handlers
src/components/      # UI components (model-viewer, home, mdx, ui)
src/lib/             # Shared config (source, layout, shared constants)
scripts/             # Build-time utilities
public/              # Static assets (logo, 3D model)
```

## Getting started

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

## Building for production

```bash
pnpm build
```

This runs `next build` followed by a `postbuild` step that copies raw markdown source files into `out/docs/` so that any `.md`-suffixed URL (e.g. `/docs/getting-started.md`) serves the raw markdown directly from the CDN.

The static output is in `out/`.

## Writing docs

All documentation lives in `content/docs/` as `.mdx` files. Sidebar order and labels are controlled by `meta.json` files in each directory.

```
content/docs/
├── meta.json              # Top-level sidebar groups
├── index.mdx              # /docs
├── getting-started.mdx    # /docs/getting-started
├── server/
│   ├── meta.json
│   └── *.mdx              # /docs/server/*
├── client/
│   ├── meta.json
│   └── *.mdx              # /docs/client/*
└── guides/
    ├── meta.json
    └── *.mdx              # /docs/guides/*
```

## Configuration

Key constants are in [`src/lib/shared.ts`](src/lib/shared.ts):

```ts
export const appName = 'ravex';
export const docsRoute = '/docs';
export const gitConfig = {
  user: 'ravex-io',
  repo: 'ravex',
  branch: 'main',
};
```

## Features

- **Static export** — deploy anywhere (GitHub Pages, Cloudflare Pages, S3, etc.)
- **Full-text search** — Orama-powered, pre-indexed at build time
- **OG images** — Auto-generated per page at `/og/docs/[...slug]/image.png`
- **LLM-friendly** — `/llms.txt`, `/llms-full.txt`, and raw markdown at `/docs/**/*.md`
- **Sitemap & robots** — Auto-generated from content

## Deployment

Deploy the `out/` directory to any static host. No server required.

```bash
pnpm build   # generates out/
```

For **Cloudflare Pages**, set build command to `pnpm build` and output directory to `out`.  
For **GitHub Pages**, push the `out/` directory or use a deploy action.

## License

MIT
