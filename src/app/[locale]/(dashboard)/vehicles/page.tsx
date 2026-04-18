import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { getActiveOrgId } from "@/lib/utils/cookies";
import { getUserOrgs } from "@/lib/queries/orgs";
import { getVehicles } from "@/lib/queries/vehicles";
import VehiclesClient from "@/components/vehicles/vehicles-client";

export default async function VehiclesPage({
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

  const [vehicles, residentsResult] = await Promise.all([
    getVehicles(activeOrg.id),
    supabase.from("residents").select("id, name").eq("org_id", activeOrg.id).order("name"),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          {locale === "ru" ? "Транспорт" : "Sõidukid"}
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          {locale === "ru" ? "Транспортные средства жильцов" : "Elanike sõidukid"}
        </p>
      </div>
      <VehiclesClient vehicles={vehicles} residents={residentsResult.data ?? []} locale={locale} />
    </div>
  );
}
