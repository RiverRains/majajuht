import { z } from "zod";

export const ApartmentSchema = z.object({
  number: z.string().min(1, "Number on kohustuslik"),
  area_m2: z.coerce.number().min(0).default(0),
  ownership_share_pct: z.coerce.number().min(0).max(100).default(0),
  floor: z.coerce.number().int().nullable().default(null),
  entrance: z.string().nullable().default(null),
  rooms: z.coerce.number().int().min(0).nullable().default(null),
});

export type ApartmentFormData = z.infer<typeof ApartmentSchema>;
