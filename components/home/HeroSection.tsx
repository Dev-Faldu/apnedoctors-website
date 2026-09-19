import { c } from "@/lib/content";
import { Hero, type HeroCopy } from "./Hero";

/* Server wrapper: resolves every hero string through the content layer and
   hands the client component an already-resolved copy object. */
export function HeroSection() {
  const copy: HeroCopy = {
    title: c("home.hero.title", "Healthcare,"),
    titleDrop: c("home.hero.title_drop", "connected."),
    lead: c(
      "home.hero.lead",
      "The operating layer beneath the visit. One record, carried from the front door to the pharmacy counter.",
      { type: "rich" },
    ),
    ctaPrimary: c("home.hero.cta_primary", "Explore the platform"),
    ctaSecondary: c("home.hero.cta_secondary", "Talk to us"),
    strip: [
      { role: c("home.hero.strip.patient", "PATIENT"), product: c("home.hero.strip.patient_product", "ApneDoctors") },
      { role: c("home.hero.strip.hospital", "HOSPITAL"), product: c("home.hero.strip.hospital_product", "ApneDoctors OS") },
      { role: c("home.hero.strip.doctor", "DOCTOR"), product: c("home.hero.strip.doctor_product", "ApneDoc") },
      { role: c("home.hero.strip.pharmacy", "PHARMACY"), product: c("home.hero.strip.pharmacy_product", "ApneMeds") },
      { role: c("home.hero.strip.network", "NETWORK"), product: c("home.hero.strip.network_product", "ApneDoctors HQ") },
    ],
  };
  return <Hero copy={copy} />;
}
