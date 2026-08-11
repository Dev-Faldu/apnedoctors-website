import NextLink from "next/link";
import type { ComponentProps } from "react";

/* Prefetch is off by default across the site.

   The build is a static export, and Next's prefetcher asks for per-route
   payload files the exporter does not emit for nested routes — so every
   prefetch returns the 404 page instead. Navigation still works (the router
   falls back to a full load), but each hovered link would otherwise cost a
   pointless round trip that downloads the whole 404 document.

   Pages here are small static HTML, so fetching on click is fast enough.
   Pass `prefetch` explicitly to override on any individual link. */

export function Link(props: ComponentProps<typeof NextLink>) {
  return <NextLink prefetch={false} {...props} />;
}

export default Link;
