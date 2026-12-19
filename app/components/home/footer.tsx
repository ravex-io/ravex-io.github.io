import { DynamicCodeBlock } from "fumadocs-ui/components/dynamic-codeblock";
import { Link } from "react-router";

import { Button } from "@/components/ui/button";
import { gitConfig } from "@/lib/shared";

const repoUrl = `https://github.com/${gitConfig.user}/${gitConfig.repo}`;

export function ClosingCall() {
  return (
    <section className="relative isolate overflow-hidden border-t">
      {/* The logo as a cropped silhouette, in the page's accent. */}
      <div
        aria-hidden
        className="absolute top-1/2 -right-24 -z-10 size-[34rem] -translate-y-1/2 bg-raven opacity-15 mask-[url(/logo.svg)] mask-contain mask-center mask-no-repeat max-md:opacity-10 lg:right-12"
      />
      <div className="mx-auto w-full max-w-[1400px] px-4 py-24 md:py-32">
        <h2 className="max-w-[16ch] text-4xl font-medium tracking-tight text-balance md:text-5xl">
          Send your first message
        </h2>
        <p className="mt-4 max-w-[48ch] text-lg text-pretty text-fd-foreground/80">
          Run this in your app's folder. The demo it adds delivers a message between two users on
          your machine.
        </p>
        <DynamicCodeBlock
          lang="bash"
          code={"npx @ravex/init\nnode ravex/demo.mjs"}
          codeblock={{ className: "mt-8 mb-8 max-w-md" }}
        />
        <Button size="lg" asChild>
          <Link to="/docs/getting-started">Get Started</Link>
        </Button>
      </div>
    </section>
  );
}

const FOOTER_LINKS = [
  {
    title: "Documentation",
    links: [
      { text: "Introduction", href: "/docs" },
      { text: "Add to an Existing App", href: "/docs/add-to-existing-app" },
      { text: "Server SDK", href: "/docs/server" },
      { text: "Client SDK", href: "/docs/client" },
    ],
  },
  {
    title: "Packages",
    links: [
      { text: "@ravex/server", href: "https://www.npmjs.com/package/@ravex/server" },
      { text: "@ravex/client", href: "https://www.npmjs.com/package/@ravex/client" },
      { text: "@ravex/init", href: "https://www.npmjs.com/package/@ravex/init" },
    ],
  },
  {
    title: "Project",
    links: [
      { text: "GitHub", href: repoUrl },
      { text: "Changelog", href: `${repoUrl}/blob/main/CHANGELOG.md` },
      { text: "Contributing", href: `${repoUrl}/blob/main/CONTRIBUTING.md` },
      { text: "MIT License", href: `${repoUrl}/blob/main/LICENSE` },
    ],
  },
  {
    title: "For coding agents",
    links: [
      { text: "llms.txt", href: "/llms.txt" },
      { text: "llms-full.txt", href: "/llms-full.txt" },
    ],
  },
];

const footerLink =
  "inline-block rounded-sm py-1 text-fd-muted-foreground transition-colors hover:text-fd-foreground focus-visible:ring-2 focus-visible:ring-fd-ring focus-visible:outline-none";

export function Footer() {
  return (
    <footer className="border-t">
      <div className="mx-auto grid w-full max-w-[1400px] grid-cols-2 gap-x-8 gap-y-10 px-4 py-14 text-sm md:grid-cols-4">
        {FOOTER_LINKS.map(({ title, links }) => (
          <nav key={title} aria-label={title}>
            <p className="font-medium">{title}</p>
            <ul className="mt-3 space-y-1">
              {links.map(({ text, href }) => (
                <li key={href}>
                  {href.startsWith("/docs") ? (
                    <Link to={href} className={footerLink}>
                      {text}
                    </Link>
                  ) : (
                    // Outside the app's pages: other sites and plain text files.
                    <a href={href} className={footerLink}>
                      {text}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
    </footer>
  );
}
