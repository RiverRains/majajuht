import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { getActiveOrgId } from "@/lib/utils/cookies";
import { getUserOrgs } from "@/lib/queries/orgs";
import { getResidents } from "@/lib/queries/residents";
import ResidentList from "@/components/residents/resident-list";

export default async function ResidentsPage({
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

  const [residents, apartmentsResult] = await Promise.all([
    getResidents(activeOrg.id),
    supabase
      .from("apartments")
      .select("id, number")
      .eq("org_id", activeOrg.id)
      .order("number"),
  ]);

  const apartments = apartmentsResult.data ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          {locale === "ru" ? "Жильцы" : "Elanikud"}
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          {locale === "ru" ? "Все жильцы КТ" : "Kõik KÜ elanikud"}
        </p>
      </div>
      <ResidentList residents={residents as Parameters<typeof ResidentList>[0]["residents"]} apartments={apartments} locale={locale} />
    </div>
  );
}
