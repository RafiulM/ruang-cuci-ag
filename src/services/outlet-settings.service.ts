import "server-only";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { outletSettings } from "@/db/schema";
import type { UpdateOutletSettingsInput } from "@/validators/outlet-settings";

const DEFAULT_OUTLET_ID = "default";

const outletFields = {
  id: outletSettings.id,
  name: outletSettings.name,
  address: outletSettings.address,
  phone: outletSettings.phone,
  invoiceFooter: outletSettings.invoiceFooter,
  updatedAt: outletSettings.updatedAt,
};

export async function getOutletSettings() {
  const [row] = await db
    .select(outletFields)
    .from(outletSettings)
    .where(eq(outletSettings.id, DEFAULT_OUTLET_ID))
    .limit(1);

  if (row) return row;

  return {
    id: DEFAULT_OUTLET_ID,
    name: "Ruang Cuci",
    address: "",
    phone: "",
    invoiceFooter: null as string | null,
    updatedAt: null as Date | null,
  };
}

export async function updateOutletSettings(input: UpdateOutletSettingsInput) {
  const current = await getOutletSettings();

  const nextValues = {
    id: DEFAULT_OUTLET_ID,
    name: input.name ?? current.name,
    address: input.address ?? current.address,
    phone: input.phone ?? current.phone,
    invoiceFooter:
      input.invoiceFooter !== undefined
        ? input.invoiceFooter
        : current.invoiceFooter,
  };

  const [saved] = await db
    .insert(outletSettings)
    .values(nextValues)
    .onConflictDoUpdate({
      target: outletSettings.id,
      set: {
        name: nextValues.name,
        address: nextValues.address,
        phone: nextValues.phone,
        invoiceFooter: nextValues.invoiceFooter,
      },
    })
    .returning(outletFields);

  return saved;
}
