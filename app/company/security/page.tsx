import type { Metadata } from "next";
import { PageHero } from "@/components/page/PageHero";
import {
  Band,
  SectionHead,
  CTABand,
  SpecList,
  FeatureGrid,
  Note,
} from "@/components/page/Blocks";

export const metadata: Metadata = {
  title: "Security",
  description:
    "How ApneDoctors handles isolation, access, auditability and patient data ownership — stated plainly, with no certifications claimed that we do not hold.",
};

const principles = [
  { k: "Tenant isolation", v: "A hospital's operational data is scoped to that hospital's environment. Access is granted inside a tenant and does not reach across one." },
  { k: "Role-based access", v: "Owner, admin, reception, doctor, pharmacy and billing. Each role sees the surface its work requires, and a role has no meaning outside the tenant it was granted in." },
  { k: "Auditability", v: "Administrative and clinical actions are recorded with the actor and the time, so a question about a record or a change has an answer." },
  { k: "Encryption", v: "Standard transport security across the platform, with credentials and clinical data handled as sensitive by default." },
  { k: "Least-privilege operations", v: "Internal access to a hospital's environment is scoped, logged and granted for a stated reason rather than held permanently." },
  { k: "Separation of HQ", v: "ApneDoctors HQ is an operations surface for provisioning and platform health. It is deliberately not a window onto clinical records." },
];

const patientData = [
  { code: "PATIENT", k: "The profile is the patient's", v: "Health identity is held by the patient, not stored as one hospital's copy of them." },
  { code: "PATIENT", k: "Sharing is an action", v: "A hospital receives what a visit requires when the patient scans that hospital's code. Nothing is shared before it." },
  { code: "PATIENT", k: "Per hospital, not blanket", v: "Visiting a second hospital means scanning there. Sharing with one is not sharing with the network." },
  { code: "PATIENT", k: "Not a commodity", v: "We do not sell, broker or monetise patient health data. The business is the platform hospitals run on." },
];

export default function SecurityPage() {
  return (
    <>
      <PageHero
        eyebrow="COMPANY · SECURITY"
        title="Built with privacy"
        drop="and security at the core."
        lead="Healthcare software is judged on what it does with data it was trusted with. This page states how ApneDoctors is arranged — and is careful to claim nothing we have not been awarded."
        actions={[{ label: "Talk to our team", href: "/company/contact", primary: true }]}
      />

      <Band tone="warm">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <SectionHead eyebrow="PRINCIPLES" title="How the platform" drop="is arranged." />
          </div>
          <div className="lg:col-span-8">
            <SpecList items={principles} />
          </div>
        </div>
      </Band>

      <Band id="patient-data">
        <div className="max-w-2xl">
          <SectionHead
            eyebrow="PATIENT DATA"
            title="A health record is not"
            drop="a growth asset."
          >
            The most important thing on this page is the smallest to say: the
            patient owns their health identity, and sharing it is something they
            do, not something that happens to them.
          </SectionHead>
        </div>
        <div className="mt-12">
          <FeatureGrid items={patientData} columns={2} />
        </div>
      </Band>

      <Band tone="warm">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <SectionHead
              eyebrow="WHAT WE DO NOT CLAIM"
              dot="alert"
              title="No badges"
              drop="we have not been given."
            >
              Plenty of healthcare software carries compliance logos it has not
              earned. We would rather answer the question directly.
            </SectionHead>
          </div>
          <div className="lg:col-span-7">
            <div className="space-y-4">
              <Note>
                Nothing on this site is a compliance attestation. We do not
                advertise certifications we have not been awarded, and the
                architecture is designed to support formal assessment rather
                than to imply one has happened.
              </Note>
              <Note>
                If a specific certification or assessment matters to your
                procurement, ask us directly. We will tell you exactly where we
                stand, including where the answer is &ldquo;not yet&rdquo;.
              </Note>
              <Note>
                ApneDoctors AI prepares clinical context for a clinician. It is
                not a diagnostic device, is not offered as one, and does not act
                without a clinician.
              </Note>
            </div>
          </div>
        </div>
      </Band>

      <CTABand
        eyebrow="SECURITY REVIEW"
        title="Bring your"
        drop="hardest questions."
        lead="We would rather answer them before implementation than during it."
        actions={[
          { label: "Contact us", href: "/company/contact", primary: true },
          { label: "The architecture", href: "/platform/architecture" },
        ]}
      />
    </>
  );
}
