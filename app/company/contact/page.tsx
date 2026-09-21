import type { Metadata } from "next";
import { Link } from "@/components/Link";
import { PageHero } from "@/components/page/PageHero";
import { Band, SectionHead, Note } from "@/components/page/Blocks";
import { InquiryForm } from "@/components/page/InquiryForm";
import { Reveal } from "@/components/Reveal";
import { Text } from "@/components/page/Text";
import { c, section, meta } from "@/lib/content";

export const metadata: Metadata = meta("/company/contact", {
  title: "Contact",
  description:
    "Bring your hospital, practice or pharmacy onto ApneDoctors, or reach support for an environment already running.",
});

export default function ContactPage() {
  const routes = [
    {
      code: c("company.contact.support.routes.1.code", "APP"),
      k: c("company.contact.support.routes.1.k", "Patients"),
      v: c("company.contact.support.routes.1.v", "Questions about your account, a booking or a record.", { type: "rich" }),
      action: { label: c("company.contact.support.routes.1.action", "Patient sign in"), href: "/access/patient" },
    },
    {
      code: c("company.contact.support.routes.2.code", "DOC"),
      k: c("company.contact.support.routes.2.k", "Doctors"),
      v: c("company.contact.support.routes.2.v", "Practising on ApneDoc, or bringing your hospital with you.", { type: "rich" }),
      action: { label: c("company.contact.support.routes.2.action", "Join ApneDoctors"), href: "/doctors/join" },
    },
    {
      code: c("company.contact.support.routes.3.code", "RX"),
      k: c("company.contact.support.routes.3.k", "Pharmacies"),
      v: c("company.contact.support.routes.3.v", "Connecting a counter to a hospital already on the network.", { type: "rich" }),
      action: { label: c("company.contact.support.routes.3.action", "For pharmacies"), href: "/pharmacy" },
    },
    {
      code: c("company.contact.support.routes.4.code", "OS"),
      k: c("company.contact.support.routes.4.k", "Live environments"),
      v: c("company.contact.support.routes.4.v", "Support for a hospital already running ApneDoctors OS.", { type: "rich" }),
      action: { label: c("company.contact.support.routes.4.action", "Hospital sign in"), href: "/access/hospital" },
    },
  ];

  return (
    <>
      <PageHero
        eyebrow={c("company.contact.hero.eyebrow", "COMPANY · CONTACT")}
        title={c("company.contact.hero.title", "Talk to")}
        drop={c("company.contact.hero.drop", "ApneDoctors.")}
        lead={c(
          "company.contact.hero.lead",
          "The first conversation is about how your hospital, practice or counter actually runs today — not a walkthrough of features you may never enable.",
          { type: "rich" },
        )}
      />

      {section("company.contact.form") && (
        <Band tone="warm">
          <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-4">
              <SectionHead
                eyebrow={c("company.contact.form.eyebrow", "HOSPITALS & ORGANISATIONS")}
                title={c("company.contact.form.title", "Tell us about")}
                drop={c("company.contact.form.drop", "your organisation.")}
              >
                {c(
                  "company.contact.form.lead",
                  "This routes to the team that runs onboarding. The more you can say about departments and volumes, the more useful the first call is.",
                  { type: "rich" },
                )}
              </SectionHead>
              <div className="mt-10">
                <Note>
                  {c(
                    "company.contact.form.aside_note",
                    "This website has no form endpoint. Submitting composes a mail draft addressed to us — nothing is stored here.",
                    { type: "rich" },
                  )}
                </Note>
              </div>
            </div>

            <div className="lg:col-span-8">
              <InquiryForm
                to="hello@apnedoctors.in"
                subject={c("company.contact.form.subject", "Hospital enquiry — ApneDoctors")}
                submitLabel={c("company.contact.form.submit", "Send this enquiry")}
                note={c(
                  "company.contact.form.note",
                  "THIS OPENS A MAIL DRAFT ADDRESSED TO HELLO@APNEDOCTORS.IN. NOTHING IS STORED BY THIS WEBSITE.",
                  { type: "rich" },
                )}
                fields={[
                  { name: "org", label: c("company.contact.form.org.label", "Hospital or organisation"), placeholder: c("company.contact.form.org.placeholder", "City Hospital"), required: true, half: true },
                  { name: "person", label: c("company.contact.form.person.label", "Contact person"), placeholder: c("company.contact.form.person.placeholder", "Full name"), required: true, half: true },
                  { name: "email", label: c("company.contact.form.email.label", "Work email"), type: "email", placeholder: c("company.contact.form.email.placeholder", "you@hospital.in"), required: true, half: true },
                  { name: "phone", label: c("company.contact.form.phone.label", "Phone"), type: "tel", placeholder: c("company.contact.form.phone.placeholder", "+91"), required: true, half: true },
                  { name: "city", label: c("company.contact.form.city.label", "City"), placeholder: c("company.contact.form.city.placeholder", "Rajkot"), required: true, half: true },
                  {
                    name: "scale",
                    label: c("company.contact.form.scale.label", "Scale"),
                    type: "select",
                    placeholder: c("company.contact.form.scale.placeholder", "Select one"),
                    options: [
                      c("company.contact.form.scale.options.1", "Clinic — under 20 beds"),
                      c("company.contact.form.scale.options.2", "20–100 beds"),
                      c("company.contact.form.scale.options.3", "100–300 beds"),
                      c("company.contact.form.scale.options.4", "300+ beds"),
                      c("company.contact.form.scale.options.5", "Hospital group, multiple sites"),
                    ],
                    required: true,
                    half: true,
                  },
                  { name: "current", label: c("company.contact.form.current.label", "Current systems"), placeholder: c("company.contact.form.current.placeholder", "What you run today for records, billing and pharmacy"), half: true },
                  {
                    name: "modules",
                    label: c("company.contact.form.modules.label", "Where you would start"),
                    type: "select",
                    placeholder: c("company.contact.form.modules.placeholder", "Select one"),
                    options: [
                      c("company.contact.form.modules.options.1", "Reception and patient flow"),
                      c("company.contact.form.modules.options.2", "Doctor console"),
                      c("company.contact.form.modules.options.3", "Pharmacy"),
                      c("company.contact.form.modules.options.4", "Billing"),
                      c("company.contact.form.modules.options.5", "The whole floor"),
                      c("company.contact.form.modules.options.6", "Not sure yet"),
                    ],
                    half: true,
                  },
                  { name: "message", label: c("company.contact.form.message.label", "What you are trying to fix"), type: "textarea", placeholder: c("company.contact.form.message.placeholder", "The handoffs that break today, the departments involved, and anything specific to how your hospital runs.") },
                ]}
              />
            </div>
          </div>
        </Band>
      )}

      {section("company.contact.support") && (
        <Band id="support">
          <div className="max-w-2xl">
            <SectionHead
              eyebrow={c("company.contact.support.eyebrow", "EVERYONE ELSE")}
              title={c("company.contact.support.title", "Other ways")}
              drop={c("company.contact.support.drop", "in.")}
            />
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
                    <div className="t-small mt-2.5"><Text s={r.v} /></div>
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
              <span className="label-sm">{c("company.contact.support.general_label", "GENERAL")}</span>
              <a href={c("company.contact.support.general_href", "mailto:hello@apnedoctors.in", { type: "url" })} className="mono text-[13px]">
                {c("company.contact.support.general_email", "hello@apnedoctors.in")}
              </a>
              <span className="label-sm">{c("company.contact.support.support_label", "SUPPORT")}</span>
              <a href={c("company.contact.support.support_href", "mailto:support@apnedoctors.in", { type: "url" })} className="mono text-[13px]">
                {c("company.contact.support.support_email", "support@apnedoctors.in")}
              </a>
            </div>
          </Reveal>
        </Band>
      )}
    </>
  );
}
