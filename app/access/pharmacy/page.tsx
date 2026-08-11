import type { Metadata } from "next";
import { AccessLayout } from "@/components/page/AccessLayout";
import { Stat } from "@/components/mock/Frames";

export const metadata: Metadata = { title: "Pharmacy sign in" };

export default function PharmacyAccessPage() {
  return (
    <AccessLayout
      product="Apne"
      productAccent="Meds"
      context="PHARMACIST ACCESS · TERMINAL"
      title="Open"
      drop="the counter."
      lead="Sign in to your pharmacy workstation. The prescription queue is live and already verified against the visits that produced it."
      fields={[
        {
          label: "PHARMACY LICENCE NUMBER",
          name: "licence",
          placeholder: "State licence number",
          badge: { text: "LICENCE", tone: "neutral" },
        },
        {
          label: "PHARMACIST EMAIL",
          name: "email",
          type: "email",
          placeholder: "you@pharmacy.in",
          autoComplete: "email",
        },
        {
          label: "ACCESS KEY",
          name: "key",
          type: "password",
          placeholder: "••••••••••••",
          autoComplete: "current-password",
        },
        {
          label: "COUNTER / TERMINAL",
          name: "terminal",
          placeholder: "COUNTER-A · TERMINAL-01",
          hint: "NAMED SO EVERY DISPENSING RECORD HAS A POSITION ATTACHED",
        },
      ]}
      submitLabel="Open counter"
      alternate={{ label: "Counter not connected yet?", href: "/pharmacy" }}
      footNote="YOU SEE PRESCRIPTIONS FOR THE TENANT YOUR COUNTER SERVES, AND NOTHING BEYOND IT."
      panel={
        <div className="grid grid-cols-3 gap-2.5">
          <Stat value="12" label="TO PULL" tone="live" />
          <Stat value="94" label="DISPENSED" tone="vital" />
          <Stat value="3" label="SUBSTITUTES" tone="alert" />
        </div>
      }
    />
  );
}
