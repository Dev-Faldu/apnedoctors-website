import type { Metadata } from "next";
import { PageHero } from "@/components/page/PageHero";
import { Band, SectionHead, SpecList, Note } from "@/components/page/Blocks";
import { c, section, collection, meta } from "@/lib/content";
import { COLLECTIONS } from "@/lib/content/schemas";

export const metadata: Metadata = meta("/legal/privacy", {
  title: "Privacy",
  description:
    "What this website collects, and the principles ApneDoctors applies to health data in the product.",
});

export default function PrivacyPage() {
  const legal = collection("legal", COLLECTIONS.legal.schema, COLLECTIONS.legal.defaults).filter((r) => r.doc === "privacy");
  const rows = (group: string) => legal.filter((r) => r.group === group).map(({ k, v }) => ({ k, v }));
  const site = rows("site");
  const product = rows("product");

  return (
    <>
      <PageHero
        eyebrow={c("legal.privacy.hero.eyebrow", "LEGAL · PRIVACY")}
        title={c("legal.privacy.hero.title", "What we hold,")}
        drop={c("legal.privacy.hero.drop", "and what we do not.")}
        lead={c(
          "legal.privacy.hero.lead",
          "This page covers two separate things: what this website does, and how the ApneDoctors product treats health data. They are not the same, so they are stated separately.",
          { type: "rich" },
        )}
      />

      {section("legal.privacy.site") && (
        <Band tone="warm">
          <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-4">
              <SectionHead
                eyebrow={c("legal.privacy.site.eyebrow", "THIS WEBSITE")}
                title={c("legal.privacy.site.title", "What apnedoctors.in")}
                drop={c("legal.privacy.site.drop", "collects.")}
              />
            </div>
            <div className="lg:col-span-8">
              <SpecList items={site} />
            </div>
          </div>
        </Band>
      )}

      {section("legal.privacy.product") && (
        <Band>
          <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-4">
              <SectionHead
                eyebrow={c("legal.privacy.product.eyebrow", "THE PRODUCT")}
                title={c("legal.privacy.product.title", "How health data")}
                drop={c("legal.privacy.product.drop", "is treated.")}
              />
            </div>
            <div className="lg:col-span-8">
              <SpecList items={product} />
              <div className="mt-10 space-y-4">
                <Note>
                  {c(
                    "legal.privacy.product.note_1",
                    "This page describes principles, not a completed legal privacy policy. The formal policy is being prepared with counsel and will be published here — this notice will be replaced by it, not quietly supplemented.",
                    { type: "rich" },
                  )}
                </Note>
                <Note>
                  {c("legal.privacy.product.note_2", "Questions about data, including a request about your own record, go to")}{" "}
                  <a href={c("legal.privacy.product.note_2_href", "mailto:privacy@apnedoctors.in", { type: "url" })} className="mono underline underline-offset-4">
                    {c("legal.privacy.product.note_2_link", "privacy@apnedoctors.in")}
                  </a>
                  .
                </Note>
              </div>
            </div>
          </div>
        </Band>
      )}
    </>
  );
}
