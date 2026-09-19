import type { Metadata } from "next";
import { Link } from "@/components/Link";
import { PageHero } from "@/components/page/PageHero";
import { Band, SectionHead, Note } from "@/components/page/Blocks";
import { Reveal } from "@/components/Reveal";
import { c, section, collection, meta } from "@/lib/content";
import { COLLECTIONS } from "@/lib/content/schemas";

export const metadata: Metadata = meta("/access", {
  title: "Access",
  description:
    "Sign in to ApneDoctors as a patient, doctor, hospital or pharmacy — each role enters through its own surface.",
});

export default function AccessPage() {
  const accessRoutes = collection("accessRoutes", COLLECTIONS.accessRoutes.schema, COLLECTIONS.accessRoutes.defaults);

  return (
    <>
      <PageHero
        eyebrow={c("access.hero.eyebrow", "ACCESS")}
        title={c("access.hero.title", "Everyone enters")}
        drop={c("access.hero.drop", "through their own door.")}
        lead={c(
          "access.hero.lead",
          "ApneDoctors is one platform with five surfaces. Which one you land in depends on the role you hold, and each has its own way of proving it.",
          { type: "rich" },
        )}
      />

      {section("access.routes") && (
        <Band tone="warm" tight>
          <div className="grid gap-3 sm:grid-cols-2">
            {accessRoutes.map((r, i) => (
              <Reveal key={r.role} delay={i * 60}>
                <Link
                  href={r.href}
                  className="group flex h-full items-start justify-between gap-6 rounded-[var(--radius-card)] px-6 py-6 transition-shadow duration-300 hover:shadow-[var(--shadow-lift)]"
                  style={{
                    background: "var(--color-paper)",
                    border: "1px solid var(--color-rule)",
                  }}
                >
                  <span>
                    <span
                      className="mono inline-flex h-6 min-w-11 items-center justify-center rounded-md px-2 text-[10px] tracking-[0.1em] transition-colors duration-300 group-hover:bg-[var(--color-ink)] group-hover:text-white"
                      style={{ background: "var(--color-wash)", color: "var(--color-slate)" }}
                    >
                      {r.code}
                    </span>
                    <span className="t-h3 mt-5 block">{r.role}</span>
                    <span className="label-sm mt-2 block">{r.product}</span>
                    <span className="mono mt-6 block text-[11.5px]" style={{ color: "var(--color-faint)" }}>
                      {r.detail}
                    </span>
                  </span>
                  <span
                    aria-hidden="true"
                    className="mt-1 text-[var(--color-faint)] transition-all duration-300 group-hover:translate-x-1 group-hover:text-[var(--color-ink)]"
                  >
                    →
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>
        </Band>
      )}

      {section("access.hq") && (
        <Band>
          <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              <SectionHead
                eyebrow={c("access.hq.eyebrow", "ONE MORE SURFACE")}
                title={c("access.hq.title", "ApneDoctors HQ")}
                drop={c("access.hq.drop", "is not on this page.")}
              >
                {c(
                  "access.hq.lead",
                  "HQ is our internal control plane. It has no public sign-in and is reached by authorised ApneDoctors staff only — that separation is deliberate, and it is described openly rather than hidden.",
                  { type: "rich" },
                )}
              </SectionHead>
              <Reveal delay={120}>
                <Link href="/platform/hq" className="btn btn-ghost mt-8">
                  {c("access.hq.link", "What HQ does")}
                  <span aria-hidden="true" className="text-[var(--color-slate)]">→</span>
                </Link>
              </Reveal>
            </div>
            <div className="lg:col-span-7">
              <div className="space-y-4">
                <Note>
                  {c(
                    "access.hq.note_1",
                    "Do not have access yet? A doctor, hospital or pharmacy account is created during onboarding, not by self sign-up. Talk to us and we will start there.",
                    { type: "rich" },
                  )}
                </Note>
                <Note>
                  {c(
                    "access.hq.note_2",
                    "Sign-in on this website is not connected to an authentication service yet. The forms show the intended flow and will tell you plainly rather than accepting credentials that go nowhere.",
                    { type: "rich" },
                  )}
                </Note>
              </div>
            </div>
          </div>
        </Band>
      )}
    </>
  );
}
