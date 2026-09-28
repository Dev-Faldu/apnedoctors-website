"use client";

import { isConfigured } from "@/lib/supabase/browser";
import { NotConfigured } from "./NotConfigured";

export function AdminApp() {
  if (!isConfigured()) return <NotConfigured />;
  return <p className="mono p-10 text-[12px]">CONTROL ROOM · AUTH NEXT</p>;
}
