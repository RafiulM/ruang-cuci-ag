import { readJson, withApiSession } from "@/lib/api";
import {
  getOutletSettings,
  updateOutletSettings,
} from "@/services/outlet-settings.service";
import { updateOutletSettingsSchema } from "@/validators/outlet-settings";

export const runtime = "nodejs";

export function GET(request: Request) {
  return withApiSession(request, async () => {
    return Response.json({ data: await getOutletSettings() });
  });
}

export function PATCH(request: Request) {
  return withApiSession(request, async () => {
    const input = updateOutletSettingsSchema.parse(await readJson(request));
    return Response.json({ data: await updateOutletSettings(input) });
  });
}
