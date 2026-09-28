"use client";

/* The whole control room, top to bottom: one client island that resolves the
   gate, then hands the shell whichever module the fragment names.

   Nothing under components/admin/** may import lib/content/* — that tree is
   server-only and reads the filesystem. Only lib/content/schemas.ts and
   lib/content/manifest.json are safe here. */

import { useEffect, useState } from "react";
import { getSupabase, isConfigured } from "@/lib/supabase/browser";
import { type Module, type Route, useRoute } from "@/lib/admin/router";
import { NotConfigured } from "./NotConfigured";
import { Placeholder } from "./Placeholder";
import { Collections } from "./Collections";
import { Inbox } from "./modules/Inbox";
import { Media } from "./modules/Media";
import { Pages } from "./modules/Pages";
import { Publish } from "./modules/Publish";
import { Overview } from "./modules/Overview";
import { Settings } from "./modules/Settings";
import { Shell } from "./Shell";
import { useSession, type AdminRow } from "./useSession";
import { AuthFrame } from "./auth/AuthFrame";
import { MfaChallenge } from "./auth/MfaChallenge";
import { MfaEnrol } from "./auth/MfaEnrol";
import { SetPassword } from "./auth/SetPassword";
import { SignIn } from "./auth/SignIn";
import { Button, Card, Eyebrow, HAIRLINE, INK, Toaster } from "./ui";

/* ------------------------------------------------------------ module views */

/* One entry per module, in rail order. Overview, SEO and Settings are still
   placeholders; swapping one in is a single import plus a single line here —
   nothing else in the shell or the gate needs to change.

   Props are read off `p` rather than destructured so the entries can start
   using `p.go`, `p.route.id` and `p.admin.role` without this signature
   moving. The client is non-null here: the gate above returns NotConfigured
   before this renders. */
function ModuleView(p: {
  route: Route;
  go: (r: Route) => void;
  admin: AdminRow;
  /* Settings needs the signed-in address to refuse "remove yourself"; the
     admins row carries only the role, so it comes from the session user. */
  email: string;
}) {
  const sb = getSupabase()!;
  const view: Record<Module, React.ReactNode> = {
    overview: <Overview sb={sb} go={p.go} />,
    pages: <Pages id={p.route.id} go={p.go} sb={sb} />,
    collections: <Collections id={p.route.id} go={p.go} sb={sb} />,
    inbox: <Inbox id={p.route.id} sb={sb} />,
    media: <Media sb={sb} />,
    seo: <Placeholder name="SEO" />,
    publish: <Publish sb={sb} />,
    settings: <Settings sb={sb} role={p.admin.role} email={p.email} />,
  };
  return <>{view[p.route.module]}</>;
}

/* ------------------------------------------------------------------- entry */

export function AdminApp() {
  /* Checked before any hook runs. The two variables are inlined at build time,
     so this is constant for the life of the bundle and can never reorder the
     hooks in AdminRoom. */
  if (!isConfigured()) return <NotConfigured />;
  return <AdminRoom />;
}

function AdminRoom() {
  const { state, user, admin, refresh, signOut } = useSession();
  const [route, go] = useRoute();

  /* A reset link arrives as a real session, so the gate would otherwise walk
     straight past the one moment a new password can be set. This flag wins
     over every other state until the password is saved. */
  const [recovering, setRecovering] = useState(false);
  useEffect(() => {
    /* A second listener on the same client — cheap, and it keeps recovery out
       of useSession, whose only job is the gate. */
    const sb = getSupabase()!;
    const { data } = sb.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") setRecovering(true);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  if (recovering) {
    return (
      <Frame>
        <SetPassword
          email={user?.email}
          signOut={signOut}
          onDone={async () => {
            setRecovering(false);
            await refresh();
          }}
        />
      </Frame>
    );
  }

  if (state === "loading") {
    return (
      <Frame>
        <Booting />
      </Frame>
    );
  }

  if (state === "signed-out") {
    return (
      <Frame>
        <SignIn />
      </Frame>
    );
  }

  if (state === "needs-enrol") {
    return (
      <Frame>
        <MfaEnrol refresh={refresh} signOut={signOut} />
      </Frame>
    );
  }

  if (state === "needs-challenge") {
    return (
      <Frame>
        <MfaChallenge email={user?.email} refresh={refresh} signOut={signOut} />
      </Frame>
    );
  }

  if (state === "no-access" || !admin) {
    return (
      <Frame>
        <AuthFrame
          eyebrow="CONTROL ROOM · REFUSED"
          title="This account is not an admin."
          lead="The sign-in worked and the second factor checked out. The account simply has no row in the admin table, so there is nothing here it can open. An owner has to add it."
        >
          <Button variant="ghost" onClick={() => void signOut()}>
            Sign out
          </Button>
        </AuthFrame>
      </Frame>
    );
  }

  return (
    <Frame>
      <Shell
        route={route}
        go={go}
        admin={admin}
        email={user?.email ?? ""}
        onSignOut={() => void signOut()}
        /* Real numbers arrive with the Inbox and Publish modules. Until then
           the badges stay off rather than showing an invented count. */
        counts={undefined}
      >
        <ModuleView route={route} go={go} admin={admin} email={user?.email ?? ""} />
      </Shell>
    </Frame>
  );
}

/* One <Toaster/> for the whole surface, mounted outside the state switch so a
   toast fired during a save survives the re-render that follows it. */
function Frame({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <Toaster />
    </>
  );
}

/* The first paint, before getSession() has answered. Deliberately a bar of
   quiet skeleton rows rather than a spinner over the sign-in form: showing a
   password field and then replacing it invites typing into a dying input. */
function Booting() {
  return (
    <div className="flex min-h-screen items-center justify-center px-6">
      <Card className="w-full max-w-[440px] px-8 py-9">
        <Eyebrow>CONTROL ROOM</Eyebrow>
        <div className="mt-7 space-y-3" aria-hidden="true">
          {[68, 100, 84].map((w, i) => (
            <div
              key={i}
              className="h-[10px] rounded-full"
              style={{
                width: `${w}%`,
                background: "rgba(255,255,255,0.06)",
                border: `1px solid ${HAIRLINE}`,
              }}
            />
          ))}
        </div>
        <p className="mono mt-7 text-[11px]" style={{ color: INK.ghost }}>
          CHECKING THE SESSION
        </p>
      </Card>
    </div>
  );
}
