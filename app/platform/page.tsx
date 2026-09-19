import { Link } from "@/components/Link";
import type { Metadata } from "next";
import { PageHero } from "@/components/page/PageHero";
import { Band, SectionHead, CTABand, FeatureGrid } from "@/components/page/Blocks";
import { Reveal } from "@/components/Reveal";
import { c, section, collection, meta } from "@/lib/content";
import { COLLECTIONS } from "@/lib/content/schemas";

export const metadata: Metadata = meta("/platform", {
  title: "Platform",
  description:
    "One multi-tenant platform with five role-specific surfaces: ApneDoctors OS, ApneDoc, ApneMeds, the patient app and ApneDoctors HQ.",
});

export default function PlatformPage() {
  const careSequence = collection("careSequence", COLLECTIONS.careSequence.schema, COLLECTIONS.careSequence.defaults);

  const surfaces = [
    {
      code: c("platform.surfaces.items.app.code", "APP"),
      name: c("platform.surfaces.items.app.name", "ApneDoctors"),
      who: c("platform.surfaces.items.app.who", "Patients"),
      href: "/platform/patient-app",
      line: c("platform.surfaces.items.app.line", "Health identity, hospital check-in, live queue, consultation, prescriptions and a record the patient keeps.", { type: "rich" }),
    },
    {
      code: c("platform.surfaces.items.doc.code", "DOC"),
      name: c("platform.surfaces.items.doc.name", "ApneDoc"),
      who: c("platform.surfaces.items.doc.who", "Doctors"),
      href: "/platform/doctor-console",
      line: c("platform.surfaces.items.doc.line", "The clinical workstation: queue, prepared brief, history, consultation notes and prescribing.", { type: "rich" }),
    },
    {
      code: c("platform.surfaces.items.os.code", "OS"),
      name: c("platform.surfaces.items.os.name", "ApneDoctors OS"),
      who: c("platform.surfaces.items.os.who", "Hospitals"),
      href: "/platform/os",
      line: c("platform.surfaces.items.os.line", "The command bridge for the building — patient flow, staff, departments, pharmacy, billing and operations.", { type: "rich" }),
    },
    {
      code: c("platform.surfaces.items.rx.code", "RX"),
      name: c("platform.surfaces.items.rx.name", "ApneMeds"),
      who: c("platform.surfaces.items.rx.who", "Pharmacies"),
      href: "/platform/apnemeds",
      line: c("platform.surfaces.items.rx.line", "The counter: verified prescriptions, inventory resolution, dispensing records and billing.", { type: "rich" }),
    },
    {
      code: c("platform.surfaces.items.hq.code", "HQ"),
      name: c("platform.surfaces.items.hq.name", "ApneDoctors HQ"),
      who: c("platform.surfaces.items.hq.who", "ApneDoctors"),
      href: "/platform/hq",
      line: c("platform.surfaces.items.hq.line", "Our internal control plane. Hospitals are provisioned, configured and operated from here.", { type: "rich" }),
    },
  ];

  const layers = [
    {
      code: c("platform.layers.items.1.code", "LAYER"),
      k: c("platform.layers.items.1.k", "AI pre-screening"),
      v: c("platform.layers.items.1.v", "Turns a patient's own words into a structured brief the clinician reads before the consultation begins.", { type: "rich" }),
    },
    {
      code: c("platform.layers.items.2.code", "LAYER"),
      k: c("platform.layers.items.2.k", "QR check-in"),
      v: c("platform.layers.items.2.v", "The bridge between the physical hospital and the platform. One scan establishes which tenant a visit belongs to.", { type: "rich" }),
    },
    {
      code: c("platform.layers.items.3.code", "LAYER"),
      k: c("platform.layers.items.3.k", "Multi-tenant architecture"),
      v: c("platform.layers.items.3.v", "Shared infrastructure underneath, an isolated environment on top. Each hospital configures only what it needs.", { type: "rich" }),
    },
    {
      code: c("platform.layers.items.4.code", "LAYER"),
      k: c("platform.layers.items.4.k", "Role-based access"),
      v: c("platform.layers.items.4.v", "Owner, admin, reception, doctor, pharmacy and billing. Permissions are granted inside a tenant, never across.", { type: "rich" }),
    },
    {
      code: c("platform.layers.items.5.code", "LAYER"),
      k: c("platform.layers.items.5.k", "Connected workflows"),
      v: c("platform.layers.items.5.v", "A prescription signed in ApneDoc is the same object the counter dispenses and finance bills.", { type: "rich" }),
    },
    {
      code: c("platform.layers.items.6.code", "LAYER"),
      k: c("platform.layers.items.6.k", "Auditability"),
      v: c("platform.layers.items.6.v", "Administrative and clinical actions are recorded with who performed them and when.", { type: "rich" }),
    },
  ];

  return (
    <>
      <PageHero
        eyebrow={c("platform.hero.eyebrow", "PLATFORM · OVERVIEW")}
        title={c("platform.hero.title", "One platform.")}
        drop={c("platform.hero.drop", "Five ways in.")}
        lead={c(
          "platform.hero.lead",
          "ApneDoctors is not five products that integrate. It is one system with five surfaces, each built for the work a particular role does — and one record underneath all of them.",
          { type: "rich" },
        )}
        actions={[
          { label: c("platform.hero.cta_primary", "Talk to us"), href: "/company/contact", primary: true },
          { label: c("platform.hero.cta_secondary", "See the architecture"), href: "/platform/architecture" },
        ]}
      />

      {section("platform.surfaces") && (
        <Band tone="warm">
          <div className="max-w-2xl">
            <SectionHead
              eyebrow={c("platform.surfaces.eyebrow", "SURFACES")}
              title={c("platform.surfaces.title", "Same record.")}
              drop={c("platform.surfaces.drop", "Different work.")}
            >
              {c(
                "platform.surfaces.lead",
                "A pharmacist and a hospital administrator are looking at the same prescription from two ends of the same system. What changes between them is the surface, the permissions and the task.",
                { type: "rich" },
              )}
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
      )}

      {section("platform.sequence") && (
        <Band>
          <div className="max-w-2xl">
            <SectionHead
              eyebrow={c("platform.sequence.eyebrow", "THE SEQUENCE")}
              dot="live"
              title={c("platform.sequence.title", "Nine handoffs,")}
              drop={c("platform.sequence.drop", "one continuous record.")}
            >
              {c(
                "platform.sequence.lead",
                "Every surface exists because a visit passes through it. This is the path, and every product page tells you what comes before it and what comes after.",
                { type: "rich" },
              )}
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
      )}

      {section("platform.layers") && (
        <Band tone="warm">
          <div className="max-w-2xl">
            <SectionHead
              eyebrow={c("platform.layers.eyebrow", "LAYERS")}
              title={c("platform.layers.title", "What runs")}
              drop={c("platform.layers.drop", "underneath.")}
            >
              {c(
                "platform.layers.lead",
                "The parts of the platform that are not a screen anyone signs into, but decide how every screen behaves.",
                { type: "rich" },
              )}
            </SectionHead>
          </div>
          <div className="mt-12">
            <FeatureGrid items={layers} />
          </div>
        </Band>
      )}

      {section("platform.cta") && (
        <CTABand
          eyebrow={c("platform.cta.eyebrow", "GET STARTED")}
          title={c("platform.cta.title", "Tell us how your floor runs.")}
          drop={c("platform.cta.drop", "We will configure around it.")}
          lead={c(
            "platform.cta.lead",
            "Onboarding starts with a conversation about your departments, workflows and the systems you already use.",
            { type: "rich" },
          )}
          actions={[
            { label: c("platform.cta.cta_primary", "Talk to ApneDoctors"), href: "/company/contact", primary: true },
            { label: c("platform.cta.cta_secondary", "For hospitals"), href: "/hospitals" },
          ]}
        />
      )}
    </>
  );
}
