import { withApiSession } from "@/lib/api";
import { getDashboardServiceEarnings } from "@/services/reports.service";
import { serviceEarningsQuerySchema } from "@/validators/reports";

export const runtime = "nodejs";

export function GET(request: Request) {
  return withApiSession(request, async () => {
    const query = serviceEarningsQuerySchema.parse(
      Object.fromEntries(new URL(request.url).searchParams),
    );
    return Response.json({
      data: await getDashboardServiceEarnings(query),
    });
  });
}
