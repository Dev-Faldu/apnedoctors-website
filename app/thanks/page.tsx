import type { Metadata } from "next";
import { Link } from "@/components/Link";
import { Text } from "@/components/page/Text";
import { c, meta } from "@/lib/content";

/* Where a sent enquiry lands. The no-JS path posts the form natively and the
   `enquiry` function redirects here, so this page has to stand on its own with
   no query string, no script and no context — including for someone who simply
   typed the address. `noindex` keeps it out of search results; app/sitemap.ts
   leaves it out of the sitemap for the same reason. */

export const metadata: Metadata = meta("/thanks", {
  title: "Enquiry received",
  description: "Your enquiry has reached ApneDoctors. We usually reply within one working day.",
  noindex: true,
});

export default function ThanksPage() {
  return (
    <section className="section relative overflow-hidden pt-40">
      <div
        className="grid-field fade-edges pointer-events-none absolute inset-0"
        aria-hidden="true"
      />
      <div className="container-ad relative">
        <div className="mx-auto max-w-xl text-center">
          <p className="eyebrow label mb-7 justify-center">
            <span className="dot dot-vital" aria-hidden="true" />
            {c("thanks.eyebrow", "ENQUIRY · RECEIVED")}
          </p>
          <h1 className="t-h1">
            {c("thanks.title", "Received.")}
            <br />
            <span className="t-drop">
              {c("thanks.drop", "We usually reply within one working day.")}
            </span>
          </h1>
          <div className="t-lead mx-auto mt-6 max-w-[46ch]">
            <Text
              s={c(
                "thanks.lead",
                "What you sent is with the ApneDoctors team, who hold it so they can read it and reply. There is nothing further for you to do.",
                { type: "rich" },
              )}
            />
          </div>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <Link href="/" className="btn btn-primary">
              {c("thanks.cta_primary", "Back to the homepage")}
            </Link>
          </div>
          <p className="mono mt-10 text-[11px]" style={{ color: "var(--color-faint)" }}>
            {c(
              "thanks.footnote",
              "THIS PAGE IS WHERE A SENT ENQUIRY LANDS. IF YOU DID NOT SEND ONE, NOTHING WAS SUBMITTED.",
            )}
          </p>
        </div>
      </div>
    </section>
  );
}
