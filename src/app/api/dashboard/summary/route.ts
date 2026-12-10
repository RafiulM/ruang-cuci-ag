import { withApiSession } from "@/lib/api";
import { getDashboardSummary } from "@/services/reports.service";

export const runtime = "nodejs";

export function GET(request: Request) {
  return withApiSession(request, async () => {
    return Response.json({ data: await getDashboardSummary() });
  });
}
