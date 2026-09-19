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
import { Architecture } from "@/components/home/Architecture";
import { Reveal } from "@/components/Reveal";
import { c, section, meta } from "@/lib/content";

export const metadata: Metadata = meta("/platform/architecture", {
  title: "Architecture",
  description:
    "Shared infrastructure, isolated environments. How ApneDoctors serves many hospitals without mixing any of them.",
});

export default function ArchitecturePage() {
  const stack = [
    [c("platform.architecture.stack.items.1.k", "APNEDOCTORS HQ"), c("platform.architecture.stack.items.1.v", "The control plane. Provisioning, configuration, platform health, audit.", { type: "rich" })],
    [c("platform.architecture.stack.items.2.k", "APNEDOCTORS PLATFORM"), c("platform.architecture.stack.items.2.v", "Tenancy, role-based access, module configuration, the AI and workflow layer.", { type: "rich" })],
    [c("platform.architecture.stack.items.3.k", "HOSPITAL TENANTS"), c("platform.architecture.stack.items.3.v", "One isolated environment per hospital, with its own identity, users and data.", { type: "rich" })],
    [c("platform.architecture.stack.items.4.k", "ROLE SURFACES"), c("platform.architecture.stack.items.4.v", "ApneDoctors OS, ApneDoc, ApneMeds and the patient app, scoped by role inside a tenant.", { type: "rich" })],
  ];

  const guarantees = [
    { k: c("platform.architecture.guarantees.specs.1.k", "Tenant isolation"), v: c("platform.architecture.guarantees.specs.1.v", "A hospital's operational data is scoped to that hospital. Access is granted inside a tenant and does not reach across one.", { type: "rich" }) },
    { k: c("platform.architecture.guarantees.specs.2.k", "Role-based access"), v: c("platform.architecture.guarantees.specs.2.v", "Owner, admin, reception, doctor, pharmacy and billing. A role exists within a tenant and carries no meaning outside it.", { type: "rich" }) },
    { k: c("platform.architecture.guarantees.specs.3.k", "Configurable modules"), v: c("platform.architecture.guarantees.specs.3.v", "Two hospitals on the same platform can run entirely different environments, because the modules are chosen per tenant.", { type: "rich" }) },
    { k: c("platform.architecture.guarantees.specs.4.k", "Patient-held identity"), v: c("platform.architecture.guarantees.specs.4.v", "Health identity belongs to the patient, not to a tenant. A hospital receives what a visit requires when the patient scans in.", { type: "rich" }) },
    { k: c("platform.architecture.guarantees.specs.5.k", "Auditability"), v: c("platform.architecture.guarantees.specs.5.v", "Administrative and clinical actions are recorded with actor and timestamp, inside the tenant they happened in.", { type: "rich" }) },
    { k: c("platform.architecture.guarantees.specs.6.k", "One record per visit"), v: c("platform.architecture.guarantees.specs.6.v", "Check-in, brief, consultation, prescription, dispensing and billing attach to the same visit rather than to six systems.", { type: "rich" }) },
  ];

  const questions = [
    { code: c("platform.architecture.questions.items.1.code", "Q"), k: c("platform.architecture.questions.items.1.k", "Is our data shared with other hospitals?"), v: c("platform.architecture.questions.items.1.v", "No. Operational data is scoped to your tenant. Nothing about your hospital is visible from another hospital's environment.", { type: "rich" }) },
    { code: c("platform.architecture.questions.items.2.code", "Q"), k: c("platform.architecture.questions.items.2.k", "Do we get the same setup as everyone else?"), v: c("platform.architecture.questions.items.2.v", "No. Modules, roles and workflows are configured per hospital. The platform underneath is shared; the environment on top is not.", { type: "rich" }) },
    { code: c("platform.architecture.questions.items.3.code", "Q"), k: c("platform.architecture.questions.items.3.k", "Who can see a patient's history?"), v: c("platform.architecture.questions.items.3.v", "The hospital the patient has shared with, through the visit they opened by scanning. Sharing is per hospital, by the patient's action.", { type: "rich" }) },
    { code: c("platform.architecture.questions.items.4.code", "Q"), k: c("platform.architecture.questions.items.4.k", "Can we keep our existing systems?"), v: c("platform.architecture.questions.items.4.v", "That is part of the onboarding conversation. We map what you already run before deciding what ApneDoctors should replace or sit alongside.", { type: "rich" }) },
  ];

  return (
    <>
      <PageHero
        eyebrow={c("platform.architecture.hero.eyebrow", "PLATFORM · ARCHITECTURE")}
        title={c("platform.architecture.hero.title", "Shared infrastructure.")}
        drop={c("platform.architecture.hero.drop", "Isolated environments.")}
        lead={c(
          "platform.architecture.hero.lead",
          "ApneDoctors serves many hospitals from one platform without any hospital inheriting another's setup — or seeing a row of their data. This page explains how that is arranged, without turning into engineering documentation.",
          { type: "rich" },
        )}
        actions={[
          { label: c("platform.architecture.hero.cta_primary", "Talk to us"), href: "/company/contact", primary: true },
          { label: c("platform.architecture.hero.cta_secondary", "Security overview"), href: "/company/security" },
        ]}
      />

      {section("platform.architecture.stack") && (
        <Band tone="warm" tight>
          <Reveal>
            <ol>
              {stack.map(([k, v], i) => (
                <li key={k} className="flex flex-col items-center">
                  <div
                    className="w-full rounded-[var(--radius-inner)] px-6 py-5 text-center"
                    style={{
                      background: i === 0 ? "var(--color-ink)" : "var(--color-paper)",
                      border: "1px solid var(--color-rule)",
                    }}
                  >
                    <p
                      className="label"
                      style={{ color: i === 0 ? "#fff" : "var(--color-slate)" }}
                    >
                      {k}
                    </p>
                    <p
                      className="mt-2.5 text-[15px] leading-snug"
                      style={{ color: i === 0 ? "#93a2b4" : "var(--color-muted)" }}
                    >
                      {v}
                    </p>
                  </div>
                  {i < stack.length - 1 && (
                    <span
                      className="h-7 w-px"
                      style={{ background: "var(--color-rule)" }}
                      aria-hidden="true"
                    />
                  )}
                </li>
              ))}
            </ol>
          </Reveal>
        </Band>
      )}

      {section("platform.architecture.demo") && <Architecture />}

      {section("platform.architecture.guarantees") && (
        <Band tone="warm">
          <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-4">
              <SectionHead
                eyebrow={c("platform.architecture.guarantees.eyebrow", "GUARANTEES")}
                title={c("platform.architecture.guarantees.title", "What the model")}
                drop={c("platform.architecture.guarantees.drop", "commits to.")}
              />
            </div>
            <div className="lg:col-span-8">
              <SpecList items={guarantees} />
            </div>
          </div>
        </Band>
      )}

      {section("platform.architecture.questions") && (
        <Band>
          <div className="max-w-2xl">
            <SectionHead
              eyebrow={c("platform.architecture.questions.eyebrow", "PROCUREMENT ASKS THESE")}
              title={c("platform.architecture.questions.title", "Straight answers,")}
              drop={c("platform.architecture.questions.drop", "before you ask twice.")}
            />
          </div>
          <div className="mt-12">
            <FeatureGrid items={questions} columns={2} />
          </div>
          <div className="mt-12 max-w-2xl">
            <Note>
              {c(
                "platform.architecture.questions.note",
                "Nothing on this page is a compliance attestation. If a certification matters to your procurement, ask us directly and we will tell you exactly where we stand.",
                { type: "rich" },
              )}
            </Note>
          </div>
        </Band>
      )}

      {section("platform.architecture.cta") && (
        <CTABand
          eyebrow={c("platform.architecture.cta.eyebrow", "ENTERPRISE")}
          title={c("platform.architecture.cta.title", "Bring your architecture")}
          drop={c("platform.architecture.cta.drop", "team to the call.")}
          lead={c(
            "platform.architecture.cta.lead",
            "We would rather answer the hard questions early than discover them during implementation.",
            { type: "rich" },
          )}
          actions={[
            { label: c("platform.architecture.cta.cta_primary", "Talk to ApneDoctors"), href: "/company/contact", primary: true },
            { label: c("platform.architecture.cta.cta_secondary", "Security"), href: "/company/security" },
          ]}
        />
      )}
    </>
  );
}
