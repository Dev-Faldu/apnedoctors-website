import type { Metadata } from "next";
import { PageHero } from "@/components/page/PageHero";
import {
  Band,
  SectionHead,
  CTABand,
  FeatureGrid,
  Steps,
  Note,
} from "@/components/page/Blocks";
import { ControlPlane } from "@/components/home/ControlPlane";

export const metadata: Metadata = {
  title: "ApneDoctors HQ",
  description:
    "Our internal control plane. Where hospitals are provisioned, configured and operated — separate from every hospital's own environment.",
};

const surfaces = [
  { code: "HQ", k: "Hospital network", v: "Every tenant, its code, its enabled modules and its current state, in one list." },
  { code: "HQ", k: "Provisioning", v: "Requirements captured, modules selected, environment created, roles set, credentials issued." },
  { code: "HQ", k: "Organisations", v: "Hospital groups and their administrators, and which environments each one owns." },
  { code: "HQ", k: "Subscriptions", v: "What a hospital is running, and what that entitles its environment to." },
  { code: "HQ", k: "Platform health", v: "Availability, incidents and the operational state of the infrastructure underneath every tenant." },
  { code: "HQ", k: "Security", v: "Internal access grants, scoped and time-bound, with the reason recorded." },
  { code: "HQ", k: "Audit log", v: "Administrative actions with who performed them and when, so a question about a change has an answer." },
  { code: "HQ", k: "Support", v: "Requests raised from a hospital's environment, attached to the tenant they came from." },
];

const provisioning = [
  { k: "Requirements captured", v: "Departments, roles, volumes, the systems already in use and what the hospital actually needs to run." },
  { k: "Modules selected", v: "Only the modules that match. A single-speciality clinic does not get a theatre schedule it will never open." },
  { k: "Tenant created", v: "A hospital identity and code, and an environment that holds nothing but this hospital's data." },
  { k: "Roles and permissions", v: "Owner, admin, reception, doctor, pharmacy and billing, mapped to the people who will actually hold them." },
  { k: "Credentials issued", v: "Access handed to the hospital's own administrators. From here the environment is theirs to run." },
  { k: "Go live", v: "The QR code goes up at reception and the first patient scan opens the first visit." },
];

export default function HQPage() {
  return (
    <>
      <PageHero
        tone="deep"
        dot="live"
        eyebrow="APNEDOCTORS HQ · INTERNAL"
        title="The control plane."
        drop="Ours, not yours."
        lead="HQ is the surface a hospital never signs into. It is where a hospital becomes a tenant, and how we keep the network healthy afterwards — and it is deliberately separate from the environment a hospital operates."
        actions={[
          { label: "Talk to us", href: "/company/contact", primary: true },
          { label: "How isolation works", href: "/platform/architecture" },
        ]}
      />

      <ControlPlane />

      <Band>
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <SectionHead
              eyebrow="PROVISIONING"
              title="How a hospital"
              drop="becomes a tenant."
            >
              Nothing is self-serve here, deliberately. A healthcare environment
              is configured against how a building actually runs, then handed
              over.
            </SectionHead>
          </div>
          <div className="lg:col-span-7">
            <Steps items={provisioning} />
          </div>
        </div>
      </Band>

      <Band tone="warm">
        <div className="max-w-2xl">
          <SectionHead eyebrow="INSIDE HQ" title="What we operate" drop="from here." />
        </div>
        <div className="mt-12">
          <FeatureGrid items={surfaces} />
        </div>
        <div className="mt-12 max-w-2xl">
          <Note>
            Internal access to a hospital&rsquo;s environment is scoped, recorded
            and granted for a stated reason rather than held permanently. HQ is
            an operations surface, not a window onto clinical records.
          </Note>
        </div>
      </Band>

      <CTABand
        eyebrow="FOR HOSPITALS"
        title="Your environment"
        drop="is configured, not bought."
        lead="Tell us how your hospital runs and we will provision what matches it."
        actions={[
          { label: "Talk to ApneDoctors", href: "/company/contact", primary: true },
          { label: "Onboarding", href: "/hospitals/onboarding" },
        ]}
      />
    </>
  );
}
