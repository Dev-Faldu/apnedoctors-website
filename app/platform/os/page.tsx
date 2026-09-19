import type { Metadata } from "next";
import { PageHero } from "@/components/page/PageHero";
import {
  Band,
  SectionHead,
  CTABand,
  FeatureGrid,
  SpecList,
  InFlow,
  Note,
} from "@/components/page/Blocks";
import { HospitalOS } from "@/components/home/HospitalOS";
import { c, section, meta } from "@/lib/content";

export const metadata: Metadata = meta("/platform/os", {
  title: "ApneDoctors OS",
  description:
    "The hospital operating system. Reception, doctors, pharmacy, billing and administration in one configurable, isolated environment.",
});

export default function OSPage() {
  const modules = [
    { code: c("platform.os.modules.items.1.code", "MODULE"), k: c("platform.os.modules.items.1.k", "Reception"), v: c("platform.os.modules.items.1.v", "Check-in, walk-ins, appointment desk and the live floor view.", { type: "rich" }) },
    { code: c("platform.os.modules.items.2.code", "MODULE"), k: c("platform.os.modules.items.2.k", "Queue"), v: c("platform.os.modules.items.2.v", "Position, wait estimates and routing across departments and rooms.", { type: "rich" }) },
    { code: c("platform.os.modules.items.3.code", "MODULE"), k: c("platform.os.modules.items.3.k", "Doctors"), v: c("platform.os.modules.items.3.v", "Rosters, availability, room assignment and consultation history.", { type: "rich" }) },
    { code: c("platform.os.modules.items.4.code", "MODULE"), k: c("platform.os.modules.items.4.k", "ApneMeds"), v: c("platform.os.modules.items.4.v", "The in-house pharmacy counter, fed directly by signed prescriptions.", { type: "rich" }) },
    { code: c("platform.os.modules.items.5.code", "MODULE"), k: c("platform.os.modules.items.5.k", "Billing"), v: c("platform.os.modules.items.5.v", "Charges assembled from the visit itself — consultation, dispensing, procedures.", { type: "rich" }) },
    { code: c("platform.os.modules.items.6.code", "MODULE"), k: c("platform.os.modules.items.6.k", "Wards & theatre"), v: c("platform.os.modules.items.6.v", "Admissions, bed state and scheduled procedures for hospitals that run them.", { type: "rich" }) },
    { code: c("platform.os.modules.items.7.code", "MODULE"), k: c("platform.os.modules.items.7.k", "Analytics"), v: c("platform.os.modules.items.7.v", "Flow, utilisation and revenue read from live operations, not a monthly export.", { type: "rich" }) },
    { code: c("platform.os.modules.items.8.code", "MODULE"), k: c("platform.os.modules.items.8.k", "Configuration"), v: c("platform.os.modules.items.8.v", "Departments, roles, users and which modules this hospital runs at all.", { type: "rich" }) },
  ];

  const specs = [
    { k: c("platform.os.shape.specs.1.k", "Deployment"), v: c("platform.os.shape.specs.1.v", "A provisioned tenant with its own hospital identity, code and environment. No shared operational data with any other hospital.", { type: "rich" }) },
    { k: c("platform.os.shape.specs.2.k", "Roles"), v: c("platform.os.shape.specs.2.v", "Owner, admin, reception, doctor, pharmacy and billing — granted per tenant, with the surface each role needs and nothing beyond it.", { type: "rich" }) },
    { k: c("platform.os.shape.specs.3.k", "Configuration"), v: c("platform.os.shape.specs.3.v", "Modules are enabled per hospital. A single-speciality clinic and a multi-speciality hospital do not run the same setup.", { type: "rich" }) },
    { k: c("platform.os.shape.specs.4.k", "Devices"), v: c("platform.os.shape.specs.4.v", "Desktop-first for the command bridge and counters; reception displays and kiosks run the check-in surface.", { type: "rich" }) },
    { k: c("platform.os.shape.specs.5.k", "Data"), v: c("platform.os.shape.specs.5.v", "Operational records belong to the hospital tenant. Patient health identity remains the patient's, shared into a visit by the QR scan.", { type: "rich" }) },
  ];

  return (
    <>
      <PageHero
        eyebrow={c("platform.os.hero.eyebrow", "APNEDOCTORS OS · HOSPITALS")}
        title={c("platform.os.hero.title", "The hospital,")}
        drop={c("platform.os.hero.drop", "running as one system.")}
        lead={c(
          "platform.os.hero.lead",
          "Reception, doctors, pharmacy, billing and administration usually run as separate software with a person in between. ApneDoctors OS is one environment where the patient who checked in at the door is the same record the doctor opens, the counter dispenses against, and finance bills.",
          { type: "rich" },
        )}
        actions={[
          { label: c("platform.os.hero.cta_primary", "Bring your hospital on"), href: "/company/contact", primary: true },
          { label: c("platform.os.hero.cta_secondary", "How onboarding works"), href: "/hospitals/onboarding" },
        ]}
      />

      {section("platform.os.demo") && <HospitalOS />}

      {section("platform.os.modules") && (
        <Band>
          <div className="max-w-2xl">
            <SectionHead
              eyebrow={c("platform.os.modules.eyebrow", "MODULES")}
              title={c("platform.os.modules.title", "Only what")}
              drop={c("platform.os.modules.drop", "your floor runs.")}
            >
              {c(
                "platform.os.modules.lead",
                "A hospital tells us what it needs and we provision that. Nothing here is forced on an environment that has no use for it.",
                { type: "rich" },
              )}
            </SectionHead>
          </div>
          <div className="mt-12">
            <FeatureGrid items={modules} />
          </div>
        </Band>
      )}

      {section("platform.os.shape") && (
        <Band tone="warm">
          <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-4">
              <SectionHead
                eyebrow={c("platform.os.shape.eyebrow", "THE SHAPE OF IT")}
                title={c("platform.os.shape.title", "How it is")}
                drop={c("platform.os.shape.drop", "delivered.")}
              />
            </div>
            <div className="lg:col-span-8">
              <SpecList items={specs} />
              <div className="mt-10">
                <Note>
                  {c(
                    "platform.os.shape.note",
                    "Figures shown on any ApneDoctors OS screen in these pages are illustrative interface values, not the operating results of a real hospital.",
                    { type: "rich" },
                  )}
                </Note>
              </div>
            </div>
          </div>
        </Band>
      )}

      {section("platform.os.inflow") && (
        <Band tight>
          <InFlow
            before={{ label: c("platform.os.inflow.before", "CHECK-IN"), href: "/patients/qr-check-in" }}
            here={c("platform.os.inflow.here", "HOSPITAL OPERATIONS")}
            after={{ label: c("platform.os.inflow.after", "CONSULTATION"), href: "/platform/doctor-console" }}
          />
        </Band>
      )}

      {section("platform.os.cta") && (
        <CTABand
          eyebrow={c("platform.os.cta.eyebrow", "FOR HOSPITALS")}
          title={c("platform.os.cta.title", "See it against")}
          drop={c("platform.os.cta.drop", "your own workflow.")}
          lead={c(
            "platform.os.cta.lead",
            "We will walk your departments, your roles and the systems you already run, then show you the environment that fits them.",
            { type: "rich" },
          )}
          actions={[
            { label: c("platform.os.cta.cta_primary", "Talk to ApneDoctors"), href: "/company/contact", primary: true },
            { label: c("platform.os.cta.cta_secondary", "Multi-tenant model"), href: "/platform/architecture" },
          ]}
        />
      )}
    </>
  );
}
