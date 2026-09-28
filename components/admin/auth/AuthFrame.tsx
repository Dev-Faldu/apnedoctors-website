"use client";

/* The one card every pre-session screen sits in. Sign-in, enrolment,
   challenge, password reset and the no-access dead end all share it, so the
   door does not appear to move between steps. */

import { Card, Eyebrow, INK } from "../ui";

export function AuthFrame({
  eyebrow,
  title,
  lead,
  children,
  footer,
  width = 440,
}: {
  eyebrow: string;
  title: string;
  lead?: React.ReactNode;
  children?: React.ReactNode;
  footer?: React.ReactNode;
  width?: number;
}) {
  return (
    <div className="flex min-h-screen items-center justify-center px-6 py-16">
      <div className="w-full" style={{ maxWidth: width }}>
        <Card
          className="px-7 py-8 sm:px-8"
          style={{ boxShadow: "0 40px 80px -40px rgba(0,0,0,0.9)" }}
        >
          <Eyebrow>{eyebrow}</Eyebrow>
          <h1
            className="mt-5 text-[1.75rem] leading-none tracking-[-0.045em]"
            style={{ fontWeight: 300, color: INK.bright }}
          >
            {title}
          </h1>
          {lead ? (
            <p className="mt-4 text-[14.5px] leading-relaxed" style={{ color: INK.dim }}>
              {lead}
            </p>
          ) : null}
          {children ? <div className="mt-7">{children}</div> : null}
        </Card>
        {footer ? <div className="mt-5 px-1">{footer}</div> : null}
      </div>
    </div>
  );
}
