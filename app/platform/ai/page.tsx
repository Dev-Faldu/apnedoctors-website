import type { Metadata } from "next";
import { PageHero } from "@/components/page/PageHero";
import {
  Band,
  SectionHead,
  CTABand,
  SpecList,
  Steps,
  InFlow,
  Note,
} from "@/components/page/Blocks";
import { PrescreenSection } from "@/components/home/PrescreenSection";

export const metadata: Metadata = {
  title: "AI pre-screening",
  description:
    "Structured intake in the patient's own words, turned into a clinical brief the doctor reads before the consultation begins.",
};

const collects = [
  { k: "Presenting complaint", v: "What brought the patient in, in the words they used, not a dropdown they were made to pick from." },
  { k: "Duration and progression", v: "How long, and whether it is getting better or worse since it started." },
  { k: "Severity", v: "Described by the patient and recorded as stated, never scored into a diagnosis." },
  { k: "Self-medication", v: "What has already been taken, at what dose and for how long." },
  { k: "Relevant history", v: "Conditions and past episodes the patient has recorded in their profile." },
  { k: "Allergies", v: "Carried from the patient's health identity and surfaced as a flag on the clinical header." },
  { k: "Vitals where available", v: "Values captured at the hospital or from the patient's own record, attached to the visit." },
];

const boundaries = [
  { k: "It prepares, it does not decide", v: "The brief is intake. Diagnosis, treatment and prescribing are the clinician's, always." },
  { k: "It does not triage on its own", v: "Nothing in the sequence uses the brief to route a patient away from a clinician or reorder clinical priority without a person." },
  { k: "It records, it does not interpret", v: "Severity, duration and history are presented as the patient stated them, attributed to the patient." },
  { k: "The clinician sees the source", v: "Every line in the brief traces back to the answer that produced it, so a doctor can check it rather than trust it." },
];

export default function AIPage() {
  return (
    <>
      <PageHero
        eyebrow="AI · PRE-SCREENING"
        dot="live"
        title="Before the doctor,"
        drop="the context is ready."
        lead="While a patient waits, ApneDoctors AI runs the intake in plain language — in the words the patient actually uses — and turns it into a structured brief the clinician can read in seconds."
        actions={[
          { label: "For doctors", href: "/doctors", primary: true },
          { label: "See the doctor console", href: "/platform/doctor-console" },
        ]}
      />

      <PrescreenSection />

      <Band>
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <SectionHead
              eyebrow="WHAT IT GATHERS"
              title="Intake,"
              drop="structured."
            >
              The questions a doctor would otherwise spend the first four
              minutes asking.
            </SectionHead>
          </div>
          <div className="lg:col-span-8">
            <SpecList items={collects} />
          </div>
        </div>
      </Band>

      <Band tone="warm">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <SectionHead
              eyebrow="WHERE THE LINE IS"
              title="What this"
              drop="is not."
            >
              An AI in a clinical setting has to be explicit about its limits, so
              here are ours, stated plainly rather than buried.
            </SectionHead>
            <div className="mt-10">
              <Note>
                ApneDoctors AI is not a diagnostic device and is not offered as
                one. It does not provide medical advice to patients and does not
                act without a clinician.
              </Note>
            </div>
          </div>
          <div className="lg:col-span-7">
            <Steps items={boundaries} />
          </div>
        </div>
      </Band>

      <Band tight>
        <InFlow
          before={{ label: "CHECK-IN", href: "/patients/qr-check-in" }}
          here="PRE-SCREENING"
          after={{ label: "QUEUE · CONSULTATION", href: "/platform/doctor-console" }}
        />
      </Band>

      <CTABand
        eyebrow="SEE IT IN CONTEXT"
        title="The brief is only useful"
        drop="if the doctor gets it."
        lead="Pre-screening exists because ApneDoc is on the other end of it. Neither works alone."
        actions={[
          { label: "The doctor console", href: "/platform/doctor-console", primary: true },
          { label: "Talk to us", href: "/company/contact" },
        ]}
      />
    </>
  );
}
