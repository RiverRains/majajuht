"use server";

import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/lib/types/database";

export type LinkedItemType = "storage_room" | "parking_spot" | "electronic_key" | "gate_remote";

export type LinkedItemWithRelations = Database["public"]["Tables"]["linked_items"]["Row"] & {
  residents?: Pick<Database["public"]["Tables"]["residents"]["Row"], "id" | "name"> | null;
  apartments?: Pick<Database["public"]["Tables"]["apartments"]["Row"], "id" | "number"> | null;
};

export async function getLinkedItems(orgId: string, type: LinkedItemType): Promise<LinkedItemWithRelations[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("linked_items")
    .select(`*, residents(id, name), apartments(id, number)`)
    .eq("org_id", orgId)
    .eq("type", type)
    .order("identifier");

  if (error) throw error;
  return data as LinkedItemWithRelations[];
}
