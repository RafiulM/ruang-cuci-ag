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

export type ReportQueryInput = z.infer<typeof reportQuerySchema>;
