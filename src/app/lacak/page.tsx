import type { Metadata } from "next";
import { LacakClient } from "@/components/ruang-cuci/lacak-client";

export const metadata: Metadata = {
  title: "Lacak Pesanan",
  description:
    "Pantau status cucian dan rincian tagihan Anda secara mandiri tanpa login.",
};

export default async function LacakPage({
  searchParams,
}: {
  searchParams: Promise<{ code?: string }>;
}) {
  const params = await searchParams;
  return <LacakClient initialCode={params.code ?? ""} />;
}
