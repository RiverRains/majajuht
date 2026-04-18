import { createClient } from "@/lib/supabase/server";
import { redirect, notFound } from "next/navigation";
import { getActiveOrgId } from "@/lib/utils/cookies";
import { getUserOrgs } from "@/lib/queries/orgs";
import { getLinkedItems } from "@/lib/queries/linked-items";
import type { LinkedItemType } from "@/lib/queries/linked-items";
import LinkedItemsClient from "@/components/linked-items/linked-items-client";

const VALID_TYPES: LinkedItemType[] = ["storage_room", "parking_spot", "electronic_key", "gate_remote"];

const PAGE_TITLES: Record<LinkedItemType, { et: string; ru: string }> = {
  storage_room: { et: "Panipaigad", ru: "Кладовые" },
  parking_spot: { et: "Parkimiskohad", ru: "Парковки" },
  electronic_key: { et: "E-võtmed", ru: "Электронные ключи" },
  gate_remote: { et: "Väravapuldid", ru: "Пульты ворот" },
};

export default async function LinkedItemsPage({
  params,
}: {
  params: Promise<{ locale: string; type: string }>;
}) {
  const { locale, type } = await params;

  if (!VALID_TYPES.includes(type as LinkedItemType)) notFound();
  const itemType = type as LinkedItemType;

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(`/${locale}/login`);

  const orgs = await getUserOrgs();
  const savedOrgId = await getActiveOrgId();
  const activeOrg = orgs.find((o) => o.id === savedOrgId) ?? orgs[0];
  if (!activeOrg) redirect(`/${locale}/onboarding`);

  const [items, residentsResult, apartmentsResult] = await Promise.all([
    getLinkedItems(activeOrg.id, itemType),
    supabase.from("residents").select("id, name").eq("org_id", activeOrg.id).order("name"),
    supabase.from("apartments").select("id, number").eq("org_id", activeOrg.id).order("number"),
  ]);

  const title = PAGE_TITLES[itemType]?.[locale === "ru" ? "ru" : "et"] ?? type;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
      </div>
      <LinkedItemsClient
        items={items}
        itemType={itemType}
        residents={residentsResult.data ?? []}
        apartments={apartmentsResult.data ?? []}
        locale={locale}
      />
    </div>
  );
}
