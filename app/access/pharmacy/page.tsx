import type { Metadata } from "next";
import { AccessLayout } from "@/components/page/AccessLayout";
import { Stat } from "@/components/mock/Frames";
import { c, meta } from "@/lib/content";

/* The sign-in routes never carried their own description: the fallback below
   repeats the root layout's default so the rendered <head> stays the same. */
export const metadata: Metadata = meta("/access/pharmacy", {
  title: "Pharmacy sign in",
  description:
    "ApneDoctors is healthcare infrastructure: one multi-tenant platform connecting patients, doctors, hospitals and pharmacies through a single operating layer.",
});

export default function PharmacyAccessPage() {
  return (
    <AccessLayout
      product={c("access.pharmacy.product", "Apne")}
      productAccent={c("access.pharmacy.product_accent", "Meds")}
      context={c("access.pharmacy.context", "PHARMACIST ACCESS · TERMINAL")}
      title={c("access.pharmacy.title", "Open")}
      drop={c("access.pharmacy.drop", "the counter.")}
      lead={c(
        "access.pharmacy.lead",
        "Sign in to your pharmacy workstation. The prescription queue is live and already verified against the visits that produced it.",
        { type: "rich" },
      )}
      fields={[
        {
          label: c("access.pharmacy.form.licence.label", "PHARMACY LICENCE NUMBER"),
          name: "licence",
          placeholder: c("access.pharmacy.form.licence.placeholder", "State licence number"),
          badge: { text: c("access.pharmacy.form.licence.badge", "LICENCE"), tone: "neutral" },
        },
        {
          label: c("access.pharmacy.form.email.label", "PHARMACIST EMAIL"),
          name: "email",
          type: "email",
          placeholder: c("access.pharmacy.form.email.placeholder", "you@pharmacy.in"),
          autoComplete: "email",
        },
        {
          label: c("access.pharmacy.form.key.label", "ACCESS KEY"),
          name: "key",
          type: "password",
          placeholder: c("access.pharmacy.form.key.placeholder", "••••••••••••"),
          autoComplete: "current-password",
        },
        {
          label: c("access.pharmacy.form.terminal.label", "COUNTER / TERMINAL"),
          name: "terminal",
          placeholder: c("access.pharmacy.form.terminal.placeholder", "COUNTER-A · TERMINAL-01"),
          hint: c("access.pharmacy.form.terminal.hint", "NAMED SO EVERY DISPENSING RECORD HAS A POSITION ATTACHED"),
        },
      ]}
      submitLabel={c("access.pharmacy.submit", "Open counter")}
      alternate={{ label: c("access.pharmacy.alternate", "Counter not connected yet?"), href: "/pharmacy" }}
      footNote={c("access.pharmacy.foot_note", "YOU SEE PRESCRIPTIONS FOR THE TENANT YOUR COUNTER SERVES, AND NOTHING BEYOND IT.", { type: "rich" })}
      panel={
        <div className="grid grid-cols-3 gap-2.5">
          <Stat value={c("access.pharmacy.panel.1.value", "12")} label={c("access.pharmacy.panel.1.label", "TO PULL")} tone="live" />
          <Stat value={c("access.pharmacy.panel.2.value", "94")} label={c("access.pharmacy.panel.2.label", "DISPENSED")} tone="vital" />
          <Stat value={c("access.pharmacy.panel.3.value", "3")} label={c("access.pharmacy.panel.3.label", "SUBSTITUTES")} tone="alert" />
        </div>
      }
    />
  );
}
