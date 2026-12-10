import { ApiError, readJson, withApiSession } from "@/lib/api";
import {
  deleteCustomer,
  getCustomer,
  updateCustomer,
} from "@/services/customers.service";
import { customerIdSchema, updateCustomerSchema } from "@/validators/customers";

export const runtime = "nodejs";
type Context = { params: Promise<{ id: string }> };

export function GET(request: Request, context: Context) {
  return withApiSession(request, async () => {
    const id = customerIdSchema.parse((await context.params).id);
    const customer = await getCustomer(id);
    if (!customer) throw new ApiError(404, "NOT_FOUND", "Customer not found.");
    return Response.json({ data: customer });
  });
}

export function PATCH(request: Request, context: Context) {
  return withApiSession(request, async () => {
    const id = customerIdSchema.parse((await context.params).id);
    const input = updateCustomerSchema.parse(await readJson(request));
    const customer = await updateCustomer(id, input);
    if (!customer) throw new ApiError(404, "NOT_FOUND", "Customer not found.");
    return Response.json({ data: customer });
  });
}

export function DELETE(request: Request, context: Context) {
  return withApiSession(request, async () => {
    const id = customerIdSchema.parse((await context.params).id);
    if (!(await deleteCustomer(id)))
      throw new ApiError(404, "NOT_FOUND", "Customer not found.");
    return new Response(null, { status: 204 });
  });
}
