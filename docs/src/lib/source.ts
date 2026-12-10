import { docs } from "fumadocs-mdx:collections/server";
import { loader } from "fumadocs-core/source";
import { i18n } from "@/lib/i18n";

export const source = loader({
  baseUrl: "/",
  source: docs.toFumadocsSource(),
  i18n,
});
