import { c } from "@/lib/content";
import { QRCheckIn, type QRCheckInCopy } from "./QRCheckIn";

/* Server wrapper: resolves every check-in string (including the demo
   reception display values) and renders the client component. */
export function QRCheckInSection() {
  const copy: QRCheckInCopy = {
    eyebrow: c("home.qr.eyebrow", "NODE 02 · CHECK-IN"),
    title: c("home.qr.title", "Walk in."),
    titleDrop: c("home.qr.title_drop", "Scan once."),
    lead: c(
      "home.qr.lead",
      "Every hospital on ApneDoctors has its own code. The patient scans it on arrival and the system learns two things at once: which hospital this visit belongs to, and which patient just walked through the door. Nothing is typed at a counter.",
      { type: "rich" },
    ),
    facts: [
      { k: c("home.qr.fact_1.k", "Establishes"), v: c("home.qr.fact_1.v", "The hospital tenant for this visit") },
      { k: c("home.qr.fact_2.k", "Carries"), v: c("home.qr.fact_2.v", "Only what the patient chooses to share") },
      { k: c("home.qr.fact_3.k", "Ends at"), v: c("home.qr.fact_3.v", "A queue position and a prepared brief") },
    ],
    cta: c("home.qr.cta", "How check-in works"),
    demo: {
      context: c("home.qr.demo.context", "APNEDOCTORS OS · RECEPTION DISPLAY"),
      status: c("home.qr.demo.status", "Realtime"),
      scanTitle: c("home.qr.demo.scan_title", "Scan to"),
      scanTitleDrop: c("home.qr.demo.scan_title_drop", "check in."),
      hospitalCodeLabel: c("home.qr.demo.hospital_code_label", "HOSPITAL CODE"),
      hospitalCode: c("home.qr.demo.hospital_code", "HOSP-RJK-04421"),
      displayLabel: c("home.qr.demo.display_label", "DISPLAY"),
      display: c("home.qr.demo.display", "RECEPTION · 01"),
      illustration: c("home.qr.demo.illustration", "ILLUSTRATION ONLY · NOT A SCANNABLE CODE"),
      intakeLabel: c("home.qr.demo.intake_label", "LIVE PATIENT INTAKE"),
      arrivals: [
        { name: c("home.qr.demo.patient_1", "A. Mehta"), dept: c("home.qr.demo.patient_1_dept", "General Medicine"), t: c("home.qr.demo.patient_1_time", "09:41") },
        { name: c("home.qr.demo.patient_2", "K. Sharma"), dept: c("home.qr.demo.patient_2_dept", "Endocrinology"), t: c("home.qr.demo.patient_2_time", "09:43") },
        { name: c("home.qr.demo.patient_3", "R. Iyer"), dept: c("home.qr.demo.patient_3_dept", "Cardiology"), t: c("home.qr.demo.patient_3_time", "09:44") },
        { name: c("home.qr.demo.patient_4", "S. Bano"), dept: c("home.qr.demo.patient_4_dept", "General Medicine"), t: c("home.qr.demo.patient_4_time", "09:46") },
      ],
      awaiting: c("home.qr.demo.awaiting", "Awaiting patient scans…"),
      footnote: c("home.qr.demo.footnote", "EACH ARRIVAL OPENS A VISIT ON THIS TENANT"),
    },
  };
  return <QRCheckIn copy={copy} />;
}
