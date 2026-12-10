import { z } from "zod";
import { normalizePhone } from "@/lib/laundry";

const customerName = z.string().trim().min(1).max(160);
const customerPhone = z
  .string()
  .trim()
  .min(6)
  .max(32)
  .refine((val) => normalizePhone(val).length >= 6, {
    message: "Phone number must contain at least 6 digits.",
  });
const nullableText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((v) => (v.length === 0 ? null : v))
    .nullable();

export const customerIdSchema = z.string().uuid();

export const createCustomerSchema = z
  .object({
    name: customerName,
    phone: customerPhone,
    address: nullableText(500).optional(),
    notes: nullableText(2_000).optional(),
  })
  .strict();

export const updateCustomerSchema = z
  .object({
    name: customerName.optional(),
    phone: customerPhone.optional(),
    address: nullableText(500).optional(),
    notes: nullableText(2_000).optional(),
  })
  .strict()
  .refine(
    (value) =>
      value.name !== undefined ||
      value.phone !== undefined ||
      value.address !== undefined ||
      value.notes !== undefined,
    "Provide at least one field to update.",
  );

export const listCustomersSchema = z
  .object({
    search: z.string().trim().max(160).optional(),
    limit: z.coerce.number().int().min(1).max(100).default(20),
    offset: z.coerce.number().int().min(0).max(1_000_000).default(0),
  })
  .strict();

export type CreateCustomerInput = z.infer<typeof createCustomerSchema>;
export type UpdateCustomerInput = z.infer<typeof updateCustomerSchema>;
export type ListCustomersInput = z.infer<typeof listCustomersSchema>;
