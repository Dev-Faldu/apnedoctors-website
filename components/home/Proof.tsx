import { Reveal } from "@/components/Reveal";
import { collection } from "@/lib/content";
import { COLLECTIONS } from "@/lib/content/schemas";

/* Evidence, placed high so nobody scrolls past a beautiful animation without
   learning that a real hospital runs on this.

   Every figure here is defensible in a hospital meeting: the pilot deployment,
   the patients screened, the patent application, and the Udyam registration —
   which is an MSME registration, not DPIIT Startup India recognition, and is
   labelled as what it is. */

export function Proof() {
  const proof = collection("proof", COLLECTIONS.proof.schema, COLLECTIONS.proof.defaults);
  return (
    <section
      className="section-tight"
      style={{ background: "var(--color-warm)" }}
      aria-label="Proof"
    >
      <div className="container-ad">
        <ul className="grid gap-x-8 gap-y-0 sm:grid-cols-2 lg:grid-cols-4">
          {proof.map((p, i) => (
            <Reveal as="li" key={p.id} delay={i * 70}>
              <div
                className="h-full border-t py-7"
                style={{ borderColor: "var(--color-rule)" }}
              >
                <p
                  className="text-[1.75rem] leading-none tracking-[-0.04em]"
                  style={{ fontWeight: 400 }}
                >
                  {p.value}
                </p>
                <p className="label-sm mt-4">{p.label}</p>
                <p className="t-small mt-2.5 max-w-[30ch]">{p.detail}</p>
              </div>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
