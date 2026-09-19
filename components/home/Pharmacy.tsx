import { Link } from "@/components/Link";
import { Reveal } from "@/components/Reveal";
import { SectionHead } from "@/components/SectionHead";
import { ScreenFrame } from "@/components/mock/Frames";
import { c } from "@/lib/content";

/* Index of the stage the demo prescription is currently at. */
const at = 3;

export function Pharmacy() {
  const stages = [
    c("home.pharmacy.demo.stage_1", "RECEIVED"),
    c("home.pharmacy.demo.stage_2", "VERIFIED"),
    c("home.pharmacy.demo.stage_3", "STOCK"),
    c("home.pharmacy.demo.stage_4", "PULLING"),
    c("home.pharmacy.demo.stage_5", "DISPENSED"),
    c("home.pharmacy.demo.stage_6", "BILLED"),
  ];

  const scripts = [
    { id: c("home.pharmacy.demo.script_1_id", "#9047"), n: c("home.pharmacy.demo.script_1", "A. Mehta"), items: c("home.pharmacy.demo.script_1_items", "3 items"), tone: "live", state: c("home.pharmacy.demo.script_1_state", "Pulling") },
    { id: c("home.pharmacy.demo.script_2_id", "#9048"), n: c("home.pharmacy.demo.script_2", "K. Sharma"), items: c("home.pharmacy.demo.script_2_items", "2 items"), tone: "vital", state: c("home.pharmacy.demo.script_2_state", "Ready") },
    { id: c("home.pharmacy.demo.script_3_id", "#9049"), n: c("home.pharmacy.demo.script_3", "R. Iyer"), items: c("home.pharmacy.demo.script_3_items", "5 items"), tone: "alert", state: c("home.pharmacy.demo.script_3_state", "1 substitute") },
  ];

  return (
    <section id="dispense" className="section">
      <div className="container-ad">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <SectionHead
              eyebrow={c("home.pharmacy.eyebrow", "NODE 07 · DISPENSING")}
              title={c("home.pharmacy.title", "From prescription")}
              drop={c("home.pharmacy.title_drop", "to fulfilment.")}
            >
              {c(
                "home.pharmacy.lead",
                "The counter does not retype anything. A signed prescription lands at ApneMeds already verified against the patient it belongs to, already checked against what is on the shelf — and when it is handed over, the visit’s bill and the patient’s record both close themselves.",
                { type: "rich" },
              )}
            </SectionHead>

            <Reveal delay={160}>
              <ol
                className="mt-12 border-t"
                style={{ borderColor: "var(--color-rule)" }}
              >
                {[
                  [c("home.pharmacy.step_1.n", "01"), c("home.pharmacy.step_1.k", "Intake"), c("home.pharmacy.step_1.v", "Arrives signed from ApneDoc — no re-entry, no photo of a paper slip")],
                  [c("home.pharmacy.step_2.n", "02"), c("home.pharmacy.step_2.k", "Verification"), c("home.pharmacy.step_2.v", "Patient, prescriber and item list checked against the visit")],
                  [c("home.pharmacy.step_3.n", "03"), c("home.pharmacy.step_3.k", "Inventory"), c("home.pharmacy.step_3.v", "Availability resolved before the patient reaches the counter")],
                  [c("home.pharmacy.step_4.n", "04"), c("home.pharmacy.step_4.k", "Dispensing"), c("home.pharmacy.step_4.v", "Every hand-over logged against the prescription line")],
                  [c("home.pharmacy.step_5.n", "05"), c("home.pharmacy.step_5.k", "Billing"), c("home.pharmacy.step_5.v", "Charges settle into the same visit the doctor opened")],
                ].map(([n, k, v]) => (
                  <li
                    key={n}
                    className="grid grid-cols-[36px_1fr] gap-4 border-b py-5"
                    style={{ borderColor: "var(--color-rule)" }}
                  >
                    <span className="label-sm pt-1">{n}</span>
                    <span>
                      <span className="block text-[16px] tracking-[-0.02em]">{k}</span>
                      <span className="t-small mt-1.5 block max-w-[42ch]">{v}</span>
                    </span>
                  </li>
                ))}
              </ol>
            </Reveal>

            <Reveal delay={220}>
              <Link href="/pharmacy" className="btn btn-ghost mt-10">
                {c("home.pharmacy.cta", "For pharmacies")}
                <span aria-hidden="true" className="text-[var(--color-slate)]">→</span>
              </Link>
            </Reveal>
          </div>

          <div className="lg:col-span-7">
            <Reveal delay={80}>
              <ScreenFrame
                context={c("home.pharmacy.demo.context", "APNEMEDS · SAI PHARMACY · RAJKOT CENTRAL")}
                status={c("home.pharmacy.demo.status", "Counter open")}
                statusTone="vital"
              >
                {/* pipeline */}
                <div
                  className="border-b px-6 py-7"
                  style={{ borderColor: "var(--color-rule)" }}
                >
                  <div className="flex items-baseline justify-between gap-4">
                    <p className="label">{c("home.pharmacy.demo.rx_heading", "RX #9047 · A. MEHTA")}</p>
                    <p className="mono text-[12px]" style={{ color: "var(--color-slate)" }}>
                      {c("home.pharmacy.demo.rx_released", "RELEASED 09:52")}
                    </p>
                  </div>

                  <ol className="mt-6 flex items-center">
                    {stages.map((s, i) => (
                      <li key={s} className="flex flex-1 items-center last:flex-none">
                        <div className="flex flex-col items-center gap-2.5">
                          <span
                            className="block rounded-full"
                            style={{
                              width: i === at ? 12 : 8,
                              height: i === at ? 12 : 8,
                              background:
                                i < at
                                  ? "var(--color-vital)"
                                  : i === at
                                    ? "var(--color-live)"
                                    : "var(--color-paper)",
                              border:
                                i > at ? "1px solid var(--color-wash-2)" : "none",
                              boxShadow:
                                i === at
                                  ? "0 0 0 4px var(--color-live-soft)"
                                  : "none",
                            }}
                            aria-hidden="true"
                          />
                          <span
                            className="label-sm whitespace-nowrap"
                            style={{
                              fontSize: "0.5625rem",
                              color:
                                i <= at ? "var(--color-ink)" : "var(--color-faint)",
                            }}
                          >
                            {s}
                          </span>
                        </div>
                        {i < stages.length - 1 && (
                          <span
                            className="mx-2 h-px flex-1 self-start"
                            style={{
                              marginTop: 5.5,
                              background:
                                i < at ? "var(--color-vital)" : "var(--color-wash-2)",
                            }}
                            aria-hidden="true"
                          />
                        )}
                      </li>
                    ))}
                  </ol>
                </div>

                {/* queue */}
                <div className="grid sm:grid-cols-2">
                  <div
                    className="px-6 py-6"
                    style={{ borderRight: "1px solid var(--color-rule)" }}
                  >
                    <p className="label mb-5">{c("home.pharmacy.demo.queue_label", "PRESCRIPTION QUEUE")}</p>
                    <ul className="space-y-2">
                      {scripts.map((s) => (
                        <li key={s.id} className="card-inner px-4 py-3">
                          <span className="flex items-center justify-between gap-3">
                            <span className="text-[14.5px] tracking-[-0.02em]">
                              {s.n}
                            </span>
                            <span className={`badge badge-${s.tone}`}>{s.state}</span>
                          </span>
                          <span className="label-sm mt-2 block" style={{ fontSize: "0.5625rem" }}>
                            {c("home.pharmacy.demo.rx_prefix", "RX")} {s.id} · {s.items}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="px-6 py-6">
                    <p className="label mb-5">{c("home.pharmacy.demo.counter_label", "COUNTER TODAY")}</p>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        [c("home.pharmacy.demo.counter_1.v", "94"), c("home.pharmacy.demo.counter_1.k", "DISPENSED")],
                        [c("home.pharmacy.demo.counter_2.v", "12"), c("home.pharmacy.demo.counter_2.k", "AWAITING STOCK")],
                        [c("home.pharmacy.demo.counter_3.v", "3"), c("home.pharmacy.demo.counter_3.k", "SUBSTITUTIONS")],
                        [c("home.pharmacy.demo.counter_4.v", "₹38K"), c("home.pharmacy.demo.counter_4.k", "BILLED")],
                      ].map(([v, k], i) => (
                        <div key={k} className="card-inner px-3.5 py-3">
                          <p
                            className="text-[1.375rem] leading-none tracking-[-0.04em]"
                            style={{
                              fontWeight: 400,
                              color:
                                i === 1
                                  ? "var(--color-alert)"
                                  : i === 3
                                    ? "var(--color-vital)"
                                    : "var(--color-ink)",
                            }}
                          >
                            {v}
                          </p>
                          <p className="label-sm mt-2" style={{ fontSize: "0.5625rem" }}>
                            {k}
                          </p>
                        </div>
                      ))}
                    </div>
                    <p
                      className="mono mt-5 text-[11px]"
                      style={{ color: "var(--color-faint)" }}
                    >
                      {c("home.pharmacy.demo.footnote", "DEMO VALUES")}
                    </p>
                  </div>
                </div>
              </ScreenFrame>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
