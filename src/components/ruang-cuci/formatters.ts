import type { OrderStatus, PaymentMethod } from "@/lib/laundry";

export interface StatusStageMeta {
  id: OrderStatus;
  step: string;
  label: string;
  shortLabel: string;
  nextStatus: OrderStatus | null;
  nextActionLabel: string | null;
  customerMessage: string;
}

export const WORKFLOW_STAGES: readonly StatusStageMeta[] = [
  {
    id: "diterima",
    step: "01",
    label: "Diterima",
    shortLabel: "Diterima",
    nextStatus: "dicuci",
    nextActionLabel: "Mulai Cuci",
    customerMessage:
      "Cucian Anda telah diterima dan tercatat di kasir outlet. Menunggu jadwal masuk mesin cuci.",
  },
  {
    id: "dicuci",
    step: "02",
    label: "Dicuci",
    shortLabel: "Dicuci",
    nextStatus: "dikeringkan",
    nextActionLabel: "Ke Setrika",
    customerMessage:
      "Cucian Anda sedang diproses di mesin cuci sesuai catatan layanan.",
  },
  {
    id: "dikeringkan",
    step: "03",
    label: "Dikeringkan / Disetrika",
    shortLabel: "Disetrika",
    nextStatus: "siap_diambil",
    nextActionLabel: "Siap Diambil",
    customerMessage:
      "Cucian sedang dikeringkan, disetrika uap, dan dilipat rapi sebelum masuk rak penyimpanan.",
  },
  {
    id: "siap_diambil",
    step: "04",
    label: "Siap Diambil",
    shortLabel: "Siap Diambil",
    nextStatus: "sudah_diambil",
    nextActionLabel: "Sudah Diambil",
    customerMessage:
      "Cucian Anda sudah selesai, wangi, dan rapi di rak penyimpanan. Silakan datang ke outlet dengan menunjukkan kode pesanan ini.",
  },
  {
    id: "sudah_diambil",
    step: "05",
    label: "Sudah Diambil",
    shortLabel: "Diambil",
    nextStatus: null,
    nextActionLabel: null,
    customerMessage:
      "Cucian telah diambil dan transaksi selesai. Terima kasih telah menggunakan layanan kami.",
  },
];

export const CANCELLED_STAGE_META: StatusStageMeta = {
  id: "dibatalkan",
  step: "—",
  label: "Dibatalkan",
  shortLabel: "Dibatalkan",
  nextStatus: null,
  nextActionLabel: null,
  customerMessage:
    "Pesanan ini telah dibatalkan. Silakan hubungi staff outlet bila Anda memerlukan informasi lebih lanjut.",
};

export function getStatusMeta(status: string): StatusStageMeta {
  if (status === "dibatalkan") return CANCELLED_STAGE_META;
  return (
    WORKFLOW_STAGES.find((stage) => stage.id === status) ?? WORKFLOW_STAGES[0]
  );
}

export function getStatusStageIndex(status: string): number {
  return WORKFLOW_STAGES.findIndex((stage) => stage.id === status);
}

export function formatRupiah(amount: number): string {
  return "Rp " + Math.round(amount).toLocaleString("id-ID");
}

export function formatQty(qty: number, unit: string): string {
  if (unit === "pcs") {
    return `${Math.round(qty)} pcs`;
  }
  return `${Number(qty).toFixed(1).replace(".", ",")} kg`;
}

export function formatDateTime(input: string | Date | null | undefined): string {
  if (!input) return "-";
  const date = typeof input === "string" ? new Date(input) : input;
  if (Number.isNaN(date.getTime())) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function formatShortDateTime(
  input: string | Date | null | undefined,
): string {
  if (!input) return "-";
  const date = typeof input === "string" ? new Date(input) : input;
  if (Number.isNaN(date.getTime())) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function formatDateOnly(input: string | Date | null | undefined): string {
  if (!input) return "-";
  const date = typeof input === "string" ? new Date(input) : input;
  if (Number.isNaN(date.getTime())) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function formatPaymentMethodLabel(
  method: PaymentMethod | string | null | undefined,
): string {
  if (method === "tunai") return "Tunai";
  if (method === "transfer") return "Transfer";
  return "";
}

export function isSameLocalDay(input: string | Date | null | undefined): boolean {
  if (!input) return false;
  const date = typeof input === "string" ? new Date(input) : input;
  if (Number.isNaN(date.getTime())) return false;
  const now = new Date();
  return (
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate()
  );
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "ST";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
