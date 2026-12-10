import { z } from "zod";
import { normalizePhone } from "@/lib/laundry";

export const trackingLookupSchema = z
  .object({
    code: z
      .string()
      .trim()
      .min(4)
      .max(32)
      .transform((val) => val.toUpperCase()),
    phone: z
      .string()
      .trim()
      .min(6)
      .max(32)
      .refine((val) => normalizePhone(val).length >= 6, {
        message: "Phone number must contain at least 6 digits.",
      }),
  })
  .strict();

export type TrackingLookupInput = z.infer<typeof trackingLookupSchema>;
