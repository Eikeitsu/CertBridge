import "./global.css";
import type { ReactNode } from "react";
import type { Metadata } from "next";
import { basePath } from "@/lib/layout.shared";

export const metadata: Metadata = {
  title: "证书桥 | CertBridge",
  description:
    "Magisk / KernelSU / APatch 系统 CA 注入：Android 7–18，主流抓包软件适配、挂载隐藏与 WebUI",
  icons: {
    icon: `${basePath}/icon.png`,
    apple: `${basePath}/icon.png`,
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <body className="flex min-h-screen flex-col">{children}</body>
    </html>
  );
}
