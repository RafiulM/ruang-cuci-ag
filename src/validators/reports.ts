import { z } from "zod";

const isoDateString = z
  .string()
  .refine((val) => !Number.isNaN(Date.parse(val)), {
    message: "Provide a valid ISO date string.",
  })
  .transform((val) => new Date(val));

export const reportQuerySchema = z
  .object({
    from: isoDateString.optional(),
    to: isoDateString.optional(),
  })
  .strict()
  .refine(
    (value) => !value.from || !value.to || value.from <= value.to,
    "Parameter 'from' must be earlier than or equal to 'to'.",
  );

export const serviceEarningsQuerySchema = z
  .object({
    days: z.coerce
      .number()
      .int()
      .refine((val) => val === 7 || val === 14 || val === 30, {
        message: "Parameter 'days' must be 7, 14, or 30.",
      })
      .default(7),
  })
  .strict();

export type ReportQueryInput = z.infer<typeof reportQuerySchema>;
export type ServiceEarningsQueryInput = z.infer<
  typeof serviceEarningsQuerySchema
>;
