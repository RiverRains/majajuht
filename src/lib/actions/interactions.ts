"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { getActiveOrgId } from "@/lib/utils/cookies";
import { z } from "zod";

const InteractionSchema = z.object({
  type: z.enum(["sms", "email", "call", "note", "complaint"]),
  direction: z.enum(["inbound", "outbound"]).default("outbound"),
  subject: z.string().nullable().default(null),
  body: z.string().default(""),
});

export async function createInteraction(residentId: string, formData: FormData) {
  const orgId = await getActiveOrgId();
  if (!orgId) throw new Error("No active org");

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  const parsed = InteractionSchema.safeParse({
    type: formData.get("type"),
    direction: formData.get("direction") ?? "outbound",
    subject: formData.get("subject") || null,
    body: formData.get("body") ?? "",
  });

  if (!parsed.success) throw new Error(parsed.error.message);

  const { error } = await supabase.from("interactions").insert({
    ...parsed.data,
    org_id: orgId,
    resident_id: residentId,
    created_by: user.id,
  });

  if (error) throw error;
  revalidatePath("/", "layout");
}

export async function deleteInteraction(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("interactions").delete().eq("id", id);
  if (error) throw error;
  revalidatePath("/", "layout");
}
