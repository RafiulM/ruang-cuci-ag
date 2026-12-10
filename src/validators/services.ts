import { z } from "zod";
import { SERVICE_UNITS } from "@/lib/laundry";

const serviceName = z.string().trim().min(1).max(160);
const serviceUnit = z.enum(SERVICE_UNITS);
const servicePrice = z.number().int().min(0).max(100_000_000);
const serviceEstimatedDays = z.number().int().min(0).max(365);

const booleanQueryParam = z
  .enum(["true", "false"])
  .transform((value) => value === "true");

export const serviceIdSchema = z.string().uuid();

export const createServiceSchema = z
  .object({
    name: serviceName,
    unit: serviceUnit,
    price: servicePrice,
    estimatedDays: serviceEstimatedDays,
    isActive: z.boolean().default(true),
  })
  .strict();

export const updateServiceSchema = z
  .object({
    name: serviceName.optional(),
    unit: serviceUnit.optional(),
    price: servicePrice.optional(),
    estimatedDays: serviceEstimatedDays.optional(),
    isActive: z.boolean().optional(),
  })
  .strict()
  .refine(
    (value) =>
      value.name !== undefined ||
      value.unit !== undefined ||
      value.price !== undefined ||
      value.estimatedDays !== undefined ||
      value.isActive !== undefined,
    "Provide at least one field to update.",
  );

export const listServicesSchema = z
  .object({
    isActive: booleanQueryParam.optional(),
    search: z.string().trim().max(160).optional(),
    limit: z.coerce.number().int().min(1).max(100).default(50),
    offset: z.coerce.number().int().min(0).max(1_000_000).default(0),
  })
  .strict();

export type CreateServiceInput = z.infer<typeof createServiceSchema>;
export type UpdateServiceInput = z.infer<typeof updateServiceSchema>;
export type ListServicesInput = z.infer<typeof listServicesSchema>;
