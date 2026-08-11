import type { Metadata } from "next";
import { Link } from "@/components/Link";
import { PageHero } from "@/components/page/PageHero";
import { Band, SectionHead, Note } from "@/components/page/Blocks";
import { InquiryForm } from "@/components/page/InquiryForm";
import { Reveal } from "@/components/Reveal";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Bring your hospital, practice or pharmacy onto ApneDoctors, or reach support for an environment already running.",
};

const routes = [
  {
    code: "APP",
    k: "Patients",
    v: "Questions about your account, a booking or a record.",
    action: { label: "Patient sign in", href: "/access/patient" },
  },
  {
    code: "DOC",
    k: "Doctors",
    v: "Practising on ApneDoc, or bringing your hospital with you.",
    action: { label: "Join ApneDoctors", href: "/doctors/join" },
  },
  {
    code: "RX",
    k: "Pharmacies",
    v: "Connecting a counter to a hospital already on the network.",
    action: { label: "For pharmacies", href: "/pharmacy" },
  },
  {
    code: "OS",
    k: "Live environments",
    v: "Support for a hospital already running ApneDoctors OS.",
    action: { label: "Hospital sign in", href: "/access/hospital" },
  },
];

export default function ContactPage() {
  return (
    <>
      <PageHero
        eyebrow="COMPANY · CONTACT"
        title="Talk to"
        drop="ApneDoctors."
        lead="The first conversation is about how your hospital, practice or counter actually runs today — not a walkthrough of features you may never enable."
      />

      <Band tone="warm">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <SectionHead
              eyebrow="HOSPITALS & ORGANISATIONS"
              title="Tell us about"
              drop="your organisation."
            >
              This routes to the team that runs onboarding. The more you can say
              about departments and volumes, the more useful the first call is.
            </SectionHead>
            <div className="mt-10">
              <Note>
                This website has no form endpoint. Submitting composes a mail
                draft addressed to us — nothing is stored here.
              </Note>
            </div>
          </div>

          <div className="lg:col-span-8">
            <InquiryForm
              to="hello@apnedoctors.in"
              subject="Hospital enquiry — ApneDoctors"
              submitLabel="Send this enquiry"
              note="THIS OPENS A MAIL DRAFT ADDRESSED TO HELLO@APNEDOCTORS.IN. NOTHING IS STORED BY THIS WEBSITE."
              fields={[
                { name: "org", label: "Hospital or organisation", placeholder: "City Hospital", required: true, half: true },
                { name: "person", label: "Contact person", placeholder: "Full name", required: true, half: true },
                { name: "email", label: "Work email", type: "email", placeholder: "you@hospital.in", required: true, half: true },
                { name: "phone", label: "Phone", type: "tel", placeholder: "+91", required: true, half: true },
                { name: "city", label: "City", placeholder: "Rajkot", required: true, half: true },
                {
                  name: "scale",
                  label: "Scale",
                  type: "select",
                  placeholder: "Select one",
                  options: [
                    "Clinic — under 20 beds",
                    "20–100 beds",
                    "100–300 beds",
                    "300+ beds",
                    "Hospital group, multiple sites",
                  ],
                  required: true,
                  half: true,
                },
                { name: "current", label: "Current systems", placeholder: "What you run today for records, billing and pharmacy", half: true },
                {
                  name: "modules",
                  label: "Where you would start",
                  type: "select",
                  placeholder: "Select one",
                  options: [
                    "Reception and patient flow",
                    "Doctor console",
                    "Pharmacy",
                    "Billing",
                    "The whole floor",
                    "Not sure yet",
                  ],
                  half: true,
                },
                { name: "message", label: "What you are trying to fix", type: "textarea", placeholder: "The handoffs that break today, the departments involved, and anything specific to how your hospital runs." },
              ]}
            />
          </div>
        </div>
      </Band>

      <Band id="support">
        <div className="max-w-2xl">
          <SectionHead eyebrow="EVERYONE ELSE" title="Other ways" drop="in." />
        </div>

        <div className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {routes.map((r, i) => (
            <Reveal key={r.code} delay={i * 60}>
              <div
                className="flex h-full flex-col justify-between rounded-[var(--radius-card)] px-5 py-5"
                style={{
                  background: "var(--color-paper)",
                  border: "1px solid var(--color-rule)",
                }}
              >
                <div>
                  <span
                    className="mono inline-flex h-6 min-w-11 items-center justify-center rounded-md px-2 text-[10px] tracking-[0.1em]"
                    style={{ background: "var(--color-wash)", color: "var(--color-slate)" }}
                  >
                    {r.code}
                  </span>
                  <p className="t-h3 mt-5">{r.k}</p>
                  <p className="t-small mt-2.5">{r.v}</p>
                </div>
                <Link
                  href={r.action.href}
                  className="mono mt-8 inline-flex items-center gap-1.5 border-t pt-4 text-[12px]"
                  style={{ color: "var(--color-ink)", borderColor: "var(--color-rule)" }}
                >
                  {r.action.label}
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal delay={120}>
          <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-3">
            <span className="label-sm">GENERAL</span>
            <a href="mailto:hello@apnedoctors.in" className="mono text-[13px]">
              hello@apnedoctors.in
            </a>
            <span className="label-sm">SUPPORT</span>
            <a href="mailto:support@apnedoctors.in" className="mono text-[13px]">
              support@apnedoctors.in
            </a>
          </div>
        </Reveal>
      </Band>
    </>
  );
}
