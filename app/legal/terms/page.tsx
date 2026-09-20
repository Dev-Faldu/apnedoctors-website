import type { Metadata } from "next";
import { PageHero } from "@/components/page/PageHero";
import { Band, SectionHead, SpecList, Note } from "@/components/page/Blocks";
import { c, section, collection, meta } from "@/lib/content";
import { COLLECTIONS } from "@/lib/content/schemas";

export const metadata: Metadata = meta("/legal/terms", {
  title: "Terms",
  description:
    "How this website should be read, and the limits of what is shown on it.",
});

export default function TermsPage() {
  const terms = collection("legal", COLLECTIONS.legal.schema, COLLECTIONS.legal.defaults)
    .filter((r) => r.doc === "terms" && r.group === "terms")
    .map(({ k, v }) => ({ k, v }));

  return (
    <>
      <PageHero
        eyebrow={c("legal.terms.hero.eyebrow", "LEGAL · TERMS")}
        title={c("legal.terms.hero.title", "How to read")}
        drop={c("legal.terms.hero.drop", "this website.")}
        lead={c(
          "legal.terms.hero.lead",
          "Healthcare software attracts claims it cannot support. These are the limits of what is being shown here, stated in plain language.",
          { type: "rich" },
        )}
      />

      {section("legal.terms.terms") && (
        <Band tone="warm">
          <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-4">
              <SectionHead
                eyebrow={c("legal.terms.terms.eyebrow", "TERMS")}
                title={c("legal.terms.terms.title", "What is shown,")}
                drop={c("legal.terms.terms.drop", "and what it means.")}
              />
            </div>
            <div className="lg:col-span-8">
              <SpecList items={terms} />
              <div className="mt-10 space-y-4">
                <Note>
                  {c(
                    "legal.terms.terms.note_1",
                    "This page is a plain-language notice, not a completed terms of service. Formal terms are being prepared with counsel and will be published here.",
                    { type: "rich" },
                  )}
                </Note>
                <Note>
                  {c("legal.terms.terms.note_2", "Questions go to")}{" "}
                  <a href={c("legal.terms.terms.note_2_href", "mailto:legal@apnedoctors.in", { type: "url" })} className="mono underline underline-offset-4">
                    {c("legal.terms.terms.note_2_link", "legal@apnedoctors.in")}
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
