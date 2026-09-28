import type { Metadata } from "next";
import { Link } from "@/components/Link";
import { Text } from "@/components/page/Text";
import { c, meta } from "@/lib/content";

/* Where the no-JS form lands when the submission was rejected or could not be
   stored. Either way nothing was kept, so the page has to say that and offer a
   way back rather than leave someone assuming their enquiry arrived. */

export const metadata: Metadata = meta("/thanks/invalid", {
  title: "Enquiry not sent",
  description:
    "Something in the enquiry form did not go through. Send it again, or write to ApneDoctors directly.",
  noindex: true,
});

export default function ThanksInvalidPage() {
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
            {c("thanks.invalid.eyebrow", "ENQUIRY · NOT SENT")}
          </p>
          <h1 className="t-h1">
            {c("thanks.invalid.title", "That did not")}
            <br />
            <span className="t-drop">{c("thanks.invalid.drop", "go through.")}</span>
          </h1>
          <div className="t-lead mx-auto mt-6 max-w-[48ch]">
            <Text
              s={c(
                "thanks.invalid.lead",
                "Something in the form was not accepted, so nothing was kept and nobody has read it. Going back and filling it in again usually settles it — check that every required field has something in it. If it happens twice, write to us instead.",
                { type: "rich" },
              )}
            />
          </div>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <Link href="/company/contact" className="btn btn-primary">
              {c("thanks.invalid.cta_primary", "Go to the contact form")}
            </Link>
            <a
              href={c("thanks.invalid.email_href", "mailto:hello@apnedoctors.in", { type: "url" })}
              className="btn btn-ghost"
            >
              {c("thanks.invalid.cta_secondary", "Email hello@apnedoctors.in")}
              <span aria-hidden="true" style={{ color: "var(--color-slate)" }}>
                →
              </span>
            </a>
          </div>
          <p className="mono mt-10 text-[11px]" style={{ color: "var(--color-faint)" }}>
            {c("thanks.invalid.footnote", "NOTHING YOU TYPED WAS STORED")}
          </p>
        </div>
      </div>
    </section>
  );
}
