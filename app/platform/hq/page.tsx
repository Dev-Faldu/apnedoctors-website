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
import { c, section, meta } from "@/lib/content";

export const metadata: Metadata = meta("/platform/hq", {
  title: "ApneDoctors HQ",
  description:
    "Our internal control plane. Where hospitals are provisioned, configured and operated — separate from every hospital's own environment.",
});

export default function HQPage() {
  const surfaces = [
    { code: c("platform.hq.inside.items.1.code", "HQ"), k: c("platform.hq.inside.items.1.k", "Hospital network"), v: c("platform.hq.inside.items.1.v", "Every tenant, its code, its enabled modules and its current state, in one list.", { type: "rich" }) },
    { code: c("platform.hq.inside.items.2.code", "HQ"), k: c("platform.hq.inside.items.2.k", "Provisioning"), v: c("platform.hq.inside.items.2.v", "Requirements captured, modules selected, environment created, roles set, credentials issued.", { type: "rich" }) },
    { code: c("platform.hq.inside.items.3.code", "HQ"), k: c("platform.hq.inside.items.3.k", "Organisations"), v: c("platform.hq.inside.items.3.v", "Hospital groups and their administrators, and which environments each one owns.", { type: "rich" }) },
    { code: c("platform.hq.inside.items.4.code", "HQ"), k: c("platform.hq.inside.items.4.k", "Subscriptions"), v: c("platform.hq.inside.items.4.v", "What a hospital is running, and what that entitles its environment to.", { type: "rich" }) },
    { code: c("platform.hq.inside.items.5.code", "HQ"), k: c("platform.hq.inside.items.5.k", "Platform health"), v: c("platform.hq.inside.items.5.v", "Availability, incidents and the operational state of the infrastructure underneath every tenant.", { type: "rich" }) },
    { code: c("platform.hq.inside.items.6.code", "HQ"), k: c("platform.hq.inside.items.6.k", "Security"), v: c("platform.hq.inside.items.6.v", "Internal access grants, scoped and time-bound, with the reason recorded.", { type: "rich" }) },
    { code: c("platform.hq.inside.items.7.code", "HQ"), k: c("platform.hq.inside.items.7.k", "Audit log"), v: c("platform.hq.inside.items.7.v", "Administrative actions with who performed them and when, so a question about a change has an answer.", { type: "rich" }) },
    { code: c("platform.hq.inside.items.8.code", "HQ"), k: c("platform.hq.inside.items.8.k", "Support"), v: c("platform.hq.inside.items.8.v", "Requests raised from a hospital's environment, attached to the tenant they came from.", { type: "rich" }) },
  ];

  const provisioning = [
    { k: c("platform.hq.provisioning.steps.1.k", "Requirements captured"), v: c("platform.hq.provisioning.steps.1.v", "Departments, roles, volumes, the systems already in use and what the hospital actually needs to run.", { type: "rich" }) },
    { k: c("platform.hq.provisioning.steps.2.k", "Modules selected"), v: c("platform.hq.provisioning.steps.2.v", "Only the modules that match. A single-speciality clinic does not get a theatre schedule it will never open.", { type: "rich" }) },
    { k: c("platform.hq.provisioning.steps.3.k", "Tenant created"), v: c("platform.hq.provisioning.steps.3.v", "A hospital identity and code, and an environment that holds nothing but this hospital's data.", { type: "rich" }) },
    { k: c("platform.hq.provisioning.steps.4.k", "Roles and permissions"), v: c("platform.hq.provisioning.steps.4.v", "Owner, admin, reception, doctor, pharmacy and billing, mapped to the people who will actually hold them.", { type: "rich" }) },
    { k: c("platform.hq.provisioning.steps.5.k", "Credentials issued"), v: c("platform.hq.provisioning.steps.5.v", "Access handed to the hospital's own administrators. From here the environment is theirs to run.", { type: "rich" }) },
    { k: c("platform.hq.provisioning.steps.6.k", "Go live"), v: c("platform.hq.provisioning.steps.6.v", "The QR code goes up at reception and the first patient scan opens the first visit.", { type: "rich" }) },
  ];

  return (
    <>
      <PageHero
        tone="deep"
        dot="live"
        eyebrow={c("platform.hq.hero.eyebrow", "APNEDOCTORS HQ · INTERNAL")}
        title={c("platform.hq.hero.title", "The control plane.")}
        drop={c("platform.hq.hero.drop", "Ours, not yours.")}
        lead={c(
          "platform.hq.hero.lead",
          "HQ is the surface a hospital never signs into. It is where a hospital becomes a tenant, and how we keep the network healthy afterwards — and it is deliberately separate from the environment a hospital operates.",
          { type: "rich" },
        )}
        actions={[
          { label: c("platform.hq.hero.cta_primary", "Talk to us"), href: "/company/contact", primary: true },
          { label: c("platform.hq.hero.cta_secondary", "How isolation works"), href: "/platform/architecture" },
        ]}
      />

      {section("platform.hq.demo") && <ControlPlane />}

      {section("platform.hq.provisioning") && (
        <Band>
          <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              <SectionHead
                eyebrow={c("platform.hq.provisioning.eyebrow", "PROVISIONING")}
                title={c("platform.hq.provisioning.title", "How a hospital")}
                drop={c("platform.hq.provisioning.drop", "becomes a tenant.")}
              >
                {c(
                  "platform.hq.provisioning.lead",
                  "Nothing is self-serve here, deliberately. A healthcare environment is configured against how a building actually runs, then handed over.",
                  { type: "rich" },
                )}
              </SectionHead>
            </div>
            <div className="lg:col-span-7">
              <Steps items={provisioning} />
            </div>
          </div>
        </Band>
      )}

      {section("platform.hq.inside") && (
        <Band tone="warm">
          <div className="max-w-2xl">
            <SectionHead
              eyebrow={c("platform.hq.inside.eyebrow", "INSIDE HQ")}
              title={c("platform.hq.inside.title", "What we operate")}
              drop={c("platform.hq.inside.drop", "from here.")}
            />
          </div>
          <div className="mt-12">
            <FeatureGrid items={surfaces} />
          </div>
          <div className="mt-12 max-w-2xl">
            <Note>
              {c(
                "platform.hq.inside.note",
                "Internal access to a hospital’s environment is scoped, recorded and granted for a stated reason rather than held permanently. HQ is an operations surface, not a window onto clinical records.",
                { type: "rich" },
              )}
            </Note>
          </div>
        </Band>
      )}

      {section("platform.hq.cta") && (
        <CTABand
          eyebrow={c("platform.hq.cta.eyebrow", "FOR HOSPITALS")}
          title={c("platform.hq.cta.title", "Your environment")}
          drop={c("platform.hq.cta.drop", "is configured, not bought.")}
          lead={c(
            "platform.hq.cta.lead",
            "Tell us how your hospital runs and we will provision what matches it.",
            { type: "rich" },
          )}
          actions={[
            { label: c("platform.hq.cta.cta_primary", "Talk to ApneDoctors"), href: "/company/contact", primary: true },
            { label: c("platform.hq.cta.cta_secondary", "Onboarding"), href: "/hospitals/onboarding" },
          ]}
        />
      )}
    </>
  );
}
