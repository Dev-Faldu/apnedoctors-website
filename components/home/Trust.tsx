import { Link } from "@/components/Link";
import { Reveal } from "@/components/Reveal";
import { SectionHead } from "@/components/SectionHead";
import { c } from "@/lib/content";

export function Trust() {
  const principles = [
    {
      k: c("home.trust.principle_1.k", "Tenant isolation"),
      v: c("home.trust.principle_1.v", "A hospital's data is scoped to that hospital. Access is granted inside a tenant and does not reach across one.", { type: "rich" }),
    },
    {
      k: c("home.trust.principle_2.k", "Role-based access"),
      v: c("home.trust.principle_2.v", "Owner, admin, reception, doctor, pharmacy and billing each see the surface their work needs — and no more than that.", { type: "rich" }),
    },
    {
      k: c("home.trust.principle_3.k", "Auditable by design"),
      v: c("home.trust.principle_3.v", "Administrative and clinical actions are recorded with who did them and when, so a question about a record has an answer.", { type: "rich" }),
    },
    {
      k: c("home.trust.principle_4.k", "Encryption in transit and at rest"),
      v: c("home.trust.principle_4.v", "Standard transport security across the platform, with credentials and clinical data handled as sensitive by default.", { type: "rich" }),
    },
    {
      k: c("home.trust.principle_5.k", "Least-privilege operations"),
      v: c("home.trust.principle_5.v", "Internal access to a hospital's environment is scoped, logged and granted for a reason, not held permanently.", { type: "rich" }),
    },
    {
      k: c("home.trust.principle_6.k", "Built for compliance work"),
      v: c("home.trust.principle_6.v", "The architecture is designed to support formal assessment. We publish certifications only once they are held — never before.", { type: "rich" }),
    },
  ];

  return (
    <section id="security" className="section" style={{ background: "var(--color-warm)" }}>
      <div className="container-ad">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <SectionHead
              eyebrow={c("home.trust.eyebrow", "TRUST · SECURITY")}
              title={c("home.trust.title", "A health record is not")}
              drop={c("home.trust.title_drop", "a growth asset.")}
            >
              {c(
                "home.trust.lead",
                "ApneDoctors connects care without turning a patient’s health identity into a commodity. The profile belongs to the patient; a hospital receives what a visit requires, when the patient scans in — and the visit is written back to a record the patient keeps.",
                { type: "rich" },
              )}
            </SectionHead>

            <Reveal delay={180}>
              <div
                className="mt-10 rounded-[18px] px-6 py-6"
                style={{ background: "var(--color-paper)", border: "1px solid var(--color-rule)" }}
              >
                <p className="label mb-4">{c("home.trust.claim_label", "WHAT WE DO NOT CLAIM")}</p>
                <p className="t-small">
                  {c(
                    "home.trust.claim_body",
                    "We do not advertise certifications we have not been awarded, and nothing on this site should be read as a compliance attestation. If a certification matters to your procurement, ask us directly and we will tell you exactly where we stand.",
                    { type: "rich" },
                  )}
                </p>
              </div>
            </Reveal>

            <Reveal delay={220}>
              <Link href="/company/security" className="btn btn-ghost mt-8">
                {c("home.trust.cta", "Read the security overview")}
                <span aria-hidden="true" className="text-[var(--color-slate)]">→</span>
              </Link>
            </Reveal>
          </div>

          <div className="lg:col-span-7">
            <ul className="grid gap-px sm:grid-cols-2">
              {principles.map((p, i) => (
                <Reveal as="li" key={p.k} delay={i * 60}>
                  <div
                    className="h-full border-t py-6 sm:pr-8"
                    style={{ borderColor: "var(--color-rule)" }}
                  >
                    <p className="text-[16px] tracking-[-0.025em]">{p.k}</p>
                    <p className="t-small mt-2.5 max-w-[38ch]">{p.v}</p>
                  </div>
                </Reveal>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
