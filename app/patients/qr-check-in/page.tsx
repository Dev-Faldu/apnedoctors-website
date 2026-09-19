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
import { c, section, meta } from "@/lib/content";

export const metadata: Metadata = meta("/patients/qr-check-in", {
  title: "QR check-in",
  description:
    "Every hospital on ApneDoctors has its own code. One scan establishes the hospital, opens the visit and puts the patient in the queue.",
});

export default function QRCheckInPage() {
  const sequence = [
    { k: c("patients.qr_check_in.scan.steps.1.k", "The hospital displays its code"), v: c("patients.qr_check_in.scan.steps.1.v", "At reception, in the waiting area, on a kiosk or on a poster. The code identifies that hospital and nothing else.", { type: "rich" }) },
    { k: c("patients.qr_check_in.scan.steps.2.k", "The patient scans it"), v: c("patients.qr_check_in.scan.steps.2.v", "From inside the ApneDoctors app, on arrival. There is no form at the desk and no number to remember.", { type: "rich" }) },
    { k: c("patients.qr_check_in.scan.steps.3.k", "The hospital context is set"), v: c("patients.qr_check_in.scan.steps.3.v", "The system now knows which tenant this visit belongs to — and the hospital knows a patient has arrived.", { type: "rich" }) },
    { k: c("patients.qr_check_in.scan.steps.4.k", "The visit opens"), v: c("patients.qr_check_in.scan.steps.4.v", "The patient's profile reaches that hospital, scoped to this visit, because the patient chose to scan.", { type: "rich" }) },
    { k: c("patients.qr_check_in.scan.steps.5.k", "The queue position is issued"), v: c("patients.qr_check_in.scan.steps.5.v", "Department, position and an estimated wait, visible on the patient's phone from that moment.", { type: "rich" }) },
    { k: c("patients.qr_check_in.scan.steps.6.k", "Pre-screening begins"), v: c("patients.qr_check_in.scan.steps.6.v", "Intake runs while the patient waits, so the clinician opens a prepared patient rather than a blank one.", { type: "rich" }) },
  ];

  const specs = [
    { k: c("patients.qr_check_in.detail.specs.1.k", "What the code is"), v: c("patients.qr_check_in.detail.specs.1.v", "A hospital's own identity on the platform, tied to its tenant and its code — for example HOSP-RJK-04421. It is not a generic link.", { type: "rich" }) },
    { k: c("patients.qr_check_in.detail.specs.2.k", "Where it lives"), v: c("patients.qr_check_in.detail.specs.2.v", "Reception displays, waiting areas, consultation floors, kiosks and printed material. A hospital can run more than one display position.", { type: "rich" }) },
    { k: c("patients.qr_check_in.detail.specs.3.k", "What it does not do"), v: c("patients.qr_check_in.detail.specs.3.v", "It carries no patient information and grants nothing on its own. Scanning is the patient's action, from their signed-in app.", { type: "rich" }) },
    { k: c("patients.qr_check_in.detail.specs.4.k", "What the hospital sees"), v: c("patients.qr_check_in.detail.specs.4.v", "A live intake list: who has arrived, for which department, at what time — each arrival opening a visit on that tenant.", { type: "rich" }) },
    { k: c("patients.qr_check_in.detail.specs.5.k", "Visiting a second hospital"), v: c("patients.qr_check_in.detail.specs.5.v", "A different hospital means a different code. Sharing is per hospital, by the patient scanning there.", { type: "rich" }) },
  ];

  return (
    <>
      <PageHero
        eyebrow={c("patients.qr_check_in.hero.eyebrow", "NODE 02 · CHECK-IN")}
        title={c("patients.qr_check_in.hero.title", "Walk in.")}
        drop={c("patients.qr_check_in.hero.drop", "Scan once.")}
        lead={c(
          "patients.qr_check_in.hero.lead",
          "The QR code is the bridge between the physical hospital and everything digital that follows. It answers two questions at the same instant: which hospital is this visit, and which patient just walked through the door.",
          { type: "rich" },
        )}
        actions={[
          { label: c("patients.qr_check_in.hero.cta_primary", "Patient sign in"), href: "/access/patient", primary: true },
          { label: c("patients.qr_check_in.hero.cta_secondary", "For hospitals"), href: "/hospitals" },
        ]}
      />

      {section("patients.qr_check_in.demo") && <QRCheckInSection />}

      {section("patients.qr_check_in.scan") && (
        <Band tone="warm">
          <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-4">
              <SectionHead
                eyebrow={c("patients.qr_check_in.scan.eyebrow", "THE SCAN")}
                title={c("patients.qr_check_in.scan.title", "Six things,")}
                drop={c("patients.qr_check_in.scan.drop", "one gesture.")}
              />
            </div>
            <div className="lg:col-span-8">
              <Steps items={sequence} />
            </div>
          </div>
        </Band>
      )}

      {section("patients.qr_check_in.detail") && (
        <Band>
          <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-4">
              <SectionHead
                eyebrow={c("patients.qr_check_in.detail.eyebrow", "THE DETAIL")}
                title={c("patients.qr_check_in.detail.title", "What the code")}
                drop={c("patients.qr_check_in.detail.drop", "actually is.")}
              />
            </div>
            <div className="lg:col-span-8">
              <SpecList items={specs} />
              <div className="mt-10">
                <Note>
                  {c(
                    "patients.qr_check_in.detail.note",
                    "The code shown anywhere on this website is an illustration, not a working hospital code. Scanning it will not check you in anywhere.",
                    { type: "rich" },
                  )}
                </Note>
              </div>
            </div>
          </div>
        </Band>
      )}

      {section("patients.qr_check_in.inflow") && (
        <Band tight>
          <InFlow
            before={{ label: c("patients.qr_check_in.inflow.before", "IDENTITY"), href: "/platform/patient-app" }}
            here={c("patients.qr_check_in.inflow.here", "CHECK-IN")}
            after={{ label: c("patients.qr_check_in.inflow.after", "PRE-SCREENING"), href: "/platform/ai" }}
          />
        </Band>
      )}

      {section("patients.qr_check_in.cta") && (
        <CTABand
          eyebrow={c("patients.qr_check_in.cta.eyebrow", "FOR HOSPITALS")}
          title={c("patients.qr_check_in.cta.title", "Put your code")}
          drop={c("patients.qr_check_in.cta.drop", "at your front desk.")}
          lead={c(
            "patients.qr_check_in.cta.lead",
            "Every hospital provisioned on ApneDoctors gets its own code and reception display as part of going live.",
            { type: "rich" },
          )}
          actions={[
            { label: c("patients.qr_check_in.cta.cta_primary", "Talk to ApneDoctors"), href: "/company/contact", primary: true },
            { label: c("patients.qr_check_in.cta.cta_secondary", "How onboarding works"), href: "/hospitals/onboarding" },
          ]}
        />
      )}
    </>
  );
}
