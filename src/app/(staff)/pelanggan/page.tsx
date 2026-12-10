import type { Metadata } from "next";
import { requireSession } from "@/lib/session";
import { listCustomers } from "@/services/customers.service";
import {
  PelangganClient,
  type CustomerRow,
} from "@/components/ruang-cuci/pelanggan-client";

export const runtime = "nodejs";
export const metadata: Metadata = { title: "Data Pelanggan" };

export default async function PelangganPage() {
  await requireSession();
  const res = await listCustomers({ limit: 100, offset: 0 });

  const initialCustomers: CustomerRow[] = res.data.map((c) => ({
    id: c.id,
    name: c.name,
    phone: c.phone,
    address: c.address,
    notes: c.notes,
    createdAt: c.createdAt.toISOString(),
  }));

  return <PelangganClient initialCustomers={initialCustomers} />;
}
