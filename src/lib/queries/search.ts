"use server";

import { createClient } from "@/lib/supabase/server";

export interface SearchResult {
  type: "resident" | "apartment" | "vehicle" | "linked_item";
  id: string;
  title: string;
  subtitle: string;
  href: string;
}

export async function searchAll(query: string, orgId: string): Promise<SearchResult[]> {
  const supabase = await createClient();
  const results: SearchResult[] = [];

  // Search residents (name, phone, email)
  const { data: residents } = await supabase
    .from("residents")
    .select("id, name, phone, email, apartment_id, apartments(number)")
    .eq("org_id", orgId)
    .or(`name.ilike.%${query}%,phone.ilike.%${query}%,email.ilike.%${query}%`)
    .limit(5);

  if (residents) {
    for (const r of residents) {
      // Supabase returns joined rows as arrays even for FK relations
      const aptRaw = r.apartments as unknown;
      const apt = Array.isArray(aptRaw) ? (aptRaw[0] as { number: string } | undefined) : (aptRaw as { number: string } | null);
      results.push({
        type: "resident",
        id: r.id,
        title: r.name,
        subtitle: apt ? `Korter ${apt.number}` : (r.phone ?? r.email ?? ""),
        href: `/residents/${r.id}`,
      });
    }
  }

  // Search apartments
  const { data: apartments } = await supabase
    .from("apartments")
    .select("id, number, floor, area_m2")
    .eq("org_id", orgId)
    .ilike("number", `%${query}%`)
    .limit(3);

  if (apartments) {
    for (const a of apartments) {
      results.push({
        type: "apartment",
        id: a.id,
        title: `Korter ${a.number}`,
        subtitle: `${a.area_m2 ?? ""}m² · ${a.floor ?? ""}. korrus`,
        href: `/apartments/${a.id}`,
      });
    }
  }

  // Search vehicles by plate number
  const { data: vehicles } = await supabase
    .from("vehicles")
    .select("id, plate_number, make, color, resident_id, residents(name)")
    .eq("org_id", orgId)
    .ilike("plate_number", `%${query}%`)
    .limit(3);

  if (vehicles) {
    for (const v of vehicles) {
      const ownerRaw = v.residents as unknown;
      const owner = Array.isArray(ownerRaw) ? (ownerRaw[0] as { name: string } | undefined) : (ownerRaw as { name: string } | null);
      results.push({
        type: "vehicle",
        id: v.id,
        title: v.plate_number,
        subtitle: [v.make, v.color, owner?.name].filter(Boolean).join(" · "),
        href: `/vehicles`,
      });
    }
  }

  // Search linked items
  const { data: linkedItems } = await supabase
    .from("linked_items")
    .select("id, type, identifier, notes")
    .eq("org_id", orgId)
    .ilike("identifier", `%${query}%`)
    .limit(3);

  if (linkedItems) {
    for (const item of linkedItems) {
      results.push({
        type: "linked_item",
        id: item.id,
        title: item.identifier,
        subtitle: item.type,
        href: `/linked/${item.type}`,
      });
    }
  }

  return results;
}
