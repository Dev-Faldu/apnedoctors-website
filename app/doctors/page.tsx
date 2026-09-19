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
import { c, section, meta } from "@/lib/content";

export const metadata: Metadata = meta("/doctors", {
  title: "For doctors",
  description:
    "ApneDoc gives clinicians a prepared patient: queue built from check-in, a structured brief, full history, and prescribing that reaches the counter.",
});

export default function DoctorsPage() {
  const day = [
    { k: c("doctors.consultation.steps.1.k", "Your queue is already correct"), v: c("doctors.consultation.steps.1.v", "It is built from who scanned in at the door, in the order they arrived, with the department they came for.", { type: "rich" }) },
    { k: c("doctors.consultation.steps.2.k", "The patient arrives understood"), v: c("doctors.consultation.steps.2.v", "Complaint, duration, severity, what they have already taken and their known allergies are on the screen before they sit.", { type: "rich" }) },
    { k: c("doctors.consultation.steps.3.k", "History is one click, not one call"), v: c("doctors.consultation.steps.3.v", "Previous visits, diagnoses and prescriptions from the hospitals the patient has shared with.", { type: "rich" }) },
    { k: c("doctors.consultation.steps.4.k", "The prescription goes where it needs to"), v: c("doctors.consultation.steps.4.v", "Signing releases it to the patient and the pharmacy counter at the same moment.", { type: "rich" }) },
    { k: c("doctors.consultation.steps.5.k", "The visit closes itself"), v: c("doctors.consultation.steps.5.v", "Notes, prescription and follow-up attach to the visit; billing assembles from what actually happened.", { type: "rich" }) },
  ];

  const control = [
    { code: c("doctors.yours.items.1.code", "YOURS"), k: c("doctors.yours.items.1.k", "Availability"), v: c("doctors.yours.items.1.v", "Your hours, rooms and consultation types. The queue cannot book what you have not opened.", { type: "rich" }) },
    { code: c("doctors.yours.items.2.code", "YOURS"), k: c("doctors.yours.items.2.k", "Clinical judgement"), v: c("doctors.yours.items.2.v", "The brief is intake. Diagnosis, treatment and prescribing are yours, without exception.", { type: "rich" }) },
    { code: c("doctors.yours.items.3.code", "YOURS"), k: c("doctors.yours.items.3.k", "Consultation notes"), v: c("doctors.yours.items.3.v", "Written in your words, attached to the visit, visible to you on the next one.", { type: "rich" }) },
    { code: c("doctors.yours.items.4.code", "YOURS"), k: c("doctors.yours.items.4.k", "Prescribing"), v: c("doctors.yours.items.4.v", "Allergy flags surface, but nothing is prescribed or suppressed without you deciding it.", { type: "rich" }) },
    { code: c("doctors.yours.items.5.code", "YOURS"), k: c("doctors.yours.items.5.k", "Follow-up"), v: c("doctors.yours.items.5.v", "Scheduled from inside the consultation that decided it was needed.", { type: "rich" }) },
    { code: c("doctors.yours.items.6.code", "YOURS"), k: c("doctors.yours.items.6.k", "Your record of practice"), v: c("doctors.yours.items.6.v", "Consultation history across the hospital you practise in, held in your own console.", { type: "rich" }) },
  ];

  const joining = [
    { k: c("doctors.joining.specs.1.k", "Where you practise"), v: c("doctors.joining.specs.1.v", "ApneDoc runs inside a hospital's environment. If your hospital is on ApneDoctors, your administrator adds you.", { type: "rich" }) },
    { k: c("doctors.joining.specs.2.k", "If your hospital is not on it"), v: c("doctors.joining.specs.2.v", "Tell us where you practise. Onboarding a hospital starts with a conversation, and we will have it.", { type: "rich" }) },
    { k: c("doctors.joining.specs.3.k", "Verification"), v: c("doctors.joining.specs.3.v", "Registration details are verified as part of being granted a clinician role inside a hospital's tenant.", { type: "rich" }) },
    { k: c("doctors.joining.specs.4.k", "What you sign in with"), v: c("doctors.joining.specs.4.v", "Your registered mobile with a one-time code, or your email with an access key issued by your hospital.", { type: "rich" }) },
  ];

  return (
    <>
      <PageHero
        eyebrow={c("doctors.hero.eyebrow", "FOR DOCTORS")}
        title={c("doctors.hero.title", "The consultation starts")}
        drop={c("doctors.hero.drop", "before the call does.")}
        lead={c(
          "doctors.hero.lead",
          "ApneDoc is the clinical workstation inside ApneDoctors. Your queue reflects who actually walked in, your patient arrives with their intake already structured, and what you prescribe reaches the counter without passing through anyone's handwriting.",
          { type: "rich" },
        )}
        actions={[
          { label: c("doctors.hero.cta_primary", "Join ApneDoctors"), href: "/doctors/join", primary: true },
          { label: c("doctors.hero.cta_secondary", "Doctor sign in"), href: "/access/doctor" },
        ]}
      />

      {section("doctors.queue") && (
        <div id="queue">
          <DoctorConsole />
        </div>
      )}

      {section("doctors.consultation") && (
        <Band>
          <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              <SectionHead
                eyebrow={c("doctors.consultation.eyebrow", "A CONSULTATION, END TO END")}
                title={c("doctors.consultation.title", "Five things that")}
                drop={c("doctors.consultation.drop", "are already done.")}
              >
                {c(
                  "doctors.consultation.lead",
                  "None of this is clinical work. It is the administration that currently eats the first minutes of every consultation.",
                  { type: "rich" },
                )}
              </SectionHead>
            </div>
            <div className="lg:col-span-7">
              <Steps items={day} />
            </div>
          </div>
        </Band>
      )}

      {section("doctors.prescreen") && <PrescreenSection />}

      {section("doctors.yours") && (
        <Band id="prescription">
          <div className="max-w-2xl">
            <SectionHead
              eyebrow={c("doctors.yours.eyebrow", "WHAT STAYS YOURS")}
              title={c("doctors.yours.title", "The system prepares.")}
              drop={c("doctors.yours.drop", "You decide.")}
            />
          </div>
          <div className="mt-12">
            <FeatureGrid items={control} />
          </div>
        </Band>
      )}

      {section("doctors.joining") && (
        <Band tone="warm" id="availability">
          <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-4">
              <SectionHead
                eyebrow={c("doctors.joining.eyebrow", "JOINING")}
                title={c("doctors.joining.title", "How you")}
                drop={c("doctors.joining.drop", "get access.")}
              />
            </div>
            <div className="lg:col-span-8">
              <SpecList items={joining} />
            </div>
          </div>
        </Band>
      )}

      {section("doctors.cta") && (
        <CTABand
          eyebrow={c("doctors.cta.eyebrow", "FOR DOCTORS")}
          title={c("doctors.cta.title", "Start practising with")}
          drop={c("doctors.cta.drop", "the full picture.")}
          lead={c(
            "doctors.cta.lead",
            "Tell us where you practise and we will connect you, or bring your hospital onto ApneDoctors with you.",
            { type: "rich" },
          )}
          actions={[
            { label: c("doctors.cta.cta_primary", "Join ApneDoctors"), href: "/doctors/join", primary: true },
            { label: c("doctors.cta.cta_secondary", "Doctor sign in"), href: "/access/doctor" },
          ]}
        />
      )}
    </>
  );
}
