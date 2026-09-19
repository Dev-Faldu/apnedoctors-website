import { c } from "@/lib/content";
import { Provisioning, type ProvisioningCopy } from "./Provisioning";

/* Server wrapper: resolves every provisioning string and renders the client
   component (which owns the editable hospital-name manifest). */
export function ProvisioningSection() {
  const copy: ProvisioningCopy = {
    eyebrow: c("home.provisioning.eyebrow", "WHAT HAPPENS WHEN A HOSPITAL SIGNS"),
    title: c("home.provisioning.title", "You don’t buy software."),
    titleDrop: c("home.provisioning.title_drop", "You get your hospital."),
    lead: c(
      "home.provisioning.lead",
      "Your own isolated workspace, your doctors, your QR code, your data. Configured by our team and running your floor within 24 hours — no servers, no implementation fee, no man-day charges.",
      { type: "rich" },
    ),
    line: c("home.provisioning.line", "LIVE IN 24 HOURS · NO IMPLEMENTATION FEE · BROWSER ONLY"),
    workspaceLabel: c("home.provisioning.workspace_label", "YOUR WORKSPACE · T+0"),
    ready: c("home.provisioning.ready", "Ready"),
    hospitalLabel: c("home.provisioning.hospital_label", "HOSPITAL NAME"),
    cityLabel: c("home.provisioning.city_label", "CITY"),
    edit: c("home.provisioning.edit", "EDIT"),
    hospitalName: c("home.provisioning.demo.hospital_name", "City Hospital"),
    city: c("home.provisioning.demo.city", "Rajkot"),
    illustration: c("home.provisioning.illustration", "ILLUSTRATION · NOT A LIVE CODE"),
    phases: [
      { t: c("home.provisioning.phase_1.t", "T+0"), k: c("home.provisioning.phase_1.k", "Tenant provisioned") },
      { t: c("home.provisioning.phase_2.t", "T+4"), k: c("home.provisioning.phase_2.k", "Configured") },
      { t: c("home.provisioning.phase_3.t", "T+8"), k: c("home.provisioning.phase_3.k", "Staff trained") },
      { t: c("home.provisioning.phase_4.t", "LIVE"), k: c("home.provisioning.phase_4.k", "First patient") },
    ],
    chips: [
      c("home.provisioning.chip_1", "ApneOS"),
      c("home.provisioning.chip_2", "ApneDoc"),
      c("home.provisioning.chip_3", "ApneMeds"),
      c("home.provisioning.chip_4", "Patient App"),
    ],
    rows: {
      hospital: c("home.provisioning.rows.hospital", "HOSPITAL"),
      tenant: c("home.provisioning.rows.tenant", "TENANT"),
      admin: c("home.provisioning.rows.admin", "ADMIN LOGIN"),
      adminValue: c("home.provisioning.rows.admin_value", "issued"),
      isolation: c("home.provisioning.rows.isolation", "ISOLATION"),
      isolationValue: c("home.provisioning.rows.isolation_value", "row-level, India-resident"),
    },
  };
  return <Provisioning copy={copy} />;
}
