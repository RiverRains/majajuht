import { createClient } from "@/lib/supabase/server";
import { redirect, notFound } from "next/navigation";
import { getResident } from "@/lib/queries/residents";
import { getInteractions } from "@/lib/queries/interactions";
import { getActiveOrgId } from "@/lib/utils/cookies";
import { getUserOrgs } from "@/lib/queries/orgs";
import ResidentCard from "@/components/residents/resident-card";

export default async function ResidentDetailPage({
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

  let resident;
  try {
    resident = await getResident(id);
  } catch {
    notFound();
  }

  if (resident.org_id !== activeOrg.id) notFound();

  const [interactions, apartmentsResult] = await Promise.all([
    getInteractions(id),
    supabase.from("apartments").select("id, number").eq("org_id", activeOrg.id).order("number"),
  ]);

  return (
    <ResidentCard
      resident={resident}
      interactions={interactions}
      apartments={apartmentsResult.data ?? []}
      locale={locale}
    />
  );
}
