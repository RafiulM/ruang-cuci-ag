import { ApiError, readJson, withApiSession } from "@/lib/api";
import { recordPayment } from "@/services/invoices.service";
import { createPaymentSchema, invoiceIdSchema } from "@/validators/invoices";

export const runtime = "nodejs";
type Context = { params: Promise<{ id: string }> };

export function POST(request: Request, context: Context) {
  return withApiSession(request, async (session) => {
    const id = invoiceIdSchema.parse((await context.params).id);
    const input = createPaymentSchema.parse(await readJson(request));
    const result = await recordPayment(session.user.id, id, input);
    if (!result) throw new ApiError(404, "NOT_FOUND", "Invoice not found.");
    return Response.json({ data: result }, { status: 201 });
  });
}
