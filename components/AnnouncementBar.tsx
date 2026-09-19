import { Link } from "@/components/Link";
import { setting } from "@/lib/content";
import { SettingsSchema } from "@/lib/content/schemas";

/* One line above the bar, on ink, in the mono micro-label voice. Off unless
   the founder switches it on in settings, so by default it renders nothing. */
const Announcement = SettingsSchema.shape.announcement.unwrap();
const OFF = { on: false, text: "", href: undefined as string | undefined };

/* The resolved announcement, or null when it is off or empty — so the layout
   can decide whether to mount the strip at all. */
export function announcement() {
  const ann = setting("announcement", Announcement, OFF);
  return ann.on && ann.text ? ann : null;
}

export function AnnouncementBar() {
  const ann = announcement();
  if (!ann) return null;

  const body = (
    <>
      <span>{ann.text}</span>
      {ann.href && (
        <span
          aria-hidden="true"
          className="transition-transform duration-300 group-hover:translate-x-1"
        >
          →
        </span>
      )}
    </>
  );

  return (
    <div
      className="relative z-[1]"
      style={{ background: "var(--color-ink)", color: "#e6ebf0" }}
      role="region"
      aria-label="Announcement"
    >
      <div className="container-wide">
        <div className="flex min-h-9 items-center justify-center py-2.5 text-center">
          {ann.href ? (
            <Link
              href={ann.href}
              className="label group inline-flex items-center gap-2 transition-colors duration-200 hover:text-white"
              style={{ color: "#e6ebf0" }}
            >
              {body}
            </Link>
          ) : (
            <span className="label inline-flex items-center gap-2" style={{ color: "#e6ebf0" }}>
              {body}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
