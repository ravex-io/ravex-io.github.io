# ravex-docs

Documentation site for [ravex](https://github.com/ravex-io/ravex), a type-safe, plug-and-play real-time chat system for any Node.js server. Live at [ravex-io.github.io](https://ravex-io.github.io).

Built with [React Router](https://reactrouter.com) and [Fumadocs](https://fumadocs.dev), prerendered to static files.

## Getting started

```bash
pnpm install
pnpm dev
```

Other commands: `pnpm build` writes the static site to `build/client`, `pnpm start` serves that build, `pnpm lint` and `pnpm format` check and format the code.

## Project structure

```
content/docs/        # MDX pages (edit these to update the docs)
app/routes/          # Home, docs, search and sitemap routes
app/llms/            # llms.txt, llms-full.txt and per-page Markdown
app/components/      # UI components
app/lib/             # Shared config, content source and the setup prompt
public/              # Static files
```

## Writing docs

Pages live in `content/docs/`. The `meta.json` files set the sidebar order and groups. The page title comes from the frontmatter, so don't repeat it as a heading.

Use an `npm` code fence for install commands. It becomes tabs for npm, pnpm, yarn and bun:

````md
```npm
npm install @ravex/server
```
````

## The setup prompt

`<SetupPrompt />` shows a card that copies a prompt for coding agents. The text is in [`app/lib/setup-prompt.ts`](app/lib/setup-prompt.ts) and is also written into the Markdown versions of the pages that use it. Update it when `@ravex/init` or the public API changes. The README of [ravex-io/ravex](https://github.com/ravex-io/ravex) has a copy of the prompt, so update that too.

## Deployment

Pushing to `main` builds the site and deploys it to GitHub Pages.

## License

MIT
