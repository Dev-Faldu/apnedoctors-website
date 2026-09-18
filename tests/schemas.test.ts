import { describe, it, expect } from "vitest";
import { COLLECTIONS, SettingsSchema, validateRedirects } from "@/lib/content/schemas";

describe("collection defaults", () => {
  for (const [name, def] of Object.entries(COLLECTIONS)) {
    it(`${name}: defaults validate against their own schema`, () => {
      expect(def.schema.safeParse(def.defaults).success).toBe(true);
    });
    it(`${name}: every default item has a unique id`, () => {
      const ids = (def.defaults as { id: string }[]).map((i) => i.id);
      expect(new Set(ids).size).toBe(ids.length);
    });
  }
});

describe("settings", () => {
  it("accepts an empty object", () => expect(SettingsSchema.safeParse({}).success).toBe(true));
  it("rejects a redirect loop", () => {
    expect(validateRedirects([
      { source: "/a", destination: "/b/", permanent: true },
      { source: "/b", destination: "/a/", permanent: true },
    ])).toEqual(["/a -> /b/ -> /a/ loops"]);
  });
  it("rejects a redirect whose source does not start with /", () => {
    expect(validateRedirects([{ source: "a", destination: "/b/", permanent: true }])).toEqual(['source "a" must start with /']);
  });
});
