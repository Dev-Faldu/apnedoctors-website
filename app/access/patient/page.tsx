import type { Metadata } from "next";
import { AccessLayout } from "@/components/page/AccessLayout";
import { Stat } from "@/components/mock/Frames";
import { c, meta } from "@/lib/content";

/* The sign-in routes never carried their own description: the fallback below
   repeats the root layout's default so the rendered <head> stays the same. */
export const metadata: Metadata = meta("/access/patient", {
  title: "Patient sign in",
  description:
    "ApneDoctors is healthcare infrastructure: one multi-tenant platform connecting patients, doctors, hospitals and pharmacies through a single operating layer.",
});

export default function PatientAccessPage() {
  return (
    <AccessLayout
      product={c("access.patient.product", "Apne")}
      productAccent={c("access.patient.product_accent", "Doctors")}
      context={c("access.patient.context", "PATIENT ACCESS · MOBILE")}
      title={c("access.patient.title", "Welcome back.")}
      drop={c("access.patient.drop", "Your record is here.")}
      lead={c(
        "access.patient.lead",
        "Sign in with the number your health identity is registered to. One code, no password to remember.",
        { type: "rich" },
      )}
      fields={[
        {
          label: c("access.patient.form.phone.label", "MOBILE NUMBER"),
          name: "phone",
          type: "tel",
          placeholder: c("access.patient.form.phone.placeholder", "+91 00000 00000"),
          autoComplete: "tel",
          badge: { text: c("access.patient.form.phone.badge", "+91 IN"), tone: "neutral" },
        },
        {
          label: c("access.patient.form.otp.label", "ONE-TIME CODE"),
          name: "otp",
          placeholder: c("access.patient.form.otp.placeholder", "6 digits"),
          autoComplete: "one-time-code",
          hint: c("access.patient.form.otp.hint", "SENT BY SMS · AUTO-DETECTED ON ANDROID"),
        },
      ]}
      submitLabel={c("access.patient.submit", "Verify and continue")}
      alternate={{ label: c("access.patient.alternate", "Trouble signing in?"), href: "/company/contact" }}
      footNote={c("access.patient.foot_note", "YOUR PROFILE IS SHARED WITH A HOSPITAL ONLY WHEN YOU SCAN ITS CODE.", { type: "rich" })}
      panel={
        <div className="grid grid-cols-3 gap-2.5">
          <Stat value={c("access.patient.panel.1.value", "1")} label={c("access.patient.panel.1.label", "IDENTITY")} />
          <Stat value={c("access.patient.panel.2.value", "∞")} label={c("access.patient.panel.2.label", "HOSPITALS")} tone="vital" />
          <Stat value={c("access.patient.panel.3.value", "0")} label={c("access.patient.panel.3.label", "FORMS")} />
        </div>
      }
    />
  );
}
