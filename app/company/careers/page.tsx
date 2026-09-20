import type { Metadata } from "next";
import { PageHero } from "@/components/page/PageHero";
import { Band, SectionHead, FeatureGrid, Note } from "@/components/page/Blocks";
import { InquiryForm } from "@/components/page/InquiryForm";
import { c, section, collection, meta } from "@/lib/content";
import { COLLECTIONS } from "@/lib/content/schemas";

export const metadata: Metadata = meta("/company/careers", {
  title: "Careers",
  description:
    "Work on healthcare infrastructure at ApneDoctors. We hire against the problem rather than against a list of open titles.",
});

export default function CareersPage() {
  /* Only areas marked open are listed; the badge is one shared label. */
  const areas = collection("careers", COLLECTIONS.careers.schema, COLLECTIONS.careers.defaults)
    .filter((a) => a.open)
    .map((a) => ({ code: c("company.careers.areas.code", "AREA"), k: a.title, v: a.summary }));

  const how = [
    { code: c("company.careers.how.items.1.code", "01"), k: c("company.careers.how.items.1.k", "We hire against the problem"), v: c("company.careers.how.items.1.v", "There is no long list of open titles here. Tell us what you are good at and where you think it fits.", { type: "rich" }) },
    { code: c("company.careers.how.items.2.code", "02"), k: c("company.careers.how.items.2.k", "You will talk to people who use it"), v: c("company.careers.how.items.2.v", "Interviews involve the real product and real hospital workflows, not puzzles unrelated to the work.", { type: "rich" }) },
    { code: c("company.careers.how.items.3.code", "03"), k: c("company.careers.how.items.3.k", "Healthcare has consequences"), v: c("company.careers.how.items.3.v", "We move carefully in the places where being wrong matters, and quickly everywhere else.", { type: "rich" }) },
  ];

  return (
    <>
      <PageHero
        eyebrow={c("company.careers.hero.eyebrow", "COMPANY · CAREERS")}
        title={c("company.careers.hero.title", "Healthcare infrastructure")}
        drop={c("company.careers.hero.drop", "is a long build.")}
        lead={c(
          "company.careers.hero.lead",
          "ApneDoctors is early, and the work is unglamorous in the right way: making a hospital floor run on one system, one building at a time. If that is the kind of problem you want, we should talk.",
          { type: "rich" },
        )}
      />

      {section("company.careers.areas") && (
        <Band tone="warm">
          <div className="max-w-2xl">
            <SectionHead
              eyebrow={c("company.careers.areas.eyebrow", "WHERE WE NEED PEOPLE")}
              title={c("company.careers.areas.title", "Areas, not")}
              drop={c("company.careers.areas.drop", "job titles.")}
            />
          </div>
          <div className="mt-12">
            <FeatureGrid items={areas} />
          </div>
        </Band>
      )}

      {section("company.careers.how") && (
        <Band>
          <div className="max-w-2xl">
            <SectionHead
              eyebrow={c("company.careers.how.eyebrow", "HOW WE HIRE")}
              title={c("company.careers.how.title", "Three things")}
              drop={c("company.careers.how.drop", "worth knowing.")}
            />
          </div>
          <div className="mt-12">
            <FeatureGrid items={how} />
          </div>
          <div className="mt-12 max-w-2xl">
            <Note>
              {c(
                "company.careers.how.note",
                "We are not publishing headcount, funding or a list of perks. When there are specific roles open with specific teams behind them, they will be listed here.",
                { type: "rich" },
              )}
            </Note>
          </div>
        </Band>
      )}

      {section("company.careers.form") && (
        <Band tone="warm">
          <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-4">
              <SectionHead
                eyebrow={c("company.careers.form.eyebrow", "INTRODUCE YOURSELF")}
                title={c("company.careers.form.title", "Tell us what")}
                drop={c("company.careers.form.drop", "you would work on.")}
              />
            </div>
            <div className="lg:col-span-8">
              <InquiryForm
                to="careers@apnedoctors.in"
                subject={c("company.careers.form.subject", "Careers — introduction")}
                submitLabel={c("company.careers.form.submit", "Send this introduction")}
                note={c(
                  "company.careers.form.note",
                  "THIS OPENS A MAIL DRAFT ADDRESSED TO CAREERS@APNEDOCTORS.IN. ATTACH YOUR CV TO THAT DRAFT — NOTHING IS UPLOADED HERE.",
                  { type: "rich" },
                )}
                fields={[
                  { name: "name", label: c("company.careers.form.name.label", "Full name"), placeholder: c("company.careers.form.name.placeholder", "Your name"), required: true, half: true },
                  { name: "email", label: c("company.careers.form.email.label", "Email"), type: "email", placeholder: c("company.careers.form.email.placeholder", "you@example.com"), required: true, half: true },
                  {
                    name: "area",
                    label: c("company.careers.form.area.label", "Area"),
                    type: "select",
                    placeholder: c("company.careers.form.area.placeholder", "Select one"),
                    options: [
                      c("company.careers.form.area.options.1", "Product engineering"),
                      c("company.careers.form.area.options.2", "Clinical product"),
                      c("company.careers.form.area.options.3", "Applied AI"),
                      c("company.careers.form.area.options.4", "Implementation"),
                      c("company.careers.form.area.options.5", "Design"),
                      c("company.careers.form.area.options.6", "Security & infrastructure"),
                      c("company.careers.form.area.options.7", "Something else"),
                    ],
                    required: true,
                    half: true,
                  },
                  { name: "links", label: c("company.careers.form.links.label", "Links"), placeholder: c("company.careers.form.links.placeholder", "Portfolio, GitHub, LinkedIn"), half: true },
                  { name: "message", label: c("company.careers.form.message.label", "What would you work on here"), type: "textarea", placeholder: c("company.careers.form.message.placeholder", "The part of this problem you find interesting, and what you have done that is relevant to it."), required: true },
                ]}
              />
            </div>
          </div>
        </Band>
      )}
    </>
  );
}
