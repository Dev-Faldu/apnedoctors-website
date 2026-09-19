import { c } from "@/lib/content";
import { Prescreen, type PrescreenCopy } from "./Prescreen";

/* Server wrapper: resolves every pre-screening string (including the demo
   conversation and the brief it builds) and renders the client component. */
export function PrescreenSection() {
  const copy: PrescreenCopy = {
    eyebrow: c("home.prescreen.eyebrow", "NODE 03 · PRE-SCREENING"),
    title: c("home.prescreen.title", "Before the doctor,"),
    titleDrop: c("home.prescreen.title_drop", "the context is ready."),
    lead: c(
      "home.prescreen.lead",
      "While the patient waits, ApneDoctors AI runs the intake in plain language — in the words the patient actually uses — and turns it into a structured brief the clinician can read in seconds. The questions a doctor would otherwise spend the first four minutes asking are already answered.",
      { type: "rich" },
    ),
    disclaimer: c(
      "home.prescreen.disclaimer",
      "Pre-screening prepares context. It does not diagnose, prescribe or triage on its own — the clinician reads the brief and decides everything that follows.",
      { type: "rich" },
    ),
    cta: c("home.prescreen.cta", "How pre-screening is built"),
    demo: {
      frameLabel: c("home.prescreen.demo.frame_label", "PATIENT · APNEDOCTORS"),
      appTitle: c("home.prescreen.demo.app_title", "AI Pre-screening"),
      live: c("home.prescreen.demo.live", "Live"),
      turns: [
        { from: "ai", text: c("home.prescreen.demo.turn_1", "What brings you in today?") },
        { from: "patient", text: c("home.prescreen.demo.turn_2", "Fever since 2 days, throat also paining") },
        { from: "ai", text: c("home.prescreen.demo.turn_3", "Got it. How high has the fever been — did you measure it?") },
        { from: "patient", text: c("home.prescreen.demo.turn_4", "101 last night, took Dolo") },
        { from: "ai", text: c("home.prescreen.demo.turn_5", "Any trouble swallowing, or breathlessness?") },
      ],
      aiLabel: c("home.prescreen.demo.ai_label", "APNEAI"),
      patientLabel: c("home.prescreen.demo.patient_label", "PATIENT"),
      composerDone: c("home.prescreen.demo.composer_done", "Answer to continue"),
      composerIdle: c("home.prescreen.demo.composer_idle", "Describe how you're feeling"),
      becomes: c("home.prescreen.demo.becomes", "BECOMES"),
      briefLabel: c("home.prescreen.demo.brief_label", "CLINICAL BRIEF · BUILDING"),
      brief: [
        { at: 2, k: c("home.prescreen.demo.brief_1.k", "CHIEF"), v: c("home.prescreen.demo.brief_1.v", "Fever + sore throat") },
        { at: 2, k: c("home.prescreen.demo.brief_2.k", "DURATION"), v: c("home.prescreen.demo.brief_2.v", "2 days") },
        { at: 4, k: c("home.prescreen.demo.brief_3.k", "MEASURED"), v: c("home.prescreen.demo.brief_3.v", "101°F · last night") },
        { at: 4, k: c("home.prescreen.demo.brief_4.k", "SELF-MEDICATED"), v: c("home.prescreen.demo.brief_4.v", "Paracetamol 650mg") },
        { at: 5, k: c("home.prescreen.demo.brief_5.k", "SEVERITY"), v: c("home.prescreen.demo.brief_5.v", "Moderate") },
      ],
      listening: c("home.prescreen.demo.listening", "listening…"),
      delivered: c("home.prescreen.demo.delivered", "→ DELIVERED TO DR. P. KAPOOR · ROOM 03 · BEFORE ARRIVAL"),
      locked: c("home.prescreen.demo.locked", "SUBMIT UNLOCKS AFTER ALL QUESTIONS"),
    },
  };
  return <Prescreen copy={copy} />;
}
