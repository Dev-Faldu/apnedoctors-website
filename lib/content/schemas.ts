import { z } from "zod";

const id = z.string().min(1);

export const Partner = z.object({
  id,
  name: z.string().min(1),
  logo: z.string().min(1),
  /** height the visible mark should render at, in px */
  mark: z.number().positive(),
  /* optical sizing: fraction of the row height the mark occupies, and its aspect */
  fracH: z.number().min(0.2).max(1),
  aspect: z.number().positive(),
});
export const Person = z.object({
  id,
  name: z.string().min(1),
  role: z.string().min(1),
  monogram: z.string().min(1).max(3),
  portrait: z.string().optional(),
  focus: z.array(z.string()),
});
export const ProofStat = z.object({ id, value: z.string().min(1), label: z.string().min(1), detail: z.string() });
export const CareStep = z.object({ id, node: z.string().min(1), actor: z.string().min(1) });
export const NavLink = z.object({ id, label: z.string(), href: z.string(), desc: z.string().optional(), code: z.string().optional() });
export const NavGroup = z.object({
  id, label: z.string(), href: z.string(), intro: z.string().optional(),
  columns: z.array(z.object({ title: z.string(), links: z.array(NavLink) })),
});
export const FooterColumn = z.object({ id, title: z.string(), links: z.array(z.object({ label: z.string(), href: z.string() })) });
/* AccessRoute mirrors the fields lib/site.ts has always used (role, product,
   href, detail, code) — not the illustrative name/who/line shape sketched in
   the task brief, so components/Nav.tsx, app/access/page.tsx and
   components/home/Closing.tsx keep compiling unchanged. */
export const AccessRoute = z.object({ id, code: z.string().min(1), role: z.string().min(1), product: z.string().min(1), href: z.string().min(1), detail: z.string().min(1) });
/* CareerArea replaces the brief's CareerRole: app/company/careers/page.tsx has
   no roles list, only an `areas` array of (code, k, v). */
export const CareerArea = z.object({ id, title: z.string().min(1), summary: z.string(), open: z.boolean() });
/* LegalRow replaces the brief's LegalDoc: the legal pages are structured
   k/v rows grouped under a document, not markdown bodies. */
export const LegalRow = z.object({ id, doc: z.enum(["privacy", "terms"]), group: z.string().min(1), k: z.string().min(1), v: z.string().min(1) });

export type Partner = z.infer<typeof Partner>;
export type Person = z.infer<typeof Person>;
export type ProofStat = z.infer<typeof ProofStat>;
export type CareStep = z.infer<typeof CareStep>;
export type NavGroup = z.infer<typeof NavGroup>;
export type NavLink = z.infer<typeof NavLink>;
export type FooterColumn = z.infer<typeof FooterColumn>;
export type AccessRoute = z.infer<typeof AccessRoute>;
export type CareerArea = z.infer<typeof CareerArea>;
export type LegalRow = z.infer<typeof LegalRow>;

/* ---- partners — components/home/Partners.tsx lines 31-36 ---- */
export const partnersDefault: Partner[] = [
  { id: "elystra-ai", name: "Elystra AI", logo: "/partners/elystra-ai.png", mark: 36, fracH: 0.368, aspect: 3.51 },
  { id: "sutra-gala", name: "Sutra Gala", logo: "/partners/sutra-gala.png", mark: 54, fracH: 0.93, aspect: 1.0 },
  { id: "learn-fluent", name: "Learn Fluent", logo: "/partners/learn-fluent.png", mark: 36, fracH: 0.371, aspect: 3.52 },
  { id: "speedwell-hospital", name: "Speedwell Hospital", logo: "/partners/speedwell-hospital.png", mark: 50, fracH: 0.645, aspect: 1.54 },
];

/* ---- team — app/company/team/page.tsx `people` ---- */
export const teamDefault: Person[] = [
  {
    id: "dev-faldu",
    name: "Dev Faldu",
    role: "FOUNDER & CEO",
    monogram: "DF",
    portrait: "/team/dev-faldu.jpg",
    focus: ["Product", "Technology", "Operations", "Partnerships"],
  },
  {
    id: "shiksha-shree",
    name: "Shiksha Shree",
    role: "CO-FOUNDER",
    monogram: "SS",
    portrait: "/team/shiksha-shree.jpg",
    focus: ["Finance", "Unit economics", "Revenue operations", "Compliance", "Patient experience"],
  },
];

/* ---- proof — components/home/Proof.tsx `proof` (v,k,d -> value,label,detail) ---- */
export const proofDefault: ProofStat[] = [
  { id: "arpan", value: "Arpan Hospital", label: "LIVE DEPLOYMENT", detail: "Rajkot, Gujarat" },
  { id: "screened", value: "65+", label: "PATIENTS SCREENED", detail: "Validated pilot, every AI output clinician-verified" },
  { id: "patent", value: "Patent filed", label: "INDIA · 2025", detail: "Conservative-automation intake and decision support" },
  { id: "udyam", value: "Udyam", label: "REGISTERED", detail: "UDYAM-GJ-20-0274090" },
];

/* ---- care sequence — lib/site.ts `careSequence` (ids already present, kept) ---- */
export const careSequenceDefault: CareStep[] = [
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

/* ---- nav — lib/site.ts `nav` ---- */
export const navDefault: NavGroup[] = [
  {
    id: "platform",
    label: "Platform",
    href: "/platform",
    intro:
      "One platform, five interfaces. Each role sees only the surface built for the work it does.",
    columns: [
      {
        title: "Products",
        links: [
          { id: "platform-os", label: "ApneDoctors OS", href: "/platform/os", code: "OS", desc: "The hospital operating system" },
          { id: "platform-doctor-console", label: "ApneDoc", href: "/platform/doctor-console", code: "DOC", desc: "The clinical workstation" },
          { id: "platform-apnemeds", label: "ApneMeds", href: "/platform/apnemeds", code: "RX", desc: "The pharmacy counter" },
          { id: "platform-patient-app", label: "Patient app", href: "/platform/patient-app", code: "APP", desc: "Identity, check-in, records" },
          { id: "platform-hq", label: "ApneDoctors HQ", href: "/platform/hq", code: "HQ", desc: "Our internal control plane" },
        ],
      },
      {
        title: "Layers",
        links: [
          { id: "platform-ai", label: "AI pre-screening", href: "/platform/ai", desc: "Context before the consultation" },
          { id: "patients-qr-check-in", label: "QR check-in", href: "/patients/qr-check-in", desc: "The bridge into the hospital" },
          { id: "platform-architecture", label: "Architecture", href: "/platform/architecture", desc: "Multi-tenant, isolated, configurable" },
          { id: "company-security", label: "Security", href: "/company/security", desc: "Access, isolation, auditability" },
        ],
      },
    ],
  },
  {
    id: "hospitals",
    label: "Hospitals",
    href: "/hospitals",
    intro:
      "Provision a hospital as its own tenant — its own identity, users, modules and data.",
    columns: [
      {
        title: "ApneDoctors OS",
        links: [
          { id: "hospitals", label: "Overview", href: "/hospitals" },
          { id: "hospitals-command-bridge", label: "Command bridge", href: "/hospitals#command-bridge" },
          { id: "hospitals-patient-flow", label: "Patient flow", href: "/hospitals#patient-flow" },
          { id: "hospitals-billing", label: "Billing & revenue", href: "/hospitals#billing" },
        ],
      },
      {
        title: "Deploying",
        links: [
          { id: "platform-architecture-deploying", label: "Multi-tenant model", href: "/platform/architecture" },
          { id: "hospitals-onboarding", label: "Onboarding", href: "/hospitals/onboarding" },
          { id: "company-contact-hospitals", label: "Talk to us", href: "/company/contact" },
        ],
      },
    ],
  },
  {
    id: "doctors",
    label: "Doctors",
    href: "/doctors",
    intro: "Your patients arrive prepared. The consultation starts with context.",
    columns: [
      {
        title: "ApneDoc",
        links: [
          { id: "doctors", label: "Overview", href: "/doctors" },
          { id: "doctors-queue", label: "Patient queue", href: "/doctors#queue" },
          { id: "platform-ai-doctors", label: "Clinical brief", href: "/platform/ai" },
          { id: "doctors-prescription", label: "Prescriptions", href: "/doctors#prescription" },
        ],
      },
      {
        title: "Practise",
        links: [
          { id: "doctors-join", label: "Join ApneDoctors", href: "/doctors/join" },
          { id: "doctors-availability", label: "Availability", href: "/doctors#availability" },
        ],
      },
    ],
  },
  {
    id: "patients",
    label: "Patients",
    href: "/patients",
    intro: "Your health identity is yours. It reaches a hospital when you scan.",
    columns: [
      {
        title: "How it works",
        links: [
          { id: "patients", label: "Overview", href: "/patients" },
          { id: "patients-qr-check-in-how", label: "Scan to check in", href: "/patients/qr-check-in" },
          { id: "platform-ai-patients", label: "AI pre-screening", href: "/platform/ai" },
          { id: "patients-queue", label: "Live queue", href: "/patients#queue" },
        ],
      },
      {
        title: "Your record",
        links: [
          { id: "patients-records", label: "Health records", href: "/patients#records" },
          { id: "company-security-patient-data", label: "Privacy", href: "/company/security#patient-data" },
        ],
      },
    ],
  },
  {
    id: "pharmacy",
    label: "Pharmacy",
    href: "/pharmacy",
    intro: "Prescriptions arrive verified, priced and ready to pull.",
    columns: [
      {
        title: "ApneMeds",
        links: [
          { id: "pharmacy", label: "Overview", href: "/pharmacy" },
          { id: "pharmacy-intake", label: "Prescription intake", href: "/pharmacy#intake" },
          { id: "pharmacy-inventory", label: "Inventory", href: "/pharmacy#inventory" },
          { id: "pharmacy-dispensing", label: "Dispensing & billing", href: "/pharmacy#dispensing" },
        ],
      },
      {
        title: "Connect",
        links: [{ id: "company-contact-pharmacy", label: "Connect your pharmacy", href: "/company/contact" }],
      },
    ],
  },
  {
    id: "company",
    label: "Company",
    href: "/company/about",
    intro: "Building the connected operating layer for Indian healthcare.",
    columns: [
      {
        title: "ApneDoctors",
        links: [
          { id: "company-about", label: "About", href: "/company/about" },
          { id: "company-team", label: "Team", href: "/company/team" },
          { id: "company-security-company", label: "Security", href: "/company/security" },
          { id: "company-careers", label: "Careers", href: "/company/careers" },
          { id: "company-contact-company", label: "Contact", href: "/company/contact" },
        ],
      },
    ],
  },
];

/* ---- access routes — lib/site.ts `accessRoutes` ---- */
export const accessRoutesDefault: AccessRoute[] = [
  { id: "patient", role: "Patient", product: "ApneDoctors", href: "/access/patient", detail: "Mobile number + OTP", code: "APP" },
  { id: "doctor", role: "Doctor", product: "ApneDoc", href: "/access/doctor", detail: "Registered mobile or email + key", code: "DOC" },
  { id: "hospital", role: "Hospital", product: "ApneDoctors OS", href: "/access/hospital", detail: "Hospital identifier + access key", code: "OS" },
  { id: "pharmacy", role: "Pharmacy", product: "ApneMeds", href: "/access/pharmacy", detail: "Licence number + access key", code: "RX" },
];

/* ---- footer columns — lib/site.ts `footerColumns` ---- */
export const footerColumnsDefault: FooterColumn[] = [
  {
    id: "platform",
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
    id: "solutions",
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
    id: "company",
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
    id: "access",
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

/* ---- careers — app/company/careers/page.tsx `areas` (k,v -> title,summary) ---- */
export const careersDefault: CareerArea[] = [
  { id: "product-engineering", title: "Product engineering", summary: "The platform, the tenant model and the surfaces each role works in. Correctness matters more than velocity here.", open: true },
  { id: "clinical-product", title: "Clinical product", summary: "People who have worked inside hospitals and can tell us when a workflow only looks right on a slide.", open: true },
  { id: "applied-ai", title: "Applied AI", summary: "Intake, structuring and clinical summarisation — with the discipline to keep it on the preparation side of the line.", open: true },
  { id: "implementation", title: "Implementation", summary: "Walking hospital floors, scoping environments and getting a building live without disrupting the shift.", open: true },
  { id: "design", title: "Design", summary: "Interfaces that hold up at 2am on a busy floor, not just in a portfolio.", open: true },
  { id: "security-infrastructure", title: "Security & infrastructure", summary: "Isolation, access, auditability and availability for systems hospitals depend on.", open: true },
];

/* ---- legal — app/legal/privacy/page.tsx `site` + `product`, app/legal/terms/page.tsx `terms` ---- */
export const legalDefault: LegalRow[] = [
  { id: "privacy-site-1", doc: "privacy", group: "site", k: "This website", v: "An enquiry form sends what you type to ApneDoctors, where it is stored so the team can read it and reply. Enquiries are held in a managed Postgres database hosted in the United States (AWS US East). Only ApneDoctors administrators can reach them, signing in with a password and a second factor, and every administrative action on an enquiry is recorded with who did it and when. Nothing else you do on this site is stored, and no third-party analytics or advertising trackers are loaded." },
  { id: "privacy-site-2", doc: "privacy", group: "site", k: "Analytics", v: "No third-party analytics or advertising trackers are loaded by this site." },
  { id: "privacy-site-3", doc: "privacy", group: "site", k: "Service worker", v: "Pages you have opened are cached in your own browser so the site works offline. That cache is on your device and is not readable by us." },
  { id: "privacy-site-4", doc: "privacy", group: "site", k: "Email you send us", v: "If you write to us, we hold that correspondence in order to reply to it and to run the conversation it starts." },
  { id: "privacy-product-1", doc: "privacy", group: "product", k: "Health identity belongs to the patient", v: "A patient's profile is held by the patient rather than stored as one hospital's copy of them." },
  { id: "privacy-product-2", doc: "privacy", group: "product", k: "Sharing is an action, not a default", v: "A hospital receives what a visit requires when the patient scans that hospital's code. A different hospital means a different scan." },
  { id: "privacy-product-3", doc: "privacy", group: "product", k: "Tenant isolation", v: "A hospital's operational data is scoped to that hospital's environment and does not reach across to another." },
  { id: "privacy-product-4", doc: "privacy", group: "product", k: "We do not sell health data", v: "ApneDoctors does not sell, broker or monetise patient health data. The business is the platform hospitals run on." },
  { id: "privacy-product-5", doc: "privacy", group: "product", k: "Access is recorded", v: "Administrative and clinical actions are recorded with the actor and the time, inside the tenant they happened in." },
  { id: "terms-terms-1", doc: "terms", group: "terms", k: "What this site is", v: "Marketing and product information for ApneDoctors. It is not the product, and signing in here does not currently reach an ApneDoctors environment." },
  { id: "terms-terms-2", doc: "terms", group: "terms", k: "Interface values", v: "Every figure shown inside a product screenshot on this site — hospitals, doctors, patients, revenue, uptime — is illustrative demo data, not a company metric or a customer's result." },
  { id: "terms-terms-3", doc: "terms", group: "terms", k: "Named examples", v: "Hospital names, hospital codes, patient names, doctors and prescriptions shown in interfaces are fictional examples used to demonstrate the product." },
  { id: "terms-terms-4", doc: "terms", group: "terms", k: "The QR illustration", v: "Codes shown on this site are graphics, not working hospital codes. Scanning one will not check anyone in anywhere." },
  { id: "terms-terms-5", doc: "terms", group: "terms", k: "Clinical scope", v: "ApneDoctors AI prepares clinical context for a clinician. It is not a diagnostic device, does not provide medical advice to patients, and nothing on this site should be treated as medical advice." },
  { id: "terms-terms-6", doc: "terms", group: "terms", k: "Service commitments", v: "Availability, support and commercial terms are set in the agreement with a hospital, not by this website." },
];

export type CollectionName = "partners" | "team" | "proof" | "careSequence" | "nav" | "footerColumns" | "accessRoutes" | "careers" | "legal";

export const COLLECTIONS = {
  partners: { label: "Partners", schema: z.array(Partner), defaults: partnersDefault, itemLabel: (i: Partner) => i.name },
  team: { label: "Team", schema: z.array(Person), defaults: teamDefault, itemLabel: (i: Person) => i.name },
  proof: { label: "Proof stats", schema: z.array(ProofStat), defaults: proofDefault, itemLabel: (i: ProofStat) => i.value },
  /* `.min(1)`: components/home/CareFlow.tsx indexes this collection
     positionally (`careSequence[i]`, `% careSequence.length`), so an empty
     array is not a degraded home page — it is a broken build. Rejecting it
     here is what makes CollectionEditor refuse the save and what makes
     `collection()` fall back to the defaults if an empty list ever reaches a
     build anyway. Every other collection is only ever `.map`ped, so an empty
     one renders nothing and stays valid. */
  careSequence: { label: "Care sequence", schema: z.array(CareStep).min(1, "The care sequence must keep at least one step — the home page renders it positionally."), defaults: careSequenceDefault, itemLabel: (i: CareStep) => i.node },
  nav: { label: "Navigation", schema: z.array(NavGroup), defaults: navDefault, itemLabel: (i: NavGroup) => i.label },
  footerColumns: { label: "Footer columns", schema: z.array(FooterColumn), defaults: footerColumnsDefault, itemLabel: (i: FooterColumn) => i.title },
  accessRoutes: { label: "Access routes", schema: z.array(AccessRoute), defaults: accessRoutesDefault, itemLabel: (i: AccessRoute) => i.role },
  careers: { label: "Careers", schema: z.array(CareerArea), defaults: careersDefault, itemLabel: (i: CareerArea) => i.title },
  legal: { label: "Legal documents", schema: z.array(LegalRow), defaults: legalDefault, itemLabel: (i: LegalRow) => i.k },
} as const;

export const RedirectSchema = z.object({ source: z.string(), destination: z.string(), permanent: z.boolean() });
export type Redirect = z.infer<typeof RedirectSchema>;

export const SettingsSchema = z.object({
  announcement: z.object({ on: z.boolean(), text: z.string(), href: z.string().optional() }).optional(),
  redirects: z.array(RedirectSchema).optional(),
  /* Extra Disallow paths, appended to the committed defaults by app/robots.ts. */
  robots: z.object({ disallow: z.array(z.string()) }).optional(),
  /* Kept only so a `settings.seo` row saved by an earlier build still parses
     and still shows up in the Publish diff. Nothing on the site reads it: the
     global title, description and share image come from the `global.seo.*`
     content keys in app/layout.tsx, edited through Pages. The SEO module no
     longer offers a control that writes this key. */
  seo: z.object({ titleTemplate: z.string(), defaultDescription: z.string(), ogImage: z.string() }).optional(),
});

/* Returns human-readable problems; an empty array means the list is valid.

   Traces each redirect's full hop chain (source -> its destination -> the
   next redirect's destination -> ...) rather than just one hop, so a cycle
   reports the whole path back to the start. Once a cycle is reported, every
   source on that cycle is marked so the same loop is not reported again from
   each of its other members.

   `committed` is the redirect list already in vercel.json, which
   scripts/vercel-config.mjs always keeps ahead of the drafts. Hops are traced
   through both lists so a draft that loops *via* a committed redirect is
   caught; only the draft rows are reported on, because a committed row is not
   something this UI can fix. Committed entries win on a duplicate source,
   matching what the build script does. Defaults to empty so a caller that
   only has the draft list keeps its old behaviour. */
export function validateRedirects(list: Redirect[], committed: Redirect[] = []): string[] {
  const problems: string[] = [];
  const bySource = new Map([...list, ...committed].map((r) => [r.source.replace(/\/$/, ""), r]));
  const reported = new Set<string>();
  for (const r of list) {
    if (!r.source.startsWith("/")) { problems.push(`source "${r.source}" must start with /`); continue; }
    const key = r.source.replace(/\/$/, "");
    if (reported.has(key)) continue;
    const seen = [r.source, r.destination];
    let next = bySource.get(r.destination.replace(/\/$/, ""));
    while (next) {
      if (next.destination.replace(/\/$/, "") === key) {
        seen.push(next.destination);
        problems.push(`${seen.join(" -> ")} loops`);
        for (const s of seen) reported.add(s.replace(/\/$/, ""));
        break;
      }
      if (seen.length > 10) { problems.push(`${r.source} chains more than 10 redirects`); break; }
      seen.push(next.destination);
      next = bySource.get(next.destination.replace(/\/$/, ""));
    }
  }
  return problems;
}
