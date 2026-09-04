import { TenantHero } from "@/components/home/TenantHero";
import { Proof } from "@/components/home/Proof";
import { Partners } from "@/components/home/Partners";
import { CareFlow } from "@/components/home/CareFlow";
import { Roles } from "@/components/home/Roles";
import { QRCheckIn } from "@/components/home/QRCheckIn";
import { Prescreen } from "@/components/home/Prescreen";
import { Queue } from "@/components/home/Queue";
import { DoctorConsole } from "@/components/home/DoctorConsole";
import { Pharmacy } from "@/components/home/Pharmacy";
import { HospitalOS } from "@/components/home/HospitalOS";
import { ControlPlane } from "@/components/home/ControlPlane";
import { Architecture } from "@/components/home/Architecture";
import { Trust } from "@/components/home/Trust";
import { Closing } from "@/components/home/Closing";

/* The page follows the care sequence, then zooms out to the operators:
   one visit → the building → the network → the guarantees → the way in. */
export default function HomePage() {
  return (
    <>
      <TenantHero />
      <Proof />
      <Partners />
      <CareFlow />
      <Roles />
      <QRCheckIn />
      <Prescreen />
      <Queue />
      <DoctorConsole />
      <Pharmacy />
      <HospitalOS />
      <ControlPlane />
      <Architecture />
      <Trust />
      <Closing />
    </>
  );
}
