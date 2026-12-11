"use client";

import { useMemo, useState } from "react";
import { AlertCircle, LoaderCircle, TrendingUp } from "lucide-react";
import { formatRupiah } from "@/components/ruang-cuci/formatters";

export type ServiceEarningsRangeDays = 7 | 14 | 30;

export interface ServiceEarningsSeriesData {
  serviceId: string;
  serviceName: string;
  unit: string;
  totalEarnings: number;
  daily: Array<{
    date: string;
    amount: number;
  }>;
}

export interface ServiceEarningsChartData {
  days: number;
  from: string;
  to: string;
  dates: string[];
  totalEarnings: number;
  services: ServiceEarningsSeriesData[];
}

const SERIES_COLORS = [
  "var(--chart-series-1)",
  "var(--chart-series-2)",
  "var(--chart-series-3)",
  "var(--chart-series-4)",
  "var(--chart-series-5)",
  "var(--chart-series-6)",
  "var(--chart-series-7)",
  "var(--chart-series-8)",
] as const;

const RANGE_OPTIONS: ReadonlyArray<{
  days: ServiceEarningsRangeDays;
  label: string;
}> = [
  { days: 7, label: "7 Hari" },
  { days: 14, label: "14 Hari" },
  { days: 30, label: "30 Hari" },
];

const CHART_WIDTH = 760;
const CHART_HEIGHT = 276;
const PAD_TOP = 18;
const PAD_RIGHT = 20;
const PAD_BOTTOM = 36;
const PAD_LEFT = 74;
const PLOT_WIDTH = CHART_WIDTH - PAD_LEFT - PAD_RIGHT;
const PLOT_HEIGHT = CHART_HEIGHT - PAD_TOP - PAD_BOTTOM;

function formatUtcShortDate(dateKey: string): string {
  const date = new Date(`${dateKey}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return dateKey;
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    timeZone: "UTC",
  }).format(date);
}

function formatUtcFullDate(dateKey: string): string {
  const date = new Date(`${dateKey}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return dateKey;
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

function formatCompactRupiah(amount: number): string {
  if (amount <= 0) return "Rp 0";
  if (amount >= 1_000_000) {
    const val = amount / 1_000_000;
    const formatted = Number.isInteger(val)
      ? String(val)
      : val.toFixed(1).replace(".", ",");
    return `Rp ${formatted} jt`;
  }
  if (amount >= 1_000) {
    const val = amount / 1_000;
    const formatted = Number.isInteger(val)
      ? String(val)
      : val.toFixed(1).replace(".", ",");
    return `Rp ${formatted} rb`;
  }
  return `Rp ${Math.round(amount)}`;
}

function computeNiceYAxis(maxValue: number): { top: number; ticks: number[] } {
  if (maxValue <= 0) {
    return { top: 10_000, ticks: [0, 2_500, 5_000, 7_500, 10_000] };
  }
  const rawStep = maxValue / 4;
  const magnitude = 10 ** Math.floor(Math.log10(rawStep));
  const multipliers = [1, 1.5, 2, 2.5, 3, 4, 5, 7.5, 10];
  const chosen =
    multipliers.find((m) => m * magnitude >= rawStep) ?? multipliers[8];
  const step = Math.max(1, Math.ceil(chosen * magnitude));
  return {
    top: step * 4,
    ticks: [0, step, step * 2, step * 3, step * 4],
  };
}

function shouldShowXLabel(index: number, total: number): boolean {
  if (total <= 7) return true;
  if (index === total - 1) return true;
  if (total <= 14) {
    return (total - 1 - index) % 2 === 0;
  }
  return (total - 1 - index) % 5 === 0 || (index === 0 && total - 1 >= 5);
}

function buildMonotonePath(points: ReadonlyArray<{ x: number; y: number }>): string {
  const n = points.length;
  if (n === 0) return "";
  if (n === 1) return `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
  if (n === 2) {
    return `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)} L ${points[1].x.toFixed(2)} ${points[1].y.toFixed(2)}`;
  }

  const dx: number[] = new Array(n - 1);
  const slopes: number[] = new Array(n - 1);
  for (let i = 0; i < n - 1; i += 1) {
    dx[i] = points[i + 1].x - points[i].x;
    slopes[i] = dx[i] !== 0 ? (points[i + 1].y - points[i].y) / dx[i] : 0;
  }

  const tangents: number[] = new Array(n);
  tangents[0] = slopes[0];
  tangents[n - 1] = slopes[n - 2];
  for (let i = 1; i < n - 1; i += 1) {
    if (slopes[i - 1] * slopes[i] <= 0) {
      tangents[i] = 0;
    } else {
      const w1 = 2 * dx[i] + dx[i - 1];
      const w2 = dx[i] + 2 * dx[i - 1];
      tangents[i] =
        (w1 + w2) / (w1 / slopes[i - 1] + w2 / slopes[i]);
    }
  }

  for (let i = 0; i < n - 1; i += 1) {
    const m = slopes[i];
    if (m === 0) {
      tangents[i] = 0;
      tangents[i + 1] = 0;
    } else {
      const a = tangents[i] / m;
      const b = tangents[i + 1] / m;
      const h = Math.hypot(a, b);
      if (h > 3) {
        const scale = 3 / h;
        tangents[i] = scale * a * m;
        tangents[i + 1] = scale * b * m;
      }
    }
  }

  const segments: string[] = [
    `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`,
  ];
  for (let i = 0; i < n - 1; i += 1) {
    const step = dx[i] / 3;
    const cp1x = points[i].x + step;
    const cp1y = points[i].y + tangents[i] * step;
    const cp2x = points[i + 1].x - step;
    const cp2y = points[i + 1].y - tangents[i + 1] * step;
    segments.push(
      `C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${points[i + 1].x.toFixed(2)} ${points[i + 1].y.toFixed(2)}`,
    );
  }
  return segments.join(" ");
}

export function ServiceEarningsChart({
  data,
  days,
  onDaysChange,
  loading = false,
  error = "",
  onRetry,
}: {
  data: ServiceEarningsChartData;
  days: ServiceEarningsRangeDays;
  onDaysChange: (nextDays: ServiceEarningsRangeDays) => void;
  loading?: boolean;
  error?: string;
  onRetry?: () => void;
}) {
  const [hiddenServiceIds, setHiddenServiceIds] = useState<string[]>([]);
  const [hoveredServiceId, setHoveredServiceId] = useState<string | null>(null);
  const [activeDateIndex, setActiveDateIndex] = useState<number | null>(null);

  const coloredServices = useMemo(
    () =>
      data.services.map((service, idx) => ({
        ...service,
        color: SERIES_COLORS[idx % SERIES_COLORS.length],
      })),
    [data.services],
  );

  const hiddenSet = useMemo(
    () => new Set(hiddenServiceIds),
    [hiddenServiceIds],
  );

  const visibleServices = useMemo(
    () => coloredServices.filter((s) => !hiddenSet.has(s.serviceId)),
    [coloredServices, hiddenSet],
  );

  const maxAmount = useMemo(() => {
    let max = 0;
    for (const service of visibleServices) {
      for (const point of service.daily) {
        if (point.amount > max) max = point.amount;
      }
    }
    return max;
  }, [visibleServices]);

  const yAxis = useMemo(() => computeNiceYAxis(maxAmount), [maxAmount]);

  const dateCount = data.dates.length;
  const getX = (index: number) => {
    if (dateCount <= 1) return PAD_LEFT + PLOT_WIDTH / 2;
    return PAD_LEFT + (index / (dateCount - 1)) * PLOT_WIDTH;
  };
  const getY = (amount: number) => {
    const ratio = yAxis.top > 0 ? Math.min(1, Math.max(0, amount / yAxis.top)) : 0;
    return PAD_TOP + PLOT_HEIGHT - ratio * PLOT_HEIGHT;
  };

  function toggleService(serviceId: string) {
    setHiddenServiceIds((prev) =>
      prev.includes(serviceId)
        ? prev.filter((id) => id !== serviceId)
        : [...prev, serviceId],
    );
  }

  const activeDateKey =
    activeDateIndex !== null && activeDateIndex < data.dates.length
      ? data.dates[activeDateIndex]
      : null;

  const activeDateEntries = useMemo(() => {
    if (activeDateIndex === null) return [];
    return visibleServices
      .map((service) => ({
        serviceId: service.serviceId,
        serviceName: service.serviceName,
        color: service.color,
        amount: service.daily[activeDateIndex]?.amount ?? 0,
      }))
      .sort((a, b) => b.amount - a.amount);
  }, [activeDateIndex, visibleServices]);

  const activeDateTotal = useMemo(
    () => activeDateEntries.reduce((sum, entry) => sum + entry.amount, 0),
    [activeDateEntries],
  );

  const hasEarnings = coloredServices.length > 0 && data.totalEarnings > 0;
  const visibleTotalEarnings = visibleServices.reduce(
    (sum, s) => sum + s.totalEarnings,
    0,
  );
  const hasHiddenServices = coloredServices.some((s) =>
    hiddenSet.has(s.serviceId),
  );

  const tooltipAlignRight =
    activeDateIndex !== null &&
    dateCount > 1 &&
    activeDateIndex >= Math.ceil(dateCount / 2);
  const tooltipLeftPct =
    activeDateIndex !== null ? (getX(activeDateIndex) / CHART_WIDTH) * 100 : 0;

  return (
    <section
      aria-label="Grafik pendapatan per layanan"
      className="mb-6 rounded-2xl border p-4 sm:p-5"
      style={{
        backgroundColor: "var(--color-surface-elevated)",
        borderColor: "var(--color-border)",
      }}
    >
      {/* Header */}
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2
              className="text-xl font-semibold leading-tight"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Pendapatan per Layanan
            </h2>
            {loading ? (
              <LoaderCircle
                className="size-4 animate-spin motion-reduce:animate-none"
                style={{ color: "var(--color-text-muted)" }}
                aria-hidden="true"
              />
            ) : null}
          </div>
          <p
            className="mt-1 text-xs"
            style={{ color: "var(--color-text-secondary)" }}
          >
            {hasEarnings ? (
              <>
                Total{" "}
                <strong className="font-mono font-semibold tabular-nums">
                  {formatRupiah(
                    hasHiddenServices ? visibleTotalEarnings : data.totalEarnings,
                  )}
                </strong>{" "}
                dalam {data.days} hari terakhir • {visibleServices.length} dari{" "}
                {coloredServices.length} layanan ditampilkan
              </>
            ) : (
              <>
                Tren pendapatan harian dari pembayaran tercatat ({data.days} hari
                terakhir)
              </>
            )}
          </p>
        </div>

        <div
          role="group"
          aria-label="Rentang waktu grafik pendapatan layanan"
          className="inline-flex flex-wrap gap-1 rounded-lg border p-1"
          style={{
            backgroundColor: "var(--color-surface)",
            borderColor: "var(--color-border)",
          }}
        >
          {RANGE_OPTIONS.map((option) => {
            const active = days === option.days;
            return (
              <button
                key={option.days}
                type="button"
                aria-pressed={active}
                disabled={loading}
                onClick={() => {
                  setActiveDateIndex(null);
                  onDaysChange(option.days);
                }}
                className="rounded-md px-3 py-1.5 text-xs font-semibold transition-colors disabled:opacity-60"
                style={
                  active
                    ? {
                        backgroundColor: "var(--color-surface-elevated)",
                        color: "var(--color-primary-text)",
                      }
                    : { color: "var(--color-text-secondary)" }
                }
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Error State */}
      {error ? (
        <div
          role="alert"
          className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-xs"
          style={{
            backgroundColor: "var(--color-danger-soft)",
            borderColor: "var(--color-danger)",
            color: "var(--color-danger-text)",
          }}
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
          {onRetry ? (
            <button
              type="button"
              onClick={onRetry}
              className="rounded-md border px-2.5 py-1 font-semibold"
              style={{
                backgroundColor: "var(--color-surface-elevated)",
                borderColor: "var(--color-border-strong)",
                color: "var(--color-text)",
              }}
            >
              Coba Lagi
            </button>
          ) : null}
        </div>
      ) : null}

      {/* Body */}
      {!hasEarnings ? (
        <div
          className="flex flex-col items-center gap-2 rounded-xl border border-dashed px-4 py-10 text-center"
          style={{
            backgroundColor: "var(--color-bg)",
            borderColor: "var(--color-border)",
          }}
        >
          <TrendingUp
            className="size-7"
            style={{ color: "var(--color-text-muted)" }}
            aria-hidden="true"
          />
          <p className="text-sm font-semibold">
            Belum ada pendapatan layanan pada periode ini
          </p>
          <p
            className="max-w-md text-xs"
            style={{ color: "var(--color-text-secondary)" }}
          >
            Grafik multi-garis akan muncul otomatis setelah pembayaran invoice
            dicatat untuk masing-masing layanan.
          </p>
        </div>
      ) : (
        <>
          {/* Interactive Legend */}
          <div
            className="mb-4 flex flex-wrap items-center gap-2"
            role="group"
            aria-label="Filter garis layanan"
          >
            {coloredServices.map((service) => {
              const isVisible = !hiddenSet.has(service.serviceId);
              const isHighlighted = hoveredServiceId === service.serviceId;
              return (
                <button
                  key={service.serviceId}
                  type="button"
                  aria-pressed={isVisible}
                  onClick={() => toggleService(service.serviceId)}
                  onMouseEnter={() => setHoveredServiceId(service.serviceId)}
                  onMouseLeave={() => setHoveredServiceId(null)}
                  onFocus={() => setHoveredServiceId(service.serviceId)}
                  onBlur={() => setHoveredServiceId(null)}
                  className="inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs transition-opacity motion-reduce:transition-none"
                  style={{
                    backgroundColor: isHighlighted
                      ? "var(--color-surface)"
                      : "var(--color-bg)",
                    borderColor: isHighlighted
                      ? service.color
                      : "var(--color-border)",
                    opacity: isVisible ? 1 : 0.45,
                  }}
                >
                  <span
                    className="size-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: service.color }}
                    aria-hidden="true"
                  />
                  <span className="font-medium">{service.serviceName}</span>
                  <span
                    className="font-mono text-[11px] font-semibold tabular-nums"
                    style={{ color: "var(--color-text-secondary)" }}
                  >
                    {formatRupiah(service.totalEarnings)}
                  </span>
                </button>
              );
            })}

            {hasHiddenServices ? (
              <button
                type="button"
                onClick={() => setHiddenServiceIds([])}
                className="rounded-full border px-2.5 py-1.5 text-xs font-semibold hover:bg-secondary"
                style={{
                  borderColor: "var(--color-border-strong)",
                  color: "var(--color-primary-text)",
                }}
              >
                Tampilkan Semua
              </button>
            ) : null}
          </div>

          {visibleServices.length === 0 ? (
            <div
              className="flex flex-col items-center gap-2 rounded-xl border border-dashed px-4 py-8 text-center text-xs"
              style={{
                backgroundColor: "var(--color-bg)",
                borderColor: "var(--color-border)",
                color: "var(--color-text-secondary)",
              }}
            >
              <p>Semua garis layanan sedang disembunyikan.</p>
              <button
                type="button"
                onClick={() => setHiddenServiceIds([])}
                className="rounded-lg border px-3 py-1.5 font-semibold"
                style={{
                  backgroundColor: "var(--color-surface-elevated)",
                  borderColor: "var(--color-border-strong)",
                  color: "var(--color-text)",
                }}
              >
                Tampilkan Semua Layanan
              </button>
            </div>
          ) : (
            <div
              className="relative w-full"
              onMouseLeave={() => setActiveDateIndex(null)}
            >
              <svg
                viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
                role="img"
                aria-label={`Grafik multi-garis pendapatan harian untuk ${visibleServices.map((s) => s.serviceName).join(", ")} selama ${data.days} hari terakhir`}
                className="block h-auto w-full select-none overflow-visible"
              >
                {/* Horizontal gridlines & Y-axis labels */}
                {yAxis.ticks.map((tick) => {
                  const y = getY(tick);
                  return (
                    <g key={tick}>
                      <line
                        x1={PAD_LEFT}
                        x2={CHART_WIDTH - PAD_RIGHT}
                        y1={y}
                        y2={y}
                        stroke="var(--color-border)"
                        strokeDasharray={tick === 0 ? undefined : "3 4"}
                        strokeWidth={1}
                      />
                      <text
                        x={PAD_LEFT - 10}
                        y={y + 4}
                        textAnchor="end"
                        fill="var(--color-text-muted)"
                        fontSize={11}
                        fontFamily="var(--font-mono)"
                      >
                        {formatCompactRupiah(tick)}
                      </text>
                    </g>
                  );
                })}

                {/* X-axis date labels */}
                {data.dates.map((dateKey, idx) => {
                  if (!shouldShowXLabel(idx, dateCount)) return null;
                  const x = getX(idx);
                  const isActive = activeDateIndex === idx;
                  return (
                    <text
                      key={dateKey}
                      x={x}
                      y={CHART_HEIGHT - 10}
                      textAnchor={
                        idx === 0
                          ? "start"
                          : idx === dateCount - 1
                            ? "end"
                            : "middle"
                      }
                      fill={
                        isActive
                          ? "var(--color-text)"
                          : "var(--color-text-muted)"
                      }
                      fontWeight={isActive ? 600 : 400}
                      fontSize={11}
                      fontFamily="var(--font-mono)"
                    >
                      {formatUtcShortDate(dateKey)}
                    </text>
                  );
                })}

                {/* Vertical hover crosshair */}
                {activeDateIndex !== null ? (
                  <line
                    x1={getX(activeDateIndex)}
                    x2={getX(activeDateIndex)}
                    y1={PAD_TOP}
                    y2={PAD_TOP + PLOT_HEIGHT}
                    stroke="var(--color-border-strong)"
                    strokeDasharray="4 4"
                    strokeWidth={1.25}
                  />
                ) : null}

                {/* Multi-line paths */}
                {visibleServices.map((service) => {
                  const pathD = buildMonotonePath(
                    service.daily.map((point, idx) => ({
                      x: getX(idx),
                      y: getY(point.amount),
                    })),
                  );

                  const isDimmed =
                    hoveredServiceId !== null &&
                    hoveredServiceId !== service.serviceId;
                  const isHighlighted = hoveredServiceId === service.serviceId;

                  return (
                    <g
                      key={service.serviceId}
                      data-service-line={service.serviceName}
                      style={{
                        opacity: isDimmed ? 0.22 : 1,
                        transition: "opacity 150ms ease",
                      }}
                    >
                      <path
                        d={pathD}
                        fill="none"
                        stroke={service.color}
                        strokeWidth={isHighlighted ? 3.25 : 2.25}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />

                      {/* Point markers */}
                      {service.daily.map((point, idx) => {
                        const isPointActive = activeDateIndex === idx;
                        const showDot =
                          isPointActive ||
                          dateCount <= 7 ||
                          point.amount > 0;
                        if (!showDot) return null;
                        return (
                          <circle
                            key={`${service.serviceId}-${point.date}`}
                            cx={getX(idx)}
                            cy={getY(point.amount)}
                            r={isPointActive ? 5 : dateCount <= 7 ? 3.25 : 2.5}
                            fill={
                              isPointActive
                                ? service.color
                                : "var(--color-surface-elevated)"
                            }
                            stroke={
                              isPointActive
                                ? "var(--color-surface-elevated)"
                                : service.color
                            }
                            strokeWidth={2}
                          />
                        );
                      })}
                    </g>
                  );
                })}

                {/* Interactive hover & keyboard hit columns */}
                {data.dates.map((dateKey, idx) => {
                  const colStep =
                    dateCount > 1 ? PLOT_WIDTH / (dateCount - 1) : PLOT_WIDTH;
                  const xCenter = getX(idx);
                  const rectX = Math.max(PAD_LEFT, xCenter - colStep / 2);
                  const rectEnd = Math.min(
                    CHART_WIDTH - PAD_RIGHT,
                    xCenter + colStep / 2,
                  );
                  const summaryText = visibleServices
                    .map(
                      (s) =>
                        `${s.serviceName} ${formatRupiah(s.daily[idx]?.amount ?? 0)}`,
                    )
                    .join(", ");

                  return (
                    <rect
                      key={`hit-${dateKey}`}
                      x={rectX}
                      y={PAD_TOP}
                      width={Math.max(8, rectEnd - rectX)}
                      height={PLOT_HEIGHT}
                      fill="transparent"
                      tabIndex={0}
                      role="button"
                      aria-label={`${formatUtcFullDate(dateKey)}: ${summaryText}`}
                      onMouseEnter={() => setActiveDateIndex(idx)}
                      onFocus={() => setActiveDateIndex(idx)}
                      onBlur={() => setActiveDateIndex(null)}
                      onClick={() =>
                        setActiveDateIndex((prev) => (prev === idx ? null : idx))
                      }
                      style={{ cursor: "crosshair", outline: "none" }}
                    />
                  );
                })}
              </svg>

              {/* Floating Hover / Focus Tooltip */}
              {activeDateKey !== null ? (
                <div
                  role="tooltip"
                  className="pointer-events-none absolute top-2 z-10 min-w-[200px] max-w-[260px] rounded-xl border p-3 text-xs shadow-md"
                  style={{
                    backgroundColor: "var(--color-surface-elevated)",
                    borderColor: "var(--color-border-strong)",
                    left: tooltipAlignRight
                      ? undefined
                      : `min(calc(${tooltipLeftPct.toFixed(1)}% + 12px), calc(100% - 220px))`,
                    right: tooltipAlignRight
                      ? `min(calc(${(100 - tooltipLeftPct).toFixed(1)}% + 12px), calc(100% - 220px))`
                      : undefined,
                  }}
                >
                  <div
                    className="mb-2 flex items-center justify-between gap-3 border-b pb-1.5"
                    style={{ borderColor: "var(--color-border)" }}
                  >
                    <span className="font-semibold">
                      {formatUtcFullDate(activeDateKey)}
                    </span>
                    <span
                      className="font-mono font-semibold tabular-nums"
                      style={{ color: "var(--color-primary-text)" }}
                    >
                      {formatRupiah(activeDateTotal)}
                    </span>
                  </div>

                  <ul className="flex flex-col gap-1.5">
                    {activeDateEntries.map((entry) => (
                      <li
                        key={entry.serviceId}
                        className="flex items-center justify-between gap-3"
                      >
                        <span className="flex min-w-0 items-center gap-1.5">
                          <span
                            className="size-2 shrink-0 rounded-full"
                            style={{ backgroundColor: entry.color }}
                            aria-hidden="true"
                          />
                          <span className="truncate">{entry.serviceName}</span>
                        </span>
                        <span
                          className="shrink-0 font-mono font-semibold tabular-nums"
                          style={{
                            color:
                              entry.amount > 0
                                ? "var(--color-text)"
                                : "var(--color-text-muted)",
                          }}
                        >
                          {formatRupiah(entry.amount)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          )}
        </>
      )}
    </section>
  );
}
