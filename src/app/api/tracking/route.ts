import { ApiError, readJson, withPublicApi } from "@/lib/api";
import { lookupPublicOrder } from "@/services/tracking.service";
import { trackingLookupSchema } from "@/validators/tracking";

export const runtime = "nodejs";

export function POST(request: Request) {
  return withPublicApi(request, async () => {
    const input = trackingLookupSchema.parse(await readJson(request));
    const order = await lookupPublicOrder(input);
    if (!order) {
      throw new ApiError(
        404,
        "NOT_FOUND",
        "Order not found. Check your order code and phone number.",
      );
    }
    return Response.json({ data: order });
  });
}
