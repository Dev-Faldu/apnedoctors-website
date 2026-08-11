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

export const metadata: Metadata = {
  title: "Architecture",
  description:
    "Shared infrastructure, isolated environments. How ApneDoctors serves many hospitals without mixing any of them.",
};

const stack = [
  ["APNEDOCTORS HQ", "The control plane. Provisioning, configuration, platform health, audit."],
  ["APNEDOCTORS PLATFORM", "Tenancy, role-based access, module configuration, the AI and workflow layer."],
  ["HOSPITAL TENANTS", "One isolated environment per hospital, with its own identity, users and data."],
  ["ROLE SURFACES", "ApneDoctors OS, ApneDoc, ApneMeds and the patient app, scoped by role inside a tenant."],
];

const guarantees = [
  { k: "Tenant isolation", v: "A hospital's operational data is scoped to that hospital. Access is granted inside a tenant and does not reach across one." },
  { k: "Role-based access", v: "Owner, admin, reception, doctor, pharmacy and billing. A role exists within a tenant and carries no meaning outside it." },
  { k: "Configurable modules", v: "Two hospitals on the same platform can run entirely different environments, because the modules are chosen per tenant." },
  { k: "Patient-held identity", v: "Health identity belongs to the patient, not to a tenant. A hospital receives what a visit requires when the patient scans in." },
  { k: "Auditability", v: "Administrative and clinical actions are recorded with actor and timestamp, inside the tenant they happened in." },
  { k: "One record per visit", v: "Check-in, brief, consultation, prescription, dispensing and billing attach to the same visit rather than to six systems." },
];

const questions = [
  { code: "Q", k: "Is our data shared with other hospitals?", v: "No. Operational data is scoped to your tenant. Nothing about your hospital is visible from another hospital's environment." },
  { code: "Q", k: "Do we get the same setup as everyone else?", v: "No. Modules, roles and workflows are configured per hospital. The platform underneath is shared; the environment on top is not." },
  { code: "Q", k: "Who can see a patient's history?", v: "The hospital the patient has shared with, through the visit they opened by scanning. Sharing is per hospital, by the patient's action." },
  { code: "Q", k: "Can we keep our existing systems?", v: "That is part of the onboarding conversation. We map what you already run before deciding what ApneDoctors should replace or sit alongside." },
];

export default function ArchitecturePage() {
  return (
    <>
      <PageHero
        eyebrow="PLATFORM · ARCHITECTURE"
        title="Shared infrastructure."
        drop="Isolated environments."
        lead="ApneDoctors serves many hospitals from one platform without any hospital inheriting another's setup — or seeing a row of their data. This page explains how that is arranged, without turning into engineering documentation."
        actions={[
          { label: "Talk to us", href: "/company/contact", primary: true },
          { label: "Security overview", href: "/company/security" },
        ]}
      />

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

      <Architecture />

      <Band tone="warm">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <SectionHead eyebrow="GUARANTEES" title="What the model" drop="commits to." />
          </div>
          <div className="lg:col-span-8">
            <SpecList items={guarantees} />
          </div>
        </div>
      </Band>

      <Band>
        <div className="max-w-2xl">
          <SectionHead
            eyebrow="PROCUREMENT ASKS THESE"
            title="Straight answers,"
            drop="before you ask twice."
          />
        </div>
        <div className="mt-12">
          <FeatureGrid items={questions} columns={2} />
        </div>
        <div className="mt-12 max-w-2xl">
          <Note>
            Nothing on this page is a compliance attestation. If a certification
            matters to your procurement, ask us directly and we will tell you
            exactly where we stand.
          </Note>
        </div>
      </Band>

      <CTABand
        eyebrow="ENTERPRISE"
        title="Bring your architecture"
        drop="team to the call."
        lead="We would rather answer the hard questions early than discover them during implementation."
        actions={[
          { label: "Talk to ApneDoctors", href: "/company/contact", primary: true },
          { label: "Security", href: "/company/security" },
        ]}
      />
    </>
  );
}
