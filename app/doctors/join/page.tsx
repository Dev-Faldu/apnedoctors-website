import type { Metadata } from "next";
import { PageHero } from "@/components/page/PageHero";
import { Band, SectionHead, Steps, Note } from "@/components/page/Blocks";
import { InquiryForm } from "@/components/page/InquiryForm";

export const metadata: Metadata = {
  title: "Join ApneDoctors",
  description:
    "Practise on ApneDoc. Tell us where you practise and we will connect you, or bring your hospital onto ApneDoctors.",
};

const what = [
  { k: "You tell us where you practise", v: "The hospital or clinic, your speciality and your registration details." },
  { k: "We check whether it is already on ApneDoctors", v: "If it is, your hospital administrator grants you a clinician role inside their environment." },
  { k: "If it is not, we start there", v: "A clinician cannot run on ApneDoc without a hospital tenant behind them, so onboarding the hospital comes first." },
  { k: "You are verified and issued access", v: "Registration is verified as part of granting the role, and you sign in with your registered mobile or an access key." },
];

export default function JoinPage() {
  return (
    <>
      <PageHero
        eyebrow="DOCTORS · JOIN"
        title="Practise with"
        drop="the context ready."
        lead="ApneDoc runs inside a hospital's environment, so joining starts with where you practise. Tell us, and we will take it from there."
      />

      <Band tone="warm">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <SectionHead eyebrow="HOW IT GOES" title="Four steps," drop="no forms in a queue." />
            <div className="mt-10">
              <Note>
                We do not run an open sign-up for clinicians. A doctor account
                exists inside a hospital tenant, with a verified registration
                behind it — that is deliberate.
              </Note>
            </div>
          </div>
          <div className="lg:col-span-7">
            <Steps items={what} />
          </div>
        </div>
      </Band>

      <Band>
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <SectionHead eyebrow="TELL US ABOUT YOU" title="Where do you" drop="practise?" />
          </div>
          <div className="lg:col-span-8">
            <InquiryForm
              to="doctors@apnedoctors.in"
              subject="Doctor — request to join ApneDoctors"
              submitLabel="Send this to ApneDoctors"
              note="THIS OPENS A MAIL DRAFT ADDRESSED TO OUR CLINICIAN TEAM. NOTHING IS STORED BY THIS WEBSITE."
              fields={[
                { name: "name", label: "Full name", placeholder: "Dr. …", required: true, half: true },
                { name: "speciality", label: "Speciality", placeholder: "Cardiology", required: true, half: true },
                { name: "hospital", label: "Hospital or clinic", placeholder: "Where you currently practise", required: true, half: true },
                { name: "city", label: "City", placeholder: "Rajkot", required: true, half: true },
                { name: "registration", label: "Medical registration number", placeholder: "State council registration", required: true, half: true },
                { name: "phone", label: "Mobile number", type: "tel", placeholder: "+91", required: true, half: true },
                { name: "email", label: "Email", type: "email", placeholder: "you@hospital.in", required: true, half: true },
                {
                  name: "status",
                  label: "Is your hospital already on ApneDoctors?",
                  type: "select",
                  placeholder: "Select one",
                  options: ["Yes, it is", "No, it is not", "I am not sure"],
                  required: true,
                  half: true,
                },
                { name: "message", label: "Anything we should know", type: "textarea", placeholder: "Consultation types, hours, or anything specific to how you practise." },
              ]}
            />
          </div>
        </div>
      </Band>
    </>
  );
}
