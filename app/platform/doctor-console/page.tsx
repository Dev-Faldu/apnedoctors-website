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
import { c, section, meta } from "@/lib/content";

export const metadata: Metadata = meta("/platform/doctor-console", {
  title: "ApneDoc",
  description:
    "The clinical workstation. Patient queue, AI-prepared brief, history, consultation and prescribing in one surface.",
});

export default function DoctorConsolePage() {
  const capabilities = [
    { code: c("platform.doctor_console.console.items.1.code", "CONSOLE"), k: c("platform.doctor_console.console.items.1.k", "Patient queue"), v: c("platform.doctor_console.console.items.1.v", "Built from check-in order, not a list someone retypes. Who is now, who is next, who is waiting.", { type: "rich" }) },
    { code: c("platform.doctor_console.console.items.2.code", "CONSOLE"), k: c("platform.doctor_console.console.items.2.k", "Pre-consultation brief"), v: c("platform.doctor_console.console.items.2.v", "Chief complaint, duration, severity and relevant history, assembled from the patient's own intake.", { type: "rich" }) },
    { code: c("platform.doctor_console.console.items.3.code", "CONSOLE"), k: c("platform.doctor_console.console.items.3.k", "Clinical history"), v: c("platform.doctor_console.console.items.3.v", "Previous visits, diagnoses and prescriptions across the hospitals a patient has shared with.", { type: "rich" }) },
    { code: c("platform.doctor_console.console.items.4.code", "CONSOLE"), k: c("platform.doctor_console.console.items.4.k", "Allergy flags"), v: c("platform.doctor_console.console.items.4.v", "Known allergies surface on the patient header and suppress the affected drug class while prescribing.", { type: "rich" }) },
    { code: c("platform.doctor_console.console.items.5.code", "CONSOLE"), k: c("platform.doctor_console.console.items.5.k", "Consultation"), v: c("platform.doctor_console.console.items.5.v", "In-person or video, with notes and assessment recorded against the visit as it happens.", { type: "rich" }) },
    { code: c("platform.doctor_console.console.items.6.code", "CONSOLE"), k: c("platform.doctor_console.console.items.6.k", "Prescribing"), v: c("platform.doctor_console.console.items.6.v", "Signed once and released to the patient and the counter at the same moment.", { type: "rich" }) },
    { code: c("platform.doctor_console.console.items.7.code", "CONSOLE"), k: c("platform.doctor_console.console.items.7.k", "Follow-up"), v: c("platform.doctor_console.console.items.7.v", "Schedule the next visit from inside the consultation that decided it was needed.", { type: "rich" }) },
    { code: c("platform.doctor_console.console.items.8.code", "CONSOLE"), k: c("platform.doctor_console.console.items.8.k", "Availability"), v: c("platform.doctor_console.console.items.8.v", "Your own hours, rooms and consultation types, so the queue never books what you cannot see.", { type: "rich" }) },
  ];

  const before = [
    { k: c("platform.doctor_console.before.steps.1.k", "The patient checks in"), v: c("platform.doctor_console.before.steps.1.v", "A QR scan at the hospital establishes the visit and puts the patient in your queue.", { type: "rich" }) },
    { k: c("platform.doctor_console.before.steps.2.k", "Intake runs while they wait"), v: c("platform.doctor_console.before.steps.2.v", "AI pre-screening asks structured questions in plain language and builds a brief.", { type: "rich" }) },
    { k: c("platform.doctor_console.before.steps.3.k", "The brief reaches you"), v: c("platform.doctor_console.before.steps.3.v", "It is attached to the patient before they sit down, alongside their history and vitals.", { type: "rich" }) },
    { k: c("platform.doctor_console.before.steps.4.k", "You open a prepared patient"), v: c("platform.doctor_console.before.steps.4.v", "The first four minutes of a consultation are already answered. What is left is clinical judgement.", { type: "rich" }) },
  ];

  return (
    <>
      <PageHero
        eyebrow={c("platform.doctor_console.hero.eyebrow", "APNEDOC · DOCTORS")}
        title={c("platform.doctor_console.hero.title", "Your patients")}
        drop={c("platform.doctor_console.hero.drop", "are ready.")}
        lead={c(
          "platform.doctor_console.hero.lead",
          "ApneDoc is the clinical workstation. The queue is built from who actually walked in, the brief is written before they reach the room, and the prescription you sign is the one the counter fills.",
          { type: "rich" },
        )}
        actions={[
          { label: c("platform.doctor_console.hero.cta_primary", "Join ApneDoctors"), href: "/doctors/join", primary: true },
          { label: c("platform.doctor_console.hero.cta_secondary", "How pre-screening works"), href: "/platform/ai" },
        ]}
      />

      {section("platform.doctor_console.demo") && <DoctorConsole />}

      {section("platform.doctor_console.before") && (
        <Band>
          <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              <SectionHead
                eyebrow={c("platform.doctor_console.before.eyebrow", "BEFORE YOU OPEN THE ROOM")}
                title={c("platform.doctor_console.before.title", "Four things happen")}
                drop={c("platform.doctor_console.before.drop", "without you.")}
              >
                {c(
                  "platform.doctor_console.before.lead",
                  "The work a clinician should not be doing is done before the consultation starts — and none of it replaces the consultation.",
                  { type: "rich" },
                )}
              </SectionHead>
            </div>
            <div className="lg:col-span-7">
              <Steps items={before} />
            </div>
          </div>
        </Band>
      )}

      {section("platform.doctor_console.console") && (
        <Band tone="warm">
          <div className="max-w-2xl">
            <SectionHead
              eyebrow={c("platform.doctor_console.console.eyebrow", "IN THE CONSOLE")}
              title={c("platform.doctor_console.console.title", "What the workstation")}
              drop={c("platform.doctor_console.console.drop", "actually holds.")}
            />
          </div>
          <div className="mt-12">
            <FeatureGrid items={capabilities} />
          </div>
          <div className="mt-12 max-w-2xl">
            <Note>
              {c(
                "platform.doctor_console.console.note",
                "ApneDoctors AI prepares context. Diagnosis, prescribing and every clinical decision remain the clinician’s, and the brief is presented as intake — never as an assessment.",
                { type: "rich" },
              )}
            </Note>
          </div>
        </Band>
      )}

      {section("platform.doctor_console.inflow") && (
        <Band tight>
          <InFlow
            before={{ label: c("platform.doctor_console.inflow.before", "PRE-SCREENING"), href: "/platform/ai" }}
            here={c("platform.doctor_console.inflow.here", "CONSULTATION · PRESCRIPTION")}
            after={{ label: c("platform.doctor_console.inflow.after", "DISPENSING"), href: "/platform/apnemeds" }}
          />
        </Band>
      )}

      {section("platform.doctor_console.cta") && (
        <CTABand
          eyebrow={c("platform.doctor_console.cta.eyebrow", "FOR DOCTORS")}
          title={c("platform.doctor_console.cta.title", "Start with the")}
          drop={c("platform.doctor_console.cta.drop", "full picture.")}
          lead={c(
            "platform.doctor_console.cta.lead",
            "Practise inside a hospital already on ApneDoctors, or tell us where you practise and we will take it from there.",
            { type: "rich" },
          )}
          actions={[
            { label: c("platform.doctor_console.cta.cta_primary", "Join ApneDoctors"), href: "/doctors/join", primary: true },
            { label: c("platform.doctor_console.cta.cta_secondary", "For doctors"), href: "/doctors" },
          ]}
        />
      )}
    </>
  );
}
