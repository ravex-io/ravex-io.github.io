import { setupPrompt } from "@/lib/setup-prompt";
import { siteUrl } from "@/lib/shared";
import { getLLMText, source } from "@/lib/source";

export async function loader() {
  // Sidebar order, so readers meet the setup guides before the reference pages.
  const order = new Map<string, number>();
  for (const node of source.getPageTree().children) {
    if (node.type === "page") order.set(node.url, order.size);
  }
  const position = (url: string) => order.get(url) ?? order.size;
  const pages = [...source.getPages()].sort((a, b) => position(a.url) - position(b.url));

  const text = (await Promise.all(pages.map(getLLMText))).join("\n\n");

  // The setup prompt sends agents to this file, so don't repeat it here.
  return new Response(
    text.replaceAll(
      `\`\`\`text\n${setupPrompt}\`\`\``,
      () => `The prompt is at ${siteUrl}/docs/getting-started#set-up-with-a-coding-agent.`,
    ),
  );
}
