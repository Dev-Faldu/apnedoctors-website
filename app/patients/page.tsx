import type { Metadata } from "next";
import { PageHero } from "@/components/page/PageHero";
import {
  Band,
  SectionHead,
  CTABand,
  Steps,
  FeatureGrid,
  Note,
} from "@/components/page/Blocks";
import { QRCheckInSection } from "@/components/home/QRCheckInSection";
import { PrescreenSection } from "@/components/home/PrescreenSection";
import { QueueSection } from "@/components/home/QueueSection";
import { c, section, meta } from "@/lib/content";

export const metadata: Metadata = meta("/patients", {
  title: "For patients",
  description:
    "One health identity, hospital check-in by QR, honest waiting times, and a record that follows you between hospitals.",
});

export default function PatientsPage() {
  const journey = [
    { k: c("patients.how.steps.1.k", "Sign in with your number"), v: c("patients.how.steps.1.v", "A mobile number and a one-time code. No account to create, no password to remember.", { type: "rich" }) },
    { k: c("patients.how.steps.2.k", "Complete your profile once"), v: c("patients.how.steps.2.v", "Name, age, blood group, allergies and history. It stays private until you choose to share it.", { type: "rich" }) },
    { k: c("patients.how.steps.3.k", "Scan when you arrive"), v: c("patients.how.steps.3.v", "The hospital's code opens your visit there, and only there.", { type: "rich" }) },
    { k: c("patients.how.steps.4.k", "Answer while you wait"), v: c("patients.how.steps.4.v", "Pre-screening asks in plain language; your doctor gets a clear summary before you sit down.", { type: "rich" }) },
    { k: c("patients.how.steps.5.k", "Watch the queue"), v: c("patients.how.steps.5.v", "How many are ahead of you, how long it should be, and what has already happened.", { type: "rich" }) },
    { k: c("patients.how.steps.6.k", "See the doctor"), v: c("patients.how.steps.6.v", "In person or by video, with your context already on their screen.", { type: "rich" }) },
    { k: c("patients.how.steps.7.k", "Collect your prescription"), v: c("patients.how.steps.7.v", "It reaches you and the pharmacy counter at the same moment the doctor signs it.", { type: "rich" }) },
    { k: c("patients.how.steps.8.k", "Keep the record"), v: c("patients.how.steps.8.v", "The visit is written back to a health record that stays yours across hospitals.", { type: "rich" }) },
  ];

  const rights = [
    { code: c("patients.record.items.1.code", "YOURS"), k: c("patients.record.items.1.k", "Your profile"), v: c("patients.record.items.1.v", "Held by you, not stored inside one hospital's system as their copy of you.", { type: "rich" }) },
    { code: c("patients.record.items.2.code", "YOURS"), k: c("patients.record.items.2.k", "Your choice to share"), v: c("patients.record.items.2.v", "A hospital receives what a visit requires when you scan its code. Another hospital means another scan.", { type: "rich" }) },
    { code: c("patients.record.items.3.code", "YOURS"), k: c("patients.record.items.3.k", "Your record"), v: c("patients.record.items.3.v", "Consultations, prescriptions and diagnoses in one timeline, across the hospitals you have visited.", { type: "rich" }) },
    { code: c("patients.record.items.4.code", "YOURS"), k: c("patients.record.items.4.k", "Your history, once"), v: c("patients.record.items.4.v", "Allergies and conditions are recorded once and travel with you instead of being asked again at every desk.", { type: "rich" }) },
  ];

  return (
    <>
      <PageHero
        eyebrow={c("patients.hero.eyebrow", "FOR PATIENTS")}
        title={c("patients.hero.title", "Healthcare that")}
        drop={c("patients.hero.drop", "already knows you.")}
        lead={c(
          "patients.hero.lead",
          "You should not have to write your blood group on a clipboard at every hospital, and you should not have to guess how long the wait is. One identity, one scan, and a record that comes with you.",
          { type: "rich" },
        )}
        actions={[
          { label: c("patients.hero.cta_primary", "Patient sign in"), href: "/access/patient", primary: true },
          { label: c("patients.hero.cta_secondary", "How check-in works"), href: "/patients/qr-check-in" },
        ]}
      />

      {section("patients.how") && (
        <Band tone="warm">
          <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-4">
              <SectionHead
                eyebrow={c("patients.how.eyebrow", "HOW IT WORKS")}
                title={c("patients.how.title", "Eight steps,")}
                drop={c("patients.how.drop", "most of them invisible.")}
              />
            </div>
            <div className="lg:col-span-8">
              <Steps items={journey} />
            </div>
          </div>
        </Band>
      )}

      {section("patients.check_in") && <QRCheckInSection />}
      {section("patients.prescreen") && <PrescreenSection />}

      {section("patients.queue") && (
        <div id="queue">
          <QueueSection />
        </div>
      )}

      {section("patients.record") && (
        <Band id="records" tone="warm">
          <div className="max-w-2xl">
            <SectionHead
              eyebrow={c("patients.record.eyebrow", "YOUR HEALTH RECORD")}
              title={c("patients.record.title", "Your health data")}
              drop={c("patients.record.drop", "is yours.")}
            >
              {c(
                "patients.record.lead",
                "ApneDoctors connects care without turning your health identity into a commodity. The profile belongs to you; a hospital receives what a visit requires, when you scan in.",
                { type: "rich" },
              )}
            </SectionHead>
          </div>
          <div className="mt-12">
            <FeatureGrid items={rights} columns={2} />
          </div>
          <div className="mt-12 max-w-2xl">
            <Note>
              {c(
                "patients.record.note",
                "Scanning a hospital’s code is what shares your profile with that hospital. Nothing is shared before it, and visiting a different hospital means scanning there too.",
                { type: "rich" },
              )}
            </Note>
          </div>
        </Band>
      )}

      {section("patients.cta") && (
        <CTABand
          eyebrow={c("patients.cta.eyebrow", "FOR PATIENTS")}
          title={c("patients.cta.title", "Start your")}
          drop={c("patients.cta.drop", "healthcare journey.")}
          lead={c(
            "patients.cta.lead",
            "Sign in with your mobile number. The profile takes a minute, once.",
            { type: "rich" },
          )}
          actions={[
            { label: c("patients.cta.cta_primary", "Patient sign in"), href: "/access/patient", primary: true },
            { label: c("patients.cta.cta_secondary", "Privacy"), href: "/company/security" },
          ]}
        />
      )}
    </>
  );
}
