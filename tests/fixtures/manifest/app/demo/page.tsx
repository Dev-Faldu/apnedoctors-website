import { c, section, meta } from "@/lib/content";
export const metadata = meta("/demo", { title: "Demo", description: "Demo page" });
export default function Page() {
  return (
    <>
      <h1>{c("demo.hero.title", "Hello")}</h1>
      {c("demo.hero.lead", "Lead")}
      {section("demo.hero") && <p>x</p>}
    </>
  );
}
