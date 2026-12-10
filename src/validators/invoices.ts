import { z } from "zod";
import { PAYMENT_METHODS, PAYMENT_STATUSES } from "@/lib/laundry";

const isoDateString = z
  .string()
  .refine((val) => !Number.isNaN(Date.parse(val)), {
    message: "Provide a valid ISO date string.",
  })
  .transform((val) => new Date(val));

export const invoiceIdSchema = z.string().uuid();

export const listInvoicesSchema = z
  .object({
    paymentStatus: z.enum(PAYMENT_STATUSES).optional(),
    search: z.string().trim().max(160).optional(),
    from: isoDateString.optional(),
    to: isoDateString.optional(),
    limit: z.coerce.number().int().min(1).max(100).default(20),
    offset: z.coerce.number().int().min(0).max(1_000_000).default(0),
  })
  .strict()
  .refine(
    (value) => !value.from || !value.to || value.from <= value.to,
    "Parameter 'from' must be earlier than or equal to 'to'.",
  );

export const createPaymentSchema = z
  .object({
    method: z.enum(PAYMENT_METHODS),
    amount: z.number().int().positive().max(1_000_000_000).optional(),
    paidAt: isoDateString.optional(),
  })
  .strict();

export const updateInvoicePaymentStatusSchema = z
  .object({
    paymentStatus: z.enum(PAYMENT_STATUSES),
    method: z.enum(PAYMENT_METHODS).optional(),
    paidAt: isoDateString.optional(),
  })
  .strict()
  .refine(
    (value) => value.paymentStatus !== "lunas" || value.method !== undefined,
    {
      path: ["method"],
      message: "Payment method is required when marking an invoice as paid.",
    },
  );

export type ListInvoicesInput = z.infer<typeof listInvoicesSchema>;
export type CreatePaymentInput = z.infer<typeof createPaymentSchema>;
export type UpdateInvoicePaymentStatusInput = z.infer<
  typeof updateInvoicePaymentStatusSchema
>;
