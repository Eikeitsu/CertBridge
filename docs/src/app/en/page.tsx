import { HomeLayout } from "fumadocs-ui/layouts/home";
import { baseOptions } from "@/lib/layout.shared";
import { HomePage } from "@/components/HomePage";

export default function EnHomePage() {
  return (
    <HomeLayout {...baseOptions("en")}>
      <HomePage locale="en" />
    </HomeLayout>
  );
}
