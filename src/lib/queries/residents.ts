"use server";

import { createClient } from "@/lib/supabase/server";
import type { ResidentWithDetails } from "@/lib/types/database";

export async function getResidents(orgId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("residents")
    .select(`
      *,
      apartments(id, number, area_m2, floor)
    `)
    .eq("org_id", orgId)
    .order("name");

  if (error) throw error;
  return data as ResidentWithDetails[];
}

export async function getResident(id: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("residents")
    .select(`
      *,
      apartments(id, number, area_m2, floor, entrance, rooms, ownership_share_pct),
      vehicles(*),
      linked_items(*)
    `)
    .eq("id", id)
    .single();

  if (error) throw error;
  return data;
}

export async function searchResidents(orgId: string, query: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("residents")
    .select(`*, apartments(id, number, area_m2, floor)`)
    .eq("org_id", orgId)
    .or(`name.ilike.%${query}%,phone.ilike.%${query}%,email.ilike.%${query}%`)
    .order("name")
    .limit(50);

  if (error) throw error;
  return data as ResidentWithDetails[];
}
