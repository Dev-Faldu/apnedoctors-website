import type { Metadata } from "next";
import { PageHero } from "@/components/page/PageHero";
import { Band, SectionHead, FeatureGrid, Note } from "@/components/page/Blocks";
import { InquiryForm } from "@/components/page/InquiryForm";

export const metadata: Metadata = {
  title: "Careers",
  description:
    "Work on healthcare infrastructure at ApneDoctors. We hire against the problem rather than against a list of open titles.",
};

const areas = [
  { code: "AREA", k: "Product engineering", v: "The platform, the tenant model and the surfaces each role works in. Correctness matters more than velocity here." },
  { code: "AREA", k: "Clinical product", v: "People who have worked inside hospitals and can tell us when a workflow only looks right on a slide." },
  { code: "AREA", k: "Applied AI", v: "Intake, structuring and clinical summarisation — with the discipline to keep it on the preparation side of the line." },
  { code: "AREA", k: "Implementation", v: "Walking hospital floors, scoping environments and getting a building live without disrupting the shift." },
  { code: "AREA", k: "Design", v: "Interfaces that hold up at 2am on a busy floor, not just in a portfolio." },
  { code: "AREA", k: "Security & infrastructure", v: "Isolation, access, auditability and availability for systems hospitals depend on." },
];

const how = [
  { code: "01", k: "We hire against the problem", v: "There is no long list of open titles here. Tell us what you are good at and where you think it fits." },
  { code: "02", k: "You will talk to people who use it", v: "Interviews involve the real product and real hospital workflows, not puzzles unrelated to the work." },
  { code: "03", k: "Healthcare has consequences", v: "We move carefully in the places where being wrong matters, and quickly everywhere else." },
];

export default function CareersPage() {
  return (
    <>
      <PageHero
        eyebrow="COMPANY · CAREERS"
        title="Healthcare infrastructure"
        drop="is a long build."
        lead="ApneDoctors is early, and the work is unglamorous in the right way: making a hospital floor run on one system, one building at a time. If that is the kind of problem you want, we should talk."
      />

      <Band tone="warm">
        <div className="max-w-2xl">
          <SectionHead eyebrow="WHERE WE NEED PEOPLE" title="Areas, not" drop="job titles." />
        </div>
        <div className="mt-12">
          <FeatureGrid items={areas} />
        </div>
      </Band>

      <Band>
        <div className="max-w-2xl">
          <SectionHead eyebrow="HOW WE HIRE" title="Three things" drop="worth knowing." />
        </div>
        <div className="mt-12">
          <FeatureGrid items={how} />
        </div>
        <div className="mt-12 max-w-2xl">
          <Note>
            We are not publishing headcount, funding or a list of perks. When
            there are specific roles open with specific teams behind them, they
            will be listed here.
          </Note>
        </div>
      </Band>

      <Band tone="warm">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <SectionHead eyebrow="INTRODUCE YOURSELF" title="Tell us what" drop="you would work on." />
          </div>
          <div className="lg:col-span-8">
            <InquiryForm
              to="careers@apnedoctors.in"
              subject="Careers — introduction"
              submitLabel="Send this introduction"
              note="THIS OPENS A MAIL DRAFT ADDRESSED TO CAREERS@APNEDOCTORS.IN. ATTACH YOUR CV TO THAT DRAFT — NOTHING IS UPLOADED HERE."
              fields={[
                { name: "name", label: "Full name", placeholder: "Your name", required: true, half: true },
                { name: "email", label: "Email", type: "email", placeholder: "you@example.com", required: true, half: true },
                {
                  name: "area",
                  label: "Area",
                  type: "select",
                  placeholder: "Select one",
                  options: [
                    "Product engineering",
                    "Clinical product",
                    "Applied AI",
                    "Implementation",
                    "Design",
                    "Security & infrastructure",
                    "Something else",
                  ],
                  required: true,
                  half: true,
                },
                { name: "links", label: "Links", placeholder: "Portfolio, GitHub, LinkedIn", half: true },
                { name: "message", label: "What would you work on here", type: "textarea", placeholder: "The part of this problem you find interesting, and what you have done that is relevant to it.", required: true },
              ]}
            />
          </div>
        </div>
      </Band>
    </>
  );
}
