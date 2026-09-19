import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { z } from "zod";
import { readSnapshot, makeAccessors } from "@/lib/content/core";

let dir: string;
beforeEach(() => { dir = mkdtempSync(join(tmpdir(), "snap-")); });
afterEach(() => rmSync(dir, { recursive: true, force: true }));

describe("readSnapshot", () => {
  it("returns an empty snapshot when the file is missing", () => {
    expect(readSnapshot(join(dir, "nope.json"))).toEqual({ content: {}, collections: {}, settings: {} });
  });
  it("returns an empty snapshot when the file is malformed", () => {
    const f = join(dir, "bad.json"); writeFileSync(f, "{not json");
    expect(readSnapshot(f)).toEqual({ content: {}, collections: {}, settings: {} });
  });
  it("reads a valid snapshot", () => {
    const f = join(dir, "ok.json");
    writeFileSync(f, JSON.stringify({ content: { "a.b": "x" }, collections: {}, settings: {} }));
    expect(readSnapshot(f).content["a.b"]).toBe("x");
  });
});

describe("accessors", () => {
  const snap = {
    content: { "home.hero.title": "Changed", "home.hero.on": false, "x.num": 4 },
    collections: { partners: [{ name: "A", logo: "/a.png" }], broken: [{ name: 1 }] },
    settings: {
      "meta./": { title: "T", description: "D" },
      "meta./y": { noindex: true, ogImage: "/og-x.png" },
      announcement: { on: true, text: "Now live", href: "/platform" },
      brokenAnnouncement: { on: "yes", text: 3 },
    },
  };
  const { c, section, collection, meta, setting } = makeAccessors(snap);
  const Announcement = z.object({ on: z.boolean(), text: z.string(), href: z.string().optional() });
  const annOff = { on: false, text: "", href: undefined };
  const Partner = z.array(z.object({ name: z.string(), logo: z.string() }));

  it("c returns the override when it is a string", () => expect(c("home.hero.title", "Default")).toBe("Changed"));
  it("c returns the default when the key is absent", () => expect(c("home.hero.lead", "Default")).toBe("Default"));
  it("c returns the default when the value is not a string", () => expect(c("x.num", "Default")).toBe("Default"));
  it("section defaults to true and honours false", () => {
    expect(section("home.hero")).toBe(true);
    expect(section("home.hero.on")).toBe(false);
  });
  it("collection returns the override when it validates", () => expect(collection("partners", Partner, [])).toEqual([{ name: "A", logo: "/a.png" }]));
  it("collection returns the default when validation fails", () => expect(collection("broken", Partner, [{ name: "D", logo: "/d.png" }])).toEqual([{ name: "D", logo: "/d.png" }]));
  it("meta merges the override over the default", () => {
    expect(meta("/", { title: "t0", description: "d0" })).toEqual({ title: "T", description: "D" });
    expect(meta("/x", { title: "t0", description: "d0" })).toEqual({ title: "t0", description: "d0" });
  });
  it("meta projects noindex and ogImage onto robots and the share cards", () => {
    const m = meta("/y", { title: "t0", description: "d0" });
    expect(m.title).toBe("t0");
    expect(m.description).toBe("d0");
    expect(m.robots).toEqual({ index: false, follow: false });
    /* Next replaces openGraph/twitter wholesale, so the cards must be complete */
    expect(m.openGraph?.siteName).toBe("ApneDoctors");
    expect(m.openGraph?.title).toBe("t0 · ApneDoctors");
    expect(m.openGraph?.description).toBe("d0");
    expect(m.openGraph?.url).toBe("/y");
    expect(m.openGraph?.images[0].url).toBe("/og-x.png");
    expect(m.openGraph?.images[0].alt).toBe("t0 · ApneDoctors");
    expect(m.twitter?.card).toBe("summary_large_image");
    expect(m.twitter?.title).toBe("t0 · ApneDoctors");
    expect(m.twitter?.images).toEqual(["/og-x.png"]);
    expect(Object.keys(meta("/x", { title: "t0", description: "d0" }))).toEqual(["title", "description"]);
  });
  it("meta composes og:title with the layout's site-name override", () => {
    const { meta: m2 } = makeAccessors({
      content: { "global.seo.site_name": "Acme" },
      collections: {},
      settings: { "meta./z": { ogImage: "/z.png" } },
    });
    const m = m2("/z", { title: "t", description: "d" });
    expect(m.openGraph?.siteName).toBe("Acme");
    expect(m.openGraph?.title).toBe("t · Acme");
    expect(m.twitter?.title).toBe("t · Acme");
    expect(m.robots).toBeUndefined();
  });
  it("setting returns the override when it validates", () =>
    expect(setting("announcement", Announcement, annOff)).toEqual({ on: true, text: "Now live", href: "/platform" }));
  it("setting returns the fallback when the value is invalid or absent", () => {
    expect(setting("brokenAnnouncement", Announcement, annOff)).toEqual(annOff);
    expect(setting("missing", Announcement, annOff)).toEqual(annOff);
  });
});
