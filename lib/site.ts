/* Single source of truth for navigation, the care sequence, and footer.
   Every page reads from here so the ecosystem never contradicts itself. */

export type NavLink = {
  label: string;
  href: string;
  desc?: string;
  code?: string;
};

export type NavGroup = {
  label: string;
  href: string;
  intro?: string;
  columns: { title: string; links: NavLink[] }[];
};

export const nav: NavGroup[] = [
  {
    label: "Platform",
    href: "/platform",
    intro:
      "One platform, five interfaces. Each role sees only the surface built for the work it does.",
    columns: [
      {
        title: "Products",
        links: [
          {
            label: "ApneDoctors OS",
            href: "/platform/os",
            code: "OS",
            desc: "The hospital operating system",
          },
          {
            label: "ApneDoc",
            href: "/platform/doctor-console",
            code: "DOC",
            desc: "The clinical workstation",
          },
          {
            label: "ApneMeds",
            href: "/platform/apnemeds",
            code: "RX",
            desc: "The pharmacy counter",
          },
          {
            label: "Patient app",
            href: "/platform/patient-app",
            code: "APP",
            desc: "Identity, check-in, records",
          },
          {
            label: "ApneDoctors HQ",
            href: "/platform/hq",
            code: "HQ",
            desc: "Our internal control plane",
          },
        ],
      },
      {
        title: "Layers",
        links: [
          {
            label: "AI pre-screening",
            href: "/platform/ai",
            desc: "Context before the consultation",
          },
          {
            label: "QR check-in",
            href: "/patients/qr-check-in",
            desc: "The bridge into the hospital",
          },
          {
            label: "Architecture",
            href: "/platform/architecture",
            desc: "Multi-tenant, isolated, configurable",
          },
          {
            label: "Security",
            href: "/company/security",
            desc: "Access, isolation, auditability",
          },
        ],
      },
    ],
  },
  {
    label: "Hospitals",
    href: "/hospitals",
    intro:
      "Provision a hospital as its own tenant — its own identity, users, modules and data.",
    columns: [
      {
        title: "ApneDoctors OS",
        links: [
          { label: "Overview", href: "/hospitals" },
          { label: "Command bridge", href: "/hospitals#command-bridge" },
          { label: "Patient flow", href: "/hospitals#patient-flow" },
          { label: "Billing & revenue", href: "/hospitals#billing" },
        ],
      },
      {
        title: "Deploying",
        links: [
          { label: "Multi-tenant model", href: "/platform/architecture" },
          { label: "Onboarding", href: "/hospitals/onboarding" },
          { label: "Talk to us", href: "/company/contact" },
        ],
      },
    ],
  },
  {
    label: "Doctors",
    href: "/doctors",
    intro: "Your patients arrive prepared. The consultation starts with context.",
    columns: [
      {
        title: "ApneDoc",
        links: [
          { label: "Overview", href: "/doctors" },
          { label: "Patient queue", href: "/doctors#queue" },
          { label: "Clinical brief", href: "/platform/ai" },
          { label: "Prescriptions", href: "/doctors#prescription" },
        ],
      },
      {
        title: "Practise",
        links: [
          { label: "Join ApneDoctors", href: "/doctors/join" },
          { label: "Availability", href: "/doctors#availability" },
        ],
      },
    ],
  },
  {
    label: "Patients",
    href: "/patients",
    intro: "Your health identity is yours. It reaches a hospital when you scan.",
    columns: [
      {
        title: "How it works",
        links: [
          { label: "Overview", href: "/patients" },
          { label: "Scan to check in", href: "/patients/qr-check-in" },
          { label: "AI pre-screening", href: "/platform/ai" },
          { label: "Live queue", href: "/patients#queue" },
        ],
      },
      {
        title: "Your record",
        links: [
          { label: "Health records", href: "/patients#records" },
          { label: "Privacy", href: "/company/security#patient-data" },
        ],
      },
    ],
  },
  {
    label: "Pharmacy",
    href: "/pharmacy",
    intro: "Prescriptions arrive verified, priced and ready to pull.",
    columns: [
      {
        title: "ApneMeds",
        links: [
          { label: "Overview", href: "/pharmacy" },
          { label: "Prescription intake", href: "/pharmacy#intake" },
          { label: "Inventory", href: "/pharmacy#inventory" },
          { label: "Dispensing & billing", href: "/pharmacy#dispensing" },
        ],
      },
      {
        title: "Connect",
        links: [{ label: "Connect your pharmacy", href: "/company/contact" }],
      },
    ],
  },
  {
    label: "Company",
    href: "/company/about",
    intro: "Building the connected operating layer for Indian healthcare.",
    columns: [
      {
        title: "ApneDoctors",
        links: [
          { label: "About", href: "/company/about" },
          { label: "Team", href: "/company/team" },
          { label: "Security", href: "/company/security" },
          { label: "Careers", href: "/company/careers" },
          { label: "Contact", href: "/company/contact" },
        ],
      },
    ],
  },
];

/* The care sequence. This is the spine of the homepage and the order in which
   every product section is introduced. Order carries meaning here — it is the
   actual path a patient travels. */
export type CareStep = {
  id: string;
  node: string;
  actor: "PATIENT" | "HOSPITAL" | "DOCTOR" | "PHARMACY" | "PLATFORM";
};

export const careSequence: CareStep[] = [
  { id: "identity", node: "IDENTITY", actor: "PATIENT" },
  { id: "check-in", node: "CHECK-IN", actor: "HOSPITAL" },
  { id: "prescreen", node: "PRE-SCREENING", actor: "PLATFORM" },
  { id: "queue", node: "QUEUE", actor: "HOSPITAL" },
  { id: "consult", node: "CONSULTATION", actor: "DOCTOR" },
  { id: "prescription", node: "PRESCRIPTION", actor: "DOCTOR" },
  { id: "dispense", node: "DISPENSING", actor: "PHARMACY" },
  { id: "billing", node: "BILLING", actor: "HOSPITAL" },
  { id: "record", node: "RECORD", actor: "PATIENT" },
];

export const accessRoutes = [
  {
    role: "Patient",
    product: "ApneDoctors",
    href: "/access/patient",
    detail: "Mobile number + OTP",
    code: "APP",
  },
  {
    role: "Doctor",
    product: "ApneDoc",
    href: "/access/doctor",
    detail: "Registered mobile or email + key",
    code: "DOC",
  },
  {
    role: "Hospital",
    product: "ApneDoctors OS",
    href: "/access/hospital",
    detail: "Hospital identifier + access key",
    code: "OS",
  },
  {
    role: "Pharmacy",
    product: "ApneMeds",
    href: "/access/pharmacy",
    detail: "Licence number + access key",
    code: "RX",
  },
];

export const footerColumns = [
  {
    title: "Platform",
    links: [
      { label: "Overview", href: "/platform" },
      { label: "ApneDoctors OS", href: "/platform/os" },
      { label: "ApneDoc", href: "/platform/doctor-console" },
      { label: "ApneMeds", href: "/platform/apnemeds" },
      { label: "Patient app", href: "/platform/patient-app" },
      { label: "ApneDoctors HQ", href: "/platform/hq" },
      { label: "AI pre-screening", href: "/platform/ai" },
      { label: "Architecture", href: "/platform/architecture" },
    ],
  },
  {
    title: "Solutions",
    links: [
      { label: "For hospitals", href: "/hospitals" },
      { label: "For doctors", href: "/doctors" },
      { label: "For patients", href: "/patients" },
      { label: "For pharmacies", href: "/pharmacy" },
      { label: "Onboarding", href: "/hospitals/onboarding" },
      { label: "QR check-in", href: "/patients/qr-check-in" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "/company/about" },
      { label: "Team", href: "/company/team" },
      { label: "Security", href: "/company/security" },
      { label: "Careers", href: "/company/careers" },
      { label: "Contact sales", href: "/company/contact" },
      { label: "Support", href: "/company/contact#support" },
    ],
  },
  {
    title: "Access",
    links: [
      { label: "Patient sign in", href: "/access/patient" },
      { label: "Doctor sign in", href: "/access/doctor" },
      { label: "Hospital sign in", href: "/access/hospital" },
      { label: "Pharmacy sign in", href: "/access/pharmacy" },
      { label: "All access routes", href: "/access" },
    ],
  },
];
