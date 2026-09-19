import type { Metadata } from "next";
import { PageHero } from "@/components/page/PageHero";
import {
  Band,
  SectionHead,
  CTABand,
  Steps,
  SpecList,
  FeatureGrid,
  Note,
} from "@/components/page/Blocks";
import { c, section, meta } from "@/lib/content";

export const metadata: Metadata = meta("/hospitals/onboarding", {
  title: "Onboarding",
  description:
    "How a hospital is provisioned on ApneDoctors: requirements, module selection, tenant creation, roles, credentials and go-live.",
});

export default function OnboardingPage() {
  const phases = [
    { k: c("hospitals.onboarding.sequence.steps.1.k", "Discovery"), v: c("hospitals.onboarding.sequence.steps.1.v", "We map your departments, roles, patient volumes, the systems you already run and the points where information is currently re-entered.", { type: "rich" }) },
    { k: c("hospitals.onboarding.sequence.steps.2.k", "Scope"), v: c("hospitals.onboarding.sequence.steps.2.v", "Which modules you run at launch, which come later, who holds which role, and what the first go-live actually covers.", { type: "rich" }) },
    { k: c("hospitals.onboarding.sequence.steps.3.k", "Provisioning"), v: c("hospitals.onboarding.sequence.steps.3.v", "Your hospital identity and code are created, and an environment is stood up that holds only your hospital's data.", { type: "rich" }) },
    { k: c("hospitals.onboarding.sequence.steps.4.k", "Configuration"), v: c("hospitals.onboarding.sequence.steps.4.v", "Departments, rooms, consultation types, pharmacy setup and billing rules are set against how your floor works.", { type: "rich" }) },
    { k: c("hospitals.onboarding.sequence.steps.5.k", "Users and roles"), v: c("hospitals.onboarding.sequence.steps.5.v", "Administrators, reception, clinicians, pharmacy and billing staff are created and granted the surface their work needs.", { type: "rich" }) },
    { k: c("hospitals.onboarding.sequence.steps.6.k", "Training"), v: c("hospitals.onboarding.sequence.steps.6.v", "Each group is trained on the surface they will actually use — reception on check-in, clinicians on ApneDoc, the counter on ApneMeds.", { type: "rich" }) },
    { k: c("hospitals.onboarding.sequence.steps.7.k", "Pilot"), v: c("hospitals.onboarding.sequence.steps.7.v", "A department or a shift runs live while the rest of the hospital continues as-is, so problems surface at small scale.", { type: "rich" }) },
    { k: c("hospitals.onboarding.sequence.steps.8.k", "Go-live"), v: c("hospitals.onboarding.sequence.steps.8.v", "The QR code goes up at reception, the remaining departments switch over, and support stays close through the first weeks.", { type: "rich" }) },
  ];

  const needed = [
    { k: c("hospitals.onboarding.needed.specs.1.k", "From your side"), v: c("hospitals.onboarding.needed.specs.1.v", "An operational owner who can make decisions about workflow, an administrator who will hold the owner role, and access to the people who work each station.", { type: "rich" }) },
    { k: c("hospitals.onboarding.needed.specs.2.k", "Hospital details"), v: c("hospitals.onboarding.needed.specs.2.v", "Legal entity, departments, rooms and consultation types, clinician list with registration details, and pharmacy licence if you run a counter.", { type: "rich" }) },
    { k: c("hospitals.onboarding.needed.specs.3.k", "Existing systems"), v: c("hospitals.onboarding.needed.specs.3.v", "What you run today for records, billing and pharmacy, and what has to keep working alongside ApneDoctors.", { type: "rich" }) },
    { k: c("hospitals.onboarding.needed.specs.4.k", "Devices"), v: c("hospitals.onboarding.needed.specs.4.v", "Workstations for reception, clinicians and the counter, and at least one display or print position for the check-in code.", { type: "rich" }) },
    { k: c("hospitals.onboarding.needed.specs.5.k", "Data"), v: c("hospitals.onboarding.needed.specs.5.v", "If historical records are being brought across, the format and volume — decided during scope, never assumed.", { type: "rich" }) },
  ];

  const questions = [
    { code: c("hospitals.onboarding.questions.items.1.code", "Q"), k: c("hospitals.onboarding.questions.items.1.k", "How long does it take?"), v: c("hospitals.onboarding.questions.items.1.v", "It depends on the number of departments and whether historical data comes across. Discovery and scope are the parts worth not rushing.", { type: "rich" }) },
    { code: c("hospitals.onboarding.questions.items.2.code", "Q"), k: c("hospitals.onboarding.questions.items.2.k", "Do we have to switch everything at once?"), v: c("hospitals.onboarding.questions.items.2.v", "No. A pilot department or a single shift is the normal path, so the first problems appear at small scale.", { type: "rich" }) },
    { code: c("hospitals.onboarding.questions.items.3.code", "Q"), k: c("hospitals.onboarding.questions.items.3.k", "Who holds the administrator role?"), v: c("hospitals.onboarding.questions.items.3.v", "Someone at your hospital. We provision the environment and issue credentials; you own the users inside it from then on.", { type: "rich" }) },
    { code: c("hospitals.onboarding.questions.items.4.code", "Q"), k: c("hospitals.onboarding.questions.items.4.k", "What happens after go-live?"), v: c("hospitals.onboarding.questions.items.4.v", "Support requests raised from your environment reach us attached to your tenant, so nobody has to explain which hospital they are calling from.", { type: "rich" }) },
  ];

  return (
    <>
      <PageHero
        eyebrow={c("hospitals.onboarding.hero.eyebrow", "HOSPITALS · ONBOARDING")}
        title={c("hospitals.onboarding.hero.title", "Configured around you,")}
        drop={c("hospitals.onboarding.hero.drop", "then handed over.")}
        lead={c(
          "hospitals.onboarding.hero.lead",
          "A hospital is not signed up, it is provisioned. This is the sequence from the first conversation to the first patient scanning in at your reception.",
          { type: "rich" },
        )}
        actions={[
          { label: c("hospitals.onboarding.hero.cta_primary", "Start the conversation"), href: "/company/contact", primary: true },
          { label: c("hospitals.onboarding.hero.cta_secondary", "What hospitals get"), href: "/hospitals" },
        ]}
      />

      {section("hospitals.onboarding.sequence") && (
        <Band tone="warm">
          <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-4">
              <SectionHead
                eyebrow={c("hospitals.onboarding.sequence.eyebrow", "THE SEQUENCE")}
                title={c("hospitals.onboarding.sequence.title", "Eight phases,")}
                drop={c("hospitals.onboarding.sequence.drop", "in order.")}
              />
            </div>
            <div className="lg:col-span-8">
              <Steps items={phases} />
            </div>
          </div>
        </Band>
      )}

      {section("hospitals.onboarding.needed") && (
        <Band>
          <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-4">
              <SectionHead
                eyebrow={c("hospitals.onboarding.needed.eyebrow", "WHAT WE NEED")}
                title={c("hospitals.onboarding.needed.title", "What to have")}
                drop={c("hospitals.onboarding.needed.drop", "ready.")}
              >
                {c(
                  "hospitals.onboarding.needed.lead",
                  "None of this is required before the first conversation. It is what the work eventually needs.",
                  { type: "rich" },
                )}
              </SectionHead>
            </div>
            <div className="lg:col-span-8">
              <SpecList items={needed} />
            </div>
          </div>
        </Band>
      )}

      {section("hospitals.onboarding.questions") && (
        <Band tone="warm">
          <div className="max-w-2xl">
            <SectionHead
              eyebrow={c("hospitals.onboarding.questions.eyebrow", "ASKED EVERY TIME")}
              title={c("hospitals.onboarding.questions.title", "The practical")}
              drop={c("hospitals.onboarding.questions.drop", "questions.")}
            />
          </div>
          <div className="mt-12">
            <FeatureGrid items={questions} columns={2} />
          </div>
          <div className="mt-12 max-w-2xl">
            <Note>
              {c(
                "hospitals.onboarding.questions.note",
                "We do not publish implementation timelines as a promise. The honest answer depends on your departments, your data and how much runs in parallel — and we would rather tell you that than quote a number we cannot hold.",
                { type: "rich" },
              )}
            </Note>
          </div>
        </Band>
      )}

      {section("hospitals.onboarding.cta") && (
        <CTABand
          eyebrow={c("hospitals.onboarding.cta.eyebrow", "NEXT STEP")}
          title={c("hospitals.onboarding.cta.title", "Start with discovery.")}
          drop={c("hospitals.onboarding.cta.drop", "Everything follows from it.")}
          lead={c(
            "hospitals.onboarding.cta.lead",
            "One conversation about how your hospital actually runs, before anyone talks about software.",
            { type: "rich" },
          )}
          actions={[
            { label: c("hospitals.onboarding.cta.cta_primary", "Talk to ApneDoctors"), href: "/company/contact", primary: true },
            { label: c("hospitals.onboarding.cta.cta_secondary", "The architecture"), href: "/platform/architecture" },
          ]}
        />
      )}
    </>
  );
}
