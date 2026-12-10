import { createMDX } from "fumadocs-mdx/next";

const rawBase = process.env.DOCS_BASE_PATH ?? process.env.VITEPRESS_BASE ?? "";
const normalizedBase = rawBase ? `/${rawBase.replace(/^\/+|\/+$/g, "")}` : "";

/** @type {import('next').NextConfig} */
const config = {
  output: "export",
  reactStrictMode: true,
  images: {
    unoptimized: true,
  },
  ...(normalizedBase ? { basePath: normalizedBase } : {}),
  turbopack: {
    root: import.meta.dirname,
  },
  env: {
    NEXT_PUBLIC_BASE_PATH: normalizedBase,
  },
};

const withMDX = createMDX();

export default withMDX(config);
