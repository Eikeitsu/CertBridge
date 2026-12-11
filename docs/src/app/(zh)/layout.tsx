import { RootProvider } from "fumadocs-ui/provider/next";
import { Banner } from "fumadocs-ui/components/banner";
import { basePath, i18nUI } from "@/lib/layout.shared";
import type { ReactNode } from "react";
import Link from "next/link";

export default function ZhLayout({ children }: { children: ReactNode }) {
  return (
    <RootProvider
      i18n={i18nUI.provider("zh")}
      search={{
        options: {
          type: "static",
          api: `${basePath}/api/search`,
        },
      }}
    >
      <Banner id="certbridge-a18" variant="rainbow" className="hidden sm:flex">
        已全面适配 Android 7–18 与新版 FolkPatch 挂载清理 ·{" "}
        <Link href="/guide/changelog" className="underline underline-offset-2">
          查看更新日志
        </Link>
      </Banner>
      {children}
    </RootProvider>
  );
}
