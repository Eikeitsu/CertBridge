import { DocsLayout } from "fumadocs-ui/layouts/docs";
import { baseOptions } from "@/lib/layout.shared";
import { source } from "@/lib/source";
import type { ReactNode } from "react";

export default function EnDocsLayout({ children }: { children: ReactNode }) {
  return (
    <DocsLayout tree={source.getPageTree("en")} {...baseOptions("en")}>
      {children}
    </DocsLayout>
  );
}
