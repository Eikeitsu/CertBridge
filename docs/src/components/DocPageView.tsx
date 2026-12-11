import { source } from "@/lib/source";
import {
  DocsBody,
  DocsDescription,
  DocsPage,
  DocsTitle,
} from "fumadocs-ui/layouts/docs/page";
import { notFound } from "next/navigation";
import { getMDXComponents } from "@/mdx-components";
import { PageActions } from "@/components/PageActions";
import type { Metadata } from "next";

const SITE_ORIGIN = "https://eikeitsu.github.io/CertBridge";
const GITHUB_BLOB_BASE = "https://github.com/Eikeitsu/CertBridge/blob/main/docs/content";

export async function renderDocPage(slug: string[], locale: "zh" | "en") {
  const page = source.getPage(slug, locale);
  if (!page) notFound();

  const MDX = page.data.body;
  const markdown = await page.data.getText("processed");
  const githubUrl = `${GITHUB_BLOB_BASE}/${page.path}`;
  const pageUrl = `${SITE_ORIGIN}${page.url}`;

  return (
    <DocsPage
      toc={page.data.toc}
      full={page.data.full}
      tableOfContent={{ style: "clerk" }}
      breadcrumb={{ enabled: true }}
      footer={{ enabled: true }}
    >
      <DocsTitle>{page.data.title}</DocsTitle>
      {page.data.description && (
        <DocsDescription>{page.data.description}</DocsDescription>
      )}
      <div className="mb-3 border-b border-fd-border pb-3 sm:mb-4 sm:pb-4">
        <PageActions
          markdown={`# ${page.data.title}\n\n${markdown}`}
          githubUrl={githubUrl}
          pageUrl={pageUrl}
          locale={locale}
        />
      </div>
      <DocsBody>
        <MDX components={getMDXComponents()} />
      </DocsBody>
    </DocsPage>
  );
}

export function getDocMetadata(slug: string[], locale: "zh" | "en"): Metadata {
  const page = source.getPage(slug, locale);
  if (!page) notFound();
  const suffix = locale === "zh" ? "证书桥" : "CertBridge";
  return {
    title: `${page.data.title} | ${suffix}`,
    description: page.data.description,
  };
}
