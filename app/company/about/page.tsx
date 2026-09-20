import type { Metadata } from "next";
import { PageHero } from "@/components/page/PageHero";
import {
  Band,
  SectionHead,
  CTABand,
  Steps,
  FeatureGrid,
} from "@/components/page/Blocks";
import { Reveal } from "@/components/Reveal";
import { c, section, meta } from "@/lib/content";

export const metadata: Metadata = meta("/company/about", {
  title: "About",
  description:
    "ApneDoctors is building the connected operating layer for Indian healthcare — infrastructure beneath patients, doctors, hospitals and pharmacies.",
});

export default function AboutPage() {
  const beliefs = [
    { code: c("company.about.beliefs.items.1.code", "01"), k: c("company.about.beliefs.items.1.k", "The gaps are between the systems"), v: c("company.about.beliefs.items.1.v", "Almost nothing in a hospital fails inside a department. It fails in the space between two of them, where information is re-entered by a person.", { type: "rich" }) },
    { code: c("company.about.beliefs.items.2.code", "02"), k: c("company.about.beliefs.items.2.k", "A patient owns their health identity"), v: c("company.about.beliefs.items.2.v", "A record that restarts at every front desk is not a record. Ownership sits with the patient; hospitals receive what a visit requires.", { type: "rich" }) },
    { code: c("company.about.beliefs.items.3.code", "03"), k: c("company.about.beliefs.items.3.k", "Software should match the building"), v: c("company.about.beliefs.items.3.v", "A single-speciality clinic and a multi-speciality hospital do not run the same way, and should not be handed the same environment.", { type: "rich" }) },
    { code: c("company.about.beliefs.items.4.code", "04"), k: c("company.about.beliefs.items.4.k", "AI belongs before the clinician, not instead of one"), v: c("company.about.beliefs.items.4.v", "Preparation is where it earns its place. Diagnosis and treatment are not, and we will not market them as if they were.", { type: "rich" }) },
    { code: c("company.about.beliefs.items.5.code", "05"), k: c("company.about.beliefs.items.5.k", "Infrastructure is judged on the bad day"), v: c("company.about.beliefs.items.5.v", "Anything can look good in a demo. What matters is the shift when the queue is long and two people called in sick.", { type: "rich" }) },
  ];

  const story = [
    { k: c("company.about.story.steps.1.k", "The visit is one thing"), v: c("company.about.story.steps.1.v", "To a patient, a hospital visit is a single continuous experience. To the software behind it, that visit is six unrelated events in five systems.", { type: "rich" }) },
    { k: c("company.about.story.steps.2.k", "So the work falls on people"), v: c("company.about.story.steps.2.v", "Reception retypes, the doctor re-asks, the counter reads handwriting and finance reconciles. Everyone is filling a gap software left.", { type: "rich" }) },
    { k: c("company.about.story.steps.3.k", "We are building the layer underneath"), v: c("company.about.story.steps.3.v", "One platform where check-in, the clinical brief, the consultation, the prescription, the dispensing and the bill all attach to the same visit.", { type: "rich" }) },
    { k: c("company.about.story.steps.4.k", "Hospital by hospital"), v: c("company.about.story.steps.4.v", "Each hospital is provisioned as its own environment. The network grows one configured tenant at a time, not by asking everyone to adopt one shape.", { type: "rich" }) },
  ];

  const notFound = [
    c("company.about.honesty.list.1", "Hospital logos we have not signed"),
    c("company.about.honesty.list.2", "Testimonials nobody gave us"),
    c("company.about.honesty.list.3", "Compliance badges we have not been awarded"),
    c("company.about.honesty.list.4", "Patient or revenue figures presented as ours"),
    c("company.about.honesty.list.5", "Claims that our AI diagnoses or treats"),
  ];

  return (
    <>
      <PageHero
        eyebrow={c("company.about.hero.eyebrow", "COMPANY")}
        title={c("company.about.hero.title", "Healthcare is fragmented.")}
        drop={c("company.about.hero.drop", "We are building the layer that connects it.")}
        lead={c(
          "company.about.hero.lead",
          "ApneDoctors is a healthcare technology company building the operating layer beneath Indian healthcare: patients, doctors, hospitals and pharmacies working from one platform rather than five disconnected ones.",
          { type: "rich" },
        )}
        actions={[{ label: c("company.about.hero.cta_primary", "Talk to us"), href: "/company/contact", primary: true }]}
      />

      {section("company.about.story") && (
        <Band tone="warm">
          <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-4">
              <SectionHead
                eyebrow={c("company.about.story.eyebrow", "THE PROBLEM")}
                title={c("company.about.story.title", "Why this company")}
                drop={c("company.about.story.drop", "exists.")}
              />
            </div>
            <div className="lg:col-span-8">
              <Steps items={story} />
            </div>
          </div>
        </Band>
      )}

      {section("company.about.mission") && (
        <Band>
          <Reveal>
            <div className="mx-auto max-w-3xl text-center">
              <p className="label mb-8">{c("company.about.mission.label", "OUR MISSION")}</p>
              <p className="t-h1">
                {c("company.about.mission.title", "Make healthcare more connected, more intelligent and operationally seamless —")}{" "}
                <span className="t-drop">
                  {c("company.about.mission.drop", "without turning a patient’s health identity into a commodity.")}
                </span>
              </p>
            </div>
          </Reveal>
        </Band>
      )}

      {section("company.about.beliefs") && (
        <Band tone="warm">
          <div className="max-w-2xl">
            <SectionHead
              eyebrow={c("company.about.beliefs.eyebrow", "WHAT WE HOLD TO")}
              title={c("company.about.beliefs.title", "Five things we")}
              drop={c("company.about.beliefs.drop", "have decided.")}
            />
          </div>
          <div className="mt-12">
            <FeatureGrid items={beliefs} columns={2} />
          </div>
        </Band>
      )}

      {section("company.about.honesty") && (
        <Band>
          <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              <SectionHead
                eyebrow={c("company.about.honesty.eyebrow", "HOW WE TALK ABOUT OURSELVES")}
                title={c("company.about.honesty.title", "No numbers we")}
                drop={c("company.about.honesty.drop", "have not earned.")}
              >
                {c(
                  "company.about.honesty.lead",
                  "This site shows product interfaces with demo values in them, clearly marked. We do not publish customer counts, patient volumes, hospital logos or certifications we do not hold. When we have them, they will appear here and not before.",
                  { type: "rich" },
                )}
              </SectionHead>
            </div>
            <div className="lg:col-span-7">
              <div
                className="rounded-[var(--radius-card)] px-7 py-7"
                style={{
                  background: "var(--color-paper)",
                  border: "1px solid var(--color-rule)",
                }}
              >
                <p className="label mb-5">{c("company.about.honesty.list_label", "WHAT YOU WILL NOT FIND ON THIS SITE")}</p>
                <ul className="space-y-3">
                  {notFound.map((x) => (
                    <li key={x} className="flex items-start gap-3">
                      <span className="dot dot-idle mt-2.5" aria-hidden="true" />
                      <span className="text-[15.5px]">{x}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </Band>
      )}

      {section("company.about.cta") && (
        <CTABand
          eyebrow={c("company.about.cta.eyebrow", "WORK WITH US")}
          title={c("company.about.cta.title", "Building something")}
          drop={c("company.about.cta.drop", "on the same problem?")}
          lead={c(
            "company.about.cta.lead",
            "Hospitals, clinicians, pharmacies and technology partners — the conversation starts the same way.",
            { type: "rich" },
          )}
          actions={[
            { label: c("company.about.cta.cta_primary", "Contact us"), href: "/company/contact", primary: true },
            { label: c("company.about.cta.cta_secondary", "Careers"), href: "/company/careers" },
          ]}
        />
      )}
    </>
  );
}
