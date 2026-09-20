import type { Metadata } from "next";
import { AccessLayout } from "@/components/page/AccessLayout";
import { Stat } from "@/components/mock/Frames";
import { c, meta } from "@/lib/content";

/* The sign-in routes never carried their own description: the fallback below
   repeats the root layout's default so the rendered <head> stays the same. */
export const metadata: Metadata = meta("/access/doctor", {
  title: "Doctor sign in",
  description:
    "ApneDoctors is healthcare infrastructure: one multi-tenant platform connecting patients, doctors, hospitals and pharmacies through a single operating layer.",
});

export default function DoctorAccessPage() {
  return (
    <AccessLayout
      product={c("access.doctor.product", "Apne")}
      productAccent={c("access.doctor.product_accent", "Doc")}
      context={c("access.doctor.context", "DOCTOR ACCESS · CONSOLE")}
      title={c("access.doctor.title", "Your patients")}
      drop={c("access.doctor.drop", "are ready.")}
      lead={c(
        "access.doctor.lead",
        "Sign in to your clinical workstation. Your queue is already built and the briefs are already written.",
        { type: "rich" },
      )}
      fields={[
        {
          label: c("access.doctor.form.phone.label", "REGISTERED MOBILE"),
          name: "phone",
          type: "tel",
          placeholder: c("access.doctor.form.phone.placeholder", "+91 00000 00000"),
          autoComplete: "tel",
          badge: { text: c("access.doctor.form.phone.badge", "+91 IN"), tone: "neutral" },
        },
        {
          label: c("access.doctor.form.otp.label", "ONE-TIME CODE"),
          name: "otp",
          placeholder: c("access.doctor.form.otp.placeholder", "6 digits"),
          autoComplete: "one-time-code",
        },
        {
          label: c("access.doctor.form.registration.label", "MEDICAL REGISTRATION NUMBER"),
          name: "registration",
          placeholder: c("access.doctor.form.registration.placeholder", "State council registration"),
          hint: c("access.doctor.form.registration.hint", "VERIFIED WHEN YOUR HOSPITAL GRANTS THE CLINICIAN ROLE"),
        },
      ]}
      submitLabel={c("access.doctor.submit", "Enter console")}
      alternate={{ label: c("access.doctor.alternate", "Not on ApneDoctors yet?"), href: "/doctors/join" }}
      footNote={c("access.doctor.foot_note", "A CLINICIAN ACCOUNT EXISTS INSIDE A HOSPITAL TENANT. YOUR ADMINISTRATOR GRANTS IT.", { type: "rich" })}
      panel={
        <div className="grid grid-cols-3 gap-2.5">
          <Stat value={c("access.doctor.panel.1.value", "3")} label={c("access.doctor.panel.1.label", "IN QUEUE")} tone="live" />
          <Stat value={c("access.doctor.panel.2.value", "5")} label={c("access.doctor.panel.2.label", "BRIEFS READY")} tone="vital" />
          <Stat value={c("access.doctor.panel.3.value", "03")} label={c("access.doctor.panel.3.label", "ROOM")} />
        </div>
      }
    />
  );
}
