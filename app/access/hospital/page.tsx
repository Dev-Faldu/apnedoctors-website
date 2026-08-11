import type { Metadata } from "next";
import { AccessLayout } from "@/components/page/AccessLayout";
import { Stat } from "@/components/mock/Frames";

export const metadata: Metadata = { title: "Hospital sign in" };

export default function HospitalAccessPage() {
  return (
    <AccessLayout
      product="ApneDoctors"
      productAccent=" OS"
      context="HOSPITAL COMMAND · SECURE"
      title="Enter your"
      drop="command bridge."
      lead="Sign in to your hospital's environment. Your floor, your staff and your operations — isolated to your tenant."
      fields={[
        {
          label: "HOSPITAL IDENTIFIER",
          name: "hospital",
          placeholder: "HOSP-XXX-00000",
          badge: { text: "TENANT", tone: "neutral" },
          hint: "ISSUED WHEN YOUR ENVIRONMENT WAS PROVISIONED",
        },
        {
          label: "ADMINISTRATOR EMAIL",
          name: "email",
          type: "email",
          placeholder: "admin@hospital.in",
          autoComplete: "email",
        },
        {
          label: "ACCESS KEY",
          name: "key",
          type: "password",
          placeholder: "••••••••••••",
          autoComplete: "current-password",
        },
      ]}
      submitLabel="Enter command bridge"
      alternate={{ label: "Hospital not provisioned yet?", href: "/hospitals/onboarding" }}
      footNote="ACCESS IS SCOPED TO YOUR TENANT. NO HOSPITAL CAN REACH ANOTHER HOSPITAL'S ENVIRONMENT."
      panel={
        <div className="grid grid-cols-3 gap-2.5">
          <Stat value="127" label="ADMITTED" />
          <Stat value="23" label="IN QUEUE" tone="live" />
          <Stat value="8" label="IN SURGERY" />
        </div>
      }
    />
  );
}
