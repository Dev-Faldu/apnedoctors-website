import { PageSkeleton } from "@/components/Skeleton";

/* Shown while a route segment is still resolving. Static pages rarely reach
   this, but a slow connection on a client-side navigation will. */
export default function Loading() {
  return <PageSkeleton />;
}
