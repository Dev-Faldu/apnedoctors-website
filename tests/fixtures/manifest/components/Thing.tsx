import { c, collection } from "@/lib/content";
import { COLLECTIONS } from "@/lib/content/schemas";
export function Thing() {
  const lead = c("global.thing.lead", "Lead copy", { type: "rich" });
  const partners = collection("partners", COLLECTIONS.partners.schema, COLLECTIONS.partners.defaults);
  return <p>{lead}{partners.length}</p>;
}
