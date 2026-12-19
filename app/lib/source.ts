import { docs } from "collections/server";
import { loader } from "fumadocs-core/source";

import { setupPrompt } from "./setup-prompt";
import { docsContentRoute, docsRoute, siteUrl } from "./shared";

export const source = loader({
  source: docs.toFumadocsSource(),
  baseUrl: docsRoute,
});

export function getPageMarkdownUrl(page: (typeof source)["$inferPage"]) {
  const segments = [...page.slugs, "content.md"];

  return {
    segments,
    url: `${docsContentRoute}/${segments.join("/")}`,
  };
}

export async function getLLMText(page: (typeof source)["$inferPage"]) {
  const processed = await page.data.getText("processed");

  // This text is read outside the site, so links need the host and the prompt must be spelled out.
  const text = processed
    .replaceAll("](/docs", `](${siteUrl}/docs`)
    .replaceAll('href="/docs', `href="${siteUrl}/docs`)
    .replaceAll("<SetupPrompt />", () => `\`\`\`text\n${setupPrompt}\`\`\``);

  return `# ${page.data.title} (${siteUrl}${page.url})

${text}`;
}
