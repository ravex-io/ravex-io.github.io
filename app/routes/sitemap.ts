import { source } from '@/lib/source';
import { siteUrl } from '@/lib/shared';

export async function loader() {
  const pages = source.getPages();

  const seen = new Set<string>();
  const urls = [
    { loc: siteUrl, priority: '1.0' },
    ...pages.map((page) => ({
      loc: `${siteUrl}${page.url}`,
      priority: page.url === '/docs' ? '0.9' : '0.8',
    })),
  ].filter(({ loc }) => (seen.has(loc) ? false : seen.add(loc) && true));

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(({ loc, priority }) => `  <url>\n    <loc>${loc}</loc>\n    <priority>${priority}</priority>\n  </url>`).join('\n')}
</urlset>`;

  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml', 'Cache-Control': 'public, max-age=3600' },
  });
}
