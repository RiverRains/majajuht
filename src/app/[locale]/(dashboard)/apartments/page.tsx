import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { getActiveOrgId } from "@/lib/utils/cookies";
import { getUserOrgs } from "@/lib/queries/orgs";
import { getApartments } from "@/lib/queries/apartments";
import ApartmentList from "@/components/apartments/apartment-list";

export default async function ApartmentsPage({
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

  const apartments = await getApartments(activeOrg.id);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          {locale === "ru" ? "Квартиры" : "Korterid"}
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          {locale === "ru" ? "Все квартиры КТ" : "Kõik KÜ korterid"}
        </p>
      </div>
      <ApartmentList apartments={apartments} locale={locale} />
    </div>
  );
}
