import { ApiError, readJson, withApiSession } from "@/lib/api";
import { updateOrderStatus } from "@/services/orders.service";
import { orderIdSchema, updateOrderStatusSchema } from "@/validators/orders";

export const runtime = "nodejs";
type Context = { params: Promise<{ id: string }> };

export function PATCH(request: Request, context: Context) {
  return withApiSession(request, async (session) => {
    const id = orderIdSchema.parse((await context.params).id);
    const input = updateOrderStatusSchema.parse(await readJson(request));
    const order = await updateOrderStatus(session.user.id, id, input);
    if (!order) throw new ApiError(404, "NOT_FOUND", "Order not found.");
    return Response.json({ data: order });
  });
}
