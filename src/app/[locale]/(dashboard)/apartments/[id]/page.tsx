import { createClient } from "@/lib/supabase/server";
import { redirect, notFound } from "next/navigation";
import { getApartment } from "@/lib/queries/apartments";
import { getActiveOrgId } from "@/lib/utils/cookies";
import { getUserOrgs } from "@/lib/queries/orgs";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import ApartmentForm from "@/components/apartments/apartment-form";
import { ChevronLeft, Users, Home } from "lucide-react";
import type { Database } from "@/lib/types/database";

export default async function ApartmentDetailPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(`/${locale}/login`);

  const orgs = await getUserOrgs();
  const savedOrgId = await getActiveOrgId();
  const activeOrg = orgs.find((o) => o.id === savedOrgId) ?? orgs[0];
  if (!activeOrg) redirect(`/${locale}/onboarding`);

  let apt;
  try {
    apt = await getApartment(id);
  } catch {
    notFound();
  }
  if (apt.org_id !== activeOrg.id) notFound();

  const t = (et: string, ru: string) => locale === "ru" ? ru : et;
  const residents = apt.residents as Database["public"]["Tables"]["residents"]["Row"][] ?? [];

  return (
    <div className="space-y-4">
      <div className="flex items-start gap-4">
        <Link href={`/${locale}/apartments`}>
          <Button variant="ghost" size="sm" className="gap-1 text-muted-foreground h-8">
            <ChevronLeft className="h-4 w-4" />
            {t("Tagasi", "Назад")}
          </Button>
        </Link>
        <div className="flex-1">
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Home className="h-6 w-6 text-muted-foreground" />
            {t(`Korter ${apt.number}`, `Квартира ${apt.number}`)}
          </h1>
          <div className="flex items-center gap-3 mt-1 text-sm text-muted-foreground flex-wrap">
            {apt.area_m2 > 0 && <span>{apt.area_m2}m²</span>}
            {apt.floor && <span>{apt.floor}. {t("korrus", "этаж")}</span>}
            {apt.entrance && <span>{t("sissekäik", "подъезд")} {apt.entrance}</span>}
            {apt.rooms && <span>{apt.rooms} {t("tuba", "комн.")}</span>}
            {apt.ownership_share_pct > 0 && <span>{apt.ownership_share_pct}%</span>}
          </div>
        </div>
        <ApartmentForm
          locale={locale}
          apartment={apt}
          trigger={
            <Button variant="outline" size="sm">
              {t("Muuda", "Редактировать")}
            </Button>
          }
        />
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm flex items-center gap-2">
            <Users className="h-4 w-4" />
            {t("Elanikud", "Жильцы")} ({residents.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {residents.length === 0 ? (
            <p className="text-sm text-muted-foreground">{t("Elanikke pole", "Жильцов нет")}</p>
          ) : (
            <div className="space-y-2">
              {residents.map((r) => (
                <div key={r.id} className="flex items-center gap-3">
                  <Link href={`/${locale}/residents/${r.id}`} className="text-sm font-medium hover:underline flex-1">
                    {r.name}
                  </Link>
                  <span className="text-xs text-muted-foreground">{r.is_owner ? t("Omanik", "Собств.") : t("Üürnik", "Аренд.")}</span>
                  {r.payment_status === "debtor" && <Badge variant="destructive" className="text-xs">{t("Võlg", "Долг")}</Badge>}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
