import {
  BadgeCheck,
  CheckCircle2,
  Clock3,
  Inbox,
  PackageCheck,
  Waves,
  Wind,
  XCircle,
} from "lucide-react";
import {
  formatPaymentMethodLabel,
  getStatusMeta,
} from "@/components/ruang-cuci/formatters";

export function OrderStatusBadge({
  status,
  compact = false,
}: {
  status: string;
  compact?: boolean;
}) {
  const meta = getStatusMeta(status);

  let bg = "var(--color-surface-subtle)";
  let color = "var(--color-text)";
  let Icon = Inbox;

  if (status === "dicuci") {
    bg = "var(--color-primary-soft)";
    color = "var(--color-primary-text)";
    Icon = Waves;
  } else if (status === "dikeringkan") {
    bg = "var(--color-primary-soft)";
    color = "var(--color-primary-text)";
    Icon = Wind;
  } else if (status === "siap_diambil") {
    bg = "var(--color-success-soft)";
    color = "var(--color-success-text)";
    Icon = PackageCheck;
  } else if (status === "sudah_diambil") {
    bg = "var(--color-success-soft)";
    color = "var(--color-success-text)";
    Icon = CheckCircle2;
  } else if (status === "dibatalkan") {
    bg = "var(--color-danger-soft)";
    color = "var(--color-danger-text)";
    Icon = XCircle;
  }

  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold whitespace-nowrap"
      style={{ backgroundColor: bg, color }}
    >
      <Icon className="size-3.5 shrink-0" aria-hidden="true" />
      <span>{compact ? meta.shortLabel : meta.label}</span>
    </span>
  );
}

export function PaymentStatusBadge({
  status,
  method,
}: {
  status: string;
  method?: string | null;
}) {
  const isPaid = status === "lunas";
  const methodLabel = formatPaymentMethodLabel(method);

  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap"
      style={{
        backgroundColor: isPaid
          ? "var(--color-success-soft)"
          : "var(--color-accent-soft)",
        color: isPaid
          ? "var(--color-success-text)"
          : "var(--color-accent-text)",
      }}
    >
      {isPaid ? (
        <BadgeCheck className="size-3.5 shrink-0" aria-hidden="true" />
      ) : (
        <Clock3 className="size-3.5 shrink-0" aria-hidden="true" />
      )}
      <span>
        {isPaid
          ? methodLabel
            ? `Lunas • ${methodLabel}`
            : "Lunas"
          : "Belum Lunas"}
      </span>
    </span>
  );
}
