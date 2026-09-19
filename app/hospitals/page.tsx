import type { Metadata } from "next";
import { PageHero } from "@/components/page/PageHero";
import {
  Band,
  SectionHead,
  CTABand,
  FeatureGrid,
  Steps,
  SpecList,
} from "@/components/page/Blocks";
import { HospitalOS } from "@/components/home/HospitalOS";
import { Architecture } from "@/components/home/Architecture";
import { QRCheckInSection } from "@/components/home/QRCheckInSection";

export const metadata: Metadata = {
  title: "For hospitals",
  description:
    "Provision your hospital as its own tenant on ApneDoctors OS — patient flow, doctors, pharmacy, billing and operations in one configured environment.",
};

const problems = [
  { k: "The front desk is the integration layer", v: "Reception retypes what the patient already said, the doctor asks again, the counter reads it off paper, and finance reconciles it at the end of the day." },
  { k: "Nobody can see the floor", v: "Queue length, room utilisation and where a patient actually is live in people's heads, not in a system anyone can look at." },
  { k: "Revenue leaks between steps", v: "A dispensed item or a procedure that never reached the bill is not a billing problem — it is a handoff problem." },
  { k: "Software does not match the building", v: "Generic hospital software assumes a hospital shape. Yours has departments, rules and habits it has never heard of." },
];

const outcomes = [
  { code: "OUTCOME", k: "One patient record per visit", v: "Check-in, brief, consultation, prescription, dispensing and billing attach to the same visit." },
  { code: "OUTCOME", k: "A floor you can see", v: "Admissions, queue, theatre and revenue as live state rather than a report someone compiles." },
  { code: "OUTCOME", k: "Staff that stop retyping", v: "Reception, clinicians and the counter each work from what the previous step already recorded." },
  { code: "OUTCOME", k: "Configured to your departments", v: "Modules, roles and workflows are set per hospital during provisioning, not assumed." },
  { code: "OUTCOME", k: "Your own environment", v: "Your hospital identity, users and data, isolated from every other hospital on the platform." },
  { code: "OUTCOME", k: "Billing that closes itself", v: "Charges assemble from the work that happened rather than from a form filled in afterwards." },
];

const rollout = [
  { k: "We walk your floor", v: "Departments, roles, volumes, the systems you already run and where the handoffs currently break." },
  { k: "We scope the environment", v: "Which modules you run, who holds which role, and what your first go-live actually covers." },
  { k: "We provision your tenant", v: "Hospital identity, hospital code, users and permissions — an environment that holds only your data." },
  { k: "We train the people who use it", v: "Reception, clinicians, counter and administration, each on the surface they will actually work in." },
  { k: "You go live", v: "The QR code goes up at reception and the first scan opens the first visit." },
];

const commercial = [
  { k: "Who it suits", v: "Single-speciality clinics through multi-speciality hospitals, and hospital groups running more than one site." },
  { k: "What you get", v: "A provisioned tenant, the modules your operations need, your users and roles, and the reception check-in surface." },
  { k: "What we operate", v: "The platform underneath — availability, updates and the infrastructure every tenant runs on." },
  { k: "What you operate", v: "Your environment: your staff, your configuration, your departments and your data." },
  { k: "Commercials", v: "Scoped to the size of the deployment and the modules enabled. We will quote against your actual scope, not a page of tiers." },
];

export default function HospitalsPage() {
  return (
    <>
      <PageHero
        eyebrow="FOR HOSPITALS"
        title="Your hospital,"
        drop="running as one system."
        lead="ApneDoctors OS is a configured environment for your building — reception, clinicians, pharmacy, billing and administration working from one record instead of five systems and a person in between."
        actions={[
          { label: "Talk to ApneDoctors", href: "/company/contact", primary: true },
          { label: "How onboarding works", href: "/hospitals/onboarding" },
        ]}
      />

      <Band tone="warm">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <SectionHead
              eyebrow="WHY THIS EXISTS"
              dot="alert"
              title="The gaps are"
              drop="between the systems."
            >
              Most hospitals do not have a software problem inside any one
              department. They have a handoff problem between all of them.
            </SectionHead>
          </div>
          <div className="lg:col-span-7">
            <Steps items={problems} />
          </div>
        </div>
      </Band>

      <div id="command-bridge">
        <HospitalOS />
      </div>

      <Band>
        <div className="max-w-2xl">
          <SectionHead eyebrow="WHAT CHANGES" title="What a floor looks like" drop="on one system." />
        </div>
        <div className="mt-12">
          <FeatureGrid items={outcomes} />
        </div>
      </Band>

      <div id="patient-flow">
        <QRCheckInSection />
      </div>

      <Architecture />

      <Band tone="warm" id="billing">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <SectionHead
              eyebrow="IMPLEMENTATION"
              title="How a hospital"
              drop="goes live."
            >
              Nothing here is self-serve. An environment is configured against
              how your building actually runs, then handed to your
              administrators.
            </SectionHead>
          </div>
          <div className="lg:col-span-7">
            <Steps items={rollout} />
          </div>
        </div>
      </Band>

      <Band>
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <SectionHead eyebrow="THE ARRANGEMENT" title="Who runs" drop="what." />
          </div>
          <div className="lg:col-span-8">
            <SpecList items={commercial} />
          </div>
        </div>
      </Band>

      <CTABand
        eyebrow="BRING YOUR HOSPITAL ONTO APNEDOCTORS"
        title="Tell us how your floor runs."
        drop="We will configure around it."
        lead="The first conversation is about your departments and your workflows — not a demo of features you will never enable."
        actions={[
          { label: "Talk to ApneDoctors", href: "/company/contact", primary: true },
          { label: "Hospital sign in", href: "/access/hospital" },
        ]}
      />
    </>
  );
}
