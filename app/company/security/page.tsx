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
import { c, section, meta } from "@/lib/content";

export const metadata: Metadata = meta("/company/security", {
  title: "Security",
  description:
    "How ApneDoctors handles isolation, access, auditability and patient data ownership — stated plainly, with no certifications claimed that we do not hold.",
});

export default function SecurityPage() {
  const principles = [
    { k: c("company.security.principles.specs.1.k", "Tenant isolation"), v: c("company.security.principles.specs.1.v", "A hospital's operational data is scoped to that hospital's environment. Access is granted inside a tenant and does not reach across one.", { type: "rich" }) },
    { k: c("company.security.principles.specs.2.k", "Role-based access"), v: c("company.security.principles.specs.2.v", "Owner, admin, reception, doctor, pharmacy and billing. Each role sees the surface its work requires, and a role has no meaning outside the tenant it was granted in.", { type: "rich" }) },
    { k: c("company.security.principles.specs.3.k", "Auditability"), v: c("company.security.principles.specs.3.v", "Administrative and clinical actions are recorded with the actor and the time, so a question about a record or a change has an answer.", { type: "rich" }) },
    { k: c("company.security.principles.specs.4.k", "Encryption"), v: c("company.security.principles.specs.4.v", "Standard transport security across the platform, with credentials and clinical data handled as sensitive by default.", { type: "rich" }) },
    { k: c("company.security.principles.specs.5.k", "Least-privilege operations"), v: c("company.security.principles.specs.5.v", "Internal access to a hospital's environment is scoped, logged and granted for a stated reason rather than held permanently.", { type: "rich" }) },
    { k: c("company.security.principles.specs.6.k", "Separation of HQ"), v: c("company.security.principles.specs.6.v", "ApneDoctors HQ is an operations surface for provisioning and platform health. It is deliberately not a window onto clinical records.", { type: "rich" }) },
  ];

  const patientData = [
    { code: c("company.security.patient_data.items.1.code", "PATIENT"), k: c("company.security.patient_data.items.1.k", "The profile is the patient's"), v: c("company.security.patient_data.items.1.v", "Health identity is held by the patient, not stored as one hospital's copy of them.", { type: "rich" }) },
    { code: c("company.security.patient_data.items.2.code", "PATIENT"), k: c("company.security.patient_data.items.2.k", "Sharing is an action"), v: c("company.security.patient_data.items.2.v", "A hospital receives what a visit requires when the patient scans that hospital's code. Nothing is shared before it.", { type: "rich" }) },
    { code: c("company.security.patient_data.items.3.code", "PATIENT"), k: c("company.security.patient_data.items.3.k", "Per hospital, not blanket"), v: c("company.security.patient_data.items.3.v", "Visiting a second hospital means scanning there. Sharing with one is not sharing with the network.", { type: "rich" }) },
    { code: c("company.security.patient_data.items.4.code", "PATIENT"), k: c("company.security.patient_data.items.4.k", "Not a commodity"), v: c("company.security.patient_data.items.4.v", "We do not sell, broker or monetise patient health data. The business is the platform hospitals run on.", { type: "rich" }) },
  ];

  return (
    <>
      <PageHero
        eyebrow={c("company.security.hero.eyebrow", "COMPANY · SECURITY")}
        title={c("company.security.hero.title", "Built with privacy")}
        drop={c("company.security.hero.drop", "and security at the core.")}
        lead={c(
          "company.security.hero.lead",
          "Healthcare software is judged on what it does with data it was trusted with. This page states how ApneDoctors is arranged — and is careful to claim nothing we have not been awarded.",
          { type: "rich" },
        )}
        actions={[{ label: c("company.security.hero.cta_primary", "Talk to our team"), href: "/company/contact", primary: true }]}
      />

      {section("company.security.principles") && (
        <Band tone="warm">
          <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-4">
              <SectionHead
                eyebrow={c("company.security.principles.eyebrow", "PRINCIPLES")}
                title={c("company.security.principles.title", "How the platform")}
                drop={c("company.security.principles.drop", "is arranged.")}
              />
            </div>
            <div className="lg:col-span-8">
              <SpecList items={principles} />
            </div>
          </div>
        </Band>
      )}

      {section("company.security.patient_data") && (
        <Band id="patient-data">
          <div className="max-w-2xl">
            <SectionHead
              eyebrow={c("company.security.patient_data.eyebrow", "PATIENT DATA")}
              title={c("company.security.patient_data.title", "A health record is not")}
              drop={c("company.security.patient_data.drop", "a growth asset.")}
            >
              {c(
                "company.security.patient_data.lead",
                "The most important thing on this page is the smallest to say: the patient owns their health identity, and sharing it is something they do, not something that happens to them.",
                { type: "rich" },
              )}
            </SectionHead>
          </div>
          <div className="mt-12">
            <FeatureGrid items={patientData} columns={2} />
          </div>
        </Band>
      )}

      {section("company.security.claims") && (
        <Band tone="warm">
          <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              <SectionHead
                eyebrow={c("company.security.claims.eyebrow", "WHAT WE DO NOT CLAIM")}
                dot="alert"
                title={c("company.security.claims.title", "No badges")}
                drop={c("company.security.claims.drop", "we have not been given.")}
              >
                {c(
                  "company.security.claims.lead",
                  "Plenty of healthcare software carries compliance logos it has not earned. We would rather answer the question directly.",
                  { type: "rich" },
                )}
              </SectionHead>
            </div>
            <div className="lg:col-span-7">
              <div className="space-y-4">
                <Note>
                  {c(
                    "company.security.claims.note_1",
                    "Nothing on this site is a compliance attestation. We do not advertise certifications we have not been awarded, and the architecture is designed to support formal assessment rather than to imply one has happened.",
                    { type: "rich" },
                  )}
                </Note>
                <Note>
                  {c(
                    "company.security.claims.note_2",
                    "If a specific certification or assessment matters to your procurement, ask us directly. We will tell you exactly where we stand, including where the answer is “not yet”.",
                    { type: "rich" },
                  )}
                </Note>
                <Note>
                  {c(
                    "company.security.claims.note_3",
                    "ApneDoctors AI prepares clinical context for a clinician. It is not a diagnostic device, is not offered as one, and does not act without a clinician.",
                    { type: "rich" },
                  )}
                </Note>
              </div>
            </div>
          </div>
        </Band>
      )}

      {section("company.security.cta") && (
        <CTABand
          eyebrow={c("company.security.cta.eyebrow", "SECURITY REVIEW")}
          title={c("company.security.cta.title", "Bring your")}
          drop={c("company.security.cta.drop", "hardest questions.")}
          lead={c(
            "company.security.cta.lead",
            "We would rather answer them before implementation than during it.",
            { type: "rich" },
          )}
          actions={[
            { label: c("company.security.cta.cta_primary", "Contact us"), href: "/company/contact", primary: true },
            { label: c("company.security.cta.cta_secondary", "The architecture"), href: "/platform/architecture" },
          ]}
        />
      )}
    </>
  );
}
