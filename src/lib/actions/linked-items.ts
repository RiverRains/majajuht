"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { getActiveOrgId } from "@/lib/utils/cookies";
import { z } from "zod";

const LinkedItemSchema = z.object({
  type: z.enum(["storage_room", "parking_spot", "electronic_key", "gate_remote"]),
  identifier: z.string().min(1),
  notes: z.string().nullable().default(null),
  resident_id: z.string().uuid().nullable().default(null),
  apartment_id: z.string().uuid().nullable().default(null),
});

export async function createLinkedItem(formData: FormData) {
  const orgId = await getActiveOrgId();
  if (!orgId) throw new Error("No active org");

  const parsed = LinkedItemSchema.safeParse({
    type: formData.get("type"),
    identifier: formData.get("identifier"),
    notes: formData.get("notes") || null,
    resident_id: formData.get("resident_id") || null,
    apartment_id: formData.get("apartment_id") || null,
  });
  if (!parsed.success) throw new Error(parsed.error.message);

  const supabase = await createClient();
  const { error } = await supabase.from("linked_items").insert({ ...parsed.data, org_id: orgId });
  if (error) throw error;
  revalidatePath("/", "layout");
}

export async function updateLinkedItem(id: string, formData: FormData) {
  const parsed = LinkedItemSchema.safeParse({
    type: formData.get("type"),
    identifier: formData.get("identifier"),
    notes: formData.get("notes") || null,
    resident_id: formData.get("resident_id") || null,
    apartment_id: formData.get("apartment_id") || null,
  });
  if (!parsed.success) throw new Error(parsed.error.message);

  const supabase = await createClient();
  const { error } = await supabase.from("linked_items").update(parsed.data).eq("id", id);
  if (error) throw error;
  revalidatePath("/", "layout");
}

export async function deleteLinkedItem(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("linked_items").delete().eq("id", id);
  if (error) throw error;
  revalidatePath("/", "layout");
}
