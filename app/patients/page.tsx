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

export const metadata: Metadata = {
  title: "For patients",
  description:
    "One health identity, hospital check-in by QR, honest waiting times, and a record that follows you between hospitals.",
};

const journey = [
  { k: "Sign in with your number", v: "A mobile number and a one-time code. No account to create, no password to remember." },
  { k: "Complete your profile once", v: "Name, age, blood group, allergies and history. It stays private until you choose to share it." },
  { k: "Scan when you arrive", v: "The hospital's code opens your visit there, and only there." },
  { k: "Answer while you wait", v: "Pre-screening asks in plain language; your doctor gets a clear summary before you sit down." },
  { k: "Watch the queue", v: "How many are ahead of you, how long it should be, and what has already happened." },
  { k: "See the doctor", v: "In person or by video, with your context already on their screen." },
  { k: "Collect your prescription", v: "It reaches you and the pharmacy counter at the same moment the doctor signs it." },
  { k: "Keep the record", v: "The visit is written back to a health record that stays yours across hospitals." },
];

const rights = [
  { code: "YOURS", k: "Your profile", v: "Held by you, not stored inside one hospital's system as their copy of you." },
  { code: "YOURS", k: "Your choice to share", v: "A hospital receives what a visit requires when you scan its code. Another hospital means another scan." },
  { code: "YOURS", k: "Your record", v: "Consultations, prescriptions and diagnoses in one timeline, across the hospitals you have visited." },
  { code: "YOURS", k: "Your history, once", v: "Allergies and conditions are recorded once and travel with you instead of being asked again at every desk." },
];

export default function PatientsPage() {
  return (
    <>
      <PageHero
        eyebrow="FOR PATIENTS"
        title="Healthcare that"
        drop="already knows you."
        lead="You should not have to write your blood group on a clipboard at every hospital, and you should not have to guess how long the wait is. One identity, one scan, and a record that comes with you."
        actions={[
          { label: "Patient sign in", href: "/access/patient", primary: true },
          { label: "How check-in works", href: "/patients/qr-check-in" },
        ]}
      />

      <Band tone="warm">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <SectionHead eyebrow="HOW IT WORKS" title="Eight steps," drop="most of them invisible." />
          </div>
          <div className="lg:col-span-8">
            <Steps items={journey} />
          </div>
        </div>
      </Band>

      <QRCheckInSection />
      <PrescreenSection />

      <div id="queue">
        <QueueSection />
      </div>

      <Band id="records" tone="warm">
        <div className="max-w-2xl">
          <SectionHead
            eyebrow="YOUR HEALTH RECORD"
            title="Your health data"
            drop="is yours."
          >
            ApneDoctors connects care without turning your health identity into
            a commodity. The profile belongs to you; a hospital receives what a
            visit requires, when you scan in.
          </SectionHead>
        </div>
        <div className="mt-12">
          <FeatureGrid items={rights} columns={2} />
        </div>
        <div className="mt-12 max-w-2xl">
          <Note>
            Scanning a hospital&rsquo;s code is what shares your profile with
            that hospital. Nothing is shared before it, and visiting a different
            hospital means scanning there too.
          </Note>
        </div>
      </Band>

      <CTABand
        eyebrow="FOR PATIENTS"
        title="Start your"
        drop="healthcare journey."
        lead="Sign in with your mobile number. The profile takes a minute, once."
        actions={[
          { label: "Patient sign in", href: "/access/patient", primary: true },
          { label: "Privacy", href: "/company/security" },
        ]}
      />
    </>
  );
}
