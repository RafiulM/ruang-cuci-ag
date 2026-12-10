export const SERVICE_UNITS = ["kg", "pcs"] as const;
export type ServiceUnit = (typeof SERVICE_UNITS)[number];

export const ORDER_STATUSES = [
  "diterima",
  "dicuci",
  "dikeringkan",
  "siap_diambil",
  "sudah_diambil",
  "dibatalkan",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const ACTIVE_ORDER_STATUSES: readonly OrderStatus[] = [
  "diterima",
  "dicuci",
  "dikeringkan",
  "siap_diambil",
];

export const HISTORY_ORDER_STATUSES: readonly OrderStatus[] = [
  "sudah_diambil",
  "dibatalkan",
];

export const PAYMENT_STATUSES = ["belum_lunas", "lunas"] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export const PAYMENT_METHODS = ["tunai", "transfer"] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export const ORDER_STATUS_TRANSITIONS: Record<
  OrderStatus,
  readonly OrderStatus[]
> = {
  diterima: ["dicuci", "dibatalkan"],
  dicuci: ["dikeringkan", "dibatalkan"],
  dikeringkan: ["siap_diambil", "dibatalkan"],
  siap_diambil: ["sudah_diambil"],
  sudah_diambil: [],
  dibatalkan: [],
};

export function canTransitionOrderStatus(
  from: OrderStatus,
  to: OrderStatus,
): boolean {
  return ORDER_STATUS_TRANSITIONS[from].includes(to);
}

/**
 * Normalizes phone numbers for consistent lookup & customer tracking verification.
 * Strips non-digit characters and converts Indonesian +62 / 62 prefixes to leading 0.
 */
export function normalizePhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.startsWith("62") && digits.length >= 10) {
    return `0${digits.slice(2)}`;
  }
  return digits;
}

export function escapeLikePattern(value: string): string {
  return value.replace(/[%_\\]/g, (match) => `\\${match}`);
}
