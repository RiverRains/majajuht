"use server";

import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/lib/types/database";

export type Interaction = Database["public"]["Tables"]["interactions"]["Row"];

export async function getInteractions(residentId: string): Promise<Interaction[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("interactions")
    .select("*")
    .eq("resident_id", residentId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data;
}
