import { c } from "@/lib/content";
export function Foo() {
  return (
    <p>
      {c("home.x.y", "Home copy")}
      {c("global.x.y", "Global copy")}
    </p>
  );
}
