import type { Metadata } from "next";
import { AccessLayout } from "@/components/page/AccessLayout";
import { Stat } from "@/components/mock/Frames";

export const metadata: Metadata = { title: "Patient sign in" };

export default function PatientAccessPage() {
  return (
    <AccessLayout
      product="Apne"
      productAccent="Doctors"
      context="PATIENT ACCESS · MOBILE"
      title="Welcome back."
      drop="Your record is here."
      lead="Sign in with the number your health identity is registered to. One code, no password to remember."
      fields={[
        {
          label: "MOBILE NUMBER",
          name: "phone",
          type: "tel",
          placeholder: "+91 00000 00000",
          autoComplete: "tel",
          badge: { text: "+91 IN", tone: "neutral" },
        },
        {
          label: "ONE-TIME CODE",
          name: "otp",
          placeholder: "6 digits",
          autoComplete: "one-time-code",
          hint: "SENT BY SMS · AUTO-DETECTED ON ANDROID",
        },
      ]}
      submitLabel="Verify and continue"
      alternate={{ label: "Trouble signing in?", href: "/company/contact" }}
      footNote="YOUR PROFILE IS SHARED WITH A HOSPITAL ONLY WHEN YOU SCAN ITS CODE."
      panel={
        <div className="grid grid-cols-3 gap-2.5">
          <Stat value="1" label="IDENTITY" />
          <Stat value="∞" label="HOSPITALS" tone="vital" />
          <Stat value="0" label="FORMS" />
        </div>
      }
    />
  );
}
