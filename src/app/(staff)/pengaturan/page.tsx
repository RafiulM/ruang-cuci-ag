import type { Metadata } from "next";
import { requireSession } from "@/lib/session";
import { getOutletSettings } from "@/services/outlet-settings.service";
import { PengaturanClient } from "@/components/ruang-cuci/pengaturan-client";

export const runtime = "nodejs";
export const metadata: Metadata = { title: "Pengaturan Outlet" };

export default async function PengaturanPage() {
  const { user } = await requireSession();
  const outlet = await getOutletSettings();

  return (
    <PengaturanClient
      initialOutlet={{
        name: outlet.name,
        address: outlet.address,
        phone: outlet.phone,
        invoiceFooter: outlet.invoiceFooter ?? "",
        updatedAt: outlet.updatedAt ? outlet.updatedAt.toISOString() : null,
      }}
      staffUser={{
        name: user.name,
        email: user.email,
        role: user.role ?? "staff",
      }}
    />
  );
}
