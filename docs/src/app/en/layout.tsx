import { RootProvider } from "fumadocs-ui/provider/next";
import { Banner } from "fumadocs-ui/components/banner";
import { basePath, i18nUI } from "@/lib/layout.shared";
import type { ReactNode } from "react";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "CertBridge",
  description: "System CA inject for Magisk / KernelSU / APatch (Android 7–18)",
};

export default function EnLayout({ children }: { children: ReactNode }) {
  return (
    <RootProvider
      i18n={i18nUI.provider("en")}
      search={{
        options: {
          type: "static",
          api: `${basePath}/api/search`,
        },
      }}
    >
      <Banner id="certbridge-a18-en" variant="rainbow" className="hidden sm:flex">
        Now supporting Android 7–18 &amp; FolkPatch mount cleanup ·{" "}
        <Link href="/en/guide/changelog" className="underline underline-offset-2">
          View changelog
        </Link>
      </Banner>
      {children}
    </RootProvider>
  );
}
