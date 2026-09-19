import type { Metadata } from "next";
import { PageHero } from "@/components/page/PageHero";
import {
  Band,
  SectionHead,
  CTABand,
  SpecList,
  Steps,
  InFlow,
  Note,
} from "@/components/page/Blocks";
import { PrescreenSection } from "@/components/home/PrescreenSection";
import { c, section, meta } from "@/lib/content";

export const metadata: Metadata = meta("/platform/ai", {
  title: "AI pre-screening",
  description:
    "Structured intake in the patient's own words, turned into a clinical brief the doctor reads before the consultation begins.",
});

export default function AIPage() {
  const collects = [
    { k: c("platform.ai.gathers.specs.1.k", "Presenting complaint"), v: c("platform.ai.gathers.specs.1.v", "What brought the patient in, in the words they used, not a dropdown they were made to pick from.", { type: "rich" }) },
    { k: c("platform.ai.gathers.specs.2.k", "Duration and progression"), v: c("platform.ai.gathers.specs.2.v", "How long, and whether it is getting better or worse since it started.", { type: "rich" }) },
    { k: c("platform.ai.gathers.specs.3.k", "Severity"), v: c("platform.ai.gathers.specs.3.v", "Described by the patient and recorded as stated, never scored into a diagnosis.", { type: "rich" }) },
    { k: c("platform.ai.gathers.specs.4.k", "Self-medication"), v: c("platform.ai.gathers.specs.4.v", "What has already been taken, at what dose and for how long.", { type: "rich" }) },
    { k: c("platform.ai.gathers.specs.5.k", "Relevant history"), v: c("platform.ai.gathers.specs.5.v", "Conditions and past episodes the patient has recorded in their profile.", { type: "rich" }) },
    { k: c("platform.ai.gathers.specs.6.k", "Allergies"), v: c("platform.ai.gathers.specs.6.v", "Carried from the patient's health identity and surfaced as a flag on the clinical header.", { type: "rich" }) },
    { k: c("platform.ai.gathers.specs.7.k", "Vitals where available"), v: c("platform.ai.gathers.specs.7.v", "Values captured at the hospital or from the patient's own record, attached to the visit.", { type: "rich" }) },
  ];

  const boundaries = [
    { k: c("platform.ai.line.steps.1.k", "It prepares, it does not decide"), v: c("platform.ai.line.steps.1.v", "The brief is intake. Diagnosis, treatment and prescribing are the clinician's, always.", { type: "rich" }) },
    { k: c("platform.ai.line.steps.2.k", "It does not triage on its own"), v: c("platform.ai.line.steps.2.v", "Nothing in the sequence uses the brief to route a patient away from a clinician or reorder clinical priority without a person.", { type: "rich" }) },
    { k: c("platform.ai.line.steps.3.k", "It records, it does not interpret"), v: c("platform.ai.line.steps.3.v", "Severity, duration and history are presented as the patient stated them, attributed to the patient.", { type: "rich" }) },
    { k: c("platform.ai.line.steps.4.k", "The clinician sees the source"), v: c("platform.ai.line.steps.4.v", "Every line in the brief traces back to the answer that produced it, so a doctor can check it rather than trust it.", { type: "rich" }) },
  ];

  return (
    <>
      <PageHero
        eyebrow={c("platform.ai.hero.eyebrow", "AI · PRE-SCREENING")}
        dot="live"
        title={c("platform.ai.hero.title", "Before the doctor,")}
        drop={c("platform.ai.hero.drop", "the context is ready.")}
        lead={c(
          "platform.ai.hero.lead",
          "While a patient waits, ApneDoctors AI runs the intake in plain language — in the words the patient actually uses — and turns it into a structured brief the clinician can read in seconds.",
          { type: "rich" },
        )}
        actions={[
          { label: c("platform.ai.hero.cta_primary", "For doctors"), href: "/doctors", primary: true },
          { label: c("platform.ai.hero.cta_secondary", "See the doctor console"), href: "/platform/doctor-console" },
        ]}
      />

      {section("platform.ai.demo") && <PrescreenSection />}

      {section("platform.ai.gathers") && (
        <Band>
          <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-4">
              <SectionHead
                eyebrow={c("platform.ai.gathers.eyebrow", "WHAT IT GATHERS")}
                title={c("platform.ai.gathers.title", "Intake,")}
                drop={c("platform.ai.gathers.drop", "structured.")}
              >
                {c(
                  "platform.ai.gathers.lead",
                  "The questions a doctor would otherwise spend the first four minutes asking.",
                  { type: "rich" },
                )}
              </SectionHead>
            </div>
            <div className="lg:col-span-8">
              <SpecList items={collects} />
            </div>
          </div>
        </Band>
      )}

      {section("platform.ai.line") && (
        <Band tone="warm">
          <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              <SectionHead
                eyebrow={c("platform.ai.line.eyebrow", "WHERE THE LINE IS")}
                title={c("platform.ai.line.title", "What this")}
                drop={c("platform.ai.line.drop", "is not.")}
              >
                {c(
                  "platform.ai.line.lead",
                  "An AI in a clinical setting has to be explicit about its limits, so here are ours, stated plainly rather than buried.",
                  { type: "rich" },
                )}
              </SectionHead>
              <div className="mt-10">
                <Note>
                  {c(
                    "platform.ai.line.note",
                    "ApneDoctors AI is not a diagnostic device and is not offered as one. It does not provide medical advice to patients and does not act without a clinician.",
                    { type: "rich" },
                  )}
                </Note>
              </div>
            </div>
            <div className="lg:col-span-7">
              <Steps items={boundaries} />
            </div>
          </div>
        </Band>
      )}

      {section("platform.ai.inflow") && (
        <Band tight>
          <InFlow
            before={{ label: c("platform.ai.inflow.before", "CHECK-IN"), href: "/patients/qr-check-in" }}
            here={c("platform.ai.inflow.here", "PRE-SCREENING")}
            after={{ label: c("platform.ai.inflow.after", "QUEUE · CONSULTATION"), href: "/platform/doctor-console" }}
          />
        </Band>
      )}

      {section("platform.ai.cta") && (
        <CTABand
          eyebrow={c("platform.ai.cta.eyebrow", "SEE IT IN CONTEXT")}
          title={c("platform.ai.cta.title", "The brief is only useful")}
          drop={c("platform.ai.cta.drop", "if the doctor gets it.")}
          lead={c(
            "platform.ai.cta.lead",
            "Pre-screening exists because ApneDoc is on the other end of it. Neither works alone.",
            { type: "rich" },
          )}
          actions={[
            { label: c("platform.ai.cta.cta_primary", "The doctor console"), href: "/platform/doctor-console", primary: true },
            { label: c("platform.ai.cta.cta_secondary", "Talk to us"), href: "/company/contact" },
          ]}
        />
      )}
    </>
  );
}
