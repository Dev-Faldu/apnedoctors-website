import type { Metadata } from "next";
import { PageHero } from "@/components/page/PageHero";
import {
  Band,
  SectionHead,
  CTABand,
  FeatureGrid,
  SpecList,
  InFlow,
} from "@/components/page/Blocks";
import { Pharmacy } from "@/components/home/Pharmacy";

export const metadata: Metadata = {
  title: "ApneMeds",
  description:
    "The pharmacy counter. Prescriptions arrive verified, stock is resolved before the patient arrives, and dispensing closes the visit.",
};

const capabilities = [
  { code: "COUNTER", k: "Prescription intake", v: "Signed prescriptions arrive from ApneDoc as records, not as a photograph of a paper slip." },
  { code: "COUNTER", k: "Verification", v: "Patient, prescriber and item list are checked against the visit that produced them." },
  { code: "COUNTER", k: "Inventory", v: "Availability resolves before the patient reaches the counter, so substitutions are a decision, not a surprise." },
  { code: "COUNTER", k: "Substitutions", v: "Alternatives are proposed against the prescribed molecule and recorded against the line they replace." },
  { code: "COUNTER", k: "Dispensing", v: "Every hand-over is logged against the prescription line, with who dispensed it and when." },
  { code: "COUNTER", k: "Billing", v: "Charges settle into the same visit the doctor opened, rather than a separate pharmacy bill." },
  { code: "COUNTER", k: "Queue", v: "What is ready, what is being pulled and what is waiting on stock, in the order it arrived." },
  { code: "COUNTER", k: "Records", v: "The dispensed items are written back to the patient's record as part of the visit." },
];

const specs = [
  { k: "Who it is for", v: "The in-house pharmacy of a hospital running ApneDoctors OS, and standalone pharmacies connected to a hospital on the network." },
  { k: "What arrives", v: "Prescriptions released by a doctor in ApneDoc — never keyed in twice, never interpreted from handwriting." },
  { k: "What leaves", v: "A dispensing record, a settled charge and an updated patient record, all against the same visit." },
  { k: "Isolation", v: "A pharmacy sees the prescriptions of the tenant it belongs to. Nothing crosses between hospitals." },
];

export default function ApneMedsPage() {
  return (
    <>
      <PageHero
        eyebrow="APNEMEDS · PHARMACIES"
        title="Prescriptions,"
        drop="fulfilled."
        lead="The counter does not retype anything. A signed prescription lands already verified against the patient it belongs to and already checked against the shelf — and when it is handed over, the bill and the patient's record both close themselves."
        actions={[
          { label: "Connect your pharmacy", href: "/company/contact", primary: true },
          { label: "For pharmacies", href: "/pharmacy" },
        ]}
      />

      <Pharmacy />

      <Band>
        <div className="max-w-2xl">
          <SectionHead eyebrow="AT THE COUNTER" title="What the terminal" drop="does for you." />
        </div>
        <div className="mt-12">
          <FeatureGrid items={capabilities} />
        </div>
      </Band>

      <Band tone="warm">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <SectionHead eyebrow="THE SHAPE OF IT" title="How it" drop="connects." />
          </div>
          <div className="lg:col-span-8">
            <SpecList items={specs} />
          </div>
        </div>
      </Band>

      <Band tight>
        <InFlow
          before={{ label: "PRESCRIPTION", href: "/platform/doctor-console" }}
          here="DISPENSING · BILLING"
          after={{ label: "HEALTH RECORD", href: "/platform/patient-app" }}
        />
      </Band>

      <CTABand
        eyebrow="FOR PHARMACIES"
        title="Stop reading"
        drop="other people's handwriting."
        lead="Tell us where you dispense and which hospital you serve, and we will connect the counter."
        actions={[
          { label: "Connect your pharmacy", href: "/company/contact", primary: true },
          { label: "Pharmacy sign in", href: "/access/pharmacy" },
        ]}
      />
    </>
  );
}
