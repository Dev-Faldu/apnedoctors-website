import type { Metadata } from "next";
import { PageHero } from "@/components/page/PageHero";
import { Band, SectionHead, SpecList, Note } from "@/components/page/Blocks";

export const metadata: Metadata = {
  title: "Terms",
  description:
    "How this website should be read, and the limits of what is shown on it.",
};

const terms = [
  { k: "What this site is", v: "Marketing and product information for ApneDoctors. It is not the product, and signing in here does not currently reach an ApneDoctors environment." },
  { k: "Interface values", v: "Every figure shown inside a product screenshot on this site — hospitals, doctors, patients, revenue, uptime — is illustrative demo data, not a company metric or a customer's result." },
  { k: "Named examples", v: "Hospital names, hospital codes, patient names, doctors and prescriptions shown in interfaces are fictional examples used to demonstrate the product." },
  { k: "The QR illustration", v: "Codes shown on this site are graphics, not working hospital codes. Scanning one will not check anyone in anywhere." },
  { k: "Clinical scope", v: "ApneDoctors AI prepares clinical context for a clinician. It is not a diagnostic device, does not provide medical advice to patients, and nothing on this site should be treated as medical advice." },
  { k: "Service commitments", v: "Availability, support and commercial terms are set in the agreement with a hospital, not by this website." },
];

export default function TermsPage() {
  return (
    <>
      <PageHero
        eyebrow="LEGAL · TERMS"
        title="How to read"
        drop="this website."
        lead="Healthcare software attracts claims it cannot support. These are the limits of what is being shown here, stated in plain language."
      />

      <Band tone="warm">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <SectionHead eyebrow="TERMS" title="What is shown," drop="and what it means." />
          </div>
          <div className="lg:col-span-8">
            <SpecList items={terms} />
            <div className="mt-10 space-y-4">
              <Note>
                This page is a plain-language notice, not a completed terms of
                service. Formal terms are being prepared with counsel and will
                be published here.
              </Note>
              <Note>
                Questions go to{" "}
                <a href="mailto:legal@apnedoctors.in" className="mono underline underline-offset-4">
                  legal@apnedoctors.in
                </a>
                .
              </Note>
            </div>
          </div>
        </div>
      </Band>
    </>
  );
}
