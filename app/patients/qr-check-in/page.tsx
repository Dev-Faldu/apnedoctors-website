import type { Metadata } from "next";
import { PageHero } from "@/components/page/PageHero";
import {
  Band,
  SectionHead,
  CTABand,
  Steps,
  SpecList,
  InFlow,
  Note,
} from "@/components/page/Blocks";
import { QRCheckInSection } from "@/components/home/QRCheckInSection";

export const metadata: Metadata = {
  title: "QR check-in",
  description:
    "Every hospital on ApneDoctors has its own code. One scan establishes the hospital, opens the visit and puts the patient in the queue.",
};

const sequence = [
  { k: "The hospital displays its code", v: "At reception, in the waiting area, on a kiosk or on a poster. The code identifies that hospital and nothing else." },
  { k: "The patient scans it", v: "From inside the ApneDoctors app, on arrival. There is no form at the desk and no number to remember." },
  { k: "The hospital context is set", v: "The system now knows which tenant this visit belongs to — and the hospital knows a patient has arrived." },
  { k: "The visit opens", v: "The patient's profile reaches that hospital, scoped to this visit, because the patient chose to scan." },
  { k: "The queue position is issued", v: "Department, position and an estimated wait, visible on the patient's phone from that moment." },
  { k: "Pre-screening begins", v: "Intake runs while the patient waits, so the clinician opens a prepared patient rather than a blank one." },
];

const specs = [
  { k: "What the code is", v: "A hospital's own identity on the platform, tied to its tenant and its code — for example HOSP-RJK-04421. It is not a generic link." },
  { k: "Where it lives", v: "Reception displays, waiting areas, consultation floors, kiosks and printed material. A hospital can run more than one display position." },
  { k: "What it does not do", v: "It carries no patient information and grants nothing on its own. Scanning is the patient's action, from their signed-in app." },
  { k: "What the hospital sees", v: "A live intake list: who has arrived, for which department, at what time — each arrival opening a visit on that tenant." },
  { k: "Visiting a second hospital", v: "A different hospital means a different code. Sharing is per hospital, by the patient scanning there." },
];

export default function QRCheckInPage() {
  return (
    <>
      <PageHero
        eyebrow="NODE 02 · CHECK-IN"
        title="Walk in."
        drop="Scan once."
        lead="The QR code is the bridge between the physical hospital and everything digital that follows. It answers two questions at the same instant: which hospital is this visit, and which patient just walked through the door."
        actions={[
          { label: "Patient sign in", href: "/access/patient", primary: true },
          { label: "For hospitals", href: "/hospitals" },
        ]}
      />

      <QRCheckInSection />

      <Band tone="warm">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <SectionHead eyebrow="THE SCAN" title="Six things," drop="one gesture." />
          </div>
          <div className="lg:col-span-8">
            <Steps items={sequence} />
          </div>
        </div>
      </Band>

      <Band>
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <SectionHead eyebrow="THE DETAIL" title="What the code" drop="actually is." />
          </div>
          <div className="lg:col-span-8">
            <SpecList items={specs} />
            <div className="mt-10">
              <Note>
                The code shown anywhere on this website is an illustration, not a
                working hospital code. Scanning it will not check you in
                anywhere.
              </Note>
            </div>
          </div>
        </div>
      </Band>

      <Band tight>
        <InFlow
          before={{ label: "IDENTITY", href: "/platform/patient-app" }}
          here="CHECK-IN"
          after={{ label: "PRE-SCREENING", href: "/platform/ai" }}
        />
      </Band>

      <CTABand
        eyebrow="FOR HOSPITALS"
        title="Put your code"
        drop="at your front desk."
        lead="Every hospital provisioned on ApneDoctors gets its own code and reception display as part of going live."
        actions={[
          { label: "Talk to ApneDoctors", href: "/company/contact", primary: true },
          { label: "How onboarding works", href: "/hospitals/onboarding" },
        ]}
      />
    </>
  );
}
