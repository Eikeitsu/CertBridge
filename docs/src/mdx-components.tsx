import defaultMdxComponents from "fumadocs-ui/mdx";
import { Callout } from "fumadocs-ui/components/callout";
import { Step, Steps } from "fumadocs-ui/components/steps";
import { Tab, Tabs } from "fumadocs-ui/components/tabs";
import { File, Folder, Files } from "fumadocs-ui/components/files";
import { Accordion, Accordions } from "fumadocs-ui/components/accordion";
import { Card, Cards } from "fumadocs-ui/components/card";
import { ImageZoom } from "fumadocs-ui/components/image-zoom";
import type { MDXComponents } from "mdx/types";
import type { ComponentPropsWithoutRef } from "react";
import { basePath } from "@/lib/layout.shared";
import { PackagePicker } from "@/components/interactive/PackagePicker";
import { Troubleshooter } from "@/components/interactive/Troubleshooter";
import { RootHideAdvisor } from "@/components/interactive/RootHideAdvisor";
import { BootPipeline } from "@/components/interactive/BootPipeline";
import { WebuiPreviewer } from "@/components/interactive/WebuiPreviewer";
import { CliBuilder } from "@/components/interactive/CliBuilder";
import { ConfigGenerator } from "@/components/interactive/ConfigGenerator";

function DocsImage({ src, alt, ...props }: ComponentPropsWithoutRef<"img">) {
  const srcStr = typeof src === "string" ? src : undefined;
  const resolvedSrc =
    srcStr && srcStr.startsWith("/") && basePath && !srcStr.startsWith(`${basePath}/`)
      ? `${basePath}${srcStr}`
      : srcStr;
  return <ImageZoom src={resolvedSrc} alt={alt ?? ""} {...(props as object)} />;
}

export function getMDXComponents(components?: MDXComponents): MDXComponents {
  return {
    ...defaultMdxComponents,
    Callout,
    Step,
    Steps,
    Tab,
    Tabs,
    File,
    Folder,
    Files,
    Accordion,
    Accordions,
    Card,
    Cards,
    ImageZoom,
    PackagePicker,
    Troubleshooter,
    RootHideAdvisor,
    BootPipeline,
    WebuiPreviewer,
    CliBuilder,
    ConfigGenerator,
    img: DocsImage,
    ...components,
  };
}
