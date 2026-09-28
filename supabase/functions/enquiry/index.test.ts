// Run: npx deno test --allow-env --allow-net supabase/functions/enquiry/
import { assertEquals, assertExists } from "jsr:@std/assert@1";
import { handle } from "./index.ts";
import { resetStub, stubRows } from "../_shared/stub.ts";

Deno.env.set("TEST_STUB", "1");
const URL = "http://localhost/functions/v1/enquiry";
const SITE = "https://apnedoctors.in";

function form(fields: Record<string, string>, ip: string): Request {
  return new Request(URL, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded", "x-forwarded-for": ip },
    body: new URLSearchParams(fields).toString(),
  });
}
function jsonReq(body: unknown, ip: string): Request {
  return new Request(URL, {
    method: "POST",
    headers: { "content-type": "application/json", "x-forwarded-for": ip },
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
