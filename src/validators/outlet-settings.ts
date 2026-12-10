import { z } from "zod";

const nullableFooter = z
  .string()
  .trim()
  .max(1_000)
  .transform((v) => (v.length === 0 ? null : v))
  .nullable();

export const updateOutletSettingsSchema = z
  .object({
    name: z.string().trim().min(1).max(160).optional(),
    address: z.string().trim().max(500).optional(),
    phone: z.string().trim().max(32).optional(),
    invoiceFooter: nullableFooter.optional(),
  })
  .strict()
  .refine(
    (value) =>
      value.name !== undefined ||
      value.address !== undefined ||
      value.phone !== undefined ||
      value.invoiceFooter !== undefined,
    "Provide at least one field to update.",
  );

export type UpdateOutletSettingsInput = z.infer<
  typeof updateOutletSettingsSchema
>;
