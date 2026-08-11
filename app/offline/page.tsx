import { Link } from "@/components/Link";

export const metadata = {
  title: "Offline",
};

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
            NO CONNECTION
          </p>
          <h1 className="t-h1">
            You are offline.
            <br />
            <span className="t-drop">This page needs the network.</span>
          </h1>
          <p className="t-lead mx-auto mt-6 max-w-[44ch]">
            Pages you have already opened are still available. This one has not
            been loaded on this device yet, so there is nothing held for it.
          </p>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <Link href="/" className="btn btn-primary">
              Go to the homepage
            </Link>
          </div>
          <p className="mono mt-10 text-[11px]" style={{ color: "var(--color-faint)" }}>
            THIS PAGE WILL LOAD AS SOON AS THE CONNECTION RETURNS
          </p>
        </div>
      </div>
    </section>
  );
}
