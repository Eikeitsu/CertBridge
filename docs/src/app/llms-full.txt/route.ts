import { source } from "@/lib/source";

export const revalidate = false;

const SITE_ORIGIN = "https://eikeitsu.github.io/CertBridge";

export async function GET() {
  const allPages = [...source.getPages("zh"), ...source.getPages("en")];
  const chunks = await Promise.all(
    allPages.map(async (page) => {
      const text = await page.data.getText("processed");
      return `# ${page.data.title}\nURL: ${SITE_ORIGIN}${page.url}\n\n${text}`;
    }),
  );

  return new Response(chunks.join("\n\n---\n\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
