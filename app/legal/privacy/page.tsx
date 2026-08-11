import type { Metadata } from "next";
import { PageHero } from "@/components/page/PageHero";
import { Band, SectionHead, SpecList, Note } from "@/components/page/Blocks";

export const metadata: Metadata = {
  title: "Privacy",
  description:
    "What this website collects, and the principles ApneDoctors applies to health data in the product.",
};

const site = [
  { k: "This website", v: "It has no form endpoint and no account system. Enquiry forms compose a mail draft in your own mail app; nothing you type is stored here." },
  { k: "Analytics", v: "No third-party analytics or advertising trackers are loaded by this site." },
  { k: "Service worker", v: "Pages you have opened are cached in your own browser so the site works offline. That cache is on your device and is not readable by us." },
  { k: "Email you send us", v: "If you write to us, we hold that correspondence in order to reply to it and to run the conversation it starts." },
];

const product = [
  { k: "Health identity belongs to the patient", v: "A patient's profile is held by the patient rather than stored as one hospital's copy of them." },
  { k: "Sharing is an action, not a default", v: "A hospital receives what a visit requires when the patient scans that hospital's code. A different hospital means a different scan." },
  { k: "Tenant isolation", v: "A hospital's operational data is scoped to that hospital's environment and does not reach across to another." },
  { k: "We do not sell health data", v: "ApneDoctors does not sell, broker or monetise patient health data. The business is the platform hospitals run on." },
  { k: "Access is recorded", v: "Administrative and clinical actions are recorded with the actor and the time, inside the tenant they happened in." },
];

export default function PrivacyPage() {
  return (
    <>
      <PageHero
        eyebrow="LEGAL · PRIVACY"
        title="What we hold,"
        drop="and what we do not."
        lead="This page covers two separate things: what this website does, and how the ApneDoctors product treats health data. They are not the same, so they are stated separately."
      />

      <Band tone="warm">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <SectionHead eyebrow="THIS WEBSITE" title="What apnedoctors.in" drop="collects." />
          </div>
          <div className="lg:col-span-8">
            <SpecList items={site} />
          </div>
        </div>
      </Band>

      <Band>
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <SectionHead eyebrow="THE PRODUCT" title="How health data" drop="is treated." />
          </div>
          <div className="lg:col-span-8">
            <SpecList items={product} />
            <div className="mt-10 space-y-4">
              <Note>
                This page describes principles, not a completed legal privacy
                policy. The formal policy is being prepared with counsel and
                will be published here — this notice will be replaced by it, not
                quietly supplemented.
              </Note>
              <Note>
                Questions about data, including a request about your own record,
                go to{" "}
                <a href="mailto:privacy@apnedoctors.in" className="mono underline underline-offset-4">
                  privacy@apnedoctors.in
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
