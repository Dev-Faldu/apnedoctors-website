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

export const metadata: Metadata = {
  title: "Onboarding",
  description:
    "How a hospital is provisioned on ApneDoctors: requirements, module selection, tenant creation, roles, credentials and go-live.",
};

const phases = [
  { k: "Discovery", v: "We map your departments, roles, patient volumes, the systems you already run and the points where information is currently re-entered." },
  { k: "Scope", v: "Which modules you run at launch, which come later, who holds which role, and what the first go-live actually covers." },
  { k: "Provisioning", v: "Your hospital identity and code are created, and an environment is stood up that holds only your hospital's data." },
  { k: "Configuration", v: "Departments, rooms, consultation types, pharmacy setup and billing rules are set against how your floor works." },
  { k: "Users and roles", v: "Administrators, reception, clinicians, pharmacy and billing staff are created and granted the surface their work needs." },
  { k: "Training", v: "Each group is trained on the surface they will actually use — reception on check-in, clinicians on ApneDoc, the counter on ApneMeds." },
  { k: "Pilot", v: "A department or a shift runs live while the rest of the hospital continues as-is, so problems surface at small scale." },
  { k: "Go-live", v: "The QR code goes up at reception, the remaining departments switch over, and support stays close through the first weeks." },
];

const needed = [
  { k: "From your side", v: "An operational owner who can make decisions about workflow, an administrator who will hold the owner role, and access to the people who work each station." },
  { k: "Hospital details", v: "Legal entity, departments, rooms and consultation types, clinician list with registration details, and pharmacy licence if you run a counter." },
  { k: "Existing systems", v: "What you run today for records, billing and pharmacy, and what has to keep working alongside ApneDoctors." },
  { k: "Devices", v: "Workstations for reception, clinicians and the counter, and at least one display or print position for the check-in code." },
  { k: "Data", v: "If historical records are being brought across, the format and volume — decided during scope, never assumed." },
];

const questions = [
  { code: "Q", k: "How long does it take?", v: "It depends on the number of departments and whether historical data comes across. Discovery and scope are the parts worth not rushing." },
  { code: "Q", k: "Do we have to switch everything at once?", v: "No. A pilot department or a single shift is the normal path, so the first problems appear at small scale." },
  { code: "Q", k: "Who holds the administrator role?", v: "Someone at your hospital. We provision the environment and issue credentials; you own the users inside it from then on." },
  { code: "Q", k: "What happens after go-live?", v: "Support requests raised from your environment reach us attached to your tenant, so nobody has to explain which hospital they are calling from." },
];

export default function OnboardingPage() {
  return (
    <>
      <PageHero
        eyebrow="HOSPITALS · ONBOARDING"
        title="Configured around you,"
        drop="then handed over."
      lead="A hospital is not signed up, it is provisioned. This is the sequence from the first conversation to the first patient scanning in at your reception."
        actions={[
          { label: "Start the conversation", href: "/company/contact", primary: true },
          { label: "What hospitals get", href: "/hospitals" },
        ]}
      />

      <Band tone="warm">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <SectionHead eyebrow="THE SEQUENCE" title="Eight phases," drop="in order." />
          </div>
          <div className="lg:col-span-8">
            <Steps items={phases} />
          </div>
        </div>
      </Band>

      <Band>
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <SectionHead
              eyebrow="WHAT WE NEED"
              title="What to have"
              drop="ready."
            >
              None of this is required before the first conversation. It is what
              the work eventually needs.
            </SectionHead>
          </div>
          <div className="lg:col-span-8">
            <SpecList items={needed} />
          </div>
        </div>
      </Band>

      <Band tone="warm">
        <div className="max-w-2xl">
          <SectionHead eyebrow="ASKED EVERY TIME" title="The practical" drop="questions." />
        </div>
        <div className="mt-12">
          <FeatureGrid items={questions} columns={2} />
        </div>
        <div className="mt-12 max-w-2xl">
          <Note>
            We do not publish implementation timelines as a promise. The honest
            answer depends on your departments, your data and how much runs in
            parallel — and we would rather tell you that than quote a number we
            cannot hold.
          </Note>
        </div>
      </Band>

      <CTABand
        eyebrow="NEXT STEP"
        title="Start with discovery."
        drop="Everything follows from it."
        lead="One conversation about how your hospital actually runs, before anyone talks about software."
        actions={[
          { label: "Talk to ApneDoctors", href: "/company/contact", primary: true },
          { label: "The architecture", href: "/platform/architecture" },
        ]}
      />
    </>
  );
}
