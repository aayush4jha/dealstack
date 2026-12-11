import type { Metadata } from "next";
import { createServiceClient } from "@/lib/supabase/server";
import SettingsForm from "./SettingsForm";

export const metadata: Metadata = { title: "Platform settings — Admin" };

export default async function PlatformSettings() {
  const s = createServiceClient();
  const { data: rows } = await s.from("platform_settings").select("key, value");
  const settings: Record<string, unknown> = {};
  for (const r of rows ?? []) settings[r.key] = r.value;
  return (
    <>
      <header>
        <h1 className="display">Platform settings</h1>
        <p>Flags and copy that control the marketing site and the trial funnel.</p>
      </header>
      <SettingsForm initial={settings} />
    </>
  );
}
