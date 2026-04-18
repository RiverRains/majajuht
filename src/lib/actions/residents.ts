"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { getActiveOrgId } from "@/lib/utils/cookies";
import { ResidentSchema } from "@/lib/validations/residents";

async function getOrgId() {
  const orgId = await getActiveOrgId();
  if (!orgId) throw new Error("No active org");
  return orgId;
}

export async function createResident(formData: FormData) {
  const orgId = await getOrgId();
  const parsed = ResidentSchema.safeParse({
    name: formData.get("name"),
    phone: formData.get("phone") ?? "",
    email: formData.get("email") ?? "",
    apartment_id: formData.get("apartment_id") || null,
    preferred_contact: formData.get("preferred_contact") ?? "phone",
    is_owner: formData.get("is_owner") === "true",
    payment_status: formData.get("payment_status") ?? "paid",
    months_behind: formData.get("months_behind") ?? 0,
    private_notes: formData.get("private_notes") ?? "",
  });

  if (!parsed.success) throw new Error(parsed.error.message);

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("residents")
    .insert({ ...parsed.data, org_id: orgId })
    .select()
    .single();

  if (error) throw error;
  revalidatePath("/", "layout");
  return data;
}

export async function updateResident(id: string, formData: FormData) {
  const parsed = ResidentSchema.safeParse({
    name: formData.get("name"),
    phone: formData.get("phone") ?? "",
    email: formData.get("email") ?? "",
    apartment_id: formData.get("apartment_id") || null,
    preferred_contact: formData.get("preferred_contact") ?? "phone",
    is_owner: formData.get("is_owner") === "true",
    payment_status: formData.get("payment_status") ?? "paid",
    months_behind: formData.get("months_behind") ?? 0,
    private_notes: formData.get("private_notes") ?? "",
  });

  if (!parsed.success) throw new Error(parsed.error.message);

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("residents")
    .update({ ...parsed.data, updated_at: new Date().toISOString() })
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  revalidatePath("/", "layout");
  return data;
}

export async function deleteResident(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("residents").delete().eq("id", id);
  if (error) throw error;
  revalidatePath("/", "layout");
}

export async function updateResidentNotes(id: string, notes: string) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("residents")
    .update({ private_notes: notes, updated_at: new Date().toISOString() })
    .eq("id", id);
  if (error) throw error;
  revalidatePath("/", "layout");
}
