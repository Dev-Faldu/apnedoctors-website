import type { Metadata } from "next";

/* Nested metadata overwrites the root segment's `robots` wholesale, so this is
   the only declaration that reaches /admin/. The X-Robots-Tag header in
   vercel.json says the same thing again at the edge, because a crawler that
   never parses the HTML still sees the header. */
export const metadata: Metadata = {
  title: "Control room",
  robots: { index: false, follow: false, nocache: true },
};

/* `data-admin` is the hook globals.css uses to hide the public header, footer
   and announcement strip. Keying off the attribute rather than the pathname
   keeps the whole thing in CSS: no client-side route sniffing, and the public
   chrome never flashes before hydration. */
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div
      data-admin
      className="min-h-screen"
      style={{ background: "var(--color-deep)", color: "#e6ebf0" }}
    >
      {children}
    </div>
  );
}
