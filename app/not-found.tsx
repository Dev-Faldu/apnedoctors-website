import { Link } from "@/components/Link";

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
            404 · NO ROUTE
          </p>
          <h1 className="t-h1">
            This page is not
            <br />
            <span className="t-drop">on the platform.</span>
          </h1>
          <p className="t-lead mx-auto mt-6 max-w-[42ch]">
            The address does not resolve to anything we serve. It may have
            moved, or it may not have been built yet.
          </p>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <Link href="/" className="btn btn-primary">
              Back to the homepage
            </Link>
            <Link href="/company/contact" className="btn btn-ghost">
              Tell us what you were looking for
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
