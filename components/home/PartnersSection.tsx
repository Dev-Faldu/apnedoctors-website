import { c, collection } from "@/lib/content";
import { COLLECTIONS } from "@/lib/content/schemas";
import { Partners, type PartnersCopy } from "./Partners";

/* Server wrapper: resolves the partners collection and the eyebrow, then
   renders the client marquee with already-resolved data. */
export function PartnersSection() {
  const items = collection("partners", COLLECTIONS.partners.schema, COLLECTIONS.partners.defaults);
  const copy: PartnersCopy = {
    eyebrow: c("home.partners.eyebrow", "Building and shipping alongside"),
  };
  return <Partners items={items} copy={copy} />;
}
