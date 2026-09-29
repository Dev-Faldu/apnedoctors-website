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

  /* The draft list on its own is a single harmless hop; it only loops once the
     committed vercel.json redirect it lands on is traced too. Seo.tsx passes
     the committed rows in for exactly this case. */
  it("rejects a draft redirect that loops via a committed one", () => {
    const committed = [{ source: "/about", destination: "/company/about/", permanent: true }];
    const draft = [{ source: "/company/about/", destination: "/about", permanent: true }];
    expect(validateRedirects(draft)).toEqual([]);
    expect(validateRedirects(draft, committed)).toEqual([
      "/company/about/ -> /about -> /company/about/ loops",
    ]);
  });

  it("traces a longer loop that runs out through the committed list and back", () => {
    const committed = [{ source: "/about", destination: "/company/about/", permanent: true }];
    const draft = [
      { source: "/who-we-are", destination: "/about", permanent: true },
      { source: "/company/about/", destination: "/who-we-are", permanent: true },
    ];
    expect(validateRedirects(draft)).toEqual([]);
    expect(validateRedirects(draft, committed)).toEqual([
      "/who-we-are -> /about -> /company/about/ -> /who-we-are loops",
    ]);
  });

  it("lets a committed source stay committed when a draft claims it too", () => {
    const committed = [{ source: "/about", destination: "/company/about/", permanent: true }];
    /* vercel-config.mjs skips a draft whose source is already committed, so
       the hop trace must follow the committed destination, not the draft's. */
    const draft = [{ source: "/about", destination: "/elsewhere/", permanent: true }];
    expect(validateRedirects(draft, committed)).toEqual([]);
  });
});
