import type { Metadata } from "next";
import { requireSession } from "@/lib/session";
import { listServices } from "@/services/services.service";
import {
  LayananClient,
  type ServiceRow,
} from "@/components/ruang-cuci/layanan-client";

export const runtime = "nodejs";
export const metadata: Metadata = { title: "Layanan & Tarif" };

export default async function LayananPage() {
  await requireSession();
  const res = await listServices({ limit: 100, offset: 0 });

  const initialServices: ServiceRow[] = res.data.map((s) => ({
    id: s.id,
    name: s.name,
    unit: s.unit as "kg" | "pcs",
    price: s.price,
    estimatedDays: s.estimatedDays,
    isActive: s.isActive,
  }));

  return <LayananClient initialServices={initialServices} />;
}
