import type { Metadata } from "next";
import { PageHero } from "@/components/page/PageHero";
import {
  Band,
  SectionHead,
  CTABand,
  Steps,
  FeatureGrid,
  SpecList,
} from "@/components/page/Blocks";
import { Pharmacy } from "@/components/home/Pharmacy";
import { c, section, meta } from "@/lib/content";

export const metadata: Metadata = meta("/pharmacy", {
  title: "For pharmacies",
  description:
    "ApneMeds connects the counter to the prescription. Verified intake, resolved stock, logged dispensing and billing that closes the visit.",
});

export default function PharmacyPage() {
  const problems = [
    { k: c("pharmacy.why.steps.1.k", "Prescriptions arrive as images"), v: c("pharmacy.why.steps.1.v", "A photograph of a slip is not a record. Somebody reads it, somebody types it, and a mistake is one bad character away.", { type: "rich" }) },
    { k: c("pharmacy.why.steps.2.k", "Stock is discovered at the counter"), v: c("pharmacy.why.steps.2.v", "The patient is standing there when the shelf turns out to be empty, and the substitution conversation starts from zero.", { type: "rich" }) },
    { k: c("pharmacy.why.steps.3.k", "Dispensing is not written back"), v: c("pharmacy.why.steps.3.v", "What was actually handed over rarely reaches the patient's record or the hospital's bill in the same shape.", { type: "rich" }) },
    { k: c("pharmacy.why.steps.4.k", "Billing happens twice"), v: c("pharmacy.why.steps.4.v", "The pharmacy bills, the hospital bills, and reconciliation is somebody's evening.", { type: "rich" }) },
  ];

  const capabilities = [
    { code: c("pharmacy.counter.items.1.code", "COUNTER"), k: c("pharmacy.counter.items.1.k", "Verified intake"), v: c("pharmacy.counter.items.1.v", "Prescriptions arrive as records signed in ApneDoc, tied to the patient and the visit.", { type: "rich" }) },
    { code: c("pharmacy.counter.items.2.code", "COUNTER"), k: c("pharmacy.counter.items.2.k", "Stock resolution"), v: c("pharmacy.counter.items.2.v", "Availability is checked before the patient reaches you, so substitutions are planned rather than improvised.", { type: "rich" }) },
    { code: c("pharmacy.counter.items.3.code", "COUNTER"), k: c("pharmacy.counter.items.3.k", "Dispensing log"), v: c("pharmacy.counter.items.3.v", "Every hand-over recorded against the prescription line, with who dispensed and when.", { type: "rich" }) },
    { code: c("pharmacy.counter.items.4.code", "COUNTER"), k: c("pharmacy.counter.items.4.k", "Billing"), v: c("pharmacy.counter.items.4.v", "Charges settle into the visit the doctor opened, not a separate pharmacy invoice.", { type: "rich" }) },
    { code: c("pharmacy.counter.items.5.code", "COUNTER"), k: c("pharmacy.counter.items.5.k", "Queue view"), v: c("pharmacy.counter.items.5.v", "Ready, pulling, and waiting on stock — in arrival order, on one screen.", { type: "rich" }) },
    { code: c("pharmacy.counter.items.6.code", "COUNTER"), k: c("pharmacy.counter.items.6.k", "Record write-back"), v: c("pharmacy.counter.items.6.v", "Dispensed items become part of the patient's health record automatically.", { type: "rich" }) },
  ];

  const specs = [
    { k: c("pharmacy.connecting.specs.1.k", "In-house pharmacies"), v: c("pharmacy.connecting.specs.1.v", "If your hospital runs ApneDoctors OS, ApneMeds is a module inside that environment and needs no separate arrangement.", { type: "rich" }) },
    { k: c("pharmacy.connecting.specs.2.k", "Connected pharmacies"), v: c("pharmacy.connecting.specs.2.v", "A standalone pharmacy serving a hospital on the network is connected to that hospital's tenant, and sees only its prescriptions.", { type: "rich" }) },
    { k: c("pharmacy.connecting.specs.3.k", "What you sign in with"), v: c("pharmacy.connecting.specs.3.v", "Your pharmacy licence number and an access key, on a named counter terminal.", { type: "rich" }) },
    { k: c("pharmacy.connecting.specs.4.k", "What you need"), v: c("pharmacy.connecting.specs.4.v", "A workstation at the counter, your licence details, and the hospital you serve already on ApneDoctors.", { type: "rich" }) },
  ];

  return (
    <>
      <PageHero
        eyebrow={c("pharmacy.hero.eyebrow", "FOR PHARMACIES")}
        title={c("pharmacy.hero.title", "From prescription")}
        drop={c("pharmacy.hero.drop", "to fulfilment.")}
        lead={c(
          "pharmacy.hero.lead",
          "ApneMeds is the counter inside ApneDoctors. Prescriptions arrive already verified against the patient they belong to and already checked against your shelf — and handing them over closes the bill and the record at the same time.",
          { type: "rich" },
        )}
        actions={[
          { label: c("pharmacy.hero.cta_primary", "Connect your pharmacy"), href: "/company/contact", primary: true },
          { label: c("pharmacy.hero.cta_secondary", "Pharmacy sign in"), href: "/access/pharmacy" },
        ]}
      />

      {section("pharmacy.why") && (
        <Band tone="warm" id="intake">
          <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              <SectionHead
                eyebrow={c("pharmacy.why.eyebrow", "WHY THIS EXISTS")}
                dot="alert"
                title={c("pharmacy.why.title", "The counter is where")}
                drop={c("pharmacy.why.drop", "the handoff breaks.")}
              >
                {c(
                  "pharmacy.why.lead",
                  "A pharmacy is the last step of a visit and usually the least connected one.",
                  { type: "rich" },
                )}
              </SectionHead>
            </div>
            <div className="lg:col-span-7">
              <Steps items={problems} />
            </div>
          </div>
        </Band>
      )}

      {section("pharmacy.inventory") && (
        <div id="inventory">
          <Pharmacy />
        </div>
      )}

      {section("pharmacy.counter") && (
        <Band id="dispensing">
          <div className="max-w-2xl">
            <SectionHead
              eyebrow={c("pharmacy.counter.eyebrow", "AT THE COUNTER")}
              title={c("pharmacy.counter.title", "What the terminal")}
              drop={c("pharmacy.counter.drop", "handles.")}
            />
          </div>
          <div className="mt-12">
            <FeatureGrid items={capabilities} />
          </div>
        </Band>
      )}

      {section("pharmacy.connecting") && (
        <Band tone="warm">
          <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-4">
              <SectionHead
                eyebrow={c("pharmacy.connecting.eyebrow", "CONNECTING")}
                title={c("pharmacy.connecting.title", "How a pharmacy")}
                drop={c("pharmacy.connecting.drop", "joins.")}
              />
            </div>
            <div className="lg:col-span-8">
              <SpecList items={specs} />
            </div>
          </div>
        </Band>
      )}

      {section("pharmacy.cta") && (
        <CTABand
          eyebrow={c("pharmacy.cta.eyebrow", "FOR PHARMACIES")}
          title={c("pharmacy.cta.title", "Connect your")}
          drop={c("pharmacy.cta.drop", "counter.")}
          lead={c(
            "pharmacy.cta.lead",
            "Tell us where you dispense and which hospital you serve, and we will take it from there.",
            { type: "rich" },
          )}
          actions={[
            { label: c("pharmacy.cta.cta_primary", "Talk to ApneDoctors"), href: "/company/contact", primary: true },
            { label: c("pharmacy.cta.cta_secondary", "See ApneMeds"), href: "/platform/apnemeds" },
          ]}
        />
      )}
    </>
  );
}
