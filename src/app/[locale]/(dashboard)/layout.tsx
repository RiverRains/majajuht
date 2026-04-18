import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { getUserOrgs } from "@/lib/queries/orgs";
import { getActiveOrgId } from "@/lib/utils/cookies";
import Sidebar from "@/components/layout/sidebar";
import Header from "@/components/layout/header";

export default async function DashboardLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect(`/${locale}/login`);
  }

  const orgs = await getUserOrgs();

  if (orgs.length === 0) {
    redirect(`/${locale}/onboarding`);
  }

  const savedOrgId = await getActiveOrgId();
  const activeOrg = orgs.find((o) => o.id === savedOrgId) ?? orgs[0];

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar locale={locale} activeOrgId={activeOrg.id} />
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        <Header
          orgs={orgs}
          activeOrg={activeOrg}
          locale={locale}
        />
        <main className="flex-1 overflow-y-auto p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
