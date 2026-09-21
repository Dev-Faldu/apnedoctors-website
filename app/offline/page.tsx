import type { Metadata } from "next";
import { Link } from "@/components/Link";
import { Text } from "@/components/page/Text";
import { c, meta } from "@/lib/content";

/* The offline route never carried its own description: the fallback below
   repeats the root layout's default so the rendered <head> stays the same. */
export const metadata: Metadata = meta("/offline", {
  title: "Offline",
  description:
    "ApneDoctors is healthcare infrastructure: one multi-tenant platform connecting patients, doctors, hospitals and pharmacies through a single operating layer.",
});

export default function OfflinePage() {
  return (
    <section className="section relative overflow-hidden pt-40">
      <div
        className="grid-field fade-edges pointer-events-none absolute inset-0"
        aria-hidden="true"
      />
      <div className="container-ad relative">
        <div className="mx-auto max-w-xl text-center">
          <p className="eyebrow label mb-7 justify-center">
            <span className="dot dot-alert" aria-hidden="true" />
            {c("offline.eyebrow", "NO CONNECTION")}
          </p>
          <h1 className="t-h1">
            {c("offline.title", "You are offline.")}
            <br />
            <span className="t-drop">{c("offline.drop", "This page needs the network.")}</span>
          </h1>
          <div className="t-lead mx-auto mt-6 max-w-[44ch]">
            <Text
              s={c(
                "offline.lead",
                "Pages you have already opened are still available. This one has not been loaded on this device yet, so there is nothing held for it.",
                { type: "rich" },
              )}
            />
          </div>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <Link href="/" className="btn btn-primary">
              {c("offline.cta_primary", "Go to the homepage")}
            </Link>
          </div>
          <p className="mono mt-10 text-[11px]" style={{ color: "var(--color-faint)" }}>
            {c("offline.footnote", "THIS PAGE WILL LOAD AS SOON AS THE CONNECTION RETURNS")}
          </p>
        </div>
      </div>
    </section>
  );
}
