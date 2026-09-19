export type FieldType = "text" | "rich" | "url";

export type Snapshot = {
  content: Record<string, unknown>;
  collections: Record<string, unknown[]>;
  settings: Record<string, unknown>;
};

export type RouteMeta = {
  title: string;
  description: string;
  ogImage?: string;
  noindex?: boolean;
};

/* What meta() hands to a page's `export const metadata`: RouteMeta projected
   onto the fields Next actually reads. Structurally assignable to Next's
   `Metadata` without importing it here. Next merges `openGraph`, `twitter`
   and `robots` as whole objects (shallow merge across segments), so when a
   page sets one it must be complete — hence the full card shapes below. */
export type RouteMetadata = {
  title: string;
  description: string;
  robots?: { index: boolean; follow: boolean };
  openGraph?: {
    type: "website";
    siteName: string;
    locale: string;
    url: string;
    title: string;
    description: string;
    images: { url: string; width: number; height: number; alt: string }[];
  };
  twitter?: {
    card: "summary_large_image";
    title: string;
    description: string;
    images: string[];
  };
};

export type ManifestField = {
  key: string;
  default: string;
  type: FieldType;
  route: string;
  file: string;
  line: number;
};
export type ManifestSection = { key: string; route: string; file: string; line: number };
export type ManifestCollection = { name: string; route: string; file: string; line: number };
export type ManifestRoute = { route: string; file: string; title: string; description: string };
export type Manifest = {
  generatedAt: string;
  fields: ManifestField[];
  sections: ManifestSection[];
  collections: ManifestCollection[];
  routes: ManifestRoute[];
};

export const EMPTY_SNAPSHOT: Snapshot = { content: {}, collections: {}, settings: {} };
