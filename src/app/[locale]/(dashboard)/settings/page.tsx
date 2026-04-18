import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { getActiveOrgId } from "@/lib/utils/cookies";
import { getUserOrgs } from "@/lib/queries/orgs";
import SettingsClient from "@/components/settings/settings-client";

export default async function SettingsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(`/${locale}/login`);

  const orgs = await getUserOrgs();
  const savedOrgId = await getActiveOrgId();
  const activeOrg = orgs.find((o) => o.id === savedOrgId) ?? orgs[0];
  if (!activeOrg) redirect(`/${locale}/onboarding`);

  const { data: settings } = await supabase
    .from("org_settings")
    .select("*")
    .eq("org_id", activeOrg.id)
    .single();

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          {locale === "ru" ? "Настройки" : "Seaded"}
        </h1>
        <p className="text-muted-foreground text-sm mt-1">{activeOrg.name}</p>
      </div>
      <SettingsClient
        org={activeOrg}
        settings={settings}
        locale={locale}
      />
    </div>
  );
}
