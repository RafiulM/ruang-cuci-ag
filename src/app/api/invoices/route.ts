import { withApiSession } from "@/lib/api";
import { listInvoices } from "@/services/invoices.service";
import { listInvoicesSchema } from "@/validators/invoices";

export const runtime = "nodejs";

export function GET(request: Request) {
  return withApiSession(request, async () => {
    const query = listInvoicesSchema.parse(
      Object.fromEntries(new URL(request.url).searchParams),
    );
    return Response.json(await listInvoices(query));
  });
}
