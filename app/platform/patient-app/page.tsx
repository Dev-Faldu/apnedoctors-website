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
import { QueueSection } from "@/components/home/QueueSection";
import { c, section, meta } from "@/lib/content";

export const metadata: Metadata = meta("/platform/patient-app", {
  title: "Patient app",
  description:
    "Health identity, hospital QR check-in, AI pre-screening, live queue, consultation, prescriptions and records — held by the patient.",
});

export default function PatientAppPage() {
  const capabilities = [
    { code: c("platform.patient_app.app.items.1.code", "APP"), k: c("platform.patient_app.app.items.1.k", "Health identity"), v: c("platform.patient_app.app.items.1.v", "Name, age, blood group, allergies and history, held once and kept by the patient.", { type: "rich" }) },
    { code: c("platform.patient_app.app.items.2.code", "APP"), k: c("platform.patient_app.app.items.2.k", "Find a doctor"), v: c("platform.patient_app.app.items.2.v", "By speciality, hospital and availability, across the hospitals on the network.", { type: "rich" }) },
    { code: c("platform.patient_app.app.items.3.code", "APP"), k: c("platform.patient_app.app.items.3.k", "Book or walk in"), v: c("platform.patient_app.app.items.3.v", "Reserve a slot ahead, or scan the hospital code on arrival and join the queue.", { type: "rich" }) },
    { code: c("platform.patient_app.app.items.4.code", "APP"), k: c("platform.patient_app.app.items.4.k", "QR check-in"), v: c("platform.patient_app.app.items.4.v", "One scan tells the system which hospital this visit belongs to and opens the visit.", { type: "rich" }) },
    { code: c("platform.patient_app.app.items.5.code", "APP"), k: c("platform.patient_app.app.items.5.k", "AI pre-screening"), v: c("platform.patient_app.app.items.5.v", "Answer in your own words while you wait; the doctor receives a structured brief.", { type: "rich" }) },
    { code: c("platform.patient_app.app.items.6.code", "APP"), k: c("platform.patient_app.app.items.6.k", "Live queue"), v: c("platform.patient_app.app.items.6.v", "How many are ahead, how long it should take, and what has already happened.", { type: "rich" }) },
    { code: c("platform.patient_app.app.items.7.code", "APP"), k: c("platform.patient_app.app.items.7.k", "Consultation"), v: c("platform.patient_app.app.items.7.v", "In person or by video, with the doctor already holding your context.", { type: "rich" }) },
    { code: c("platform.patient_app.app.items.8.code", "APP"), k: c("platform.patient_app.app.items.8.k", "Prescriptions"), v: c("platform.patient_app.app.items.8.v", "Delivered the moment the doctor signs, and sent to the counter at the same time.", { type: "rich" }) },
    { code: c("platform.patient_app.app.items.9.code", "APP"), k: c("platform.patient_app.app.items.9.k", "Health records"), v: c("platform.patient_app.app.items.9.v", "Consultations, prescriptions, diagnoses and documents, in one timeline you own.", { type: "rich" }) },
  ];

  const onboarding = [
    { k: c("platform.patient_app.onboarding.steps.1.k", "Enter your mobile number"), v: c("platform.patient_app.onboarding.steps.1.v", "The only thing needed to begin. No forms, no account creation, no email verification loop.", { type: "rich" }) },
    { k: c("platform.patient_app.onboarding.steps.2.k", "Verify with a one-time code"), v: c("platform.patient_app.onboarding.steps.2.v", "Six digits, auto-detected from the SMS. That is the whole sign-in for a patient, every time.", { type: "rich" }) },
    { k: c("platform.patient_app.onboarding.steps.3.k", "Complete your clinical profile"), v: c("platform.patient_app.onboarding.steps.3.v", "Name, age, gender, blood group and known allergies. It stays private until you choose to share it.", { type: "rich" }) },
    { k: c("platform.patient_app.onboarding.steps.4.k", "Scan a hospital when you arrive"), v: c("platform.patient_app.onboarding.steps.4.v", "The scan is the moment your profile reaches a hospital — and only the hospital you scanned.", { type: "rich" }) },
  ];

  return (
    <>
      <PageHero
        eyebrow={c("platform.patient_app.hero.eyebrow", "APNEDOCTORS · PATIENTS")}
        title={c("platform.patient_app.hero.title", "Your health identity,")}
        drop={c("platform.patient_app.hero.drop", "carried by you.")}
        lead={c(
          "platform.patient_app.hero.lead",
          "Healthcare is already complicated. The app is the calm part: one identity, one queue you can actually see, one record that follows you between hospitals instead of restarting at each front desk.",
          { type: "rich" },
        )}
        actions={[
          { label: c("platform.patient_app.hero.cta_primary", "How it works"), href: "/patients", primary: true },
          { label: c("platform.patient_app.hero.cta_secondary", "Scan to check in"), href: "/patients/qr-check-in" },
        ]}
      />

      {section("platform.patient_app.onboarding") && (
        <Band tone="warm">
          <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              <SectionHead
                eyebrow={c("platform.patient_app.onboarding.eyebrow", "GETTING STARTED")}
                title={c("platform.patient_app.onboarding.title", "Four steps,")}
                drop={c("platform.patient_app.onboarding.drop", "then never again.")}
              >
                {c(
                  "platform.patient_app.onboarding.lead",
                  "Patient onboarding is deliberately short. Everything after it is the same account, wherever you are treated.",
                  { type: "rich" },
                )}
              </SectionHead>
            </div>
            <div className="lg:col-span-7">
              <Steps items={onboarding} />
            </div>
          </div>
        </Band>
      )}

      {section("platform.patient_app.demo") && <QueueSection />}

      {section("platform.patient_app.app") && (
        <Band>
          <div className="max-w-2xl">
            <SectionHead
              eyebrow={c("platform.patient_app.app.eyebrow", "IN THE APP")}
              title={c("platform.patient_app.app.title", "What you can")}
              drop={c("platform.patient_app.app.drop", "actually do.")}
            />
          </div>
          <div className="mt-12">
            <FeatureGrid items={capabilities} />
          </div>
          <div className="mt-12 max-w-2xl">
            <Note>
              {c(
                "platform.patient_app.app.note",
                "Your profile is not shared with a hospital until you scan its code. Visiting a second hospital means scanning a second code — your record travels with you rather than living inside one building.",
                { type: "rich" },
              )}
            </Note>
          </div>
        </Band>
      )}

      {section("platform.patient_app.inflow") && (
        <Band tight>
          <InFlow
            before={{ label: c("platform.patient_app.inflow.before", "IDENTITY"), href: "/patients" }}
            here={c("platform.patient_app.inflow.here", "THE PATIENT APP")}
            after={{ label: c("platform.patient_app.inflow.after", "CHECK-IN"), href: "/patients/qr-check-in" }}
          />
        </Band>
      )}

      {section("platform.patient_app.cta") && (
        <CTABand
          eyebrow={c("platform.patient_app.cta.eyebrow", "FOR PATIENTS")}
          title={c("platform.patient_app.cta.title", "Start your")}
          drop={c("platform.patient_app.cta.drop", "healthcare journey.")}
          lead={c(
            "platform.patient_app.cta.lead",
            "Sign in with your mobile number and complete your clinical profile once.",
            { type: "rich" },
          )}
          actions={[
            { label: c("platform.patient_app.cta.cta_primary", "Patient sign in"), href: "/access/patient", primary: true },
            { label: c("platform.patient_app.cta.cta_secondary", "How it works"), href: "/patients" },
          ]}
        />
      )}
    </>
  );
}
