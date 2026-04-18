"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { getActiveOrgId } from "@/lib/utils/cookies";
import { ApartmentSchema } from "@/lib/validations/apartments";

async function getOrgId() {
  const orgId = await getActiveOrgId();
  if (!orgId) throw new Error("No active org");
  return orgId;
}

function parseForm(formData: FormData) {
  return ApartmentSchema.safeParse({
    number: formData.get("number"),
    area_m2: formData.get("area_m2") ?? 0,
    ownership_share_pct: formData.get("ownership_share_pct") ?? 0,
    floor: formData.get("floor") || null,
    entrance: formData.get("entrance") || null,
    rooms: formData.get("rooms") || null,
  });
}

export async function createApartment(formData: FormData) {
  const orgId = await getOrgId();
  const parsed = parseForm(formData);
  if (!parsed.success) throw new Error(parsed.error.message);

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("apartments")
    .insert({ ...parsed.data, org_id: orgId })
    .select()
    .single();

  if (error) throw error;
  revalidatePath("/", "layout");
  return data;
}

export async function updateApartment(id: string, formData: FormData) {
  const parsed = parseForm(formData);
  if (!parsed.success) throw new Error(parsed.error.message);

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("apartments")
    .update({ ...parsed.data, updated_at: new Date().toISOString() })
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  revalidatePath("/", "layout");
  return data;
}

export async function deleteApartment(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("apartments").delete().eq("id", id);
  if (error) throw error;
  revalidatePath("/", "layout");
}
