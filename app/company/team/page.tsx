import type { Metadata } from "next";
import { PageHero } from "@/components/page/PageHero";
import { Band, SectionHead, CTABand } from "@/components/page/Blocks";
import { PersonCard } from "@/components/page/PersonCard";
import { Reveal } from "@/components/Reveal";
import { Text } from "@/components/page/Text";
import { c, section, collection, meta } from "@/lib/content";
import { COLLECTIONS } from "@/lib/content/schemas";

export const metadata: Metadata = meta("/company/team", {
  title: "Team",
  description:
    "The people building ApneDoctors — the connected operating layer for healthcare, from Rajkot, Gujarat.",
});

export default function TeamPage() {
  /* Public titles and areas of work only. Governance designations, equity and
     anything from the founders' agreement stay internal. */
  const people = collection("team", COLLECTIONS.team.schema, COLLECTIONS.team.defaults);

  const how = [
    { k: c("company.team.how.items.1.k", "We build against real hospitals"), v: c("company.team.how.items.1.v", "Workflows are scoped by walking the departments that will run them, not by guessing at them.", { type: "rich" }) },
    { k: c("company.team.how.items.2.k", "We are careful where it counts"), v: c("company.team.how.items.2.v", "Anything touching a clinical decision or a patient record moves slowly and deliberately. Everything else moves fast.", { type: "rich" }) },
    { k: c("company.team.how.items.3.k", "We say what is true"), v: c("company.team.how.items.3.v", "No invented metrics, no certifications we have not been awarded, no claiming our AI does more than prepare context.", { type: "rich" }) },
  ];

  return (
    <>
      <PageHero
        eyebrow={c("company.team.hero.eyebrow", "COMPANY · TEAM")}
        title={c("company.team.hero.title", "A small team.")}
        drop={c("company.team.hero.drop", "A long build.")}
        lead={c(
          "company.team.hero.lead",
          "Healthcare infrastructure is not built in a sprint. It is built one hospital floor at a time, by people who are willing to stand in the corridor and watch how the work actually happens.",
          { type: "rich" },
        )}
        actions={[
          { label: c("company.team.hero.cta_primary", "Work with us"), href: "/company/careers", primary: true },
          { label: c("company.team.hero.cta_secondary", "About ApneDoctors"), href: "/company/about" },
        ]}
      />

      {section("company.team.people") && (
        <Band tone="warm">
          <div className="grid gap-12 sm:grid-cols-2 lg:gap-16">
            {people.map((p, i) => (
              <Reveal key={p.id} delay={i * 90}>
                <PersonCard name={p.name} role={p.role} monogram={p.monogram} portrait={p.portrait} focus={p.focus} />
              </Reveal>
            ))}
          </div>

          <Reveal delay={220}>
            <p
              className="mono mt-14 border-t pt-6 text-[11px]"
              style={{ color: "var(--color-faint)", borderColor: "var(--color-rule)" }}
            >
              {c("company.team.people.location", "RAJKOT, GUJARAT · INDIA")}
            </p>
          </Reveal>
        </Band>
      )}

      {section("company.team.how") && (
        <Band>
          <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              <SectionHead
                eyebrow={c("company.team.how.eyebrow", "HOW WE WORK")}
                title={c("company.team.how.title", "Close to the floor,")}
                drop={c("company.team.how.drop", "not to the slide deck.")}
              >
                {c(
                  "company.team.how.lead",
                  "Every part of this platform exists because something broke in a real corridor — a form filled in twice, a prescription read off a photograph, a patient with no idea how long the wait would be.",
                  { type: "rich" },
                )}
              </SectionHead>
            </div>

            <div className="lg:col-span-7">
              <ul className="border-t" style={{ borderColor: "var(--color-rule)" }}>
                {how.map(({ k, v }, i) => (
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
                        <span className="t-small mt-2 block max-w-[54ch]"><Text s={v} /></span>
                      </span>
                    </div>
                  </Reveal>
                ))}
              </ul>
            </div>
          </div>
        </Band>
      )}

      {section("company.team.cta") && (
        <CTABand
          eyebrow={c("company.team.cta.eyebrow", "CAREERS")}
          title={c("company.team.cta.title", "The rest of this team")}
          drop={c("company.team.cta.drop", "is still being built.")}
          lead={c(
            "company.team.cta.lead",
            "We hire against the problem rather than against a list of open titles. If it is the kind of problem you want, tell us what you would work on.",
            { type: "rich" },
          )}
          actions={[
            { label: c("company.team.cta.cta_primary", "Work with us"), href: "/company/careers", primary: true },
            { label: c("company.team.cta.cta_secondary", "Contact"), href: "/company/contact" },
          ]}
        />
      )}
    </>
  );
}
