import type { Metadata } from "next";
import { PageHero } from "@/components/page/PageHero";
import {
  Band,
  SectionHead,
  CTABand,
  Steps,
  FeatureGrid,
  SpecList,
} from "@/components/page/Blocks";
import { Pharmacy } from "@/components/home/Pharmacy";

export const metadata: Metadata = {
  title: "For pharmacies",
  description:
    "ApneMeds connects the counter to the prescription. Verified intake, resolved stock, logged dispensing and billing that closes the visit.",
};

const problems = [
  { k: "Prescriptions arrive as images", v: "A photograph of a slip is not a record. Somebody reads it, somebody types it, and a mistake is one bad character away." },
  { k: "Stock is discovered at the counter", v: "The patient is standing there when the shelf turns out to be empty, and the substitution conversation starts from zero." },
  { k: "Dispensing is not written back", v: "What was actually handed over rarely reaches the patient's record or the hospital's bill in the same shape." },
  { k: "Billing happens twice", v: "The pharmacy bills, the hospital bills, and reconciliation is somebody's evening." },
];

const capabilities = [
  { code: "COUNTER", k: "Verified intake", v: "Prescriptions arrive as records signed in ApneDoc, tied to the patient and the visit." },
  { code: "COUNTER", k: "Stock resolution", v: "Availability is checked before the patient reaches you, so substitutions are planned rather than improvised." },
  { code: "COUNTER", k: "Dispensing log", v: "Every hand-over recorded against the prescription line, with who dispensed and when." },
  { code: "COUNTER", k: "Billing", v: "Charges settle into the visit the doctor opened, not a separate pharmacy invoice." },
  { code: "COUNTER", k: "Queue view", v: "Ready, pulling, and waiting on stock — in arrival order, on one screen." },
  { code: "COUNTER", k: "Record write-back", v: "Dispensed items become part of the patient's health record automatically." },
];

const specs = [
  { k: "In-house pharmacies", v: "If your hospital runs ApneDoctors OS, ApneMeds is a module inside that environment and needs no separate arrangement." },
  { k: "Connected pharmacies", v: "A standalone pharmacy serving a hospital on the network is connected to that hospital's tenant, and sees only its prescriptions." },
  { k: "What you sign in with", v: "Your pharmacy licence number and an access key, on a named counter terminal." },
  { k: "What you need", v: "A workstation at the counter, your licence details, and the hospital you serve already on ApneDoctors." },
];

export default function PharmacyPage() {
  return (
    <>
      <PageHero
        eyebrow="FOR PHARMACIES"
        title="From prescription"
        drop="to fulfilment."
        lead="ApneMeds is the counter inside ApneDoctors. Prescriptions arrive already verified against the patient they belong to and already checked against your shelf — and handing them over closes the bill and the record at the same time."
        actions={[
          { label: "Connect your pharmacy", href: "/company/contact", primary: true },
          { label: "Pharmacy sign in", href: "/access/pharmacy" },
        ]}
      />

      <Band tone="warm" id="intake">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <SectionHead
              eyebrow="WHY THIS EXISTS"
              dot="alert"
              title="The counter is where"
              drop="the handoff breaks."
            >
              A pharmacy is the last step of a visit and usually the least
              connected one.
            </SectionHead>
          </div>
          <div className="lg:col-span-7">
            <Steps items={problems} />
          </div>
        </div>
      </Band>

      <div id="inventory">
        <Pharmacy />
      </div>

      <Band id="dispensing">
        <div className="max-w-2xl">
          <SectionHead eyebrow="AT THE COUNTER" title="What the terminal" drop="handles." />
        </div>
        <div className="mt-12">
          <FeatureGrid items={capabilities} />
        </div>
      </Band>

      <Band tone="warm">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <SectionHead eyebrow="CONNECTING" title="How a pharmacy" drop="joins." />
          </div>
          <div className="lg:col-span-8">
            <SpecList items={specs} />
          </div>
        </div>
      </Band>

      <CTABand
        eyebrow="FOR PHARMACIES"
        title="Connect your"
        drop="counter."
        lead="Tell us where you dispense and which hospital you serve, and we will take it from there."
        actions={[
          { label: "Talk to ApneDoctors", href: "/company/contact", primary: true },
          { label: "See ApneMeds", href: "/platform/apnemeds" },
        ]}
      />
    </>
  );
}
