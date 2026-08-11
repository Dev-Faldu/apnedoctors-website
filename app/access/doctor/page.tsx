import type { Metadata } from "next";
import { AccessLayout } from "@/components/page/AccessLayout";
import { Stat } from "@/components/mock/Frames";

export const metadata: Metadata = { title: "Doctor sign in" };

export default function DoctorAccessPage() {
  return (
    <AccessLayout
      product="Apne"
      productAccent="Doc"
      context="DOCTOR ACCESS · CONSOLE"
      title="Your patients"
      drop="are ready."
      lead="Sign in to your clinical workstation. Your queue is already built and the briefs are already written."
      fields={[
        {
          label: "REGISTERED MOBILE",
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
        },
        {
          label: "MEDICAL REGISTRATION NUMBER",
          name: "registration",
          placeholder: "State council registration",
          hint: "VERIFIED WHEN YOUR HOSPITAL GRANTS THE CLINICIAN ROLE",
        },
      ]}
      submitLabel="Enter console"
      alternate={{ label: "Not on ApneDoctors yet?", href: "/doctors/join" }}
      footNote="A CLINICIAN ACCOUNT EXISTS INSIDE A HOSPITAL TENANT. YOUR ADMINISTRATOR GRANTS IT."
      panel={
        <div className="grid grid-cols-3 gap-2.5">
          <Stat value="3" label="IN QUEUE" tone="live" />
          <Stat value="5" label="BRIEFS READY" tone="vital" />
          <Stat value="03" label="ROOM" />
        </div>
      }
    />
  );
}
