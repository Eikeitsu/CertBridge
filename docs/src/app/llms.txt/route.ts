import { source } from "@/lib/source";

export const revalidate = false;

const SITE_ORIGIN = "https://eikeitsu.github.io/CertBridge";

export async function GET() {
  const lines: string[] = [
    "# CertBridge (证书桥)",
    "",
    "> System CA injection module for Magisk / KernelSU / APatch (Android 7–18).",
    "",
    "## 中文文档",
    "",
  ];

  for (const page of source.getPages("zh")) {
    const desc = page.data.description ? `: ${page.data.description}` : "";
    lines.push(`- [${page.data.title}](${SITE_ORIGIN}${page.url})${desc}`);
  }

  lines.push("", "## English Docs", "");
  for (const page of source.getPages("en")) {
    const desc = page.data.description ? `: ${page.data.description}` : "";
    lines.push(`- [${page.data.title}](${SITE_ORIGIN}${page.url})${desc}`);
  }

  lines.push(
    "",
    "## Full Content",
    "",
    `- [llms-full.txt](${SITE_ORIGIN}/llms-full.txt)`,
    "",
  );

  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
