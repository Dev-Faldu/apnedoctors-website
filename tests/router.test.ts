import { describe, it, expect } from "vitest";
import { MODULES, parseHash, toHash } from "@/lib/admin/router";

describe("hash router", () => {
  it("defaults to overview", () => {
    expect(parseHash("")).toEqual({ module: "overview" });
  });

  it("parses a bare module", () => {
    expect(parseHash("#/inbox")).toEqual({ module: "inbox" });
  });

  it("parses module and id", () => {
    expect(parseHash("#/pages/platform.os")).toEqual({ module: "pages", id: "platform.os" });
  });

  it("rejects unknown modules", () => {
    expect(parseHash("#/nope")).toEqual({ module: "overview" });
  });

  it("tolerates a missing leading slash", () => {
    expect(parseHash("#pages")).toEqual({ module: "pages" });
  });

  it("decodes an encoded id", () => {
    expect(parseHash("#/collections/press%20kit")).toEqual({
      module: "collections",
      id: "press kit",
    });
  });

  it("drops an empty id segment", () => {
    expect(parseHash("#/media/")).toEqual({ module: "media" });
  });

  it("round-trips", () => {
    expect(toHash({ module: "collections", id: "team" })).toBe("#/collections/team");
  });

  it("round-trips without an id", () => {
    expect(toHash({ module: "overview" })).toBe("#/overview");
  });

  it("round-trips every module through parseHash", () => {
    for (const m of MODULES) {
      expect(parseHash(toHash({ module: m, id: "a/b" }))).toEqual({ module: m, id: "a/b" });
    }
  });
});
