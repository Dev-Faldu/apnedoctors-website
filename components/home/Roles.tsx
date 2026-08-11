import { Link } from "@/components/Link";
import { Reveal } from "@/components/Reveal";
import { SectionHead } from "@/components/SectionHead";

const surfaces = [
  {
    code: "APP",
    name: "ApneDoctors",
    who: "Patients",
    line: "Identity, check-in, queue, consultation, prescriptions and a record that stays theirs.",
    href: "/platform/patient-app",
  },
  {
    code: "DOC",
    name: "ApneDoc",
    who: "Doctors",
    line: "The clinical workstation. Queue, prepared brief, history, consultation, prescription.",
    href: "/platform/doctor-console",
  },
  {
    code: "OS",
    name: "ApneDoctors OS",
    who: "Hospitals",
    line: "The command bridge for the building — patient flow, staff, pharmacy, billing, operations.",
    href: "/platform/os",
  },
  {
    code: "RX",
    name: "ApneMeds",
    who: "Pharmacies",
    line: "The counter. Prescriptions arrive verified, stock is checked, dispensing is logged.",
    href: "/platform/apnemeds",
  },
  {
    code: "HQ",
    name: "ApneDoctors HQ",
    who: "ApneDoctors",
    line: "Our own control plane. Hospitals are provisioned, configured and operated from here.",
    href: "/platform/hq",
  },
];

export function Roles() {
  return (
    <section className="section" style={{ background: "var(--color-warm)" }}>
      <div className="container-ad">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <SectionHead
              eyebrow="ONE PLATFORM · FIVE SURFACES"
              title="Not five products."
              drop="Five ways in."
            >
              A pharmacist and a hospital administrator are looking at the same
              prescription from two ends of the same system. What changes
              between them is the surface, the permissions and the work —
              never the underlying record.
            </SectionHead>
          </div>

          <div className="lg:col-span-7">
            <ul
              className="border-t"
              style={{ borderColor: "var(--color-rule)" }}
            >
              {surfaces.map((s, i) => (
                <Reveal as="li" key={s.code} delay={i * 70}>
                  <Link
                    href={s.href}
                    className="group grid grid-cols-[auto_1fr_auto] items-start gap-x-5 gap-y-2 border-b py-6 transition-colors duration-300 sm:grid-cols-[auto_1fr_auto] sm:gap-x-7"
                    style={{ borderColor: "var(--color-rule)" }}
                  >
                    <span
                      className="mono mt-0.5 inline-flex h-6 min-w-11 items-center justify-center rounded-md px-2 text-[10px] tracking-[0.1em] transition-colors duration-300 group-hover:bg-[var(--color-ink)] group-hover:text-white"
                      style={{
                        background: "var(--color-wash)",
                        color: "var(--color-slate)",
                      }}
                    >
                      {s.code}
                    </span>
                    <span>
                      <span className="flex flex-wrap items-baseline gap-x-3">
                        <span className="t-h3">{s.name}</span>
                        <span className="label-sm">{s.who}</span>
                      </span>
                      <span className="t-small mt-2 block max-w-[46ch]">
                        {s.line}
                      </span>
                    </span>
                    <span
                      aria-hidden="true"
                      className="mt-1 translate-x-0 text-[var(--color-faint)] transition-all duration-300 group-hover:translate-x-1 group-hover:text-[var(--color-ink)]"
                    >
                      →
                    </span>
                  </Link>
                </Reveal>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
