# ApneDoctors — Master Specification & Prompt

`APNEDOC-SPEC-001 · v1.0 · Rajkot, Gujarat, India · Confidential`

> **Instruction to whoever receives this — human or model:**
> Treat this as the complete and authoritative brief for ApneDoctors. Do not
> invent facts, metrics, customers, partners or certifications that do not
> appear here. Where something is not specified, say so and ask rather than
> filling the gap. Build to §17 for anything visual and obey §19 for anything
> stated publicly. Parts 05, 13, 14 and 20 are internal and must never appear
> on a public surface.

---

## 01 · What ApneDoctors is

**ApneDoctors is healthcare infrastructure.** One multi-tenant platform beneath
the hospital visit, connecting the patient, the hospital, the clinician and the
pharmacy so they all work from a single record.

It is **not** a doctor-booking marketplace, a telemedicine app, a chatbot, or
hospital software with AI bolted on. Those are components; none is the thing.

- **Line:** *Healthcare, connected.*
- **Support:** *The operating layer beneath the visit — one record, carried from the front door to the pharmacy counter.*
- **Market:** India first, Rajkot first. Designed for how Indian hospitals actually run — walk-ins outnumbering appointments, mixed paper/digital records, multilingual patients, an in-building pharmacy counter.

| Audience | Surface | What they get |
|---|---|---|
| Patients | ApneDoctors | One health identity, check-in without a clipboard, an honest wait time, a record that follows them |
| Doctors | ApneDoc | A queue built from who actually arrived, and a patient already understood |
| Hospitals | ApneDoctors OS | A configured environment where the whole floor runs on one record |
| Pharmacies | ApneMeds | Prescriptions that arrive verified, priced and stock-checked |
| ApneDoctors | ApneDoctors HQ | The control plane that provisions and operates the network |

---

## 02 · The problem

**The gaps are between the systems.** Almost nothing fails inside a department;
it fails in the space between two of them, where information is re-entered by a
person.

1. A patient's history restarts at every front desk, so it is collected again, badly, under time pressure.
2. Nobody can see the floor — queue length, utilisation and patient location live in people's heads.
3. Revenue leaks between steps; a dispensed item that never reached the bill is a handoff problem, not a billing problem.
4. Generic hospital software assumes a hospital shape. A real hospital has departments, rules and habits it has never heard of.

**Thesis:** a visit is one continuous thing to the patient and six unrelated
events to the software. ApneDoctors makes the visit the unit of record.

---

## 03 · The ecosystem

```
                      APNEDOCTORS HQ            (internal control plane)
                             │
              ┌──────────────┴──────────────┐
              │   APNEDOCTORS PLATFORM      │   tenancy · RBAC · modules · AI · audit
              └──────────────┬──────────────┘
          ┌──────────────────┼──────────────────┐
    HOSPITAL A          HOSPITAL B          HOSPITAL C     (isolated tenants)
    OS · DOC · RX       OS · DOC · RX       OS · DOC · RX
          └──────────────────┼──────────────────┘
              PATIENT — holds the record across all of them
```

**The critical relationship:** hospitals are isolated from each other; the
patient is not isolated from themselves. A hospital's operational data never
crosses a tenant boundary. The patient's clinical record travels with the
patient, by consent (§12).

---

## 04 · The care sequence — nine handoffs

| # | Node | Actor | What happens |
|---|---|---|---|
| 01 | Identity | Patient | A health profile the patient holds — private until shared |
| 02 | Check-in | Hospital | One QR scan sets the tenant and opens the visit |
| 03 | Pre-screening | Platform | Intake in the patient's words becomes a structured brief |
| 04 | Queue | Hospital | A position and an honest wait time, recalculated live |
| 05 | Consultation | Doctor | The clinician opens a patient already understood |
| 06 | Prescription | Doctor | Signed once, released to patient and counter simultaneously |
| 07 | Dispensing | Pharmacy | Verified, stock resolved, every hand-over logged |
| 08 | Billing | Hospital | Charges settle against the visit that produced them |
| 09 | Record | Patient | The visit is written back to a record the patient keeps |

**Rule:** every product surface must answer what happens here, what came before,
and what comes after. No feature is ever shown in isolation from the sequence.

---

## 05 · ApneDoctors HQ *(internal)*

The control plane. Ours, not the hospital's. **No public sign-in exists.**
An operations surface for provisioning, configuration and platform health —
deliberately *not* a window onto clinical records.

Surfaces: hospital network · provisioning · organisations · subscriptions &
billing · platform health · security (scoped, time-bound internal grants) ·
audit log · support.

**Provisioning:** requirements captured → modules selected → tenant created →
configuration → roles & permissions → credentials issued → training by surface →
pilot on one department → go-live.

---

## 06 · ApneDoctors OS

*"The hospital, running itself."* The core B2B product: one environment where
the patient who checked in at the door is the same record the doctor opens, the
counter dispenses against, and finance bills.

**Modules:** Reception · Queue · Doctors · ApneMeds · Billing · Wards & theatre ·
Analytics · Configuration. Enabled per hospital — two hospitals on the same
platform can run entirely different environments.

**Command bridge:** live state, not a compiled report — admitted, in queue, in
surgery, slot utilisation, billed today, and a short list of things needing a
decision (stock below reorder point, unstaffed window, pending invitations).

---

## 07 · ApneDoc

*"Your patients are ready."* The clinical workstation.

Queue built from check-in order · pre-consultation brief (chief complaint,
duration, severity, self-medication, history) · clinical history across hospitals
the patient has shared with · allergy flags that suppress the affected drug class
while prescribing · consultation in person or video · prescribing signed once and
released to patient and counter · follow-up scheduled in-consultation ·
availability the queue cannot book around.

**What stays the clinician's:** diagnosis, treatment and prescribing, without
exception. The brief is intake. Nothing is prescribed or suppressed without the
clinician deciding it.

---

## 08 · ApneMeds

*"Prescriptions, fulfilled."*

`RECEIVED → VERIFIED → STOCK → PULLING → DISPENSED → BILLED`

A signed prescription arrives as a record, never a photograph of a slip. Patient,
prescriber and item list are checked against the visit. Availability resolves
before the patient reaches the counter, so a substitution is a decision rather
than a surprise. Every hand-over is logged against the prescription line.

Serves in-house pharmacies inside an OS hospital, and standalone pharmacies
connected to a hospital on the network. A counter sees only its tenant's
prescriptions.

---

## 09 · The patient app

**Onboarding:** mobile number → one-time code → clinical profile (name, age,
gender, blood group, known allergies) → scan a hospital on arrival.

**Capabilities:** health identity · find a doctor · book ahead or walk in ·
QR check-in · AI pre-screening while waiting · live queue · consultation ·
prescriptions · health records · consent management (§12).

**Language:** multilingual by requirement, not as a feature — English, Hindi,
Gujarati at minimum.

---

## 10 · QR check-in

Each hospital's own identity on the platform, tied to its tenant and code
(e.g. `HOSP-RJK-04421`). Not a generic link. It carries no patient information
and grants nothing on its own — scanning is the patient's action from their
signed-in app.

Display code → patient scans → hospital context set → visit opens and profile
reaches that hospital scoped to this visit → queue position issued →
pre-screening begins.

Hospital side: a live intake list — who arrived, which department, what time.

---

## 11 · AI pre-screening

While the patient waits, intake runs in plain language, in the patient's own
language, and becomes a structured brief the clinician reads in seconds.

Gathers: presenting complaint (patient's own words) · duration and progression ·
severity as stated · self-medication · relevant history · allergies · vitals
where available.

### The boundary — non-negotiable

- It **prepares**, it does not decide. Diagnosis, treatment and prescribing are the clinician's.
- It does **not triage on its own**. Nothing routes a patient away from a clinician without a person.
- It **records**, it does not interpret. Severity and history are attributed to the patient as stated.
- The clinician **sees the source** — every line traces back to the answer that produced it.
- It is **not a diagnostic device** and gives **no medical advice to patients**.

---

## 12 · Record portability & consent  ← core

*What happens when a patient treated at Hospital A walks into Hospital B.*

### 12.1 The principle

**Hospitals hold visits. Patients hold records.**

Hospital A's *operational* data — staff actions, internal notes, billing
internals — stays inside A's tenant permanently and never crosses a boundary.
The *clinical outcome* of a visit is written back to a record the patient owns.
When the patient reaches Hospital B, **the patient** grants B access to it.

> **Say it correctly.** This is not a database migration between hospitals.
> Nothing is copied from A's tenant into B's. The patient's record is the
> carrier and consent is the key. Calling it "migration between hospitals"
> misstates the architecture and breaks the isolation guarantee in §13.

### 12.2 What lives where

| Held by the patient — portable | Held by the tenant — never travels |
|---|---|
| Identity, demographics, blood group | Internal staff notes and handovers |
| Allergies and chronic conditions | Rostering, scheduling, room assignment |
| Consultation summaries | Hospital billing internals and margins |
| Diagnoses | Operational analytics and utilisation |
| Prescriptions and dispensing records | Staff accounts and permissions |
| Lab reports, imaging, diagnostics | Any record of any other patient |
| Vitals captured during a visit | Vendor, procurement and inventory data |
| Discharge summaries, immunisations | Support tickets and correspondence |

### 12.3 The consent request

Requested when needed — normally when the patient scans in at a new hospital, or
when a clinician opens a patient whose history is not yet available to that
tenant. It must state, in the app, in plain language:

- **Who is asking** — hospital, department, and clinician where named
- **What** — by category, not an undifferentiated blob
- **From where** — which previous hospitals hold the records in scope
- **Over what period**
- **For how long**
- **Why** — a stated purpose written for the patient to read

### 12.4 Granularity

Consent is **per category**. The patient may approve some and refuse others.
A refusal is not a failure state and **must never block care** — the clinician
proceeds without that history and the app says so.

| Axis | Options |
|---|---|
| Category | `ALLERGIES · CONDITIONS · CONSULTATIONS · DIAGNOSES · PRESCRIPTIONS · LAB · IMAGING · VITALS · DISCHARGE` |
| Source | `ALL HOSPITALS · NAMED HOSPITAL · THIS HOSPITAL ONLY` |
| Period | `ALL TIME · LAST 12 MONTHS · LAST 90 DAYS · CUSTOM` |
| Duration | `THIS VISIT · 30 DAYS · UNTIL REVOKED` |
| Mode | `VIEW ONLY · VIEW AND ATTACH TO THIS VISIT` |

### 12.5 The flow

```
SCAN AT B ──► CONSENT REQUEST ──► PATIENT DECIDES ──► ATTACHED TO VISIT
 visit opens   scope/period/       per category        clinician sees it
               duration                                       │
       ┌───────────────────────────────────────────────────────┘
       ▼
  REVOKE ANY TIME                    ACCESS LOG — who read what, when
  access ends immediately            visible to the patient
```

### 12.6 Revocation

Revocable at any time from the app, without a reason and without contacting the
hospital. Access ends immediately and records detach from the receiving tenant's
view.

**Records created at Hospital B during the visit** — B's own notes, B's own
prescription — belong to that visit and remain. Revocation withdraws access to
imported history; it does not erase the treating hospital's record of what it
did. **This must be stated plainly on the revocation screen.**

### 12.7 The access log

Every read is recorded: which hospital, which role, which clinician where named,
which category, when. Visible to the patient in plain language. Not deletable by
a hospital.

### 12.8 Emergency access (break-glass)

An unconscious patient cannot consent. The path exists and is deliberately
expensive:

1. Two authorised clinical staff of the treating tenant must authorise together
2. A stated clinical reason, recorded in full
3. Narrow scope only — allergies, conditions, current medication — not the full record
4. Time-boxed to the episode, expires automatically
5. Patient notified the moment they are reachable
6. Appears in the access log, marked as emergency access, permanently

> Break-glass must be possible, obvious in the log, and uncomfortable enough
> that it is never used as a shortcut around asking.

### 12.9 Standards alignment

Follows the consent-manager pattern used in India's health data ecosystem — a
health information provider, a health information user, and the patient's
consent standing between them, scoped and revocable. Where the patient has a
health ID, the record links to it.

**Claim discipline:** we may say the architecture is *designed to align with*
this pattern. We may **not** claim certification, empanelment, integration or
compliance with any national programme until granted in writing (§19).

### 12.10 The public sentence

> "Your record follows you. A hospital sees it because you decided it should —
> and you can change your mind."

---

## 13 · Multi-tenant architecture *(internal detail)*

| Guarantee | Meaning |
|---|---|
| Tenant isolation | Operational data scoped to that hospital; access does not reach across a tenant |
| Role-based access | A role exists within a tenant and carries no meaning outside it |
| Configurable modules | Two hospitals can run entirely different environments |
| Patient-held identity | Health identity belongs to the patient, not to a tenant |
| Auditability | Actor and timestamp, inside the tenant it happened in |
| One record per visit | Check-in, brief, consultation, prescription, dispensing, billing all attach to the same visit |

Tenant identity: `HOSP-<CITY>-<SERIAL>`, e.g. `HOSP-RJK-04421`.

---

## 14 · Roles & permissions *(internal)*

| Role | Surface | Can | Cannot |
|---|---|---|---|
| Owner | OS | Everything in the tenant, incl. users and configuration | Reach another tenant |
| Admin | OS | Operations, staff, modules, reporting | Change ownership or billing terms |
| Reception | OS | Check-in, queue, appointments, arrivals | Open clinical records or prescribe |
| Doctor | ApneDoc | Own queue, briefs, shared history, notes, prescribing | See patients outside their queue/department scope |
| Pharmacy | ApneMeds | Prescription queue, stock, dispensing, counter billing | See consultation notes or unrelated records |
| Billing | OS | Charges, invoices, reconciliation | Read clinical detail beyond what a charge requires |
| Patient | App | Own record, own consent grants, own access log | See anything of a hospital's or another patient's |
| ApneDoctors staff | HQ | Provisioning, configuration, health, support | Browse clinical records; access scoped, logged, reasoned |

---

## 15 · Security & privacy

Tenant isolation · role-based access · auditability · encryption in transit with
credentials and clinical data treated as sensitive by default · least-privilege
internal access (scoped, logged, reasoned, not permanent) · HQ separated from
clinical records · consent-governed portability.

**Commercial position:** ApneDoctors does not sell, broker or monetise patient
health data. The business is the platform hospitals run on. Permanent, not
current.

---

## 16 · Brand & voice

Confident, precise, calm, clinical, human. States what a thing does *and what it
does not*. Never oversells. Never sounds like a generic AI startup or a discount
booking marketplace.

| Surface | Line |
|---|---|
| Company | Healthcare, connected. |
| ApneDoctors HQ | The control plane. |
| ApneDoctors OS | The hospital, running itself. |
| ApneDoc | Your patients are ready. |
| ApneMeds | Prescriptions, fulfilled. |
| QR check-in | Walk in. Scan once. |
| AI pre-screening | Before the doctor, the context is ready. |
| Consent | Your record follows you. |

**The headline pattern:** every headline is two-tone and ends in a full stop —
first line in full-strength ink, second dropped to muted slate.
*"Healthcare, / connected."* This is the strongest single brand signal.

---

## 17 · Design system

### Colour

| Token | Value | Use |
|---|---|---|
| `--color-ink` | `#0a1220` | Headlines, primary text |
| `--color-slate` | `#98a3b4` | The dropped second line of every headline |
| `--color-muted` | `#5d6b7e` | Body and secondary copy |
| `--color-faint` | `#b7c0cb` | Tertiary, captions, disabled |
| `--color-paper` | `#ffffff` | Card surface |
| `--color-warm` | `#f7f6f3` | Warm panel — sign-in surfaces |
| `--color-wash` | `#edf1f2` | Cool page ground |
| `--color-rule` | `#e2e7ea` | Hairline |
| `--color-vital` | `#0e7a63` | The only brand accent — deep clinical teal |
| `--color-live` | `#17b0c8` | Cyan — live/realtime state only |
| `--color-alert` | `#b45309` | Amber — needs a decision only |
| `--color-deep` | `#070c14` | The one dark surface per page |

### Type

- **Display & UI:** Onest, weight 500 for all headings. Tracking ≈ −0.035em; −0.048em at hero scale.
- **Data & labels:** IBM Plex Mono, uppercase, 0.14em tracking, ~11px — eyebrows, node labels, hospital codes, timestamps, status lines, demo-data disclaimers.
- **Body:** Onest 17px / 1.6.
- Mono is **structural, never decorative**. Body copy is never mono.

### Geometry & motion

Radii 8 / 14 / 22 / 32 / 999px · container 1240px, wide 1480px, gutter 24px,
section rhythm 128px · easing `cubic-bezier(.16,1,.3,1)` · scroll reveal 760ms ·
motion restrained, reduced-motion always respected.

### Non-negotiable rules

- One dark inversion per page, maximum. It must mean something.
- Cyan means live. Amber means a decision is needed. Teal is the only accent.
- Every demo figure is labelled as demo data on the surface it appears on.
- **Content must never depend on JavaScript to be readable.**

---

## 18 · The website — live at apnedoctors.in

30 static prerendered routes.

| Group | Routes |
|---|---|
| Root | `/` |
| Platform | `/platform` · `/os` · `/doctor-console` · `/apnemeds` · `/patient-app` · `/hq` · `/ai` · `/architecture` |
| Audiences | `/hospitals` · `/hospitals/onboarding` · `/doctors` · `/doctors/join` · `/patients` · `/patients/qr-check-in` · `/pharmacy` |
| Company | `/company/about` · `/team` · `/security` · `/careers` · `/contact` |
| Access | `/access` · `/patient` · `/doctor` · `/hospital` · `/pharmacy` |
| Legal & states | `/legal/privacy` · `/legal/terms` · `/offline` · 404 |

Next.js App Router, static export, no server runtime · Vercel, apex serves and
www redirects · service worker offline shell · scroll reveal fails open if the
bundle never arrives · CI gate: typecheck, build, link check, encoding check,
metadata check · CSP, HSTS, Permissions-Policy · no third-party scripts, tags
or fonts.

**Open items:** sign-in has no auth endpoint and says so · enquiry forms compose
a mail draft, no backend · privacy/terms are plain-language notices, not
counsel-drafted · team portraits pending.

---

## 19 · What we never claim  ← binding

**Never publish:**

- Certifications, empanelment or compliance not awarded in writing — incl. HIPAA, SOC, ISO, DPDP, any national programme
- Hospital names, logos or deployments not signed and permitted to name
- Testimonials, reviews or endorsements nobody gave us
- Patient, hospital, doctor, revenue or uptime figures presented as ours
- Any claim that our AI diagnoses, treats, triages independently, or gives medical advice
- Equity, governance, cap table, founders' agreement terms, or personal identifiers
- Implementation timelines stated as a promise

**Demo data:** product interfaces shown publicly may contain illustrative values
(847 hospitals, 12.4K doctors, ₹8.4Cr, 99.9% uptime, patient names, hospital
codes). Every such surface must carry a visible mono label identifying it as demo
data, and the footer states it globally. A publicly shown QR code is a graphic
and must say it is not scannable.

**The honest answer:** when asked about a certification we do not hold, the
answer is "not yet", followed by where we actually stand. More persuasive to
procurement than a badge, and the only answer that survives due diligence.

---

## 20 · Build status *(internal)*

| Area | State |
|---|---|
| Public website | **LIVE** — apnedoctors.in |
| Design system | **DEFINED** — §17 |
| Product UI concepts | **DESIGNED** — HQ, OS, ApneDoc, ApneMeds, app, QR |
| Record portability & consent | **SPECIFIED** — §12, not built |
| Authentication | **NOT CONNECTED** |
| Form backend | **NOT BUILT** — mail drafts only |
| Legal documents | **PLAIN-LANGUAGE NOTICES ONLY** |
| Incorporation | **PENDING** |

**Sequencing:**

1. Authentication and the tenant model — nothing else is real without them
2. One hospital live end to end: check-in → queue → consultation → prescription → dispensing → billing
3. The patient record, then consent and portability on top of it
4. Pre-screening, once there are real consultations to prepare for
5. HQ provisioning tooling, once there is more than one tenant

> **Order matters.** Consent is meaningless before there is a record to consent
> to, and a record is meaningless before a visit produces one. §12 is the most
> valuable idea here and the *third* thing to build, not the first.

---

## 21 · Glossary

**Tenant** — one hospital's isolated environment.
**Hospital code** — a tenant's identifier, e.g. `HOSP-RJK-04421`.
**Visit** — the unit of record; everything from check-in to billing attaches to it.
**Clinical brief** — structured intake from pre-screening, read by the clinician.
**Consent grant** — a patient's scoped, time-bound, revocable permission for a hospital to read part of their record.
**Break-glass** — emergency access without consent: narrow, logged, notified.
**Access log** — the patient-visible record of who read what, and when.
**Demo data** — illustrative interface values, always labelled as such.

---

*Confidential. Parts 05, 13, 14 and 20 describe internal systems and are not
public. ApneDoctors AI prepares clinical context; it does not diagnose or treat.*
