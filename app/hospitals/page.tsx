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
import { c, section, meta } from "@/lib/content";

export const metadata: Metadata = meta("/hospitals", {
  title: "For hospitals",
  description:
    "Provision your hospital as its own tenant on ApneDoctors OS — patient flow, doctors, pharmacy, billing and operations in one configured environment.",
});

export default function HospitalsPage() {
  const problems = [
    { k: c("hospitals.why.steps.1.k", "The front desk is the integration layer"), v: c("hospitals.why.steps.1.v", "Reception retypes what the patient already said, the doctor asks again, the counter reads it off paper, and finance reconciles it at the end of the day.", { type: "rich" }) },
    { k: c("hospitals.why.steps.2.k", "Nobody can see the floor"), v: c("hospitals.why.steps.2.v", "Queue length, room utilisation and where a patient actually is live in people's heads, not in a system anyone can look at.", { type: "rich" }) },
    { k: c("hospitals.why.steps.3.k", "Revenue leaks between steps"), v: c("hospitals.why.steps.3.v", "A dispensed item or a procedure that never reached the bill is not a billing problem — it is a handoff problem.", { type: "rich" }) },
    { k: c("hospitals.why.steps.4.k", "Software does not match the building"), v: c("hospitals.why.steps.4.v", "Generic hospital software assumes a hospital shape. Yours has departments, rules and habits it has never heard of.", { type: "rich" }) },
  ];

  const outcomes = [
    { code: c("hospitals.changes.items.1.code", "OUTCOME"), k: c("hospitals.changes.items.1.k", "One patient record per visit"), v: c("hospitals.changes.items.1.v", "Check-in, brief, consultation, prescription, dispensing and billing attach to the same visit.", { type: "rich" }) },
    { code: c("hospitals.changes.items.2.code", "OUTCOME"), k: c("hospitals.changes.items.2.k", "A floor you can see"), v: c("hospitals.changes.items.2.v", "Admissions, queue, theatre and revenue as live state rather than a report someone compiles.", { type: "rich" }) },
    { code: c("hospitals.changes.items.3.code", "OUTCOME"), k: c("hospitals.changes.items.3.k", "Staff that stop retyping"), v: c("hospitals.changes.items.3.v", "Reception, clinicians and the counter each work from what the previous step already recorded.", { type: "rich" }) },
    { code: c("hospitals.changes.items.4.code", "OUTCOME"), k: c("hospitals.changes.items.4.k", "Configured to your departments"), v: c("hospitals.changes.items.4.v", "Modules, roles and workflows are set per hospital during provisioning, not assumed.", { type: "rich" }) },
    { code: c("hospitals.changes.items.5.code", "OUTCOME"), k: c("hospitals.changes.items.5.k", "Your own environment"), v: c("hospitals.changes.items.5.v", "Your hospital identity, users and data, isolated from every other hospital on the platform.", { type: "rich" }) },
    { code: c("hospitals.changes.items.6.code", "OUTCOME"), k: c("hospitals.changes.items.6.k", "Billing that closes itself"), v: c("hospitals.changes.items.6.v", "Charges assemble from the work that happened rather than from a form filled in afterwards.", { type: "rich" }) },
  ];

  const rollout = [
    { k: c("hospitals.implementation.steps.1.k", "We walk your floor"), v: c("hospitals.implementation.steps.1.v", "Departments, roles, volumes, the systems you already run and where the handoffs currently break.", { type: "rich" }) },
    { k: c("hospitals.implementation.steps.2.k", "We scope the environment"), v: c("hospitals.implementation.steps.2.v", "Which modules you run, who holds which role, and what your first go-live actually covers.", { type: "rich" }) },
    { k: c("hospitals.implementation.steps.3.k", "We provision your tenant"), v: c("hospitals.implementation.steps.3.v", "Hospital identity, hospital code, users and permissions — an environment that holds only your data.", { type: "rich" }) },
    { k: c("hospitals.implementation.steps.4.k", "We train the people who use it"), v: c("hospitals.implementation.steps.4.v", "Reception, clinicians, counter and administration, each on the surface they will actually work in.", { type: "rich" }) },
    { k: c("hospitals.implementation.steps.5.k", "You go live"), v: c("hospitals.implementation.steps.5.v", "The QR code goes up at reception and the first scan opens the first visit.", { type: "rich" }) },
  ];

  const commercial = [
    { k: c("hospitals.arrangement.specs.1.k", "Who it suits"), v: c("hospitals.arrangement.specs.1.v", "Single-speciality clinics through multi-speciality hospitals, and hospital groups running more than one site.", { type: "rich" }) },
    { k: c("hospitals.arrangement.specs.2.k", "What you get"), v: c("hospitals.arrangement.specs.2.v", "A provisioned tenant, the modules your operations need, your users and roles, and the reception check-in surface.", { type: "rich" }) },
    { k: c("hospitals.arrangement.specs.3.k", "What we operate"), v: c("hospitals.arrangement.specs.3.v", "The platform underneath — availability, updates and the infrastructure every tenant runs on.", { type: "rich" }) },
    { k: c("hospitals.arrangement.specs.4.k", "What you operate"), v: c("hospitals.arrangement.specs.4.v", "Your environment: your staff, your configuration, your departments and your data.", { type: "rich" }) },
    { k: c("hospitals.arrangement.specs.5.k", "Commercials"), v: c("hospitals.arrangement.specs.5.v", "Scoped to the size of the deployment and the modules enabled. We will quote against your actual scope, not a page of tiers.", { type: "rich" }) },
  ];

  return (
    <>
      <PageHero
        eyebrow={c("hospitals.hero.eyebrow", "FOR HOSPITALS")}
        title={c("hospitals.hero.title", "Your hospital,")}
        drop={c("hospitals.hero.drop", "running as one system.")}
        lead={c(
          "hospitals.hero.lead",
          "ApneDoctors OS is a configured environment for your building — reception, clinicians, pharmacy, billing and administration working from one record instead of five systems and a person in between.",
          { type: "rich" },
        )}
        actions={[
          { label: c("hospitals.hero.cta_primary", "Talk to ApneDoctors"), href: "/company/contact", primary: true },
          { label: c("hospitals.hero.cta_secondary", "How onboarding works"), href: "/hospitals/onboarding" },
        ]}
      />

      {section("hospitals.why") && (
        <Band tone="warm">
          <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              <SectionHead
                eyebrow={c("hospitals.why.eyebrow", "WHY THIS EXISTS")}
                dot="alert"
                title={c("hospitals.why.title", "The gaps are")}
                drop={c("hospitals.why.drop", "between the systems.")}
              >
                {c(
                  "hospitals.why.lead",
                  "Most hospitals do not have a software problem inside any one department. They have a handoff problem between all of them.",
                  { type: "rich" },
                )}
              </SectionHead>
            </div>
            <div className="lg:col-span-7">
              <Steps items={problems} />
            </div>
          </div>
        </Band>
      )}

      {section("hospitals.command_bridge") && (
        <div id="command-bridge">
          <HospitalOS />
        </div>
      )}

      {section("hospitals.changes") && (
        <Band>
          <div className="max-w-2xl">
            <SectionHead
              eyebrow={c("hospitals.changes.eyebrow", "WHAT CHANGES")}
              title={c("hospitals.changes.title", "What a floor looks like")}
              drop={c("hospitals.changes.drop", "on one system.")}
            />
          </div>
          <div className="mt-12">
            <FeatureGrid items={outcomes} />
          </div>
        </Band>
      )}

      {section("hospitals.patient_flow") && (
        <div id="patient-flow">
          <QRCheckInSection />
        </div>
      )}

      {section("hospitals.architecture") && <Architecture />}

      {section("hospitals.implementation") && (
        <Band tone="warm" id="billing">
          <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              <SectionHead
                eyebrow={c("hospitals.implementation.eyebrow", "IMPLEMENTATION")}
                title={c("hospitals.implementation.title", "How a hospital")}
                drop={c("hospitals.implementation.drop", "goes live.")}
              >
                {c(
                  "hospitals.implementation.lead",
                  "Nothing here is self-serve. An environment is configured against how your building actually runs, then handed to your administrators.",
                  { type: "rich" },
                )}
              </SectionHead>
            </div>
            <div className="lg:col-span-7">
              <Steps items={rollout} />
            </div>
          </div>
        </Band>
      )}

      {section("hospitals.arrangement") && (
        <Band>
          <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-4">
              <SectionHead
                eyebrow={c("hospitals.arrangement.eyebrow", "THE ARRANGEMENT")}
                title={c("hospitals.arrangement.title", "Who runs")}
                drop={c("hospitals.arrangement.drop", "what.")}
              />
            </div>
            <div className="lg:col-span-8">
              <SpecList items={commercial} />
            </div>
          </div>
        </Band>
      )}

      {section("hospitals.cta") && (
        <CTABand
          eyebrow={c("hospitals.cta.eyebrow", "BRING YOUR HOSPITAL ONTO APNEDOCTORS")}
          title={c("hospitals.cta.title", "Tell us how your floor runs.")}
          drop={c("hospitals.cta.drop", "We will configure around it.")}
          lead={c(
            "hospitals.cta.lead",
            "The first conversation is about your departments and your workflows — not a demo of features you will never enable.",
            { type: "rich" },
          )}
          actions={[
            { label: c("hospitals.cta.cta_primary", "Talk to ApneDoctors"), href: "/company/contact", primary: true },
            { label: c("hospitals.cta.cta_secondary", "Hospital sign in"), href: "/access/hospital" },
          ]}
        />
      )}
    </>
  );
}
