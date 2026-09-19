import { describe, it, expect } from "vitest";
import { join } from "node:path";
import { scanFiles } from "../scripts/content-manifest.mjs";

const root = join(process.cwd(), "tests", "fixtures", "manifest");

describe("manifest scanner", () => {
  it("finds c(), section(), collection() and meta() calls with route and line", () => {
    const m = scanFiles([join(root, "app", "demo", "page.tsx"), join(root, "components", "Thing.tsx")], root);
    expect(m.fields).toContainEqual({ key: "demo.hero.title", default: "Hello", type: "text", route: "/demo", file: "app/demo/page.tsx", line: 6 });
    expect(m.fields).toContainEqual({ key: "global.thing.lead", default: "Lead copy", type: "rich", route: "global", file: "components/Thing.tsx", line: 4 });
    expect(m.sections).toContainEqual({ key: "demo.hero", route: "/demo", file: "app/demo/page.tsx", line: 8 });
    expect(m.collections).toContainEqual({ name: "partners", route: "global", file: "components/Thing.tsx", line: 5 });
    expect(m.routes).toContainEqual({ route: "/demo", file: "app/demo/page.tsx", title: "Demo", description: "Demo page" });
  });
  it("attributes component keys by prefix: home.* -> /, anything else -> global", () => {
    const m = scanFiles([join(root, "components", "Foo.tsx")], root);
    expect(m.fields).toContainEqual({ key: "home.x.y", default: "Home copy", type: "text", route: "/", file: "components/Foo.tsx", line: 5 });
    expect(m.fields).toContainEqual({ key: "global.x.y", default: "Global copy", type: "text", route: "global", file: "components/Foo.tsx", line: 6 });
  });
  it("throws on a duplicate key with a different default", () => {
    expect(() => scanFiles([join(root, "app", "dup", "page.tsx")], root)).toThrow(/duplicate key "dup.a" with different defaults/);
  });
});
