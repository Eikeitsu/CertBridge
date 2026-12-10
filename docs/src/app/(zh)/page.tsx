import { HomeLayout } from "fumadocs-ui/layouts/home";
import { baseOptions } from "@/lib/layout.shared";
import { HomePage } from "@/components/HomePage";

export default function ZhHomePage() {
  return (
    <HomeLayout {...baseOptions("zh")}>
      <HomePage locale="zh" />
    </HomeLayout>
  );
}
