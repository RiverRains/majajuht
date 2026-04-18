import { createClient } from "@/lib/supabase/server";
import { getActiveOrgId } from "@/lib/utils/cookies";
import { getUserOrgs } from "@/lib/queries/orgs";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Users, Building2, AlertCircle, MessageSquare } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function DashboardPage({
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

  const [
    { count: residentCount },
    { count: apartmentCount },
    { count: debtorCount },
    { data: recentInteractions },
  ] = await Promise.all([
    supabase.from("residents").select("*", { count: "exact", head: true }).eq("org_id", activeOrg.id),
    supabase.from("apartments").select("*", { count: "exact", head: true }).eq("org_id", activeOrg.id),
    supabase.from("residents").select("*", { count: "exact", head: true }).eq("org_id", activeOrg.id).eq("payment_status", "debtor"),
    supabase
      .from("interactions")
      .select("id, type, subject, body, created_at, residents(name)")
      .eq("org_id", activeOrg.id)
      .order("created_at", { ascending: false })
      .limit(10),
  ]);

  const t = (et: string, ru: string) => locale === "ru" ? ru : et;

  const stats = [
    {
      label: t("Elanikke", "Жильцов"),
      value: residentCount ?? 0,
      icon: Users,
      href: `/${locale}/residents`,
      color: "text-blue-600",
    },
    {
      label: t("Kortereid", "Квартир"),
      value: apartmentCount ?? 0,
      icon: Building2,
      href: `/${locale}/apartments`,
      color: "text-emerald-600",
    },
    {
      label: t("Võlglasi", "Должников"),
      value: debtorCount ?? 0,
      icon: AlertCircle,
      href: `/${locale}/residents`,
      color: debtorCount ? "text-red-600" : "text-muted-foreground",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{t("Ülevaade", "Обзор")}</h1>
        <p className="text-muted-foreground text-sm mt-1">{activeOrg.name}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {stats.map((stat) => (
          <Link key={stat.label} href={stat.href}>
            <Card className="hover:shadow-md transition-shadow cursor-pointer">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">{stat.label}</p>
                    <p className={`text-3xl font-bold mt-1 ${stat.color}`}>{stat.value}</p>
                  </div>
                  <stat.icon className={`h-8 w-8 ${stat.color} opacity-80`} />
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <MessageSquare className="h-4 w-4" />
            {t("Viimased suhtlused", "Последние взаимодействия")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {!recentInteractions || recentInteractions.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">
              {t("Suhtlusi pole veel lisatud", "Взаимодействий пока нет")}
            </p>
          ) : (
            <div className="space-y-3">
              {recentInteractions.map((interaction) => {
                const resident = Array.isArray(interaction.residents) ? (interaction.residents[0] as { name: string } | undefined) : (interaction.residents as { name: string } | null);
                return (
                  <div key={interaction.id} className="flex items-start gap-3 py-2 border-b last:border-0">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium">{resident?.name ?? "—"}</span>
                        <span className="text-xs text-muted-foreground capitalize">{interaction.type}</span>
                      </div>
                      {interaction.subject && (
                        <p className="text-sm text-muted-foreground truncate">{interaction.subject}</p>
                      )}
                    </div>
                    <span className="text-xs text-muted-foreground shrink-0">
                      {new Date(interaction.created_at).toLocaleDateString(locale === "ru" ? "ru-RU" : "et-EE")}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
