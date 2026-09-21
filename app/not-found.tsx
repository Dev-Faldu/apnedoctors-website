import { Link } from "@/components/Link";
import { Text } from "@/components/page/Text";
import { c } from "@/lib/content";

export default function NotFound() {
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
            {c("not_found.eyebrow", "404 · NO ROUTE")}
          </p>
          <h1 className="t-h1">
            {c("not_found.title", "This page is not")}
            <br />
            <span className="t-drop">{c("not_found.drop", "on the platform.")}</span>
          </h1>
          <div className="t-lead mx-auto mt-6 max-w-[42ch]">
            <Text
              s={c(
                "not_found.lead",
                "The address does not resolve to anything we serve. It may have moved, or it may not have been built yet.",
                { type: "rich" },
              )}
            />
          </div>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <Link href="/" className="btn btn-primary">
              {c("not_found.cta_primary", "Back to the homepage")}
            </Link>
            <Link href="/company/contact" className="btn btn-ghost">
              {c("not_found.cta_secondary", "Tell us what you were looking for")}
              <span aria-hidden="true" className="text-[var(--color-slate)]">
                →
              </span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
