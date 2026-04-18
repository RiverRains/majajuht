import { z } from "zod";

export const ResidentSchema = z.object({
  name: z.string().min(1, "Nimi on kohustuslik"),
  phone: z.string().default(""),
  email: z.string().email().or(z.literal("")).default(""),
  apartment_id: z.string().uuid().nullable().default(null),
  preferred_contact: z.enum(["phone", "email", "sms"]).default("phone"),
  is_owner: z.boolean().default(true),
  payment_status: z.enum(["paid", "debtor"]).default("paid"),
  months_behind: z.coerce.number().int().min(0).default(0),
  private_notes: z.string().default(""),
});

export type ResidentFormData = z.infer<typeof ResidentSchema>;
