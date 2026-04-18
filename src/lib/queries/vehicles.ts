"use server";

import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/lib/types/database";

export type VehicleWithResident = Database["public"]["Tables"]["vehicles"]["Row"] & {
  residents?: Pick<Database["public"]["Tables"]["residents"]["Row"], "id" | "name"> | null;
};

export async function getVehicles(orgId: string): Promise<VehicleWithResident[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("vehicles")
    .select(`*, residents(id, name)`)
    .eq("org_id", orgId)
    .order("plate_number");

  if (error) throw error;
  return data as VehicleWithResident[];
}
