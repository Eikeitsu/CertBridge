import { source } from "@/lib/source";
import { getDocMetadata, renderDocPage } from "@/components/DocPageView";
import type { Metadata } from "next";

interface PageProps {
  params: Promise<{ slug: string[] }>;
}

export default async function Page({ params }: PageProps) {
  const { slug } = await params;
  return renderDocPage(slug, "zh");
}

export function generateStaticParams() {
  return source
    .getPages("zh")
    .filter((page) => page.slugs.length > 0)
    .map((page) => ({ slug: page.slugs }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  return getDocMetadata(slug, "zh");
}
