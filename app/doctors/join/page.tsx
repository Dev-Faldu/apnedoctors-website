import type { Metadata } from "next";
import { PageHero } from "@/components/page/PageHero";
import { Band, SectionHead, Steps, Note } from "@/components/page/Blocks";
import { InquiryForm } from "@/components/page/InquiryForm";
import { c, section, meta } from "@/lib/content";

export const metadata: Metadata = meta("/doctors/join", {
  title: "Join ApneDoctors",
  description:
    "Practise on ApneDoc. Tell us where you practise and we will connect you, or bring your hospital onto ApneDoctors.",
});

export default function JoinPage() {
  const what = [
    { k: c("doctors.join.how.steps.1.k", "You tell us where you practise"), v: c("doctors.join.how.steps.1.v", "The hospital or clinic, your speciality and your registration details.", { type: "rich" }) },
    { k: c("doctors.join.how.steps.2.k", "We check whether it is already on ApneDoctors"), v: c("doctors.join.how.steps.2.v", "If it is, your hospital administrator grants you a clinician role inside their environment.", { type: "rich" }) },
    { k: c("doctors.join.how.steps.3.k", "If it is not, we start there"), v: c("doctors.join.how.steps.3.v", "A clinician cannot run on ApneDoc without a hospital tenant behind them, so onboarding the hospital comes first.", { type: "rich" }) },
    { k: c("doctors.join.how.steps.4.k", "You are verified and issued access"), v: c("doctors.join.how.steps.4.v", "Registration is verified as part of granting the role, and you sign in with your registered mobile or an access key.", { type: "rich" }) },
  ];

  return (
    <>
      <PageHero
        eyebrow={c("doctors.join.hero.eyebrow", "DOCTORS · JOIN")}
        title={c("doctors.join.hero.title", "Practise with")}
        drop={c("doctors.join.hero.drop", "the context ready.")}
        lead={c(
          "doctors.join.hero.lead",
          "ApneDoc runs inside a hospital's environment, so joining starts with where you practise. Tell us, and we will take it from there.",
          { type: "rich" },
        )}
      />

      {section("doctors.join.how") && (
        <Band tone="warm">
          <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              <SectionHead
                eyebrow={c("doctors.join.how.eyebrow", "HOW IT GOES")}
                title={c("doctors.join.how.title", "Four steps,")}
                drop={c("doctors.join.how.drop", "no forms in a queue.")}
              />
              <div className="mt-10">
                <Note>
                  {c(
                    "doctors.join.how.note",
                    "We do not run an open sign-up for clinicians. A doctor account exists inside a hospital tenant, with a verified registration behind it — that is deliberate.",
                    { type: "rich" },
                  )}
                </Note>
              </div>
            </div>
            <div className="lg:col-span-7">
              <Steps items={what} />
            </div>
          </div>
        </Band>
      )}

      {section("doctors.join.form") && (
        <Band>
          <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-4">
              <SectionHead
                eyebrow={c("doctors.join.form.eyebrow", "TELL US ABOUT YOU")}
                title={c("doctors.join.form.title", "Where do you")}
                drop={c("doctors.join.form.drop", "practise?")}
              />
            </div>
            <div className="lg:col-span-8">
              <InquiryForm
                to="doctors@apnedoctors.in"
                subject={c("doctors.join.form.subject", "Doctor — request to join ApneDoctors")}
                submitLabel={c("doctors.join.form.submit", "Send this to ApneDoctors")}
                note={c(
                  "doctors.join.form.note",
                  "THIS OPENS A MAIL DRAFT ADDRESSED TO OUR CLINICIAN TEAM. NOTHING IS STORED BY THIS WEBSITE.",
                  { type: "rich" },
                )}
                fields={[
                  { name: "name", label: c("doctors.join.form.name.label", "Full name"), placeholder: c("doctors.join.form.name.placeholder", "Dr. …"), required: true, half: true },
                  { name: "speciality", label: c("doctors.join.form.speciality.label", "Speciality"), placeholder: c("doctors.join.form.speciality.placeholder", "Cardiology"), required: true, half: true },
                  { name: "hospital", label: c("doctors.join.form.hospital.label", "Hospital or clinic"), placeholder: c("doctors.join.form.hospital.placeholder", "Where you currently practise"), required: true, half: true },
                  { name: "city", label: c("doctors.join.form.city.label", "City"), placeholder: c("doctors.join.form.city.placeholder", "Rajkot"), required: true, half: true },
                  { name: "registration", label: c("doctors.join.form.registration.label", "Medical registration number"), placeholder: c("doctors.join.form.registration.placeholder", "State council registration"), required: true, half: true },
                  { name: "phone", label: c("doctors.join.form.phone.label", "Mobile number"), type: "tel", placeholder: c("doctors.join.form.phone.placeholder", "+91"), required: true, half: true },
                  { name: "email", label: c("doctors.join.form.email.label", "Email"), type: "email", placeholder: c("doctors.join.form.email.placeholder", "you@hospital.in"), required: true, half: true },
                  {
                    name: "status",
                    label: c("doctors.join.form.status.label", "Is your hospital already on ApneDoctors?"),
                    type: "select",
                    placeholder: c("doctors.join.form.status.placeholder", "Select one"),
                    options: [
                      c("doctors.join.form.status.options.1", "Yes, it is"),
                      c("doctors.join.form.status.options.2", "No, it is not"),
                      c("doctors.join.form.status.options.3", "I am not sure"),
                    ],
                    required: true,
                    half: true,
                  },
                  { name: "message", label: c("doctors.join.form.message.label", "Anything we should know"), type: "textarea", placeholder: c("doctors.join.form.message.placeholder", "Consultation types, hours, or anything specific to how you practise.") },
                ]}
              />
            </div>
          </div>
        </Band>
      )}
    </>
  );
}
