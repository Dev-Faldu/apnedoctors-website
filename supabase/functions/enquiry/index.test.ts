// Run: npx deno test --allow-env --allow-net supabase/functions/enquiry/
import { assertEquals, assertExists } from "jsr:@std/assert@1";
import { handle } from "./index.ts";
import { resetStub, stubRows } from "../_shared/stub.ts";

Deno.env.set("TEST_STUB", "1");
Deno.env.set("IP_HASH_SALT", "test-salt-not-a-real-secret");
const URL = "http://localhost/functions/v1/enquiry";
const SITE = "https://apnedoctors.in";

/* `x-real-ip` is a header the platform sets, and it is what the function keys
   the rate limit on. The tests below deliberately do NOT use
   `x-forwarded-for` to choose a bucket — a caller can forge its leading
   entries, which is the whole point of the two xff tests further down. */
function form(fields: Record<string, string>, ip: string): Request {
  return new Request(URL, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded", "x-real-ip": ip },
    body: new URLSearchParams(fields).toString(),
  });
}
function jsonReq(body: unknown, ip: string): Request {
  return new Request(URL, {
    method: "POST",
    headers: { "content-type": "application/json", "x-real-ip": ip },
    body: JSON.stringify(body),
  });
}
function jsonWith(body: unknown, headers: Record<string, string>): Request {
  return new Request(URL, {
    method: "POST",
    headers: { "content-type": "application/json", ...headers },
    body: JSON.stringify(body),
  });
}

Deno.test("honeypot filled (form) redirects to /thanks/invalid/", async () => {
  resetStub();
  const res = await handle(form({ source: "contact", person: "Bot", website: "http://spam" }, "10.0.0.1"));
  assertEquals(res.status, 303);
  assertEquals(res.headers.get("location"), `${SITE}/thanks/invalid/`);
  assertEquals(stubRows.length, 0);
});

Deno.test("unknown source (JSON) is a 400 invalid", async () => {
  resetStub();
  const res = await handle(jsonReq({ source: "newsletter", email: "a@b.in" }, "10.0.0.2"));
  assertEquals(res.status, 400);
  assertEquals(await res.json(), { error: "invalid" });
});

Deno.test("empty fields (JSON) is a 400 invalid", async () => {
  resetStub();
  const res = await handle(jsonReq({ source: "contact", person: "   " }, "10.0.0.3"));
  assertEquals(res.status, 400);
  assertEquals(await res.json(), { error: "invalid" });
});

Deno.test("malformed JSON is a 400 invalid", async () => {
  resetStub();
  const req = new Request(URL, { method: "POST", headers: { "content-type": "application/json" }, body: "{nope" });
  const res = await handle(req);
  assertEquals(res.status, 400);
  assertEquals(await res.json(), { error: "invalid" });
});

Deno.test("valid form POST redirects to /thanks/", async () => {
  resetStub();
  const res = await handle(form({ source: "contact", person: "Test", email: "t@x.in" }, "10.0.0.4"));
  assertEquals(res.status, 303);
  assertEquals(res.headers.get("location"), `${SITE}/thanks/`);
  assertEquals(stubRows.length, 1);
  assertEquals(stubRows[0].row.source, "contact");
  assertEquals(stubRows[0].row.fields, { person: "Test", email: "t@x.in" });
});

Deno.test("valid JSON returns 200 { ok: true } and stores trimmed fields", async () => {
  resetStub();
  const res = await handle(jsonReq({ source: "careers", person: "  Dr. A  ", role: "Physician" }, "10.0.0.5"));
  assertEquals(res.status, 200);
  assertEquals(await res.json(), { ok: true });
  assertEquals(stubRows.length, 1);
  assertEquals(stubRows[0].row.fields, { person: "Dr. A", role: "Physician" });
  assertExists(stubRows[0].row.ip_hash);
});

Deno.test("sixth request in the same hour from one IP is rate-limited", async () => {
  resetStub();
  const ip = "10.0.0.6";
  for (let i = 0; i < 5; i++) {
    const res = await handle(form({ source: "contact", person: `P${i}` }, ip));
    assertEquals(res.status, 303);
    assertEquals(res.headers.get("location"), `${SITE}/thanks/`);
  }
  const sixthForm = await handle(form({ source: "contact", person: "P6" }, ip));
  assertEquals(sixthForm.status, 303);
  assertEquals(sixthForm.headers.get("location"), `${SITE}/thanks/rate/`);

  const seventhJson = await handle(jsonReq({ source: "contact", person: "P7" }, ip));
  assertEquals(seventhJson.status, 429);
  assertEquals(await seventhJson.json(), { error: "rate" });

  assertEquals(stubRows.length, 5);

  // a different IP is unaffected
  const other = await handle(jsonReq({ source: "contact", person: "Q" }, "10.0.0.7"));
  assertEquals(other.status, 200);
});

Deno.test("x-real-ip wins over x-forwarded-for", async () => {
  resetStub();
  /* Five under one x-real-ip, each carrying a different forged xff. If xff
     were read at all, these would land in five separate buckets. */
  for (let i = 0; i < 5; i++) {
    const res = await handle(
      jsonWith(
        { source: "contact", person: `P${i}` },
        { "x-real-ip": "203.0.113.5", "x-forwarded-for": `9.9.9.${i}, 198.51.100.1` },
      ),
    );
    assertEquals(res.status, 200);
  }
  const sixth = await handle(
    jsonWith(
      { source: "contact", person: "P6" },
      { "x-real-ip": "203.0.113.5", "x-forwarded-for": "9.9.9.99, 198.51.100.1" },
    ),
  );
  assertEquals(sixth.status, 429);
  assertEquals(await sixth.json(), { error: "rate" });
  assertEquals(stubRows.length, 5);
});

Deno.test("a forged leading x-forwarded-for does not reset the bucket", async () => {
  resetStub();
  /* No x-real-ip, so the function falls back to xff — and must take the LAST
     entry, appended by the trusted edge, not the first, which the caller
     chose. Every request here rotates the leading entry; the trailing one is
     constant, so all six share one bucket. */
  const edge = "198.51.100.7";
  for (let i = 0; i < 5; i++) {
    const res = await handle(
      jsonWith({ source: "contact", person: `P${i}` }, { "x-forwarded-for": `1.2.3.${i}, ${edge}` }),
    );
    assertEquals(res.status, 200);
  }
  const sixth = await handle(
    jsonWith({ source: "contact", person: "P6" }, { "x-forwarded-for": `1.2.3.250, ${edge}` }),
  );
  assertEquals(sixth.status, 429);
  assertEquals(await sixth.json(), { error: "rate" });
  assertEquals(stubRows.length, 5);

  // A genuinely different edge address is a different bucket, as it should be.
  const other = await handle(
    jsonWith({ source: "contact", person: "Q" }, { "x-forwarded-for": `1.2.3.250, 198.51.100.8` }),
  );
  assertEquals(other.status, 200);
});

Deno.test("no IP header at all still shares one bucket rather than opening wide", async () => {
  resetStub();
  for (let i = 0; i < 5; i++) {
    const res = await handle(jsonWith({ source: "contact", person: `P${i}` }, {}));
    assertEquals(res.status, 200);
  }
  const sixth = await handle(jsonWith({ source: "contact", person: "P6" }, {}));
  assertEquals(sixth.status, 429);
});

Deno.test("a body over 64 KB is rejected before it is parsed", async () => {
  resetStub();
  const big = "x".repeat(70_000);
  const body = JSON.stringify({ source: "contact", person: big });
  // Declared content-length: refused without parsing.
  const declared = new Request(URL, {
    method: "POST",
    headers: { "content-type": "application/json", "content-length": String(body.length), "x-real-ip": "10.1.0.1" },
    body,
  });
  const res = await handle(declared);
  assertEquals(res.status, 400);
  assertEquals(await res.json(), { error: "invalid" });
  assertEquals(stubRows.length, 0);

  // And again with no content-length, so only the parsed-bytes guard applies.
  const undeclared = await handle(jsonWith({ source: "contact", person: big }, { "x-real-ip": "10.1.0.2" }));
  assertEquals(undeclared.status, 400);
  assertEquals(await undeclared.json(), { error: "invalid" });
  assertEquals(stubRows.length, 0);
});

Deno.test("an over-limit body on a form post redirects to /thanks/invalid/", async () => {
  resetStub();
  const fields = new URLSearchParams({ source: "contact", person: "x".repeat(70_000) }).toString();
  const req = new Request(URL, {
    method: "POST",
    headers: {
      "content-type": "application/x-www-form-urlencoded",
      "content-length": String(fields.length),
      "x-real-ip": "10.1.0.3",
    },
    body: fields,
  });
  const res = await handle(req);
  assertEquals(res.status, 303);
  assertEquals(res.headers.get("location"), `${SITE}/thanks/invalid/`);
  assertEquals(stubRows.length, 0);
});

Deno.test("more than 40 fields is invalid", async () => {
  resetStub();
  const many: Record<string, string> = { source: "contact" };
  for (let i = 0; i < 45; i++) many[`k${i}`] = "v";
  const res = await handle(jsonReq(many, "10.1.0.4"));
  assertEquals(res.status, 400);
  assertEquals(await res.json(), { error: "invalid" });
  assertEquals(stubRows.length, 0);

  // 40 fields exactly (source + 39 others) still goes through.
  const ok: Record<string, string> = { source: "contact" };
  for (let i = 0; i < 39; i++) ok[`k${i}`] = "v";
  const under = await handle(jsonReq(ok, "10.1.0.5"));
  assertEquals(under.status, 200);
  assertEquals(stubRows.length, 1);
});

Deno.test("without IP_HASH_SALT the stored ip_hash is null, never a reversible digest", async () => {
  resetStub();
  Deno.env.delete("IP_HASH_SALT");
  try {
    const res = await handle(jsonReq({ source: "contact", person: "A" }, "10.1.0.6"));
    assertEquals(res.status, 200);
    assertEquals(stubRows.length, 1);
    assertEquals(stubRows[0].row.ip_hash, null);

    // The limiter still works: it keys on the unsalted digest, which is stable.
    for (let i = 0; i < 4; i++) {
      assertEquals((await handle(jsonReq({ source: "contact", person: `B${i}` }, "10.1.0.6"))).status, 200);
    }
    assertEquals((await handle(jsonReq({ source: "contact", person: "C" }, "10.1.0.6"))).status, 429);
  } finally {
    Deno.env.set("IP_HASH_SALT", "test-salt-not-a-real-secret");
  }
});

Deno.test("OPTIONS preflight carries CORS headers", async () => {
  const req = new Request(URL, { method: "OPTIONS", headers: { origin: "https://www.apnedoctors.in" } });
  const res = await handle(req);
  assertEquals(res.status, 204);
  assertEquals(res.headers.get("access-control-allow-origin"), "https://www.apnedoctors.in");
  assertExists(res.headers.get("access-control-allow-headers"));
  assertExists(res.headers.get("access-control-allow-methods"));
});

Deno.test("unknown origin falls back to the canonical site origin", async () => {
  const req = new Request(URL, { method: "OPTIONS", headers: { origin: "https://evil.example" } });
  const res = await handle(req);
  assertEquals(res.headers.get("access-control-allow-origin"), "https://apnedoctors.in");
});

Deno.test("GET is a 405", async () => {
  const res = await handle(new Request(URL, { method: "GET" }));
  assertEquals(res.status, 405);
  assertEquals(await res.json(), { error: "method" });
});
