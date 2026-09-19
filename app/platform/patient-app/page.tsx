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

export const metadata: Metadata = {
  title: "Patient app",
  description:
    "Health identity, hospital QR check-in, AI pre-screening, live queue, consultation, prescriptions and records — held by the patient.",
};

const capabilities = [
  { code: "APP", k: "Health identity", v: "Name, age, blood group, allergies and history, held once and kept by the patient." },
  { code: "APP", k: "Find a doctor", v: "By speciality, hospital and availability, across the hospitals on the network." },
  { code: "APP", k: "Book or walk in", v: "Reserve a slot ahead, or scan the hospital code on arrival and join the queue." },
  { code: "APP", k: "QR check-in", v: "One scan tells the system which hospital this visit belongs to and opens the visit." },
  { code: "APP", k: "AI pre-screening", v: "Answer in your own words while you wait; the doctor receives a structured brief." },
  { code: "APP", k: "Live queue", v: "How many are ahead, how long it should take, and what has already happened." },
  { code: "APP", k: "Consultation", v: "In person or by video, with the doctor already holding your context." },
  { code: "APP", k: "Prescriptions", v: "Delivered the moment the doctor signs, and sent to the counter at the same time." },
  { code: "APP", k: "Health records", v: "Consultations, prescriptions, diagnoses and documents, in one timeline you own." },
];

const onboarding = [
  { k: "Enter your mobile number", v: "The only thing needed to begin. No forms, no account creation, no email verification loop." },
  { k: "Verify with a one-time code", v: "Six digits, auto-detected from the SMS. That is the whole sign-in for a patient, every time." },
  { k: "Complete your clinical profile", v: "Name, age, gender, blood group and known allergies. It stays private until you choose to share it." },
  { k: "Scan a hospital when you arrive", v: "The scan is the moment your profile reaches a hospital — and only the hospital you scanned." },
];

export default function PatientAppPage() {
  return (
    <>
      <PageHero
        eyebrow="APNEDOCTORS · PATIENTS"
        title="Your health identity,"
        drop="carried by you."
        lead="Healthcare is already complicated. The app is the calm part: one identity, one queue you can actually see, one record that follows you between hospitals instead of restarting at each front desk."
        actions={[
          { label: "How it works", href: "/patients", primary: true },
          { label: "Scan to check in", href: "/patients/qr-check-in" },
        ]}
      />

      <Band tone="warm">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <SectionHead
              eyebrow="GETTING STARTED"
              title="Four steps,"
              drop="then never again."
            >
              Patient onboarding is deliberately short. Everything after it is
              the same account, wherever you are treated.
            </SectionHead>
          </div>
          <div className="lg:col-span-7">
            <Steps items={onboarding} />
          </div>
        </div>
      </Band>

      <QueueSection />

      <Band>
        <div className="max-w-2xl">
          <SectionHead eyebrow="IN THE APP" title="What you can" drop="actually do." />
        </div>
        <div className="mt-12">
          <FeatureGrid items={capabilities} />
        </div>
        <div className="mt-12 max-w-2xl">
          <Note>
            Your profile is not shared with a hospital until you scan its code.
            Visiting a second hospital means scanning a second code — your
            record travels with you rather than living inside one building.
          </Note>
        </div>
      </Band>

      <Band tight>
        <InFlow
          before={{ label: "IDENTITY", href: "/patients" }}
          here="THE PATIENT APP"
          after={{ label: "CHECK-IN", href: "/patients/qr-check-in" }}
        />
      </Band>

      <CTABand
        eyebrow="FOR PATIENTS"
        title="Start your"
        drop="healthcare journey."
        lead="Sign in with your mobile number and complete your clinical profile once."
        actions={[
          { label: "Patient sign in", href: "/access/patient", primary: true },
          { label: "How it works", href: "/patients" },
        ]}
      />
    </>
  );
}
