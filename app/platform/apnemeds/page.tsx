import type { Metadata } from "next";
import { PageHero } from "@/components/page/PageHero";
import {
  Band,
  SectionHead,
  CTABand,
  FeatureGrid,
  SpecList,
  InFlow,
} from "@/components/page/Blocks";
import { Pharmacy } from "@/components/home/Pharmacy";
import { c, section, meta } from "@/lib/content";

export const metadata: Metadata = meta("/platform/apnemeds", {
  title: "ApneMeds",
  description:
    "The pharmacy counter. Prescriptions arrive verified, stock is resolved before the patient arrives, and dispensing closes the visit.",
});

export default function ApneMedsPage() {
  const capabilities = [
    { code: c("platform.apnemeds.counter.items.1.code", "COUNTER"), k: c("platform.apnemeds.counter.items.1.k", "Prescription intake"), v: c("platform.apnemeds.counter.items.1.v", "Signed prescriptions arrive from ApneDoc as records, not as a photograph of a paper slip.", { type: "rich" }) },
    { code: c("platform.apnemeds.counter.items.2.code", "COUNTER"), k: c("platform.apnemeds.counter.items.2.k", "Verification"), v: c("platform.apnemeds.counter.items.2.v", "Patient, prescriber and item list are checked against the visit that produced them.", { type: "rich" }) },
    { code: c("platform.apnemeds.counter.items.3.code", "COUNTER"), k: c("platform.apnemeds.counter.items.3.k", "Inventory"), v: c("platform.apnemeds.counter.items.3.v", "Availability resolves before the patient reaches the counter, so substitutions are a decision, not a surprise.", { type: "rich" }) },
    { code: c("platform.apnemeds.counter.items.4.code", "COUNTER"), k: c("platform.apnemeds.counter.items.4.k", "Substitutions"), v: c("platform.apnemeds.counter.items.4.v", "Alternatives are proposed against the prescribed molecule and recorded against the line they replace.", { type: "rich" }) },
    { code: c("platform.apnemeds.counter.items.5.code", "COUNTER"), k: c("platform.apnemeds.counter.items.5.k", "Dispensing"), v: c("platform.apnemeds.counter.items.5.v", "Every hand-over is logged against the prescription line, with who dispensed it and when.", { type: "rich" }) },
    { code: c("platform.apnemeds.counter.items.6.code", "COUNTER"), k: c("platform.apnemeds.counter.items.6.k", "Billing"), v: c("platform.apnemeds.counter.items.6.v", "Charges settle into the same visit the doctor opened, rather than a separate pharmacy bill.", { type: "rich" }) },
    { code: c("platform.apnemeds.counter.items.7.code", "COUNTER"), k: c("platform.apnemeds.counter.items.7.k", "Queue"), v: c("platform.apnemeds.counter.items.7.v", "What is ready, what is being pulled and what is waiting on stock, in the order it arrived.", { type: "rich" }) },
    { code: c("platform.apnemeds.counter.items.8.code", "COUNTER"), k: c("platform.apnemeds.counter.items.8.k", "Records"), v: c("platform.apnemeds.counter.items.8.v", "The dispensed items are written back to the patient's record as part of the visit.", { type: "rich" }) },
  ];

  const specs = [
    { k: c("platform.apnemeds.shape.specs.1.k", "Who it is for"), v: c("platform.apnemeds.shape.specs.1.v", "The in-house pharmacy of a hospital running ApneDoctors OS, and standalone pharmacies connected to a hospital on the network.", { type: "rich" }) },
    { k: c("platform.apnemeds.shape.specs.2.k", "What arrives"), v: c("platform.apnemeds.shape.specs.2.v", "Prescriptions released by a doctor in ApneDoc — never keyed in twice, never interpreted from handwriting.", { type: "rich" }) },
    { k: c("platform.apnemeds.shape.specs.3.k", "What leaves"), v: c("platform.apnemeds.shape.specs.3.v", "A dispensing record, a settled charge and an updated patient record, all against the same visit.", { type: "rich" }) },
    { k: c("platform.apnemeds.shape.specs.4.k", "Isolation"), v: c("platform.apnemeds.shape.specs.4.v", "A pharmacy sees the prescriptions of the tenant it belongs to. Nothing crosses between hospitals.", { type: "rich" }) },
  ];

  return (
    <>
      <PageHero
        eyebrow={c("platform.apnemeds.hero.eyebrow", "APNEMEDS · PHARMACIES")}
        title={c("platform.apnemeds.hero.title", "Prescriptions,")}
        drop={c("platform.apnemeds.hero.drop", "fulfilled.")}
        lead={c(
          "platform.apnemeds.hero.lead",
          "The counter does not retype anything. A signed prescription lands already verified against the patient it belongs to and already checked against the shelf — and when it is handed over, the bill and the patient's record both close themselves.",
          { type: "rich" },
        )}
        actions={[
          { label: c("platform.apnemeds.hero.cta_primary", "Connect your pharmacy"), href: "/company/contact", primary: true },
          { label: c("platform.apnemeds.hero.cta_secondary", "For pharmacies"), href: "/pharmacy" },
        ]}
      />

      {section("platform.apnemeds.demo") && <Pharmacy />}

      {section("platform.apnemeds.counter") && (
        <Band>
          <div className="max-w-2xl">
            <SectionHead
              eyebrow={c("platform.apnemeds.counter.eyebrow", "AT THE COUNTER")}
              title={c("platform.apnemeds.counter.title", "What the terminal")}
              drop={c("platform.apnemeds.counter.drop", "does for you.")}
            />
          </div>
          <div className="mt-12">
            <FeatureGrid items={capabilities} />
          </div>
        </Band>
      )}

      {section("platform.apnemeds.shape") && (
        <Band tone="warm">
          <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-4">
              <SectionHead
                eyebrow={c("platform.apnemeds.shape.eyebrow", "THE SHAPE OF IT")}
                title={c("platform.apnemeds.shape.title", "How it")}
                drop={c("platform.apnemeds.shape.drop", "connects.")}
              />
            </div>
            <div className="lg:col-span-8">
              <SpecList items={specs} />
            </div>
          </div>
        </Band>
      )}

      {section("platform.apnemeds.inflow") && (
        <Band tight>
          <InFlow
            before={{ label: c("platform.apnemeds.inflow.before", "PRESCRIPTION"), href: "/platform/doctor-console" }}
            here={c("platform.apnemeds.inflow.here", "DISPENSING · BILLING")}
            after={{ label: c("platform.apnemeds.inflow.after", "HEALTH RECORD"), href: "/platform/patient-app" }}
          />
        </Band>
      )}

      {section("platform.apnemeds.cta") && (
        <CTABand
          eyebrow={c("platform.apnemeds.cta.eyebrow", "FOR PHARMACIES")}
          title={c("platform.apnemeds.cta.title", "Stop reading")}
          drop={c("platform.apnemeds.cta.drop", "other people's handwriting.")}
          lead={c(
            "platform.apnemeds.cta.lead",
            "Tell us where you dispense and which hospital you serve, and we will connect the counter.",
            { type: "rich" },
          )}
          actions={[
            { label: c("platform.apnemeds.cta.cta_primary", "Connect your pharmacy"), href: "/company/contact", primary: true },
            { label: c("platform.apnemeds.cta.cta_secondary", "Pharmacy sign in"), href: "/access/pharmacy" },
          ]}
        />
      )}
    </>
  );
}



