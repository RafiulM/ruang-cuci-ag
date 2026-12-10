import { withApiSession } from "@/lib/api";
import { getPeriodReport } from "@/services/reports.service";
import { reportQuerySchema } from "@/validators/reports";

export const runtime = "nodejs";

export function GET(request: Request) {
  return withApiSession(request, async () => {
    const query = reportQuerySchema.parse(
      Object.fromEntries(new URL(request.url).searchParams),
    );
    return Response.json({ data: await getPeriodReport(query) });
  });
}
