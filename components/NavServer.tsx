import { c, collection } from "@/lib/content";
import { COLLECTIONS } from "@/lib/content/schemas";
import { Nav, type NavCopy } from "./Nav";

/* Server wrapper: resolves the navigation groups, the access routes and every
   string the bar renders, then hands the client component finished props. */
export function NavServer({ banner }: { banner?: React.ReactNode }) {
  const groups = collection("nav", COLLECTIONS.nav.schema, COLLECTIONS.nav.defaults);
  const access = collection(
    "accessRoutes",
    COLLECTIONS.accessRoutes.schema,
    COLLECTIONS.accessRoutes.defaults,
  );
  const copy: NavCopy = {
    signIn: c("global.nav.signin", "Sign in"),
    talk: c("global.nav.talk", "Talk to us"),
    menu: c("global.nav.menu", "Menu"),
    overview: c("global.nav.overview", "Overview"),
    accessHeading: c("global.nav.access_heading", "Sign in as"),
  };
  return <Nav groups={groups} access={access} copy={copy} banner={banner} />;
}
