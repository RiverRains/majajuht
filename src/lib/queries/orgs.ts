import { createClient } from "@/lib/supabase/server";
import type { Organization } from "@/lib/types/database";

export async function getUserOrgs(): Promise<Organization[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("organizations")
    .select("*")
    .order("name");

  if (error) throw error;
  return data ?? [];
}

export async function getActiveOrg(orgId: string): Promise<Organization | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("organizations")
    .select("*")
    .eq("id", orgId)
    .single();

  if (error) return null;
  return data;
}
