import type { Metadata } from "next";
import { PageHero } from "@/components/page/PageHero";
import {
  Band,
  SectionHead,
  CTABand,
  FeatureGrid,
  SpecList,
  InFlow,
  Note,
} from "@/components/page/Blocks";
import { HospitalOS } from "@/components/home/HospitalOS";

export const metadata: Metadata = {
  title: "ApneDoctors OS",
  description:
    "The hospital operating system. Reception, doctors, pharmacy, billing and administration in one configurable, isolated environment.",
};

const modules = [
  { code: "MODULE", k: "Reception", v: "Check-in, walk-ins, appointment desk and the live floor view." },
  { code: "MODULE", k: "Queue", v: "Position, wait estimates and routing across departments and rooms." },
  { code: "MODULE", k: "Doctors", v: "Rosters, availability, room assignment and consultation history." },
  { code: "MODULE", k: "ApneMeds", v: "The in-house pharmacy counter, fed directly by signed prescriptions." },
  { code: "MODULE", k: "Billing", v: "Charges assembled from the visit itself — consultation, dispensing, procedures." },
  { code: "MODULE", k: "Wards & theatre", v: "Admissions, bed state and scheduled procedures for hospitals that run them." },
  { code: "MODULE", k: "Analytics", v: "Flow, utilisation and revenue read from live operations, not a monthly export." },
  { code: "MODULE", k: "Configuration", v: "Departments, roles, users and which modules this hospital runs at all." },
];

const specs = [
  { k: "Deployment", v: "A provisioned tenant with its own hospital identity, code and environment. No shared operational data with any other hospital." },
  { k: "Roles", v: "Owner, admin, reception, doctor, pharmacy and billing — granted per tenant, with the surface each role needs and nothing beyond it." },
  { k: "Configuration", v: "Modules are enabled per hospital. A single-speciality clinic and a multi-speciality hospital do not run the same setup." },
  { k: "Devices", v: "Desktop-first for the command bridge and counters; reception displays and kiosks run the check-in surface." },
  { k: "Data", v: "Operational records belong to the hospital tenant. Patient health identity remains the patient's, shared into a visit by the QR scan." },
];

export default function OSPage() {
  return (
    <>
      <PageHero
        eyebrow="APNEDOCTORS OS · HOSPITALS"
        title="The hospital,"
        drop="running as one system."
        lead="Reception, doctors, pharmacy, billing and administration usually run as separate software with a person in between. ApneDoctors OS is one environment where the patient who checked in at the door is the same record the doctor opens, the counter dispenses against, and finance bills."
        actions={[
          { label: "Bring your hospital on", href: "/company/contact", primary: true },
          { label: "How onboarding works", href: "/hospitals/onboarding" },
        ]}
      />

      <HospitalOS />

      <Band>
        <div className="max-w-2xl">
          <SectionHead eyebrow="MODULES" title="Only what" drop="your floor runs.">
            A hospital tells us what it needs and we provision that. Nothing here
            is forced on an environment that has no use for it.
          </SectionHead>
        </div>
        <div className="mt-12">
          <FeatureGrid items={modules} />
        </div>
      </Band>

      <Band tone="warm">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <SectionHead eyebrow="THE SHAPE OF IT" title="How it is" drop="delivered." />
          </div>
          <div className="lg:col-span-8">
            <SpecList items={specs} />
            <div className="mt-10">
              <Note>
                Figures shown on any ApneDoctors OS screen in these pages are
                illustrative interface values, not the operating results of a
                real hospital.
              </Note>
            </div>
          </div>
        </div>
      </Band>

      <Band tight>
        <InFlow
          before={{ label: "CHECK-IN", href: "/patients/qr-check-in" }}
          here="HOSPITAL OPERATIONS"
          after={{ label: "CONSULTATION", href: "/platform/doctor-console" }}
        />
      </Band>

      <CTABand
        eyebrow="FOR HOSPITALS"
        title="See it against"
        drop="your own workflow."
        lead="We will walk your departments, your roles and the systems you already run, then show you the environment that fits them."
        actions={[
          { label: "Talk to ApneDoctors", href: "/company/contact", primary: true },
          { label: "Multi-tenant model", href: "/platform/architecture" },
        ]}
      />
    </>
  );
}
