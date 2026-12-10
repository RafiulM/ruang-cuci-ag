import { readJson, withApiSession } from "@/lib/api";
import { createOrder, listOrders } from "@/services/orders.service";
import { createOrderSchema, listOrdersSchema } from "@/validators/orders";

export const runtime = "nodejs";

export function GET(request: Request) {
  return withApiSession(request, async () => {
    const query = listOrdersSchema.parse(
      Object.fromEntries(new URL(request.url).searchParams),
    );
    return Response.json(await listOrders(query));
  });
}

export function POST(request: Request) {
  return withApiSession(request, async (session) => {
    const input = createOrderSchema.parse(await readJson(request));
    const order = await createOrder(session.user.id, input);
    return Response.json(
      { data: order },
      { status: 201, headers: { Location: `/api/orders/${order.id}` } },
    );
  });
}
