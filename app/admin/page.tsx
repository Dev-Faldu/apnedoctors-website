import { AdminApp } from "@/components/admin/AdminApp";

/* The entire control room is one client island behind this page: it is not
   linked from anywhere on the site, not in the sitemap, and noindex twice
   over. Everything it renders depends on a live session, so there is nothing
   here worth prerendering beyond the shell. */
export default function AdminPage() {
  return <AdminApp />;
}
