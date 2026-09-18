/* Single source of truth for navigation, the care sequence, and footer.
   Every page reads from here so the ecosystem never contradicts itself.

   This module is now a thin re-export of the typed defaults that live in
   lib/content/schemas.ts — the client-safe module holding the zod schemas
   and approved copy for every collection. */

export type { NavGroup, NavLink, CareStep } from "@/lib/content/schemas";
export {
  navDefault as nav,
  careSequenceDefault as careSequence,
  accessRoutesDefault as accessRoutes,
  footerColumnsDefault as footerColumns,
} from "@/lib/content/schemas";
