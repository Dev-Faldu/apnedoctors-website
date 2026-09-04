import { Reveal } from "@/components/Reveal";

/* Evidence, placed high so nobody scrolls past a beautiful animation without
   learning that a real hospital runs on this.

   Every figure here is defensible in a hospital meeting: the pilot deployment,
   the patients screened, the patent application, and the Udyam registration —
   which is an MSME registration, not DPIIT Startup India recognition, and is
   labelled as what it is. */

const proof = [
  {
    v: "Arpan Hospital",
    k: "LIVE DEPLOYMENT",
    d: "Rajkot, Gujarat",
  },
  {
    v: "65+",
    k: "PATIENTS SCREENED",
    d: "Validated pilot, every AI output clinician-verified",
  },
  {
    v: "Patent filed",
    k: "INDIA · 2025",
    d: "Conservative-automation intake and decision support",
  },
  {
    v: "Udyam",
    k: "REGISTERED",
    d: "UDYAM-GJ-20-0274090",
  },
];

export function Proof() {
  return (
    <section
      className="section-tight"
      style={{ background: "var(--color-warm)" }}
      aria-label="Proof"
    >
      <div className="container-ad">
        <ul className="grid gap-x-8 gap-y-0 sm:grid-cols-2 lg:grid-cols-4">
          {proof.map((p, i) => (
            <Reveal as="li" key={p.k} delay={i * 70}>
              <div
                className="h-full border-t py-7"
                style={{ borderColor: "var(--color-rule)" }}
              >
                <p
                  className="text-[1.75rem] leading-none tracking-[-0.04em]"
                  style={{ fontWeight: 400 }}
                >
                  {p.v}
                </p>
                <p className="label-sm mt-4">{p.k}</p>
                <p className="t-small mt-2.5 max-w-[30ch]">{p.d}</p>
              </div>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
