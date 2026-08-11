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

export const metadata: Metadata = {
  title: "About",
  description:
    "ApneDoctors is building the connected operating layer for Indian healthcare — infrastructure beneath patients, doctors, hospitals and pharmacies.",
};

const beliefs = [
  { code: "01", k: "The gaps are between the systems", v: "Almost nothing in a hospital fails inside a department. It fails in the space between two of them, where information is re-entered by a person." },
  { code: "02", k: "A patient owns their health identity", v: "A record that restarts at every front desk is not a record. Ownership sits with the patient; hospitals receive what a visit requires." },
  { code: "03", k: "Software should match the building", v: "A single-speciality clinic and a multi-speciality hospital do not run the same way, and should not be handed the same environment." },
  { code: "04", k: "AI belongs before the clinician, not instead of one", v: "Preparation is where it earns its place. Diagnosis and treatment are not, and we will not market them as if they were." },
  { code: "05", k: "Infrastructure is judged on the bad day", v: "Anything can look good in a demo. What matters is the shift when the queue is long and two people called in sick." },
];

const story = [
  { k: "The visit is one thing", v: "To a patient, a hospital visit is a single continuous experience. To the software behind it, that visit is six unrelated events in five systems." },
  { k: "So the work falls on people", v: "Reception retypes, the doctor re-asks, the counter reads handwriting and finance reconciles. Everyone is filling a gap software left." },
  { k: "We are building the layer underneath", v: "One platform where check-in, the clinical brief, the consultation, the prescription, the dispensing and the bill all attach to the same visit." },
  { k: "Hospital by hospital", v: "Each hospital is provisioned as its own environment. The network grows one configured tenant at a time, not by asking everyone to adopt one shape." },
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="COMPANY"
        title="Healthcare is fragmented."
        drop="We are building the layer that connects it."
        lead="ApneDoctors is a healthcare technology company building the operating layer beneath Indian healthcare: patients, doctors, hospitals and pharmacies working from one platform rather than five disconnected ones."
        actions={[{ label: "Talk to us", href: "/company/contact", primary: true }]}
      />

      <Band tone="warm">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <SectionHead eyebrow="THE PROBLEM" title="Why this company" drop="exists." />
          </div>
          <div className="lg:col-span-8">
            <Steps items={story} />
          </div>
        </div>
      </Band>

      <Band>
        <Reveal>
          <div className="mx-auto max-w-3xl text-center">
            <p className="label mb-8">OUR MISSION</p>
            <p className="t-h1">
              Make healthcare more connected, more intelligent and
              operationally seamless —{" "}
              <span className="t-drop">
                without turning a patient&rsquo;s health identity into a
                commodity.
              </span>
            </p>
          </div>
        </Reveal>
      </Band>

      <Band tone="warm">
        <div className="max-w-2xl">
          <SectionHead eyebrow="WHAT WE HOLD TO" title="Five things we" drop="have decided." />
        </div>
        <div className="mt-12">
          <FeatureGrid items={beliefs} columns={2} />
        </div>
      </Band>

      <Band>
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <SectionHead
              eyebrow="HOW WE TALK ABOUT OURSELVES"
              title="No numbers we"
              drop="have not earned."
            >
              This site shows product interfaces with demo values in them,
              clearly marked. We do not publish customer counts, patient
              volumes, hospital logos or certifications we do not hold. When we
              have them, they will appear here and not before.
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
              <p className="label mb-5">WHAT YOU WILL NOT FIND ON THIS SITE</p>
              <ul className="space-y-3">
                {[
                  "Hospital logos we have not signed",
                  "Testimonials nobody gave us",
                  "Compliance badges we have not been awarded",
                  "Patient or revenue figures presented as ours",
                  "Claims that our AI diagnoses or treats",
                ].map((x) => (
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

      <CTABand
        eyebrow="WORK WITH US"
        title="Building something"
        drop="on the same problem?"
        lead="Hospitals, clinicians, pharmacies and technology partners — the conversation starts the same way."
        actions={[
          { label: "Contact us", href: "/company/contact", primary: true },
          { label: "Careers", href: "/company/careers" },
        ]}
      />
    </>
  );
}
