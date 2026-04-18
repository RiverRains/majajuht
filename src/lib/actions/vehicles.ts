"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { getActiveOrgId } from "@/lib/utils/cookies";
import { z } from "zod";

const VehicleSchema = z.object({
  plate_number: z.string().min(1),
  make: z.string().default(""),
  color: z.string().default(""),
  resident_id: z.string().uuid(),
});

export async function createVehicle(formData: FormData) {
  const orgId = await getActiveOrgId();
  if (!orgId) throw new Error("No active org");

  const parsed = VehicleSchema.safeParse({
    plate_number: formData.get("plate_number"),
    make: formData.get("make") ?? "",
    color: formData.get("color") ?? "",
    resident_id: formData.get("resident_id"),
  });
  if (!parsed.success) throw new Error(parsed.error.message);

  const supabase = await createClient();
  const { error } = await supabase.from("vehicles").insert({ ...parsed.data, org_id: orgId });
  if (error) throw error;
  revalidatePath("/", "layout");
}

export async function updateVehicle(id: string, formData: FormData) {
  const parsed = VehicleSchema.safeParse({
    plate_number: formData.get("plate_number"),
    make: formData.get("make") ?? "",
    color: formData.get("color") ?? "",
    resident_id: formData.get("resident_id"),
  });
  if (!parsed.success) throw new Error(parsed.error.message);

  const supabase = await createClient();
  const { error } = await supabase.from("vehicles").update(parsed.data).eq("id", id);
  if (error) throw error;
  revalidatePath("/", "layout");
}

export async function deleteVehicle(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("vehicles").delete().eq("id", id);
  if (error) throw error;
  revalidatePath("/", "layout");
}
