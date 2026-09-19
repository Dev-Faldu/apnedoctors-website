import { c } from "@/lib/content";
import { Queue, type QueueCopy } from "./Queue";

/* Server wrapper: resolves every live-queue string (including the demo
   phone values) and renders the client component. */
export function QueueSection() {
  const copy: QueueCopy = {
    eyebrow: c("home.queue.eyebrow", "NODE 04 · QUEUE"),
    title: c("home.queue.title", "Waiting is the part"),
    titleDrop: c("home.queue.title_drop", "nobody designed."),
    lead: c(
      "home.queue.lead",
      "A waiting room tells a patient nothing. The live queue answers the three questions people actually have — how many are ahead of me, how long is this going to take, and has anything happened yet — and it updates itself as the floor moves.",
      { type: "rich" },
    ),
    answers: [
      { k: c("home.queue.answer_1.k", "Where am I"), v: c("home.queue.answer_1.v", "Position and estimated wait, recalculated live") },
      { k: c("home.queue.answer_2.k", "What has happened"), v: c("home.queue.answer_2.v", "Every step stamped, in the patient's own timeline") },
      { k: c("home.queue.answer_3.k", "What is next"), v: c("home.queue.answer_3.v", "The next event named before it happens") },
    ],
    demo: {
      frameLabel: c("home.queue.demo.frame_label", "PATIENT · LIVE QUEUE"),
      queueLabel: c("home.queue.demo.queue_label", "LIVE QUEUE"),
      live: c("home.queue.demo.live", "Live"),
      inQueue: c("home.queue.demo.in_queue", "IN QUEUE"),
      estimatedWait: c("home.queue.demo.estimated_wait", "ESTIMATED WAIT"),
      timeline: [
        { k: c("home.queue.demo.step_1", "Booking confirmed"), t: c("home.queue.demo.step_1_time", "9:32 AM"), state: "done" },
        { k: c("home.queue.demo.step_2", "AI pre-screening complete"), t: c("home.queue.demo.step_2_time", "9:38 AM"), state: "done" },
        { k: c("home.queue.demo.step_3", "Waiting for doctor"), t: c("home.queue.demo.step_3_time", "now"), state: "active" },
        { k: c("home.queue.demo.step_4", "Consultation starts"), t: c("home.queue.demo.step_4_time", "—"), state: "idle" },
        { k: c("home.queue.demo.step_5", "Prescription ready"), t: c("home.queue.demo.step_5_time", "—"), state: "idle" },
      ],
      doctorInitials: c("home.queue.demo.doctor_initials", "PK"),
      doctor: c("home.queue.demo.doctor", "Dr. Priya Kapoor"),
      doctorMeta: c("home.queue.demo.doctor_meta", "CARDIOLOGY · ROOM 03"),
      rating: c("home.queue.demo.rating", "4.9"),
    },
  };
  return <Queue copy={copy} />;
}
