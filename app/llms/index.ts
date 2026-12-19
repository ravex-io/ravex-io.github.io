import { llms } from "fumadocs-core/source";

import { siteUrl } from "@/lib/shared";
import { getPageMarkdownUrl, source } from "@/lib/source";

export function loader() {
  // Link to the Markdown version of each page, with the host, so agents can fetch it directly.
  const markdownUrls = new Map(
    source.getPages().map((page) => [page.url, `${siteUrl}${getPageMarkdownUrl(page).url}`]),
  );
  const index = llms(source)
    .index()
    .replace(/\]\((\/docs[^)]*)\)/g, (link, url) => `](${markdownUrls.get(url) ?? url})`);

  return new Response(
    `${index}\n\n## Full text\n\n- [All pages in one file](${siteUrl}/llms-full.txt): The complete documentation as Markdown.\n`,
  );
}
