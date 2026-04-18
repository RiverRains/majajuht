"use server";

import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/lib/types/database";

export type ApartmentWithResidents = Database["public"]["Tables"]["apartments"]["Row"] & {
  residents?: Pick<Database["public"]["Tables"]["residents"]["Row"], "id" | "name" | "payment_status">[];
};

export async function getApartments(orgId: string): Promise<ApartmentWithResidents[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("apartments")
    .select(`*, residents(id, name, payment_status)`)
    .eq("org_id", orgId)
    .order("number");

  if (error) throw error;
  return data as ApartmentWithResidents[];
}

export async function getApartment(id: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("apartments")
    .select(`*, residents(*)`)
    .eq("id", id)
    .single();

  if (error) throw error;
  return data;
}
