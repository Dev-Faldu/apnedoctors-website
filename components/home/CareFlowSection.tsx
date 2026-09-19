import { c, collection } from "@/lib/content";
import { COLLECTIONS } from "@/lib/content/schemas";
import { CareFlow, type CareFlowCopy } from "./CareFlow";

/* Server wrapper: resolves the care-sequence collection and every string in
   the chapter, then renders the client animation with resolved data. */
export function CareFlowSection() {
  const steps = collection("careSequence", COLLECTIONS.careSequence.schema, COLLECTIONS.careSequence.defaults);
  const copy: CareFlowCopy = {
    eyebrow: c("home.careflow.eyebrow", "ONE VISIT, END TO END"),
    title: c("home.careflow.title", "Nine handoffs."),
    titleDrop: c("home.careflow.title_drop", "Nothing dropped."),
    lead: c(
      "home.careflow.lead",
      "A single visit changes hands nine times. Every one of those handoffs is where a form gets filled in again, a history gets retold, or a prescription gets photographed. ApneDoctors is the record that travels through all of them.",
      { type: "rich" },
    ),
    handoffState: c("home.careflow.handoff_state", "HANDOFF STATE"),
    illustrative: c("home.careflow.illustrative", "ILLUSTRATIVE · NOT LIVE DATA"),
    paused: c("home.careflow.paused", "PAUSED"),
    cta: c("home.careflow.cta", "See how it fits together"),
    details: {
      identity: { line: c("home.careflow.step.identity.line", "A health profile the patient holds"), meta: c("home.careflow.step.identity.meta", "PRIVATE · NOT YET SHARED") },
      "check-in": { line: c("home.careflow.step.check_in.line", "One scan sets the hospital for this visit"), meta: c("home.careflow.step.check_in.meta", "HOSP-RJK-04421") },
      prescreen: { line: c("home.careflow.step.prescreen.line", "Intake becomes a structured clinical brief"), meta: c("home.careflow.step.prescreen.meta", "3 OF 6 QUESTIONS") },
      queue: { line: c("home.careflow.step.queue.line", "A position, and an honest wait time"), meta: c("home.careflow.step.queue.meta", "3 AHEAD · ~12 MIN") },
      consult: { line: c("home.careflow.step.consult.line", "The doctor opens with the brief already read"), meta: c("home.careflow.step.consult.meta", "ROOM 03 · CARDIOLOGY") },
      prescription: { line: c("home.careflow.step.prescription.line", "Signed once, released everywhere it is needed"), meta: c("home.careflow.step.prescription.meta", "RX #9047 · 4 ITEMS") },
      dispense: { line: c("home.careflow.step.dispense.line", "The counter verifies, checks stock and pulls"), meta: c("home.careflow.step.dispense.meta", "SAI PHARMACY · READY") },
      billing: { line: c("home.careflow.step.billing.line", "Charges settle against the visit that opened"), meta: c("home.careflow.step.billing.meta", "INVOICE RAISED") },
      record: { line: c("home.careflow.step.record.line", "The visit is written back to the patient"), meta: c("home.careflow.step.record.meta", "OWNED BY PATIENT") },
    },
  };
  return <CareFlow steps={steps} copy={copy} />;
}
