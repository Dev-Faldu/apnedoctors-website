import { section } from "@/lib/content";
import { HeroSection } from "@/components/home/HeroSection";
import { PartnersSection } from "@/components/home/PartnersSection";
import { Proof } from "@/components/home/Proof";
import { QRCheckInSection } from "@/components/home/QRCheckInSection";
import { QueueSection } from "@/components/home/QueueSection";
import { DoctorConsole } from "@/components/home/DoctorConsole";
import { Pharmacy } from "@/components/home/Pharmacy";
import { CareFlowSection } from "@/components/home/CareFlowSection";
import { PrescreenSection } from "@/components/home/PrescreenSection";
import { ProvisioningSection } from "@/components/home/ProvisioningSection";
import { Architecture } from "@/components/home/Architecture";
import { Trust } from "@/components/home/Trust";
import { Closing } from "@/components/home/Closing";

/* Comprehension, then ownership, then safety.

   What it is -> proof it is real -> the four surfaces in motion -> the visit
   they share -> the intelligence inside it -> how a hospital gets it -> why
   it is safe -> the ask.

   Provisioning sits at 7, not at the top: "you don't buy software" is a
   closing argument that only lands once the reader knows what ApneDoctors is.
   It ends on ISOLATION / row-level, India-resident, which hands directly into
   the sealed-vaults chapter below; nothing may be inserted between them.

   Every string on this page goes through the content layer. The client
   components (Hero, Partners, QRCheckIn, Queue, CareFlow, Prescreen,
   Provisioning) cannot import it, so each is mounted through a `*Section`
   server wrapper that resolves its copy with c() and passes it down as props.
   The server components call c() directly. Every section except the hero can
   be switched off from the admin (a page without a hero is a broken page).

   Unmounted from this page but kept in the repo, and still live on their own
   /platform routes: Roles, HospitalOS, ControlPlane. */
export default function HomePage() {
  return (
    <>
      <HeroSection />
      {section("home.partners") && <PartnersSection />}
      {section("home.proof") && <Proof />}

      {/* 4 - the four surfaces, wired */}
      {section("home.qr") && <QRCheckInSection />}
      {section("home.queue") && <QueueSection />}
      {section("home.doctor") && <DoctorConsole />}
      {section("home.pharmacy") && <Pharmacy />}

      {section("home.careflow") && <CareFlowSection />}
      {section("home.prescreen") && <PrescreenSection />}
      {section("home.provisioning") && <ProvisioningSection />}

      {/* 8 - sealed vaults, then the patient's key */}
      {section("home.architecture") && <Architecture />}
      {section("home.trust") && <Trust />}

      {section("home.closing") && <Closing />}
    </>
  );
}
