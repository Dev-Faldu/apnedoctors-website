import type { Metadata } from "next";
import { PageHero } from "@/components/page/PageHero";
import {
  Band,
  SectionHead,
  CTABand,
  FeatureGrid,
  Steps,
  InFlow,
  Note,
} from "@/components/page/Blocks";
import { DoctorConsole } from "@/components/home/DoctorConsole";

export const metadata: Metadata = {
  title: "ApneDoc",
  description:
    "The clinical workstation. Patient queue, AI-prepared brief, history, consultation and prescribing in one surface.",
};

const capabilities = [
  { code: "CONSOLE", k: "Patient queue", v: "Built from check-in order, not a list someone retypes. Who is now, who is next, who is waiting." },
  { code: "CONSOLE", k: "Pre-consultation brief", v: "Chief complaint, duration, severity and relevant history, assembled from the patient's own intake." },
  { code: "CONSOLE", k: "Clinical history", v: "Previous visits, diagnoses and prescriptions across the hospitals a patient has shared with." },
  { code: "CONSOLE", k: "Allergy flags", v: "Known allergies surface on the patient header and suppress the affected drug class while prescribing." },
  { code: "CONSOLE", k: "Consultation", v: "In-person or video, with notes and assessment recorded against the visit as it happens." },
  { code: "CONSOLE", k: "Prescribing", v: "Signed once and released to the patient and the counter at the same moment." },
  { code: "CONSOLE", k: "Follow-up", v: "Schedule the next visit from inside the consultation that decided it was needed." },
  { code: "CONSOLE", k: "Availability", v: "Your own hours, rooms and consultation types, so the queue never books what you cannot see." },
];

const before = [
  { k: "The patient checks in", v: "A QR scan at the hospital establishes the visit and puts the patient in your queue." },
  { k: "Intake runs while they wait", v: "AI pre-screening asks structured questions in plain language and builds a brief." },
  { k: "The brief reaches you", v: "It is attached to the patient before they sit down, alongside their history and vitals." },
  { k: "You open a prepared patient", v: "The first four minutes of a consultation are already answered. What is left is clinical judgement." },
];

export default function DoctorConsolePage() {
  return (
    <>
      <PageHero
        eyebrow="APNEDOC · DOCTORS"
        title="Your patients"
        drop="are ready."
        lead="ApneDoc is the clinical workstation. The queue is built from who actually walked in, the brief is written before they reach the room, and the prescription you sign is the one the counter fills."
        actions={[
          { label: "Join ApneDoctors", href: "/doctors/join", primary: true },
          { label: "How pre-screening works", href: "/platform/ai" },
        ]}
      />

      <DoctorConsole />

      <Band>
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <SectionHead
              eyebrow="BEFORE YOU OPEN THE ROOM"
              title="Four things happen"
              drop="without you."
            >
              The work a clinician should not be doing is done before the
              consultation starts — and none of it replaces the consultation.
            </SectionHead>
          </div>
          <div className="lg:col-span-7">
            <Steps items={before} />
          </div>
        </div>
      </Band>

      <Band tone="warm">
        <div className="max-w-2xl">
          <SectionHead eyebrow="IN THE CONSOLE" title="What the workstation" drop="actually holds." />
        </div>
        <div className="mt-12">
          <FeatureGrid items={capabilities} />
        </div>
        <div className="mt-12 max-w-2xl">
          <Note>
            ApneDoctors AI prepares context. Diagnosis, prescribing and every
            clinical decision remain the clinician&rsquo;s, and the brief is
            presented as intake — never as an assessment.
          </Note>
        </div>
      </Band>

      <Band tight>
        <InFlow
          before={{ label: "PRE-SCREENING", href: "/platform/ai" }}
          here="CONSULTATION · PRESCRIPTION"
          after={{ label: "DISPENSING", href: "/platform/apnemeds" }}
        />
      </Band>

      <CTABand
        eyebrow="FOR DOCTORS"
        title="Start with the"
        drop="full picture."
        lead="Practise inside a hospital already on ApneDoctors, or tell us where you practise and we will take it from there."
        actions={[
          { label: "Join ApneDoctors", href: "/doctors/join", primary: true },
          { label: "For doctors", href: "/doctors" },
        ]}
      />
    </>
  );
}
