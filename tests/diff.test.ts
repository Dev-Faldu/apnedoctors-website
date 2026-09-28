import { describe, it, expect } from "vitest";
import { diffSnapshots } from "@/lib/admin/diff";
import type { Manifest, Snapshot } from "@/lib/content/types";

const manifest: Manifest = {
  generatedAt: "2026-01-01T00:00:00.000Z",
  fields: [
    { key: "home.hero.title", default: "Healthcare, connected.", type: "text", route: "/", file: "components/home/Hero.tsx", line: 41 },
    { key: "home.hero.ctaLabel", default: "Get started", type: "text", route: "/", file: "components/home/Hero.tsx", line: 45 },
    { key: "company.about.title", default: "About", type: "text", route: "/company/about", file: "app/company/about/page.tsx", line: 10 },
  ],
  sections: [{ key: "home.provisioning", route: "/", file: "components/home/Provisioning.tsx", line: 1 }],
  collections: [{ name: "partners", route: "/", file: "components/home/Partners.tsx", line: 30 }],
  routes: [],
};

function snapshot(overrides: Partial<Snapshot>): Snapshot {
  return { content: {}, collections: {}, settings: {}, ...overrides };
}

describe("diffSnapshots — content", () => {
  it("flags a draft override absent from live as added", () => {
    const draft = snapshot({ content: { "home.hero.ctaLabel": "Join now" } });
    const live = snapshot({});
    const [change] = diffSnapshots(draft, live, manifest);
    expect(change).toMatchObject({
      kind: "content",
      key: "home.hero.ctaLabel",
      before: undefined,
      after: "Join now",
      label: "Cta Label",
      route: "/",
      state: "added",
    });
  });

  it("flags a value present in both but different as changed", () => {
    const draft = snapshot({ content: { "home.hero.title": "New title" } });
    const live = snapshot({ content: { "home.hero.title": "Old title" } });
    const [change] = diffSnapshots(draft, live, manifest);
    expect(change).toMatchObject({
      kind: "content",
      key: "home.hero.title",
      before: "Old title",
      after: "New title",
      label: "Title",
      route: "/",
      state: "changed",
    });
  });

  it("flags a live override absent from draft as reset", () => {
    const draft = snapshot({});
    const live = snapshot({ content: { "company.about.title": "Custom About" } });
    const [change] = diffSnapshots(draft, live, manifest);
    expect(change).toMatchObject({
      kind: "content",
      key: "company.about.title",
      before: "Custom About",
      after: undefined,
      label: "Title",
      route: "/company/about",
      state: "reset",
    });
  });

  it("reports no change when a value is identical in draft and live", () => {
    const draft = snapshot({ content: { "home.provisioning": true } });
    const live = snapshot({ content: { "home.provisioning": true } });
    expect(diffSnapshots(draft, live, manifest)).toEqual([]);
  });

  it("resolves route and label for a key unknown to the manifest as global / the raw key", () => {
    const draft = snapshot({ content: { "some.orphan.key": "value" } });
    const live = snapshot({});
    const [change] = diffSnapshots(draft, live, manifest);
    expect(change.route).toBe("global");
    expect(change.label).toBe("Key");
  });
});

describe("diffSnapshots — collections", () => {
  it("flags a changed items array", () => {
    const draft = snapshot({ collections: { partners: [{ id: "a", name: "A" }] } });
    const live = snapshot({ collections: { partners: [{ id: "a", name: "A2" }] } });
    const [change] = diffSnapshots(draft, live, manifest);
    expect(change).toMatchObject({ kind: "collection", key: "partners", state: "changed", label: "partners", route: "/" });
  });

  it("reports no change for a deep-equal items array (key order does not matter)", () => {
    const draft = snapshot({ collections: { partners: [{ id: "a", name: "A" }] } });
    const live = snapshot({ collections: { partners: [{ name: "A", id: "a" }] } });
    expect(diffSnapshots(draft, live, manifest)).toEqual([]);
  });

  it("routes an unknown collection to global", () => {
    const draft = snapshot({ collections: { mystery: [{ id: "x" }] } });
    const live = snapshot({});
    const [change] = diffSnapshots(draft, live, manifest);
    expect(change.route).toBe("global");
  });
});

describe("diffSnapshots — settings", () => {
  it("flags an added setting with the raw key as label and global as route", () => {
    const draft = snapshot({ settings: { seo: { titleTemplate: "%s · ApneDoctors" } } });
    const live = snapshot({});
    const [change] = diffSnapshots(draft, live, manifest);
    expect(change).toMatchObject({ kind: "setting", key: "seo", state: "added", label: "seo", route: "global" });
  });
});

describe("diffSnapshots — live is null", () => {
  it("treats every draft key as added when nothing has ever been published", () => {
    const draft: Snapshot = {
      content: { "home.hero.title": "New title" },
      collections: { partners: [{ id: "a" }] },
      settings: { seo: { titleTemplate: "x" } },
    };
    const changes = diffSnapshots(draft, null, manifest);
    expect(changes).toHaveLength(3);
    expect(changes.every((c) => c.state === "added")).toBe(true);
  });
});

describe("diffSnapshots — ordering", () => {
  it("sorts by route, then key", () => {
    const draft = snapshot({
      content: {
        "company.about.title": "Z",
        "home.hero.title": "A",
        "home.hero.ctaLabel": "B",
      },
      collections: { partners: [{ id: "a" }] },
      settings: { seo: { x: 1 } },
    });
    const changes = diffSnapshots(draft, snapshot({}), manifest);
    expect(changes.map((c) => `${c.route}:${c.key}`)).toEqual([
      "/:home.hero.ctaLabel",
      "/:home.hero.title",
      "/:partners",
      "/company/about:company.about.title",
      "global:seo",
    ]);
  });
});
