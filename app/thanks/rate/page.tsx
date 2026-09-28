import type { Metadata } from "next";
import { Link } from "@/components/Link";
import { Text } from "@/components/page/Text";
import { c, meta } from "@/lib/content";

/* Where the no-JS form lands when the hourly limit has already been reached
   from this connection. Nothing was stored, so the page says so plainly and
   offers the email address as the way through. */

export const metadata: Metadata = meta("/thanks/rate", {
  title: "Enquiry limit reached",
  description:
    "This connection has reached the hourly limit on enquiries. Write to ApneDoctors directly instead.",
  noindex: true,
});

export default function ThanksRatePage() {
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
            {c("thanks.rate.eyebrow", "ENQUIRY · NOT SENT")}
          </p>
          <h1 className="t-h1">
            {c("thanks.rate.title", "Too many enquiries")}
            <br />
            <span className="t-drop">{c("thanks.rate.drop", "from this connection.")}</span>
          </h1>
          <div className="t-lead mx-auto mt-6 max-w-[48ch]">
            <Text
              s={c(
                "thanks.rate.lead",
                "The form takes five enquiries an hour from one connection, which is what keeps the inbox readable. This one was not sent. Try again in an hour, or write to us and it reaches the same team.",
                { type: "rich" },
              )}
            />
          </div>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <a
              href={c("thanks.rate.email_href", "mailto:hello@apnedoctors.in", { type: "url" })}
              className="btn btn-primary"
            >
              {c("thanks.rate.cta_primary", "Email hello@apnedoctors.in")}
            </a>
            <Link href="/" className="btn btn-ghost">
              {c("thanks.rate.cta_secondary", "Back to the homepage")}
              <span aria-hidden="true" style={{ color: "var(--color-slate)" }}>
                →
              </span>
            </Link>
          </div>
          <p className="mono mt-10 text-[11px]" style={{ color: "var(--color-faint)" }}>
            {c("thanks.rate.footnote", "THE LIMIT IS COUNTED PER CONNECTION, PER HOUR")}
          </p>
        </div>
      </div>
    </section>
  );
}
