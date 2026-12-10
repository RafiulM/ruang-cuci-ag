import { ApiError, readJson, withApiSession } from "@/lib/api";
import {
  deleteService,
  getService,
  updateService,
} from "@/services/services.service";
import { serviceIdSchema, updateServiceSchema } from "@/validators/services";

export const runtime = "nodejs";
type Context = { params: Promise<{ id: string }> };

export function GET(request: Request, context: Context) {
  return withApiSession(request, async () => {
    const id = serviceIdSchema.parse((await context.params).id);
    const service = await getService(id);
    if (!service) throw new ApiError(404, "NOT_FOUND", "Service not found.");
    return Response.json({ data: service });
  });
}

export function PATCH(request: Request, context: Context) {
  return withApiSession(request, async () => {
    const id = serviceIdSchema.parse((await context.params).id);
    const input = updateServiceSchema.parse(await readJson(request));
    const service = await updateService(id, input);
    if (!service) throw new ApiError(404, "NOT_FOUND", "Service not found.");
    return Response.json({ data: service });
  });
}

export function DELETE(request: Request, context: Context) {
  return withApiSession(request, async () => {
    const id = serviceIdSchema.parse((await context.params).id);
    if (!(await deleteService(id)))
      throw new ApiError(404, "NOT_FOUND", "Service not found.");
    return new Response(null, { status: 204 });
  });
}
