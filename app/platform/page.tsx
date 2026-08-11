import { Link } from "@/components/Link";
import type { Metadata } from "next";
import { PageHero } from "@/components/page/PageHero";
import { Band, SectionHead, CTABand, FeatureGrid } from "@/components/page/Blocks";
import { Reveal } from "@/components/Reveal";
import { careSequence } from "@/lib/site";

export const metadata: Metadata = {
  title: "Platform",
  description:
    "One multi-tenant platform with five role-specific surfaces: ApneDoctors OS, ApneDoc, ApneMeds, the patient app and ApneDoctors HQ.",
};

const surfaces = [
  {
    code: "APP",
    name: "ApneDoctors",
    who: "Patients",
    href: "/platform/patient-app",
    line: "Health identity, hospital check-in, live queue, consultation, prescriptions and a record the patient keeps.",
  },
  {
    code: "DOC",
    name: "ApneDoc",
    who: "Doctors",
    href: "/platform/doctor-console",
    line: "The clinical workstation: queue, prepared brief, history, consultation notes and prescribing.",
  },
  {
    code: "OS",
    name: "ApneDoctors OS",
    who: "Hospitals",
    href: "/platform/os",
    line: "The command bridge for the building — patient flow, staff, departments, pharmacy, billing and operations.",
  },
  {
    code: "RX",
    name: "ApneMeds",
    who: "Pharmacies",
    href: "/platform/apnemeds",
    line: "The counter: verified prescriptions, inventory resolution, dispensing records and billing.",
  },
  {
    code: "HQ",
    name: "ApneDoctors HQ",
    who: "ApneDoctors",
    href: "/platform/hq",
    line: "Our internal control plane. Hospitals are provisioned, configured and operated from here.",
  },
];

const layers = [
  {
    code: "LAYER",
    k: "AI pre-screening",
    v: "Turns a patient's own words into a structured brief the clinician reads before the consultation begins.",
  },
  {
    code: "LAYER",
    k: "QR check-in",
    v: "The bridge between the physical hospital and the platform. One scan establishes which tenant a visit belongs to.",
  },
  {
    code: "LAYER",
    k: "Multi-tenant architecture",
    v: "Shared infrastructure underneath, an isolated environment on top. Each hospital configures only what it needs.",
  },
  {
    code: "LAYER",
    k: "Role-based access",
    v: "Owner, admin, reception, doctor, pharmacy and billing. Permissions are granted inside a tenant, never across.",
  },
  {
    code: "LAYER",
    k: "Connected workflows",
    v: "A prescription signed in ApneDoc is the same object the counter dispenses and finance bills.",
  },
  {
    code: "LAYER",
    k: "Auditability",
    v: "Administrative and clinical actions are recorded with who performed them and when.",
  },
];

export default function PlatformPage() {
  return (
    <>
      <PageHero
        eyebrow="PLATFORM · OVERVIEW"
        title="One platform."
        drop="Five ways in."
        lead="ApneDoctors is not five products that integrate. It is one system with five surfaces, each built for the work a particular role does — and one record underneath all of them."
        actions={[
          { label: "Talk to us", href: "/company/contact", primary: true },
          { label: "See the architecture", href: "/platform/architecture" },
        ]}
      />

      <Band tone="warm">
        <div className="max-w-2xl">
          <SectionHead
            eyebrow="SURFACES"
            title="Same record."
            drop="Different work."
          >
            A pharmacist and a hospital administrator are looking at the same
            prescription from two ends of the same system. What changes between
            them is the surface, the permissions and the task.
          </SectionHead>
        </div>

        <ul className="mt-14 border-t" style={{ borderColor: "var(--color-rule)" }}>
          {surfaces.map((s, i) => (
            <Reveal as="li" key={s.code} delay={i * 60}>
              <Link
                href={s.href}
                className="group grid grid-cols-[auto_1fr_auto] items-start gap-x-5 gap-y-2 border-b py-7 sm:gap-x-8"
                style={{ borderColor: "var(--color-rule)" }}
              >
                <span
                  className="mono mt-1 inline-flex h-6 min-w-11 items-center justify-center rounded-md px-2 text-[10px] tracking-[0.1em] transition-colors duration-300 group-hover:bg-[var(--color-ink)] group-hover:text-white"
                  style={{ background: "var(--color-wash)", color: "var(--color-slate)" }}
                >
                  {s.code}
                </span>
                <span>
                  <span className="flex flex-wrap items-baseline gap-x-3">
                    <span className="t-h3">{s.name}</span>
                    <span className="label-sm">{s.who}</span>
                  </span>
                  <span className="t-small mt-2 block max-w-[58ch]">{s.line}</span>
                </span>
                <span
                  aria-hidden="true"
                  className="mt-1.5 text-[var(--color-faint)] transition-all duration-300 group-hover:translate-x-1 group-hover:text-[var(--color-ink)]"
                >
                  →
                </span>
              </Link>
            </Reveal>
          ))}
        </ul>
      </Band>

      <Band>
        <div className="max-w-2xl">
          <SectionHead
            eyebrow="THE SEQUENCE"
            dot="live"
            title="Nine handoffs,"
            drop="one continuous record."
          >
            Every surface exists because a visit passes through it. This is the
            path, and every product page tells you what comes before it and what
            comes after.
          </SectionHead>
        </div>

        <Reveal delay={80}>
          <ol className="mt-12 grid gap-px sm:grid-cols-3">
            {careSequence.map((s, i) => (
              <li
                key={s.id}
                className="border-t py-5"
                style={{ borderColor: "var(--color-rule)" }}
              >
                <span className="flex items-baseline gap-3">
                  <span className="label-sm">{String(i + 1).padStart(2, "0")}</span>
                  <span className="text-[15.5px] tracking-[-0.02em]">{s.node}</span>
                </span>
                <span className="label-sm mt-2 block" style={{ fontSize: "0.5625rem" }}>
                  {s.actor}
                </span>
              </li>
            ))}
          </ol>
        </Reveal>
      </Band>

      <Band tone="warm">
        <div className="max-w-2xl">
          <SectionHead eyebrow="LAYERS" title="What runs" drop="underneath.">
            The parts of the platform that are not a screen anyone signs into,
            but decide how every screen behaves.
          </SectionHead>
        </div>
        <div className="mt-12">
          <FeatureGrid items={layers} />
        </div>
      </Band>

      <CTABand
        eyebrow="GET STARTED"
        title="Tell us how your floor runs."
        drop="We will configure around it."
        lead="Onboarding starts with a conversation about your departments, workflows and the systems you already use."
        actions={[
          { label: "Talk to ApneDoctors", href: "/company/contact", primary: true },
          { label: "For hospitals", href: "/hospitals" },
        ]}
      />
    </>
  );
}
