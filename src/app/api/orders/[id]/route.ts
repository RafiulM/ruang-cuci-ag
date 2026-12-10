import { ApiError, readJson, withApiSession } from "@/lib/api";
import { getOrder, updateOrder } from "@/services/orders.service";
import { orderIdSchema, updateOrderSchema } from "@/validators/orders";

export const runtime = "nodejs";
type Context = { params: Promise<{ id: string }> };

export function GET(request: Request, context: Context) {
  return withApiSession(request, async () => {
    const id = orderIdSchema.parse((await context.params).id);
    const order = await getOrder(id);
    if (!order) throw new ApiError(404, "NOT_FOUND", "Order not found.");
    return Response.json({ data: order });
  });
}

export function PATCH(request: Request, context: Context) {
  return withApiSession(request, async () => {
    const id = orderIdSchema.parse((await context.params).id);
    const input = updateOrderSchema.parse(await readJson(request));
    const order = await updateOrder(id, input);
    if (!order) throw new ApiError(404, "NOT_FOUND", "Order not found.");
    return Response.json({ data: order });
  });
}
