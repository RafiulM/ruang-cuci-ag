import type { Metadata } from "next";
import { requireSession } from "@/lib/session";
import { listCustomers } from "@/services/customers.service";
import { listServices } from "@/services/services.service";
import {
  CucianBaruClient,
  type IntakeCustomerOption,
  type IntakeServiceOption,
} from "@/components/ruang-cuci/cucian-baru-client";

export const runtime = "nodejs";
export const metadata: Metadata = { title: "Catat Cucian Baru" };

export default async function CucianBaruPage({
  searchParams,
}: {
  searchParams: Promise<{ customerId?: string }>;
}) {
  await requireSession();
  const [params, customersRes, servicesRes] = await Promise.all([
    searchParams,
    listCustomers({ limit: 100, offset: 0 }),
    listServices({ isActive: true, limit: 100, offset: 0 }),
  ]);

  const initialCustomers: IntakeCustomerOption[] = customersRes.data.map(
    (c) => ({
      id: c.id,
      name: c.name,
      phone: c.phone,
      address: c.address,
      notes: c.notes,
    }),
  );

  const activeServices: IntakeServiceOption[] = servicesRes.data.map((s) => ({
    id: s.id,
    name: s.name,
    unit: s.unit as "kg" | "pcs",
    price: s.price,
    estimatedDays: s.estimatedDays,
  }));

  return (
    <CucianBaruClient
      initialCustomers={initialCustomers}
      activeServices={activeServices}
      preselectedCustomerId={params.customerId ?? ""}
    />
  );
}
