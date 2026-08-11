import type { Metadata } from "next";
import { PageHero } from "@/components/page/PageHero";
import { Band, SectionHead, CTABand } from "@/components/page/Blocks";
import { PersonCard } from "@/components/page/PersonCard";
import { Reveal } from "@/components/Reveal";

export const metadata: Metadata = {
  title: "Team",
  description:
    "The people building ApneDoctors — the connected operating layer for healthcare, from Rajkot, Gujarat.",
};

/* Public titles and areas of work only. Governance designations, equity and
   anything from the founders' agreement stay internal. */
const people = [
  {
    name: "Dev Faldu",
    role: "FOUNDER & CEO",
    monogram: "DF",
    portrait: "/team/dev-faldu.jpg",
    focus: ["Product", "Technology", "Operations", "Partnerships"],
  },
  {
    name: "Shiksha Shree",
    role: "CO-FOUNDER",
    monogram: "SS",
    portrait: "/team/shiksha-shree.jpg",
    focus: [
      "Finance",
      "Unit economics",
      "Revenue operations",
      "Compliance",
      "Patient experience",
    ],
  },
];

export default function TeamPage() {
  return (
    <>
      <PageHero
        eyebrow="COMPANY · TEAM"
        title="A small team."
        drop="A long build."
        lead="Healthcare infrastructure is not built in a sprint. It is built one hospital floor at a time, by people who are willing to stand in the corridor and watch how the work actually happens."
        actions={[
          { label: "Work with us", href: "/company/careers", primary: true },
          { label: "About ApneDoctors", href: "/company/about" },
        ]}
      />

      <Band tone="warm">
        <div className="grid gap-12 sm:grid-cols-2 lg:gap-16">
          {people.map((p, i) => (
            <Reveal key={p.name} delay={i * 90}>
              <PersonCard {...p} />
            </Reveal>
          ))}
        </div>

        <Reveal delay={220}>
          <p
            className="mono mt-14 border-t pt-6 text-[11px]"
            style={{ color: "var(--color-faint)", borderColor: "var(--color-rule)" }}
          >
            RAJKOT, GUJARAT · INDIA
          </p>
        </Reveal>
      </Band>

      <Band>
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <SectionHead
              eyebrow="HOW WE WORK"
              title="Close to the floor,"
              drop="not to the slide deck."
            >
              Every part of this platform exists because something broke in a
              real corridor — a form filled in twice, a prescription read off a
              photograph, a patient with no idea how long the wait would be.
            </SectionHead>
          </div>

          <div className="lg:col-span-7">
            <ul className="border-t" style={{ borderColor: "var(--color-rule)" }}>
              {[
                [
                  "We build against real hospitals",
                  "Workflows are scoped by walking the departments that will run them, not by guessing at them.",
                ],
                [
                  "We are careful where it counts",
                  "Anything touching a clinical decision or a patient record moves slowly and deliberately. Everything else moves fast.",
                ],
                [
                  "We say what is true",
                  "No invented metrics, no certifications we have not been awarded, no claiming our AI does more than prepare context.",
                ],
              ].map(([k, v], i) => (
                <Reveal as="li" key={k} delay={i * 60}>
                  <div
                    className="grid grid-cols-[36px_1fr] gap-4 border-b py-6 sm:gap-8"
                    style={{ borderColor: "var(--color-rule)" }}
                  >
                    <span className="label-sm pt-1.5">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span>
                      <span className="block text-[17px] tracking-[-0.025em]">{k}</span>
                      <span className="t-small mt-2 block max-w-[54ch]">{v}</span>
                    </span>
                  </div>
                </Reveal>
              ))}
            </ul>
          </div>
        </div>
      </Band>

      <CTABand
        eyebrow="CAREERS"
        title="The rest of this team"
        drop="is still being built."
        lead="We hire against the problem rather than against a list of open titles. If it is the kind of problem you want, tell us what you would work on."
        actions={[
          { label: "Work with us", href: "/company/careers", primary: true },
          { label: "Contact", href: "/company/contact" },
        ]}
      />
    </>
  );
}
