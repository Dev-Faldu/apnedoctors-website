import type { Metadata } from "next";
import { AccessLayout } from "@/components/page/AccessLayout";
import { Stat } from "@/components/mock/Frames";
import { c, meta } from "@/lib/content";

/* The sign-in routes never carried their own description: the fallback below
   repeats the root layout's default so the rendered <head> stays the same. */
export const metadata: Metadata = meta("/access/hospital", {
  title: "Hospital sign in",
  description:
    "ApneDoctors is healthcare infrastructure: one multi-tenant platform connecting patients, doctors, hospitals and pharmacies through a single operating layer.",
});

export default function HospitalAccessPage() {
  return (
    <AccessLayout
      product={c("access.hospital.product", "ApneDoctors")}
      productAccent={c("access.hospital.product_accent", " OS")}
      context={c("access.hospital.context", "HOSPITAL COMMAND · SECURE")}
      title={c("access.hospital.title", "Enter your")}
      drop={c("access.hospital.drop", "command bridge.")}
      lead={c(
        "access.hospital.lead",
        "Sign in to your hospital's environment. Your floor, your staff and your operations — isolated to your tenant.",
        { type: "rich" },
      )}
      fields={[
        {
          label: c("access.hospital.form.hospital.label", "HOSPITAL IDENTIFIER"),
          name: "hospital",
          placeholder: c("access.hospital.form.hospital.placeholder", "HOSP-XXX-00000"),
          badge: { text: c("access.hospital.form.hospital.badge", "TENANT"), tone: "neutral" },
          hint: c("access.hospital.form.hospital.hint", "ISSUED WHEN YOUR ENVIRONMENT WAS PROVISIONED"),
        },
        {
          label: c("access.hospital.form.email.label", "ADMINISTRATOR EMAIL"),
          name: "email",
          type: "email",
          placeholder: c("access.hospital.form.email.placeholder", "admin@hospital.in"),
          autoComplete: "email",
        },
        {
          label: c("access.hospital.form.key.label", "ACCESS KEY"),
          name: "key",
          type: "password",
          placeholder: c("access.hospital.form.key.placeholder", "••••••••••••"),
          autoComplete: "current-password",
        },
      ]}
      submitLabel={c("access.hospital.submit", "Enter command bridge")}
      alternate={{ label: c("access.hospital.alternate", "Hospital not provisioned yet?"), href: "/hospitals/onboarding" }}
      footNote={c("access.hospital.foot_note", "ACCESS IS SCOPED TO YOUR TENANT. NO HOSPITAL CAN REACH ANOTHER HOSPITAL'S ENVIRONMENT.", { type: "rich" })}
      panel={
        <div className="grid grid-cols-3 gap-2.5">
          <Stat value={c("access.hospital.panel.1.value", "127")} label={c("access.hospital.panel.1.label", "ADMITTED")} />
          <Stat value={c("access.hospital.panel.2.value", "23")} label={c("access.hospital.panel.2.label", "IN QUEUE")} tone="live" />
          <Stat value={c("access.hospital.panel.3.value", "8")} label={c("access.hospital.panel.3.label", "IN SURGERY")} />
        </div>
      }
    />
  );
}
