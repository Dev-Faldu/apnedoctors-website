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
import { DoctorConsole } from "@/components/home/DoctorConsole";
import { PrescreenSection } from "@/components/home/PrescreenSection";

export const metadata: Metadata = {
  title: "For doctors",
  description:
    "ApneDoc gives clinicians a prepared patient: queue built from check-in, a structured brief, full history, and prescribing that reaches the counter.",
};

const day = [
  { k: "Your queue is already correct", v: "It is built from who scanned in at the door, in the order they arrived, with the department they came for." },
  { k: "The patient arrives understood", v: "Complaint, duration, severity, what they have already taken and their known allergies are on the screen before they sit." },
  { k: "History is one click, not one call", v: "Previous visits, diagnoses and prescriptions from the hospitals the patient has shared with." },
  { k: "The prescription goes where it needs to", v: "Signing releases it to the patient and the pharmacy counter at the same moment." },
  { k: "The visit closes itself", v: "Notes, prescription and follow-up attach to the visit; billing assembles from what actually happened." },
];

const control = [
  { code: "YOURS", k: "Availability", v: "Your hours, rooms and consultation types. The queue cannot book what you have not opened." },
  { code: "YOURS", k: "Clinical judgement", v: "The brief is intake. Diagnosis, treatment and prescribing are yours, without exception." },
  { code: "YOURS", k: "Consultation notes", v: "Written in your words, attached to the visit, visible to you on the next one." },
  { code: "YOURS", k: "Prescribing", v: "Allergy flags surface, but nothing is prescribed or suppressed without you deciding it." },
  { code: "YOURS", k: "Follow-up", v: "Scheduled from inside the consultation that decided it was needed." },
  { code: "YOURS", k: "Your record of practice", v: "Consultation history across the hospital you practise in, held in your own console." },
];

const joining = [
  { k: "Where you practise", v: "ApneDoc runs inside a hospital's environment. If your hospital is on ApneDoctors, your administrator adds you." },
  { k: "If your hospital is not on it", v: "Tell us where you practise. Onboarding a hospital starts with a conversation, and we will have it." },
  { k: "Verification", v: "Registration details are verified as part of being granted a clinician role inside a hospital's tenant." },
  { k: "What you sign in with", v: "Your registered mobile with a one-time code, or your email with an access key issued by your hospital." },
];

export default function DoctorsPage() {
  return (
    <>
      <PageHero
        eyebrow="FOR DOCTORS"
        title="The consultation starts"
        drop="before the call does."
        lead="ApneDoc is the clinical workstation inside ApneDoctors. Your queue reflects who actually walked in, your patient arrives with their intake already structured, and what you prescribe reaches the counter without passing through anyone's handwriting."
        actions={[
          { label: "Join ApneDoctors", href: "/doctors/join", primary: true },
          { label: "Doctor sign in", href: "/access/doctor" },
        ]}
      />

      <div id="queue">
        <DoctorConsole />
      </div>

      <Band>
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <SectionHead
              eyebrow="A CONSULTATION, END TO END"
              title="Five things that"
              drop="are already done."
            >
              None of this is clinical work. It is the administration that
              currently eats the first minutes of every consultation.
            </SectionHead>
          </div>
          <div className="lg:col-span-7">
            <Steps items={day} />
          </div>
        </div>
      </Band>

      <PrescreenSection />

      <Band id="prescription">
        <div className="max-w-2xl">
          <SectionHead
            eyebrow="WHAT STAYS YOURS"
            title="The system prepares."
            drop="You decide."
          />
        </div>
        <div className="mt-12">
          <FeatureGrid items={control} />
        </div>
      </Band>

      <Band tone="warm" id="availability">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <SectionHead eyebrow="JOINING" title="How you" drop="get access." />
          </div>
          <div className="lg:col-span-8">
            <SpecList items={joining} />
          </div>
        </div>
      </Band>

      <CTABand
        eyebrow="FOR DOCTORS"
        title="Start practising with"
        drop="the full picture."
        lead="Tell us where you practise and we will connect you, or bring your hospital onto ApneDoctors with you."
        actions={[
          { label: "Join ApneDoctors", href: "/doctors/join", primary: true },
          { label: "Doctor sign in", href: "/access/doctor" },
        ]}
      />
    </>
  );
}
