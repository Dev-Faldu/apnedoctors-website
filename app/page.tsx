import { Hero } from "@/components/home/Hero";
import { Partners } from "@/components/home/Partners";
import { Proof } from "@/components/home/Proof";
import { QRCheckIn } from "@/components/home/QRCheckIn";
import { Queue } from "@/components/home/Queue";
import { DoctorConsole } from "@/components/home/DoctorConsole";
import { Pharmacy } from "@/components/home/Pharmacy";
import { CareFlow } from "@/components/home/CareFlow";
import { Prescreen } from "@/components/home/Prescreen";
import { Provisioning } from "@/components/home/Provisioning";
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

   Unmounted from this page but kept in the repo, and still live on their own
   /platform routes: Roles, HospitalOS, ControlPlane. */
export default function HomePage() {
  return (
    <>
      <Hero />
      <Partners />
      <Proof />

      {/* 4 - the four surfaces, wired */}
      <QRCheckIn />
      <Queue />
      <DoctorConsole />
      <Pharmacy />

      <CareFlow />
      <Prescreen />
      <Provisioning />

      {/* 8 - sealed vaults, then the patient's key */}
      <Architecture />
      <Trust />

      <Closing />
    </>
  );
}
