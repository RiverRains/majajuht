"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";

export async function saveOrgSettings(orgId: string, enabledListTypes: string[]) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("org_settings")
    .upsert(
      { org_id: orgId, enabled_list_types: enabledListTypes, updated_at: new Date().toISOString() },
      { onConflict: "org_id" }
    );
  if (error) throw error;
  revalidatePath("/", "layout");
}

const OrgDetailsSchema = z.object({
  name: z.string().min(2),
  address: z.string().default(""),
  city: z.string().default(""),
  reg_code: z.string().default(""),
});

export async function updateOrgDetails(orgId: string, formData: FormData) {
  const parsed = OrgDetailsSchema.safeParse({
    name: formData.get("name"),
    address: formData.get("address") ?? "",
    city: formData.get("city") ?? "",
    reg_code: formData.get("reg_code") ?? "",
  });
  if (!parsed.success) throw new Error(parsed.error.message);

  const supabase = await createClient();
  const { error } = await supabase
    .from("organizations")
    .update({ ...parsed.data, updated_at: new Date().toISOString() })
    .eq("id", orgId);
  if (error) throw error;
  revalidatePath("/", "layout");
}
