import { ApiError, readJson, withApiSession } from "@/lib/api";
import {
  getInvoice,
  updateInvoicePaymentStatus,
} from "@/services/invoices.service";
import {
  invoiceIdSchema,
  updateInvoicePaymentStatusSchema,
} from "@/validators/invoices";

export const runtime = "nodejs";
type Context = { params: Promise<{ id: string }> };

export function GET(request: Request, context: Context) {
  return withApiSession(request, async () => {
    const id = invoiceIdSchema.parse((await context.params).id);
    const invoice = await getInvoice(id);
    if (!invoice) throw new ApiError(404, "NOT_FOUND", "Invoice not found.");
    return Response.json({ data: invoice });
  });
}

export function PATCH(request: Request, context: Context) {
  return withApiSession(request, async (session) => {
    const id = invoiceIdSchema.parse((await context.params).id);
    const input = updateInvoicePaymentStatusSchema.parse(
      await readJson(request),
    );
    const invoice = await updateInvoicePaymentStatus(
      session.user.id,
      id,
      input,
    );
    if (!invoice) throw new ApiError(404, "NOT_FOUND", "Invoice not found.");
    return Response.json({ data: invoice });
  });
}
