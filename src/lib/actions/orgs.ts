"use server";

import { createClient } from "@/lib/supabase/server";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const ACTIVE_ORG_COOKIE = "majajuht_active_org";

export async function switchOrg(orgId: string) {
  const cookieStore = await cookies();
  cookieStore.set(ACTIVE_ORG_COOKIE, orgId, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
  });
  revalidatePath("/", "layout");
}

const CreateOrgSchema = z.object({
  name: z.string().min(2),
  address: z.string().default(""),
  city: z.string().default(""),
  reg_code: z.string().default(""),
});

export async function createOrg(formData: FormData) {
  "use server";
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  const parsed = CreateOrgSchema.safeParse({
    name: formData.get("name"),
    address: formData.get("address") ?? "",
    city: formData.get("city") ?? "",
    reg_code: formData.get("reg_code") ?? "",
  });
  if (!parsed.success) throw new Error("Invalid data");

  // Call security-definer RPC that bypasses RLS for the initial org creation
  const { data, error } = await supabase.rpc("create_org_for_user", {
    p_user_id: user.id,
    p_name: parsed.data.name,
    p_address: parsed.data.address,
    p_city: parsed.data.city,
    p_reg_code: parsed.data.reg_code,
  });
  if (error) throw error;

  const org = data as { id: string; name: string };

  const cookieStore = await cookies();
  cookieStore.set(ACTIVE_ORG_COOKIE, org.id, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });

  revalidatePath("/", "layout");
  return org;
}
