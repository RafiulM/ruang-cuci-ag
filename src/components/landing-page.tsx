"use client";

import { useState, useMemo, useRef, useEffect, useId, type FormEvent } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  Clock3,
  FileCheck2,
  History,
  Inbox,
  LayoutList,
  LoaderCircle,
  Menu,
  Minus,
  PackageCheck,
  Plus,
  Printer,
  ScanSearch,
  Search,
  Store,
  Ticket,
  Users,
  Wallet,
  Waves,
  Wind,
  X,
  XCircle,
} from "lucide-react";
import "@/app/landing.css";
import { ThemeToggle } from "@/components/theme-toggle";

type SceneId = "intake" | "status" | "invoice" | "track";
type PayMode = "belum_lunas" | "lunas_tunai" | "lunas_transfer";

interface StatusStage {
  id: string;
  step: string;
  label: string;
  shortLabel: string;
  trackLabel: string;
  staffAction: string;
  customerView: string;
  sampleHistory: string;
  icon: typeof Inbox;
}

interface PublicTrackedResult {
  orderCode: string;
  invoiceNumber: string;
  status: string;
  intakeDate: string;
  estimatedDone: string | null;
  totalAmount: number;
  paymentStatus: "belum_lunas" | "lunas";
  items: Array<{
    serviceName: string;
    unit: string;
    qty: number;
    subtotal: number;
  }>;
  statusHistory: Array<{
    status: string;
    createdAt: string;
  }>;
}

export interface LandingServiceItem {
  id: string;
  name: string;
  unit: "kg" | "pcs";
  price: number;
  estimatedDays: number;
}

export interface LandingOutletInfo {
  name: string;
  address: string;
  phone: string;
  invoiceFooter: string | null;
}

const MOTION_SCENE_IDS: SceneId[] = ["intake", "status", "invoice", "track"];

const STATUS_STAGES: StatusStage[] = [
  {
    id: "diterima",
    step: "01",
    label: "Diterima",
    shortLabel: "Diterima",
    trackLabel: "Diterima",
    staffAction:
      "Staff menimbang cucian, memilih layanan, dan menyimpan pesanan. Kode pesanan dan nomor invoice langsung dibuat otomatis.",
    customerView:
      "Cucian telah tercatat di outlet beserta rincian layanan, total tagihan, dan estimasi selesai.",
    sampleHistory: "10 Jun, 09:15 • Dicatat oleh Dina (Staff)",
    icon: Inbox,
  },
  {
    id: "dicuci",
    step: "02",
    label: "Dicuci",
    shortLabel: "Dicuci",
    trackLabel: "Dicuci",
    staffAction:
      "Satu klik saat cucian masuk mesin. Catatan pelanggan seperti tanpa pewangi tampil jelas di kartu pesanan.",
    customerView:
      "Pesanan sedang diproses di mesin cuci sesuai jadwal antrean outlet.",
    sampleHistory: "11 Jun, 08:30 • Diperbarui oleh Dina (Staff)",
    icon: Waves,
  },
  {
    id: "dikeringkan",
    step: "03",
    label: "Dikeringkan / Disetrika",
    shortLabel: "Disetrika",
    trackLabel: "Setrika",
    staffAction:
      "Memindahkan pesanan ke tahap pengeringan, setrika uap, dan pelipatan agar mudah dipantau sebelum masuk rak.",
    customerView: "Cucian sedang dikeringkan dan dirapikan sebelum dikemas.",
    sampleHistory: "12 Jun, 10:15 • Diperbarui oleh Dina (Staff)",
    icon: Wind,
  },
  {
    id: "siap_diambil",
    step: "04",
    label: "Siap Diambil",
    shortLabel: "Siap Diambil",
    trackLabel: "Siap",
    staffAction:
      "Cucian sudah rapi di rak penyimpanan. Filter Siap Diambil memudahkan staff saat pelanggan tiba di meja kasir.",
    customerView:
      "Cucian sudah selesai dan siap diambil di outlet dengan menunjukkan kode pesanan.",
    sampleHistory: "12 Jun, 14:20 • Diperbarui oleh Dina (Staff)",
    icon: PackageCheck,
  },
  {
    id: "sudah_diambil",
    step: "05",
    label: "Sudah Diambil",
    shortLabel: "Diambil",
    trackLabel: "Diambil",
    staffAction:
      "Saat pelanggan membayar tunai atau transfer di tempat, staff menandai invoice lunas dan pesanan berpindah ke riwayat.",
    customerView:
      "Cucian telah diambil dan transaksi tercatat selesai beserta status pelunasannya.",
    sampleHistory: "12 Jun, 17:45 • Diselesaikan oleh Dina (Staff)",
    icon: CheckCircle2,
  },
];

const NOTE_PRESETS = [
  { id: "note-none", label: "Tanpa catatan khusus", text: "" },
  { id: "note-fragrance", label: "Tanpa pewangi", text: "Jangan pakai pewangi" },
  {
    id: "note-white",
    label: "Pisahkan baju putih",
    text: "Pisahkan pakaian putih saat dicuci",
  },
];

function formatEstimateFromDays(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

function formatDateTimeId(iso: string | null | undefined): string {
  if (!iso) return "-";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}

function getStageIndexFromStatus(status: string): number {
  const idx = STATUS_STAGES.findIndex((s) => s.id === status);
  return idx >= 0 ? idx : 0;
}

function formatRupiah(amount: number): string {
  return "Rp " + Math.round(amount).toLocaleString("id-ID");
}

function formatQty(value: number, unit: "kg" | "pcs"): string {
  if (unit === "pcs") {
    return `${Math.round(value)} pcs`;
  }
  return `${Number(value).toFixed(1).replace(".", ",")} kg`;
}

function StatusBadge({ statusIndex }: { statusIndex: number }) {
  const stage = STATUS_STAGES[statusIndex] || STATUS_STAGES[0];
  const Icon = stage.icon;
  let bg = "var(--color-surface-subtle)";
  let color = "var(--color-text)";

  if (statusIndex === 1 || statusIndex === 2) {
    bg = "var(--color-primary-soft)";
    color = "var(--color-primary-text)";
  } else if (statusIndex === 3 || statusIndex === 4) {
    bg = "var(--color-success-soft)";
    color = "var(--color-success-text)";
  }

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "var(--space-1)",
        padding: "var(--space-1) var(--space-3)",
        borderRadius: "var(--radius-pill)",
        backgroundColor: bg,
        color,
        fontSize: "var(--text-xs)",
        fontWeight: "var(--weight-semibold)",
        lineHeight: "var(--leading-snug)",
        whiteSpace: "nowrap",
      }}
    >
      <Icon size={13} aria-hidden="true" />
      {stage.shortLabel}
    </span>
  );
}

function PaymentBadge({
  status,
  method,
}: {
  status: "belum_lunas" | "lunas";
  method: string | null;
}) {
  const isPaid = status === "lunas";
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "var(--space-1)",
        padding: "var(--space-1) var(--space-3)",
        borderRadius: "var(--radius-pill)",
        backgroundColor: isPaid
          ? "var(--color-success-soft)"
          : "var(--color-accent-soft)",
        color: isPaid ? "var(--color-success-text)" : "var(--color-accent-text)",
        fontSize: "var(--text-xs)",
        fontWeight: "var(--weight-semibold)",
        lineHeight: "var(--leading-snug)",
        whiteSpace: "nowrap",
      }}
    >
      {isPaid ? (
        <BadgeCheck size={13} aria-hidden="true" />
      ) : (
        <Clock3 size={13} aria-hidden="true" />
      )}
      {isPaid ? (method ? `Lunas • ${method}` : "Lunas") : "Belum Lunas"}
    </span>
  );
}

function ProgressTrack({
  currentIndex,
  onDark = false,
}: {
  currentIndex: number;
  onDark?: boolean;
}) {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(5, minmax(0, 1fr))",
        gap: "var(--space-2)",
      }}
      aria-label={`Tahap ${currentIndex + 1} dari ${STATUS_STAGES.length}`}
    >
      {STATUS_STAGES.map((stage, idx) => {
        const isReached = idx <= currentIndex;
        const barColor = isReached
          ? onDark
            ? "var(--color-primary-inverse)"
            : "var(--color-primary)"
          : onDark
            ? "var(--color-border-inverse)"
            : "var(--color-border)";

        return (
          <div
            key={stage.id}
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "var(--space-1)",
              minWidth: "var(--space-0)",
            }}
          >
            <div
              style={{
                height: "var(--space-1)",
                borderRadius: "var(--radius-pill)",
                backgroundColor: barColor,
              }}
            />
            <span
              style={{
                fontSize: "var(--text-xs)",
                fontWeight:
                  idx === currentIndex
                    ? "var(--weight-semibold)"
                    : "var(--weight-regular)",
                color:
                  idx === currentIndex
                    ? onDark
                      ? "var(--color-text-inverse)"
                      : "var(--color-text)"
                    : onDark
                      ? "var(--color-text-inverse-muted)"
                      : "var(--color-text-muted)",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {stage.trackLabel}
            </span>
          </div>
        );
      })}
    </div>
  );
}

function BrandMark() {
  return (
    <svg
      width="32"
      height="32"
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      style={{ flexShrink: 0 }}
    >
      <rect x="1" y="1" width="30" height="30" rx="9" fill="var(--color-primary)" />
      <path
        d="M9 11.5C11.5 9.8 14 9.8 16 11.5C18 13.2 20.5 13.2 23 11.5"
        stroke="var(--color-text-inverse)"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M9 16.5C11.5 14.8 14 14.8 16 16.5C18 18.2 20.5 18.2 23 16.5"
        stroke="var(--color-text-inverse)"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M11.5 21.5H20.5"
        stroke="var(--color-primary-inverse)"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function HeroCheckmark() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      style={{ flexShrink: 0 }}
    >
      <path
        d="M 3 8.5 L 6.5 12 L 13 4.5"
        stroke="var(--color-primary)"
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ScaleLeftSvg() {
  return (
    <g>
      <path
        className="rc-svg-sparkle-a"
        d="M 44 120 L 47 112 L 50 120 L 58 123 L 50 126 L 47 134 L 44 126 L 36 123 Z"
        fill="var(--color-primary)"
      />
      <path
        className="rc-svg-sparkle-b"
        d="M 220 132 L 222.5 126 L 225 132 L 231 134.5 L 225 137 L 222.5 143 L 220 137 L 214 134.5 Z"
        fill="var(--color-accent-warm)"
      />

      <g className="rc-svg-pan">
        <rect
          x="123"
          y="180"
          width="18"
          height="18"
          rx="4"
          fill="var(--color-border-strong)"
          stroke="var(--color-text)"
          strokeWidth="2.2"
        />
        <rect
          x="50"
          y="172"
          width="164"
          height="12"
          rx="6"
          fill="var(--color-surface-elevated)"
          stroke="var(--color-text)"
          strokeWidth="2.4"
        />
      </g>

      <g className="rc-svg-stack">
        <rect
          x="66"
          y="144"
          width="132"
          height="28"
          rx="9"
          fill="var(--color-primary-soft)"
          stroke="var(--color-text)"
          strokeWidth="2.3"
        />
        <line
          x1="82"
          y1="158"
          x2="182"
          y2="158"
          stroke="var(--color-primary)"
          strokeWidth="2"
          strokeLinecap="round"
        />

        <rect
          x="76"
          y="118"
          width="112"
          height="26"
          rx="9"
          fill="var(--color-surface-elevated)"
          stroke="var(--color-text)"
          strokeWidth="2.3"
        />
        <path
          d="M 114 118 L 132 130 L 150 118"
          stroke="var(--color-text)"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        <rect
          x="88"
          y="94"
          width="88"
          height="24"
          rx="8"
          fill="var(--color-accent-soft)"
          stroke="var(--color-text)"
          strokeWidth="2.3"
        />
        <line
          x1="102"
          y1="106"
          x2="162"
          y2="106"
          stroke="var(--color-accent-warm)"
          strokeWidth="2"
          strokeLinecap="round"
        />

        <path
          d="M 174 108 L 188 116"
          stroke="var(--color-text)"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <rect
          x="184"
          y="114"
          width="21"
          height="28"
          rx="4.5"
          transform="rotate(-10 184 114)"
          fill="var(--color-accent-warm)"
          stroke="var(--color-text)"
          strokeWidth="2"
        />
        <circle cx="194" cy="121" r="2.2" fill="var(--color-surface-elevated)" />
      </g>

      <path
        d="M 62 284 L 76 204 Q 80 194 92 194 L 172 194 Q 184 194 188 204 L 202 284 Q 204 292 195 292 L 69 292 Q 60 292 62 284 Z"
        fill="var(--color-surface-elevated)"
        stroke="var(--color-text)"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <rect x="76" y="278" width="112" height="7" rx="3.5" fill="var(--color-surface)" />

      <circle cx="132" cy="244" r="32" fill="var(--color-bg)" stroke="var(--color-text)" strokeWidth="2.3" />
      <path
        d="M 108 244 A 24 24 0 0 1 156 244"
        stroke="var(--color-border-strong)"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M 113 227 A 24 24 0 0 1 152 229"
        stroke="var(--color-primary)"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <g className="rc-svg-needle">
        <line
          x1="132"
          y1="244"
          x2="132"
          y2="222"
          stroke="var(--color-accent-warm)"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
      </g>
      <circle cx="132" cy="244" r="4.8" fill="var(--color-text)" />
      <circle cx="132" cy="244" r="2" fill="var(--color-surface-elevated)" />
    </g>
  );
}

function WasherLeftSvg({ drumClipId }: { drumClipId: string }) {
  return (
    <g>
      <circle
        className="rc-svg-bubble-a"
        cx="44"
        cy="148"
        r="8"
        fill="var(--color-surface-elevated)"
        stroke="var(--color-primary)"
        strokeWidth="1.8"
      />
      <circle
        className="rc-svg-bubble-b"
        cx="34"
        cy="122"
        r="5"
        fill="var(--color-primary-soft)"
        stroke="var(--color-primary)"
        strokeWidth="1.6"
      />
      <circle
        className="rc-svg-bubble-c"
        cx="222"
        cy="116"
        r="6.5"
        fill="var(--color-surface-elevated)"
        stroke="var(--color-primary)"
        strokeWidth="1.8"
      />

      <rect
        x="56"
        y="92"
        width="152"
        height="198"
        rx="18"
        fill="var(--color-surface-elevated)"
        stroke="var(--color-text)"
        strokeWidth="2.4"
      />
      <line x1="56" y1="132" x2="208" y2="132" stroke="var(--color-text)" strokeWidth="2.2" />
      <rect
        x="70"
        y="104"
        width="46"
        height="16"
        rx="5"
        fill="var(--color-surface)"
        stroke="var(--color-text)"
        strokeWidth="1.9"
      />
      <line x1="82" y1="112" x2="104" y2="112" stroke="var(--color-text)" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="134" cy="112" r="4" fill="var(--color-primary)" />
      <circle cx="148" cy="112" r="4" fill="var(--color-success)" />
      <circle cx="182" cy="112" r="10" fill="var(--color-surface)" stroke="var(--color-text)" strokeWidth="2.1" />
      <line x1="182" y1="112" x2="188" y2="106" stroke="var(--color-primary)" strokeWidth="2.2" strokeLinecap="round" />

      <circle cx="132" cy="208" r="56" fill="var(--color-surface)" stroke="var(--color-text)" strokeWidth="2.4" />
      <circle cx="132" cy="208" r="42" fill="var(--color-bg)" stroke="var(--color-text)" strokeWidth="2.1" />

      <g clipPath={`url(#${drumClipId})`}>
        <path
          className="rc-svg-wave-b"
          d="M 74 204 Q 96 192 118 204 T 162 204 T 206 204 L 206 260 L 74 260 Z"
          fill="var(--color-primary-soft)"
        />
        <g className="rc-svg-drum-spin">
          <rect
            x="108"
            y="182"
            width="24"
            height="15"
            rx="7.5"
            transform="rotate(-18 120 190)"
            fill="var(--color-accent-soft)"
            stroke="var(--color-accent-warm)"
            strokeWidth="1.9"
          />
          <rect
            x="136"
            y="214"
            width="25"
            height="15"
            rx="7.5"
            transform="rotate(22 148 222)"
            fill="var(--color-surface-elevated)"
            stroke="var(--color-primary)"
            strokeWidth="1.9"
          />
          <circle cx="152" cy="190" r="5" fill="var(--color-surface-elevated)" />
          <circle cx="112" cy="222" r="4.5" fill="var(--color-primary-inverse)" />
        </g>
        <path
          className="rc-svg-wave-a"
          d="M 72 214 Q 96 204 120 214 T 168 214 T 212 214 L 212 260 L 72 260 Z"
          fill="var(--color-primary)"
          fillOpacity="0.86"
        />
        <path
          d="M 103 184 A 34 34 0 0 1 124 174"
          stroke="var(--color-surface-elevated)"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </g>
      <rect x="176" y="198" width="7" height="20" rx="3.5" fill="var(--color-text)" />
    </g>
  );
}

function ReceiptLeftSvg({ paperClipId }: { paperClipId: string }) {
  return (
    <g>
      <rect x="34" y="68" width="176" height="54" rx="14" fill="var(--color-ink)" stroke="var(--color-border-inverse)" strokeWidth="1.4" />
      <rect x="48" y="79" width="96" height="8" rx="4" fill="var(--color-ink-soft)" />
      <circle cx="178" cy="83" r="4.5" fill="var(--color-primary-inverse)" />
      <circle cx="192" cy="83" r="4.5" fill="var(--color-success)" />
      <rect x="58" y="102" width="128" height="9" rx="4.5" fill="var(--color-ink-soft)" />

      <g clipPath={`url(#${paperClipId})`}>
        <g className="rc-svg-receipt">
          <path
            d="M 68 104 L 176 104 L 176 266 L 166 259 L 156 266 L 146 259 L 136 266 L 126 259 L 116 266 L 106 259 L 96 266 L 86 259 L 76 266 L 68 260 Z"
            fill="var(--color-surface-elevated)"
            stroke="var(--color-text)"
            strokeWidth="2.3"
            strokeLinejoin="round"
          />
          <rect x="82" y="122" width="18" height="18" rx="5" fill="var(--color-primary)" />
          <path
            d="M 86 130 Q 91 127 96 130"
            stroke="var(--color-surface-elevated)"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <rect x="106" y="124" width="54" height="6" rx="3" fill="var(--color-text)" />
          <rect x="106" y="134" width="38" height="4.5" rx="2" fill="var(--color-border-strong)" />

          <line
            x1="82"
            y1="152"
            x2="162"
            y2="152"
            stroke="var(--color-border-strong)"
            strokeWidth="1.6"
            strokeDasharray="3.5 3.5"
          />
          <rect x="82" y="164" width="48" height="5" rx="2.5" fill="var(--color-text-secondary)" />
          <rect x="138" y="164" width="24" height="5" rx="2.5" fill="var(--color-text)" />
          <rect x="82" y="178" width="38" height="5" rx="2.5" fill="var(--color-border-strong)" />
          <rect x="142" y="178" width="20" height="5" rx="2.5" fill="var(--color-border-strong)" />

          <line
            x1="82"
            y1="194"
            x2="162"
            y2="194"
            stroke="var(--color-border-strong)"
            strokeWidth="1.6"
            strokeDasharray="3.5 3.5"
          />
          <rect x="82" y="205" width="30" height="6" rx="3" fill="var(--color-text-muted)" />
          <rect x="128" y="204" width="34" height="8" rx="3.5" fill="var(--color-primary)" />

          <g className="rc-svg-stamp-mark">
            <rect
              x="88"
              y="222"
              width="68"
              height="24"
              rx="5"
              fill="var(--color-success-soft)"
              stroke="var(--color-success)"
              strokeWidth="2"
            />
            <text
              x="122"
              y="238"
              textAnchor="middle"
              fill="var(--color-success-text)"
              fontFamily="var(--font-mono)"
              fontSize="10.5"
              fontWeight="700"
              letterSpacing="0.8"
            >
              LUNAS
            </text>
          </g>
        </g>
      </g>

      <g className="rc-svg-stamper">
        <circle
          cx="216"
          cy="176"
          r="12"
          fill="var(--color-accent-soft)"
          stroke="var(--color-text)"
          strokeWidth="2.2"
        />
        <path
          d="M 210 187 L 207 208 L 225 208 L 222 187 Z"
          fill="var(--color-accent-soft)"
          stroke="var(--color-text)"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <rect
          x="188"
          y="208"
          width="56"
          height="13"
          rx="5"
          fill="var(--color-accent-warm)"
          stroke="var(--color-text)"
          strokeWidth="2.2"
        />
        <rect
          x="193"
          y="221"
          width="46"
          height="7"
          rx="3"
          fill="var(--color-success)"
          stroke="var(--color-text)"
          strokeWidth="1.9"
        />
      </g>

      <path
        className="rc-svg-sparkle-a"
        d="M 46 218 L 49 212 L 52 218 L 58 221 L 52 224 L 49 230 L 46 224 L 40 221 Z"
        fill="var(--color-success)"
      />
    </g>
  );
}

function BundleLeftSvg() {
  return (
    <g>
      <path
        className="rc-svg-sparkle-a"
        d="M 62 126 L 65 118 L 68 126 L 76 129 L 68 132 L 65 140 L 62 132 L 54 129 Z"
        fill="var(--color-primary)"
      />
      <path
        className="rc-svg-sparkle-b"
        d="M 206 118 L 208.5 112 L 211 118 L 217 120.5 L 211 123 L 208.5 129 L 206 123 L 200 120.5 Z"
        fill="var(--color-accent-warm)"
      />

      <g className="rc-svg-bundle">
        <rect
          x="60"
          y="156"
          width="144"
          height="120"
          rx="18"
          fill="var(--color-surface-elevated)"
          stroke="var(--color-text)"
          strokeWidth="2.4"
        />
        <rect x="72" y="168" width="120" height="96" rx="12" fill="var(--color-primary-soft)" />
        <rect
          x="122"
          y="156"
          width="20"
          height="120"
          fill="var(--color-primary)"
          stroke="var(--color-text)"
          strokeWidth="2.2"
        />
        <rect
          x="60"
          y="206"
          width="144"
          height="20"
          fill="var(--color-primary)"
          stroke="var(--color-text)"
          strokeWidth="2.2"
        />
        <path
          d="M 132 156 C 108 132 92 144 110 156 Z"
          fill="var(--color-primary-inverse)"
          stroke="var(--color-text)"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <path
          d="M 132 156 C 156 132 172 144 154 156 Z"
          fill="var(--color-primary-inverse)"
          stroke="var(--color-text)"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />

        <rect
          x="174"
          y="186"
          width="32"
          height="42"
          rx="6"
          transform="rotate(8 174 186)"
          fill="var(--color-accent-soft)"
          stroke="var(--color-text)"
          strokeWidth="2.2"
        />
        <circle cx="189" cy="196" r="2.8" fill="var(--color-accent-warm)" />
        <line
          x1="180"
          y1="208"
          x2="196"
          y2="210"
          stroke="var(--color-accent-text)"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <line
          x1="179"
          y1="216"
          x2="192"
          y2="218"
          stroke="var(--color-accent-text)"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </g>
    </g>
  );
}

function PhoneIntakeUi() {
  return (
    <g className="rc-svg-phone-screen-enter">
      <circle cx="360" cy="64" r="4" fill="var(--color-primary)" />
      <text x="370" y="68" fill="var(--color-text)" fontFamily="var(--font-sans)" fontSize="10.5" fontWeight="700">
        Cucian Baru
      </text>
      <line x1="352" y1="78" x2="478" y2="78" stroke="var(--color-border)" strokeWidth="1" />

      <rect x="354" y="88" width="122" height="32" rx="8" fill="var(--color-primary-soft)" />
      <text x="362" y="102" fill="var(--color-primary-text)" fontFamily="var(--font-sans)" fontSize="9" fontWeight="700">
        Cuci Kering Setrika
      </text>
      <text x="362" y="114" fill="var(--color-primary-text)" fontFamily="var(--font-mono)" fontSize="8">
        Rp 8.000 / kg
      </text>

      <rect x="354" y="130" width="122" height="48" rx="9" fill="var(--color-bg)" stroke="var(--color-primary)" strokeWidth="1.6" />
      <text x="362" y="144" fill="var(--color-text-muted)" fontFamily="var(--font-sans)" fontSize="8" fontWeight="600">
        Berat Cucian
      </text>
      <text x="362" y="166" fill="var(--color-text)" fontFamily="var(--font-mono)" fontSize="15" fontWeight="700">
        3,5 kg
      </text>
      <rect x="424" y="157" width="42" height="6" rx="3" fill="var(--color-border)" />
      <rect className="rc-svg-bar-fill" x="424" y="157" width="32" height="6" rx="3" fill="var(--color-primary)" />

      <rect x="354" y="188" width="122" height="52" rx="10" fill="var(--color-ink)" />
      <text x="363" y="204" fill="var(--color-text-inverse-muted)" fontFamily="var(--font-sans)" fontSize="8">
        Total Otomatis
      </text>
      <text x="363" y="226" fill="var(--color-text-inverse)" fontFamily="var(--font-mono)" fontSize="15.5" fontWeight="700">
        Rp 28.000
      </text>

      <rect x="354" y="250" width="122" height="24" rx="7" fill="var(--color-surface)" />
      <text x="415" y="265" textAnchor="middle" fill="var(--color-primary-text)" fontFamily="var(--font-mono)" fontSize="8.5" fontWeight="700">
        LDY-240612-001
      </text>
    </g>
  );
}

function PhoneStatusUi() {
  return (
    <g className="rc-svg-phone-screen-enter">
      <text x="354" y="66" fill="var(--color-text)" fontFamily="var(--font-mono)" fontSize="9.5" fontWeight="700">
        LDY-240612-001
      </text>
      <text x="354" y="78" fill="var(--color-text-muted)" fontFamily="var(--font-sans)" fontSize="8">
        Sari Wulandari • 3,5 kg
      </text>
      <line x1="352" y1="86" x2="478" y2="86" stroke="var(--color-border)" strokeWidth="1" />

      <circle cx="363" cy="104" r="5" fill="var(--color-primary)" />
      <path d="M 360.8 104 L 362.4 105.6 L 365.5 102.4" stroke="var(--color-surface-elevated)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <text x="374" y="107" fill="var(--color-text-secondary)" fontFamily="var(--font-sans)" fontSize="9">
        Diterima
      </text>

      <line x1="363" y1="111" x2="363" y2="124" stroke="var(--color-primary)" strokeWidth="1.5" />

      <circle cx="363" cy="131" r="5" fill="var(--color-primary)" />
      <path d="M 360.8 131 L 362.4 132.6 L 365.5 129.4" stroke="var(--color-surface-elevated)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <text x="374" y="134" fill="var(--color-text-secondary)" fontFamily="var(--font-sans)" fontSize="9">
        Dicuci
      </text>

      <line x1="363" y1="138" x2="363" y2="151" stroke="var(--color-primary)" strokeWidth="1.5" />

      <circle cx="363" cy="158" r="5" fill="var(--color-primary)" />
      <path d="M 360.8 158 L 362.4 159.6 L 365.5 156.4" stroke="var(--color-surface-elevated)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <text x="374" y="161" fill="var(--color-text-secondary)" fontFamily="var(--font-sans)" fontSize="9">
        Disetrika
      </text>

      <g className="rc-svg-row-pop">
        <rect x="354" y="174" width="122" height="34" rx="8" fill="var(--color-success-soft)" stroke="var(--color-success)" strokeWidth="1.4" />
        <circle cx="365" cy="191" r="5.5" fill="var(--color-success)" />
        <text x="376" y="190" fill="var(--color-success-text)" fontFamily="var(--font-sans)" fontSize="9.5" fontWeight="700">
          Siap Diambil
        </text>
        <text x="376" y="201" fill="var(--color-success-text)" fontFamily="var(--font-mono)" fontSize="7.5">
          14:20 • Dina
        </text>
      </g>

      <rect x="354" y="226" width="122" height="36" rx="9" fill="var(--color-primary)" />
      <text x="411" y="248" textAnchor="middle" fill="var(--color-text-inverse)" fontFamily="var(--font-sans)" fontSize="9.8" fontWeight="700">
        1 Klik Ubah →
      </text>
      <circle className="rc-svg-tap-ring" cx="460" cy="244" r="7" stroke="var(--color-primary-inverse)" strokeWidth="1.8" />
    </g>
  );
}

function PhoneInvoiceUi() {
  return (
    <g className="rc-svg-phone-screen-enter">
      <text x="354" y="66" fill="var(--color-text)" fontFamily="var(--font-sans)" fontSize="10" fontWeight="700">
        Invoice Otomatis
      </text>
      <text x="354" y="78" fill="var(--color-primary-text)" fontFamily="var(--font-mono)" fontSize="8.5" fontWeight="700">
        INV-240612-001
      </text>
      <line x1="352" y1="86" x2="478" y2="86" stroke="var(--color-border)" strokeWidth="1" />

      <text x="354" y="104" fill="var(--color-text-muted)" fontFamily="var(--font-sans)" fontSize="8">
        Cuci Kering Setrika (3,5 kg)
      </text>
      <text x="354" y="124" fill="var(--color-text)" fontFamily="var(--font-mono)" fontSize="16" fontWeight="700">
        Rp 28.000
      </text>
      <line x1="354" y1="136" x2="476" y2="136" stroke="var(--color-border-strong)" strokeWidth="1.2" strokeDasharray="3.5 3.5" />

      <g className="rc-svg-stamp-mark">
        <rect x="354" y="150" width="122" height="52" rx="10" fill="var(--color-success-soft)" stroke="var(--color-success)" strokeWidth="1.8" />
        <circle cx="372" cy="171" r="7" fill="var(--color-success)" />
        <path d="M 369 171 L 371.2 173.2 L 375.5 168.8" stroke="var(--color-surface-elevated)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        <text x="385" y="175" fill="var(--color-success-text)" fontFamily="var(--font-mono)" fontSize="11.5" fontWeight="700">
          LUNAS
        </text>
        <text x="365" y="193" fill="var(--color-success-text)" fontFamily="var(--font-sans)" fontSize="8" fontWeight="600">
          Tunai di tempat • 12 Jun
        </text>
      </g>

      <rect x="354" y="222" width="122" height="32" rx="8" fill="var(--color-surface)" stroke="var(--color-border-strong)" strokeWidth="1.2" />
      <text x="415" y="242" textAnchor="middle" fill="var(--color-text)" fontFamily="var(--font-sans)" fontSize="9" fontWeight="600">
        Cetak / PDF
      </text>
    </g>
  );
}

function PhoneTrackUi() {
  return (
    <g className="rc-svg-phone-screen-enter">
      <rect x="356" y="54" width="118" height="20" rx="10" fill="var(--color-surface)" />
      <text x="415" y="67" textAnchor="middle" fill="var(--color-text-secondary)" fontFamily="var(--font-mono)" fontSize="8" fontWeight="600">
        /lacak • Tanpa akun
      </text>

      <circle cx="415" cy="112" r="24" fill="var(--color-success-soft)" />
      <circle cx="415" cy="112" r="17" fill="var(--color-success)" />
      <path
        className="rc-svg-check-draw"
        d="M 407 112 L 412.5 117.5 L 424 106"
        stroke="var(--color-surface-elevated)"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      <text x="415" y="152" textAnchor="middle" fill="var(--color-text)" fontFamily="var(--font-sans)" fontSize="12" fontWeight="700">
        Siap Diambil
      </text>
      <text x="415" y="166" textAnchor="middle" fill="var(--color-text-muted)" fontFamily="var(--font-sans)" fontSize="8.5">
        Estimasi hari ini, 17:00
      </text>

      <rect x="354" y="180" width="21" height="5" rx="2.5" fill="var(--color-primary)" />
      <rect x="379" y="180" width="21" height="5" rx="2.5" fill="var(--color-primary)" />
      <rect x="404" y="180" width="21" height="5" rx="2.5" fill="var(--color-primary)" />
      <rect x="429" y="180" width="21" height="5" rx="2.5" fill="var(--color-success)" />
      <rect x="454" y="180" width="22" height="5" rx="2.5" fill="var(--color-border)" />

      <rect x="354" y="198" width="122" height="62" rx="10" fill="var(--color-bg)" stroke="var(--color-border)" strokeWidth="1.2" />
      <text x="364" y="214" fill="var(--color-text-muted)" fontFamily="var(--font-sans)" fontSize="8">
        Total Tagihan
      </text>
      <text x="364" y="232" fill="var(--color-text)" fontFamily="var(--font-mono)" fontSize="12.5" fontWeight="700">
        Rp 28.000
      </text>
      <rect x="364" y="239" width="66" height="15" rx="7.5" fill="var(--color-accent-soft)" />
      <text x="397" y="249.5" textAnchor="middle" fill="var(--color-accent-text)" fontFamily="var(--font-sans)" fontSize="7.5" fontWeight="700">
        Belum Lunas
      </text>
    </g>
  );
}

function HeroMotionGraphic({
  activeSceneIndex,
  timelinePaused,
  onHoverChange,
}: {
  activeSceneIndex: number;
  timelinePaused: boolean;
  onHoverChange: (hovered: boolean) => void;
}) {
  const sceneId = MOTION_SCENE_IDS[activeSceneIndex] || MOTION_SCENE_IDS[0];
  const drumClipId = useId();
  const paperClipId = useId();
  const phoneScreenClipId = useId();

  return (
    <div
      className="rc-motion-stage"
      data-node-id="landing.hero-motion"
      data-timeline-paused={timelinePaused ? "true" : "false"}
      aria-label="Animasi visual fitur Ruang Cuci bersama layar aplikasi HP"
      onMouseEnter={() => onHoverChange(true)}
      onMouseLeave={() => onHoverChange(false)}
    >
      <div className="rc-motion-canvas" data-node-id="landing.hero-motion-canvas">
        <div className="rc-scene-frame">
          <svg
            className="rc-hero-svg"
            viewBox="0 0 520 336"
            fill="none"
            role="img"
            aria-label="Visualisasi alur Ruang Cuci dari meja laundry ke layar HP"
          >
            <defs>
              <clipPath id={drumClipId}>
                <circle cx="132" cy="208" r="42" />
              </clipPath>
              <clipPath id={paperClipId}>
                <rect x="52" y="104" width="144" height="190" />
              </clipPath>
              <clipPath id={phoneScreenClipId}>
                <rect x="344" y="44" width="142" height="244" rx="16" />
              </clipPath>
            </defs>

            <circle cx="144" cy="176" r="118" fill="var(--color-surface)" />
            <circle
              className="rc-svg-orbit-ring"
              cx="144"
              cy="176"
              r="134"
              stroke="var(--color-border)"
              strokeWidth="1.4"
            />
            <ellipse cx="132" cy="298" rx="92" ry="9" fill="var(--color-surface-subtle)" />
            <ellipse cx="415" cy="314" rx="76" ry="9" fill="var(--color-surface-subtle)" />

            <path
              className="rc-svg-signal-path"
              d="M 228 172 Q 280 116 334 156"
              stroke="var(--color-primary)"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <circle
              className="rc-svg-ripple-a"
              cx="281"
              cy="141"
              r="13"
              stroke="var(--color-primary)"
              strokeWidth="1.8"
            />
            <circle
              className="rc-svg-ripple-b"
              cx="281"
              cy="141"
              r="13"
              stroke="var(--color-success)"
              strokeWidth="1.8"
            />
            <circle cx="281" cy="141" r="5.5" fill="var(--color-primary)" />

            <g key={`left-${sceneId}`} className="rc-svg-scene-enter">
              {sceneId === "intake" ? <ScaleLeftSvg /> : null}
              {sceneId === "status" ? <WasherLeftSvg drumClipId={drumClipId} /> : null}
              {sceneId === "invoice" ? <ReceiptLeftSvg paperClipId={paperClipId} /> : null}
              {sceneId === "track" ? <BundleLeftSvg /> : null}
            </g>

            <rect x="334" y="26" width="162" height="280" rx="26" fill="var(--color-ink)" stroke="var(--color-border-inverse)" strokeWidth="1.5" />
            <rect
              x="344"
              y="44"
              width="142"
              height="244"
              rx="16"
              fill="var(--color-surface-elevated)"
            />
            <rect x="398" y="34" width="34" height="4" rx="2" fill="var(--color-border-inverse)" />
            <rect x="394" y="295" width="42" height="3.5" rx="1.75" fill="var(--color-border-inverse)" />

            <g clipPath={`url(#${phoneScreenClipId})`}>
              <g key={`phone-${sceneId}`}>
                {sceneId === "intake" ? <PhoneIntakeUi /> : null}
                {sceneId === "status" ? <PhoneStatusUi /> : null}
                {sceneId === "invoice" ? <PhoneInvoiceUi /> : null}
                {sceneId === "track" ? <PhoneTrackUi /> : null}
              </g>
            </g>
          </svg>
        </div>
      </div>
    </div>
  );
}

export function LandingPage({
  signedIn,
  outlet,
  services,
}: {
  signedIn: boolean;
  outlet: LandingOutletInfo;
  services: LandingServiceItem[];
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [activeMotionIndex, setActiveMotionIndex] = useState(0);
  const [motionHovered, setMotionHovered] = useState(false);

  const [activeStageIndex, setActiveStageIndex] = useState(3);

  const [selectedServiceId, setSelectedServiceId] = useState(
    services[0]?.id ?? "",
  );
  const [calcQty, setCalcQty] = useState(
    services[0]?.unit === "pcs" ? 1 : 3,
  );
  const [calcNoteId, setCalcNoteId] = useState(NOTE_PRESETS[1].id);
  const [invoicePayMode, setInvoicePayMode] = useState<PayMode>("belum_lunas");
  const [printFeedback, setPrintFeedback] = useState(false);

  const [trackCode, setTrackCode] = useState("");
  const [trackPhone, setTrackPhone] = useState("");
  const [trackingLoading, setTrackingLoading] = useState(false);
  const [hasTracked, setHasTracked] = useState(false);
  const [trackError, setTrackError] = useState("");
  const [trackedOrder, setTrackedOrder] =
    useState<PublicTrackedResult | null>(null);

  const trackCodeInputRef = useRef<HTMLInputElement>(null);
  const trackCodeId = useId();
  const trackPhoneId = useId();
  const calcQtyId = useId();

  useEffect(() => {
    if (motionHovered) return undefined;
    if (
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ) {
      return undefined;
    }
    const timer = window.setInterval(() => {
      setActiveMotionIndex((prev) => (prev + 1) % MOTION_SCENE_IDS.length);
    }, 2400);
    return () => window.clearInterval(timer);
  }, [motionHovered, activeMotionIndex]);

  useEffect(() => {
    if (!mobileMenuOpen) return undefined;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileMenuOpen]);

  const selectedService = useMemo(
    () =>
      services.find((svc) => svc.id === selectedServiceId) ??
      services[0] ??
      null,
    [services, selectedServiceId],
  );

  const serviceStep = selectedService?.unit === "pcs" ? 1 : 0.5;
  const serviceMin = selectedService?.unit === "pcs" ? 1 : 0.5;

  const selectedNote = useMemo(
    () => NOTE_PRESETS.find((item) => item.id === calcNoteId) || NOTE_PRESETS[0],
    [calcNoteId],
  );

  const calcTotal = useMemo(() => {
    if (!selectedService) return 0;
    const safeQty =
      Number.isFinite(calcQty) && calcQty > 0 ? calcQty : serviceMin;
    return Math.round(safeQty * selectedService.price);
  }, [calcQty, selectedService, serviceMin]);

  const activeStage = STATUS_STAGES[activeStageIndex] || STATUS_STAGES[0];

  function handleSelectService(service: LandingServiceItem) {
    setSelectedServiceId(service.id);
    setCalcQty(service.unit === "pcs" ? 1 : 3);
    setPrintFeedback(false);
  }

  function handleStepQty(delta: number) {
    setCalcQty((prev) => {
      const next = Number((prev + delta).toFixed(1));
      if (next < serviceMin) return serviceMin;
      if (next > 50) return 50;
      return next;
    });
    setPrintFeedback(false);
  }

  async function handleTrackSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (trackingLoading) return;
    const cleanCode = trackCode.trim();
    const cleanPhone = trackPhone.trim();
    if (!cleanCode || !cleanPhone) {
      setHasTracked(true);
      setTrackedOrder(null);
      setTrackError(
        "Masukkan kode pesanan (atau nomor invoice) dan nomor HP terdaftar.",
      );
      return;
    }

    setTrackingLoading(true);
    setTrackError("");
    try {
      const res = await fetch("/api/tracking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: cleanCode, phone: cleanPhone }),
      });
      const body = await res.json().catch(() => null);
      setHasTracked(true);
      if (!res.ok) {
        setTrackedOrder(null);
        setTrackError(
          res.status === 404
            ? "Pesanan tidak ditemukan. Pastikan kode pesanan (atau nomor invoice) dan nomor HP sesuai dengan yang dicatat outlet."
            : body?.error?.message || "Gagal memeriksa status pesanan.",
        );
        return;
      }
      setTrackedOrder(body.data as PublicTrackedResult);
    } catch {
      setHasTracked(true);
      setTrackedOrder(null);
      setTrackError("Tidak dapat menghubungi server. Coba lagi nanti.");
    } finally {
      setTrackingLoading(false);
    }
  }

  function handleJumpToTracker() {
    const el = trackCodeInputRef.current;
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      el.focus({ preventScroll: true });
    }
  }

  const dashboardHref = signedIn ? "/dashboard" : "/sign-up";
  const signInHref = signedIn ? "/dashboard" : "/login";

  return (
    <div
      className="rc-landing-root"
      data-node-id="landing.root"
      style={{
        backgroundColor: "var(--color-bg)",
        color: "var(--color-text)",
        fontFamily: "var(--font-sans)",
        minHeight: "100vh",
      }}
    >
      {/* HEADER */}
      <header className="rc-header" data-node-id="landing.header">
        <div className="rc-container rc-header-inner">
          <Link href="/" className="rc-brand" data-node-id="landing.brand" aria-label="Ruang Cuci — Beranda">
            <BrandMark />
            <span
              style={{
                fontFamily: "var(--font-display)",
                fontSize: "var(--text-xl)",
                fontWeight: "var(--weight-semibold)",
                letterSpacing: "var(--tracking-snug)",
              }}
            >
              Ruang Cuci
            </span>
          </Link>

          <nav className="rc-nav-desktop" aria-label="Navigasi utama" data-node-id="landing.nav">
            <a href="#alur-kerja" className="rc-nav-link">
              Alur Status
            </a>
            <a href="#tarif" className="rc-nav-link">
              Hitung &amp; Invoice
            </a>
            <a href="#lacak-demo" className="rc-nav-link">
              Lacak Pesanan
            </a>
            <a href="#area-staff" className="rc-nav-link">
              Untuk Outlet
            </a>
          </nav>

          <div className="rc-header-actions" data-node-id="landing.header-actions">
            <ThemeToggle variant="icon" className="size-10" />
            <Link href="/lacak" className="rc-btn rc-btn-secondary" data-action="open-customer-tracker">
              <Search size={15} aria-hidden="true" />
              Lacak Cucian
            </Link>
            <Link href={signInHref} className="rc-btn rc-btn-primary" data-action="open-staff-login">
              {signedIn ? "Dashboard Staff" : "Masuk Staff"}
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>

          <button
            type="button"
            className="rc-mobile-toggle"
            aria-label={mobileMenuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
            aria-expanded={mobileMenuOpen}
            aria-controls="landing-mobile-menu"
            data-action="toggle-mobile-menu"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
          >
            {mobileMenuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
          </button>
        </div>

        <div
          id="landing-mobile-menu"
          className="rc-mobile-drawer"
          data-open={mobileMenuOpen ? "true" : "false"}
          data-node-id="landing.mobile-drawer"
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "var(--space-2)",
              marginBottom: "var(--space-4)",
            }}
          >
            <a href="#alur-kerja" className="rc-nav-link" onClick={() => setMobileMenuOpen(false)}>
              Alur Status
            </a>
            <a href="#tarif" className="rc-nav-link" onClick={() => setMobileMenuOpen(false)}>
              Hitung &amp; Invoice
            </a>
            <a href="#lacak-demo" className="rc-nav-link" onClick={() => setMobileMenuOpen(false)}>
              Lacak Pesanan
            </a>
            <a href="#area-staff" className="rc-nav-link" onClick={() => setMobileMenuOpen(false)}>
              Untuk Outlet
            </a>
          </div>
          <div style={{ marginBottom: "var(--space-3)" }}>
            <ThemeToggle variant="row" />
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
              gap: "var(--space-3)",
            }}
          >
            <Link
              href="/lacak"
              className="rc-btn rc-btn-secondary"
              data-action="mobile-open-tracker"
              onClick={() => setMobileMenuOpen(false)}
            >
              Lacak Cucian
            </Link>
            <Link
              href={signInHref}
              className="rc-btn rc-btn-primary"
              data-action="mobile-open-login"
              onClick={() => setMobileMenuOpen(false)}
            >
              {signedIn ? "Dashboard Staff" : "Masuk Staff"}
            </Link>
          </div>
        </div>
      </header>

      <main id="main-content">
        {/* SECTION 1: HERO */}
        <section
          className="rc-hero-section"
          aria-labelledby="landing-hero-heading"
          data-node-id="landing.hero"
        >
          <div className="rc-container rc-hero-grid">
            <div data-node-id="landing.hero-copy">
              <h1
                id="landing-hero-heading"
                className="rc-hero-title"
                style={{
                  fontFamily: "var(--font-display)",
                  fontWeight: "var(--weight-semibold)",
                  color: "var(--color-text)",
                }}
              >
                Catatan laundry rapi, pelanggan tak perlu bolak-balik bertanya.
              </h1>

              <div className="rc-hero-ctas" data-node-id="landing.hero-ctas">
                <Link
                  href={dashboardHref}
                  className="rc-btn rc-btn-primary"
                  data-action="open-staff-dashboard"
                >
                  Buka Dashboard Staff
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
                <button
                  type="button"
                  className="rc-btn rc-btn-secondary"
                  data-action="jump-tracker-demo"
                  onClick={handleJumpToTracker}
                >
                  <ScanSearch size={15} aria-hidden="true" />
                  Coba Lacak Pesanan
                </button>
              </div>

              <div className="rc-hero-proof" data-node-id="landing.hero-highlights">
                <div className="rc-hero-feature">
                  <HeroCheckmark />
                  <span
                    style={{
                      fontSize: "var(--text-sm)",
                      fontWeight: "var(--weight-semibold)",
                      color: "var(--color-text)",
                    }}
                  >
                    Cepat di HP &amp; laptop
                  </span>
                </div>

                <div className="rc-hero-feature">
                  <HeroCheckmark />
                  <span
                    style={{
                      fontSize: "var(--text-sm)",
                      fontWeight: "var(--weight-semibold)",
                      color: "var(--color-text)",
                    }}
                  >
                    Hitung &amp; invoice otomatis
                  </span>
                </div>

                <div className="rc-hero-feature">
                  <HeroCheckmark />
                  <span
                    style={{
                      fontSize: "var(--text-sm)",
                      fontWeight: "var(--weight-semibold)",
                      color: "var(--color-text)",
                    }}
                  >
                    Lacak publik aman
                  </span>
                </div>
              </div>
            </div>

            <HeroMotionGraphic
              activeSceneIndex={activeMotionIndex}
              timelinePaused={motionHovered}
              onHoverChange={setMotionHovered}
            />
          </div>
        </section>

        {/* SECTION 2: PROBLEM TO CLARITY LEDGER */}
        <section
          className="rc-section"
          aria-labelledby="landing-compare-heading"
          data-node-id="landing.compare"
          style={{
            backgroundColor: "var(--color-surface)",
            borderTop: "1px solid var(--color-border)",
            borderBottom: "1px solid var(--color-border)",
          }}
        >
          <div className="rc-container">
            <div style={{ maxWidth: "var(--container-narrow)", marginBottom: "var(--space-10)" }}>
              <h2
                id="landing-compare-heading"
                className="rc-section-title"
                style={{
                  fontFamily: "var(--font-display)",
                  fontWeight: "var(--weight-semibold)",
                }}
              >
                Dari buku tulis yang rawan terselip ke catatan outlet yang tenang
              </h2>
              <p
                style={{
                  fontSize: "var(--text-base)",
                  lineHeight: "var(--leading-normal)",
                  color: "var(--color-text-secondary)",
                  margin: "var(--space-0)",
                }}
              >
                Empat kendala harian yang paling sering terjadi di meja laundry kiloan rumahan, diselesaikan langsung oleh alur inti Ruang Cuci.
              </p>
            </div>

            <div className="rc-compare-grid">
              <div
                data-node-id="landing.compare-before"
                style={{
                  backgroundColor: "var(--color-bg)",
                  border: "1px solid var(--color-border)",
                  borderRadius: "var(--radius-lg)",
                  padding: "var(--space-6)",
                }}
              >
                <h3
                  style={{
                    fontFamily: "var(--font-display)",
                    fontSize: "var(--text-xl)",
                    fontWeight: "var(--weight-semibold)",
                    margin: "var(--space-0) var(--space-0) var(--space-5)",
                    color: "var(--color-text)",
                  }}
                >
                  Saat masih memakai buku &amp; nota kertas
                </h3>

                <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
                  <div
                    style={{
                      display: "flex",
                      gap: "var(--space-3)",
                      paddingBottom: "var(--space-4)",
                      borderBottom: "1px solid var(--color-border)",
                    }}
                  >
                    <XCircle
                      size={18}
                      aria-hidden="true"
                      style={{ color: "var(--color-accent-text)", flexShrink: 0, marginTop: "var(--space-1)" }}
                    />
                    <p style={{ margin: "var(--space-0)", fontSize: "var(--text-sm)", lineHeight: "var(--leading-normal)", color: "var(--color-text-secondary)" }}>
                      Staff sering lupa cucian mana yang masih di mesin cuci dan mana yang sudah rapi di rak penyimpanan.
                    </p>
                  </div>

                  <div
                    style={{
                      display: "flex",
                      gap: "var(--space-3)",
                      paddingBottom: "var(--space-4)",
                      borderBottom: "1px solid var(--color-border)",
                    }}
                  >
                    <XCircle
                      size={18}
                      aria-hidden="true"
                      style={{ color: "var(--color-accent-text)", flexShrink: 0, marginTop: "var(--space-1)" }}
                    />
                    <p style={{ margin: "var(--space-0)", fontSize: "var(--text-sm)", lineHeight: "var(--leading-normal)", color: "var(--color-text-secondary)" }}>
                      Pelanggan harus menelepon atau datang langsung hanya untuk bertanya apakah cuciannya sudah selesai.
                    </p>
                  </div>

                  <div
                    style={{
                      display: "flex",
                      gap: "var(--space-3)",
                      paddingBottom: "var(--space-4)",
                      borderBottom: "1px solid var(--color-border)",
                    }}
                  >
                    <XCircle
                      size={18}
                      aria-hidden="true"
                      style={{ color: "var(--color-accent-text)", flexShrink: 0, marginTop: "var(--space-1)" }}
                    />
                    <p style={{ margin: "var(--space-0)", fontSize: "var(--text-sm)", lineHeight: "var(--leading-normal)", color: "var(--color-text-secondary)" }}>
                      Total tagihan kiloan desimal atau gabungan layanan satuan rawan salah hitung saat meja sedang ramai.
                    </p>
                  </div>

                  <div style={{ display: "flex", gap: "var(--space-3)" }}>
                    <XCircle
                      size={18}
                      aria-hidden="true"
                      style={{ color: "var(--color-accent-text)", flexShrink: 0, marginTop: "var(--space-1)" }}
                    />
                    <p style={{ margin: "var(--space-0)", fontSize: "var(--text-sm)", lineHeight: "var(--leading-normal)", color: "var(--color-text-secondary)" }}>
                      Nota karbon mudah terselip atau pudar sehingga riwayat pelanggan dan status lunas sulit dilacak ulang.
                    </p>
                  </div>
                </div>
              </div>

              <div
                data-node-id="landing.compare-after"
                style={{
                  backgroundColor: "var(--color-surface-elevated)",
                  border: "1px solid var(--color-primary)",
                  borderRadius: "var(--radius-lg)",
                  padding: "var(--space-6)",
                }}
              >
                <h3
                  style={{
                    fontFamily: "var(--font-display)",
                    fontSize: "var(--text-xl)",
                    fontWeight: "var(--weight-semibold)",
                    margin: "var(--space-0) var(--space-0) var(--space-5)",
                    color: "var(--color-primary-text)",
                  }}
                >
                  Saat dikelola dengan Ruang Cuci
                </h3>

                <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
                  <div
                    style={{
                      display: "flex",
                      gap: "var(--space-3)",
                      paddingBottom: "var(--space-4)",
                      borderBottom: "1px solid var(--color-border)",
                    }}
                  >
                    <CheckCircle2
                      size={18}
                      aria-hidden="true"
                      style={{ color: "var(--color-success-text)", flexShrink: 0, marginTop: "var(--space-1)" }}
                    />
                    <p style={{ margin: "var(--space-0)", fontSize: "var(--text-sm)", lineHeight: "var(--leading-normal)", color: "var(--color-text)" }}>
                      Semua cucian aktif langsung terlihat di dashboard begitu dibuka, lengkap dengan filter status dan kotak pencarian cepat.
                    </p>
                  </div>

                  <div
                    style={{
                      display: "flex",
                      gap: "var(--space-3)",
                      paddingBottom: "var(--space-4)",
                      borderBottom: "1px solid var(--color-border)",
                    }}
                  >
                    <CheckCircle2
                      size={18}
                      aria-hidden="true"
                      style={{ color: "var(--color-success-text)", flexShrink: 0, marginTop: "var(--space-1)" }}
                    />
                    <p style={{ margin: "var(--space-0)", fontSize: "var(--text-sm)", lineHeight: "var(--leading-normal)", color: "var(--color-text)" }}>
                      Pelanggan membuka tautan halaman lacak tanpa akun, memasukkan kode pesanan dan nomor HP, lalu melihat status terbarunya.
                    </p>
                  </div>

                  <div
                    style={{
                      display: "flex",
                      gap: "var(--space-3)",
                      paddingBottom: "var(--space-4)",
                      borderBottom: "1px solid var(--color-border)",
                    }}
                  >
                    <CheckCircle2
                      size={18}
                      aria-hidden="true"
                      style={{ color: "var(--color-success-text)", flexShrink: 0, marginTop: "var(--space-1)" }}
                    />
                    <p style={{ margin: "var(--space-0)", fontSize: "var(--text-sm)", lineHeight: "var(--leading-normal)", color: "var(--color-text)" }}>
                      Cukup pilih layanan dan isi berat atau jumlah pcs, sistem menghitung total tagihan dan estimasi selesai secara otomatis.
                    </p>
                  </div>

                  <div style={{ display: "flex", gap: "var(--space-3)" }}>
                    <CheckCircle2
                      size={18}
                      aria-hidden="true"
                      style={{ color: "var(--color-success-text)", flexShrink: 0, marginTop: "var(--space-1)" }}
                    />
                    <p style={{ margin: "var(--space-0)", fontSize: "var(--text-sm)", lineHeight: "var(--leading-normal)", color: "var(--color-text)" }}>
                      Setiap pesanan menghasilkan nomor invoice unik, riwayat waktu perubahan status, serta catatan lunas tunai atau transfer.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 3: INTERACTIVE 5-STAGE STATUS WORKFLOW */}
        <section
          id="alur-kerja"
          className="rc-section"
          aria-labelledby="landing-workflow-heading"
          data-node-id="landing.workflow"
        >
          <div className="rc-container">
            <div style={{ maxWidth: "var(--container-narrow)", marginBottom: "var(--space-10)" }}>
              <h2
                id="landing-workflow-heading"
                className="rc-section-title"
                style={{
                  fontFamily: "var(--font-display)",
                  fontWeight: "var(--weight-semibold)",
                }}
              >
                Lima tahap status yang jelas dari cucian masuk sampai diambil
              </h2>
              <p
                style={{
                  fontSize: "var(--text-base)",
                  lineHeight: "var(--leading-normal)",
                  color: "var(--color-text-secondary)",
                  margin: "var(--space-0)",
                }}
              >
                Klik tiap tahap di bawah untuk melihat bagaimana pembaruan satu klik oleh staff langsung tersinkron ke tampilan pelacakan pelanggan.
              </p>
            </div>

            <div
              className="rc-stage-rail"
              role="tablist"
              aria-label="Tahapan status cucian"
              data-node-id="landing.workflow-tabs"
            >
              {STATUS_STAGES.map((stage, idx) => {
                const isActive = idx === activeStageIndex;
                const StageIcon = stage.icon;
                return (
                  <button
                    key={stage.id}
                    type="button"
                    role="tab"
                    id={`tab-stage-${stage.id}`}
                    aria-selected={isActive}
                    aria-controls="panel-stage-detail"
                    className="rc-stage-tab"
                    data-action="select-workflow-stage"
                    onClick={() => setActiveStageIndex(idx)}
                  >
                    <div
                      style={{
                        width: "100%",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: "var(--space-2)",
                      }}
                    >
                      <span
                        className="rc-stage-step-num rc-tabular"
                        style={{
                          fontFamily: "var(--font-mono)",
                          fontSize: "var(--text-xs)",
                          fontWeight: "var(--weight-semibold)",
                        }}
                      >
                        Tahap {stage.step}
                      </span>
                      <StageIcon size={16} aria-hidden="true" />
                    </div>
                    <span
                      style={{
                        fontSize: "var(--text-sm)",
                        fontWeight: "var(--weight-semibold)",
                        lineHeight: "var(--leading-snug)",
                      }}
                    >
                      {stage.label}
                    </span>
                  </button>
                );
              })}
            </div>

            <div
              id="panel-stage-detail"
              role="tabpanel"
              aria-labelledby={`tab-stage-${activeStage.id}`}
              className="rc-stage-detail"
              data-node-id="landing.workflow-detail"
            >
              <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)" }}>
                  <StatusBadge statusIndex={activeStageIndex} />
                  <span
                    className="rc-tabular"
                    style={{
                      fontFamily: "var(--font-mono)",
                      fontSize: "var(--text-xs)",
                      color: "var(--color-text-muted)",
                    }}
                  >
                    Langkah {activeStageIndex + 1} dari 5
                  </span>
                </div>

                <h3
                  style={{
                    fontFamily: "var(--font-display)",
                    fontSize: "var(--text-2xl)",
                    fontWeight: "var(--weight-semibold)",
                    margin: "var(--space-0)",
                  }}
                >
                  {activeStage.label}
                </h3>

                <p
                  style={{
                    fontSize: "var(--text-base)",
                    lineHeight: "var(--leading-normal)",
                    color: "var(--color-text-secondary)",
                    margin: "var(--space-0)",
                  }}
                >
                  {activeStage.staffAction}
                </p>

                <div
                  className="rc-tabular"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "var(--space-2)",
                    fontFamily: "var(--font-mono)",
                    fontSize: "var(--text-xs)",
                    color: "var(--color-text-muted)",
                    paddingTop: "var(--space-2)",
                    borderTop: "1px solid var(--color-border)",
                  }}
                >
                  <History size={14} aria-hidden="true" />
                  <span>Riwayat tercatat: {activeStage.sampleHistory}</span>
                </div>
              </div>

              <div
                style={{
                  backgroundColor: "var(--color-surface)",
                  borderRadius: "var(--radius-md)",
                  padding: "var(--space-5)",
                  border: "1px solid var(--color-border)",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  gap: "var(--space-4)",
                }}
              >
                <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
                  <span
                    style={{
                      fontSize: "var(--text-xs)",
                      fontWeight: "var(--weight-semibold)",
                      color: "var(--color-primary-text)",
                    }}
                  >
                    Tampilan di halaman pelanggan (/lacak)
                  </span>
                  <p
                    style={{
                      margin: "var(--space-0)",
                      fontSize: "var(--text-sm)",
                      lineHeight: "var(--leading-normal)",
                      color: "var(--color-text)",
                    }}
                  >
                    {activeStage.customerView}
                  </p>
                </div>

                <ProgressTrack currentIndex={activeStageIndex} />
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 4: INTERACTIVE KILOAN CALCULATOR & AUTOMATIC INVOICE */}
        <section
          id="tarif"
          className="rc-section"
          aria-labelledby="landing-calc-heading"
          data-node-id="landing.calculator"
          style={{
            backgroundColor: "var(--color-surface)",
            borderTop: "1px solid var(--color-border)",
            borderBottom: "1px solid var(--color-border)",
          }}
        >
          <div className="rc-container">
            <div style={{ maxWidth: "var(--container-narrow)", marginBottom: "var(--space-10)" }}>
              <h2
                id="landing-calc-heading"
                className="rc-section-title"
                style={{
                  fontFamily: "var(--font-display)",
                  fontWeight: "var(--weight-semibold)",
                }}
              >
                Hitung kiloan otomatis dan terbitkan invoice rapi seketika
              </h2>
              <p
                style={{
                  fontSize: "var(--text-base)",
                  lineHeight: "var(--leading-normal)",
                  color: "var(--color-text-secondary)",
                  margin: "var(--space-0)",
                }}
              >
                Pilih jenis layanan dan ubah berat atau jumlah pcs untuk melihat bagaimana Ruang Cuci menyusun total tagihan, estimasi selesai, dan nota siap cetak.
              </p>
            </div>

            {services.length === 0 || !selectedService ? (
              <div
                style={{
                  backgroundColor: "var(--color-surface-elevated)",
                  border: "1px solid var(--color-border)",
                  borderRadius: "var(--radius-xl)",
                  padding: "var(--space-8)",
                  textAlign: "center",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "var(--space-3)",
                }}
              >
                <div
                  style={{
                    fontFamily: "var(--font-display)",
                    fontSize: "var(--text-xl)",
                    fontWeight: "var(--weight-semibold)",
                  }}
                >
                  Katalog layanan outlet belum diisi
                </div>
                <p
                  style={{
                    margin: "var(--space-0)",
                    fontSize: "var(--text-sm)",
                    color: "var(--color-text-secondary)",
                    maxWidth: "46ch",
                    lineHeight: "var(--leading-normal)",
                  }}
                >
                  Masuk sebagai staff dan tambahkan layanan kiloan maupun satuan di menu Layanan &amp; Tarif agar kalkulator tarif di halaman ini otomatis menampilkan harga outlet Anda.
                </p>
                <Link
                  href={signedIn ? "/layanan" : "/login"}
                  className="rc-btn rc-btn-primary"
                >
                  {signedIn ? "Atur Layanan & Tarif" : "Masuk Staff untuk Atur Tarif"}
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </div>
            ) : (
            <div className="rc-calc-grid">
              <div
                data-node-id="landing.calculator-controls"
                style={{ display: "flex", flexDirection: "column", gap: "var(--space-6)" }}
              >
                <div>
                  <div
                    style={{
                      fontSize: "var(--text-sm)",
                      fontWeight: "var(--weight-semibold)",
                      color: "var(--color-text)",
                      marginBottom: "var(--space-3)",
                    }}
                  >
                    Pilih layanan outlet
                  </div>
                  <div className="rc-service-grid">
                    {services.map((service) => {
                      const isSelected = service.id === selectedService.id;
                      return (
                        <button
                          key={service.id}
                          type="button"
                          className="rc-service-option"
                          data-selected={isSelected ? "true" : "false"}
                          data-action="select-calculator-service"
                          aria-pressed={isSelected}
                          onClick={() => handleSelectService(service)}
                        >
                          <span
                            style={{
                              fontSize: "var(--text-sm)",
                              fontWeight: "var(--weight-semibold)",
                              color: "var(--color-text)",
                            }}
                          >
                            {service.name}
                          </span>
                          <span
                            className="rc-tabular"
                            style={{
                              fontFamily: "var(--font-mono)",
                              fontSize: "var(--text-sm)",
                              fontWeight: "var(--weight-semibold)",
                              color: "var(--color-primary-text)",
                            }}
                          >
                            {formatRupiah(service.price)} / {service.unit}
                          </span>
                          <span style={{ fontSize: "var(--text-xs)", color: "var(--color-text-muted)" }}>
                            Estimasi selesai {service.estimatedDays} hari
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor={calcQtyId}
                    style={{
                      display: "block",
                      fontSize: "var(--text-sm)",
                      fontWeight: "var(--weight-semibold)",
                      color: "var(--color-text)",
                      marginBottom: "var(--space-2)",
                    }}
                  >
                    {selectedService.unit === "kg" ? "Berat cucian (kg)" : "Jumlah item (pcs)"}
                  </label>
                  <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)" }}>
                    <button
                      type="button"
                      className="rc-icon-btn"
                      aria-label="Kurangi jumlah"
                      data-action="decrement-qty"
                      disabled={calcQty <= serviceMin}
                      onClick={() => handleStepQty(-serviceStep)}
                    >
                      <Minus size={16} aria-hidden="true" />
                    </button>
                    <input
                      id={calcQtyId}
                      type="number"
                      className="rc-input rc-tabular"
                      min={serviceMin}
                      max={50}
                      step={serviceStep}
                      value={calcQty}
                      onChange={(event) => {
                        const parsed = parseFloat(event.target.value);
                        if (!Number.isNaN(parsed) && parsed >= 0) {
                          setCalcQty(parsed);
                          setPrintFeedback(false);
                        }
                      }}
                      style={{
                        maxWidth: "var(--space-24)",
                        textAlign: "center",
                        fontFamily: "var(--font-mono)",
                        fontWeight: "var(--weight-semibold)",
                      }}
                    />
                    <button
                      type="button"
                      className="rc-icon-btn"
                      aria-label="Tambah jumlah"
                      data-action="increment-qty"
                      disabled={calcQty >= 50}
                      onClick={() => handleStepQty(serviceStep)}
                    >
                      <Plus size={16} aria-hidden="true" />
                    </button>
                    <span style={{ fontSize: "var(--text-sm)", color: "var(--color-text-muted)" }}>
                      {selectedService.unit === "kg" ? "kelipatan 0,5 kg" : "satuan pcs"}
                    </span>
                  </div>
                </div>

                <div>
                  <div
                    style={{
                      fontSize: "var(--text-sm)",
                      fontWeight: "var(--weight-semibold)",
                      color: "var(--color-text)",
                      marginBottom: "var(--space-2)",
                    }}
                  >
                    Catatan pelanggan
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-2)" }}>
                    {NOTE_PRESETS.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        className="rc-chip"
                        data-active={calcNoteId === preset.id ? "true" : "false"}
                        data-action="select-note-preset"
                        onClick={() => setCalcNoteId(preset.id)}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div
                    style={{
                      fontSize: "var(--text-sm)",
                      fontWeight: "var(--weight-semibold)",
                      color: "var(--color-text)",
                      marginBottom: "var(--space-2)",
                    }}
                  >
                    Status pembayaran saat cucian masuk
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-2)" }}>
                    <button
                      type="button"
                      className="rc-chip"
                      data-active={invoicePayMode === "belum_lunas" ? "true" : "false"}
                      data-action="set-invoice-unpaid"
                      onClick={() => setInvoicePayMode("belum_lunas")}
                    >
                      Belum Lunas (Bayar saat ambil)
                    </button>
                    <button
                      type="button"
                      className="rc-chip"
                      data-active={invoicePayMode === "lunas_tunai" ? "true" : "false"}
                      data-action="set-invoice-cash"
                      onClick={() => setInvoicePayMode("lunas_tunai")}
                    >
                      Lunas • Tunai
                    </button>
                    <button
                      type="button"
                      className="rc-chip"
                      data-active={invoicePayMode === "lunas_transfer" ? "true" : "false"}
                      data-action="set-invoice-transfer"
                      onClick={() => setInvoicePayMode("lunas_transfer")}
                    >
                      Lunas • Transfer
                    </button>
                  </div>
                </div>
              </div>

              <div className="rc-invoice-sheet" data-node-id="landing.invoice-preview">
                <div
                  style={{
                    display: "flex",
                    alignItems: "flex-start",
                    justifyContent: "space-between",
                    gap: "var(--space-4)",
                    paddingBottom: "var(--space-4)",
                    borderBottom: "1px dashed var(--color-border-strong)",
                  }}
                >
                  <div>
                    <div
                      style={{
                        fontFamily: "var(--font-display)",
                        fontSize: "var(--text-lg)",
                        fontWeight: "var(--weight-semibold)",
                        color: "var(--color-text)",
                      }}
                    >
                      {outlet.name || "Ruang Cuci"}
                    </div>
                    <div
                      style={{
                        fontSize: "var(--text-xs)",
                        color: "var(--color-text-muted)",
                        lineHeight: "var(--leading-snug)",
                      }}
                    >
                      <span>{outlet.address || "Outlet Laundry Kiloan"}</span>
                      {outlet.phone ? (
                        <>
                          <span aria-hidden="true"> • </span>
                          <span className="rc-tabular" style={{ whiteSpace: "nowrap" }}>
                            {outlet.phone}
                          </span>
                        </>
                      ) : null}
                    </div>
                  </div>
                  <PaymentBadge
                    status={invoicePayMode === "belum_lunas" ? "belum_lunas" : "lunas"}
                    method={
                      invoicePayMode === "lunas_tunai"
                        ? "Tunai"
                        : invoicePayMode === "lunas_transfer"
                          ? "Transfer"
                          : null
                    }
                  />
                </div>

                <div
                  className="rc-tabular"
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                    gap: "var(--space-3)",
                    paddingBlock: "var(--space-4)",
                    borderBottom: "1px solid var(--color-border)",
                    fontSize: "var(--text-xs)",
                  }}
                >
                  <div>
                    <div style={{ color: "var(--color-text-muted)" }}>Nomor Invoice</div>
                    <div
                      style={{
                        fontFamily: "var(--font-mono)",
                        fontWeight: "var(--weight-semibold)",
                        color: "var(--color-text)",
                      }}
                    >
                      INV-OTOMATIS
                    </div>
                  </div>
                  <div>
                    <div style={{ color: "var(--color-text-muted)" }}>Kode Lacak Pesanan</div>
                    <div
                      style={{
                        fontFamily: "var(--font-mono)",
                        fontWeight: "var(--weight-semibold)",
                        color: "var(--color-primary-text)",
                      }}
                    >
                      LDY-OTOMATIS
                    </div>
                  </div>
                  <div>
                    <div style={{ color: "var(--color-text-muted)" }}>Lama Pengerjaan</div>
                    <div style={{ fontWeight: "var(--weight-medium)", color: "var(--color-text)" }}>
                      {selectedService.estimatedDays} hari
                    </div>
                  </div>
                  <div>
                    <div style={{ color: "var(--color-text-muted)" }}>Estimasi Selesai</div>
                    <div style={{ fontWeight: "var(--weight-medium)", color: "var(--color-text)" }}>
                      {formatEstimateFromDays(selectedService.estimatedDays)}
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    paddingBlock: "var(--space-4)",
                    borderBottom: "1px dashed var(--color-border-strong)",
                    display: "flex",
                    flexDirection: "column",
                    gap: "var(--space-3)",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "baseline",
                      justifyContent: "space-between",
                      gap: "var(--space-3)",
                    }}
                  >
                    <div>
                      <div
                        style={{
                          fontSize: "var(--text-sm)",
                          fontWeight: "var(--weight-semibold)",
                          color: "var(--color-text)",
                        }}
                      >
                        {selectedService.name}
                      </div>
                      <div
                        className="rc-tabular"
                        style={{
                          fontFamily: "var(--font-mono)",
                          fontSize: "var(--text-xs)",
                          color: "var(--color-text-muted)",
                        }}
                      >
                        {formatQty(calcQty, selectedService.unit)} × {formatRupiah(selectedService.price)}
                      </div>
                    </div>
                    <div
                      className="rc-tabular"
                      style={{
                        fontFamily: "var(--font-mono)",
                        fontSize: "var(--text-base)",
                        fontWeight: "var(--weight-semibold)",
                        color: "var(--color-text)",
                      }}
                    >
                      {formatRupiah(calcTotal)}
                    </div>
                  </div>

                  {selectedNote.text ? (
                    <div
                      style={{
                        fontSize: "var(--text-xs)",
                        color: "var(--color-text-secondary)",
                        backgroundColor: "var(--color-bg)",
                        padding: "var(--space-2) var(--space-3)",
                        borderRadius: "var(--radius-sm)",
                      }}
                    >
                      Catatan: {selectedNote.text}
                    </div>
                  ) : null}
                </div>

                <div
                  style={{
                    display: "flex",
                    alignItems: "baseline",
                    justifyContent: "space-between",
                    gap: "var(--space-4)",
                    paddingBlock: "var(--space-4)",
                  }}
                >
                  <span
                    style={{
                      fontSize: "var(--text-sm)",
                      fontWeight: "var(--weight-semibold)",
                      color: "var(--color-text-secondary)",
                    }}
                  >
                    Total Tagihan
                  </span>
                  <span
                    className="rc-tabular"
                    style={{
                      fontFamily: "var(--font-mono)",
                      fontSize: "var(--text-2xl)",
                      fontWeight: "var(--weight-bold)",
                      color: "var(--color-text)",
                    }}
                  >
                    {formatRupiah(calcTotal)}
                  </span>
                </div>

                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "var(--space-3)",
                    paddingTop: "var(--space-3)",
                    borderTop: "1px solid var(--color-border)",
                  }}
                >
                  <span style={{ fontSize: "var(--text-xs)", color: "var(--color-text-muted)" }}>
                    {outlet.invoiceFooter || "Terima kasih telah mempercayakan cucian Anda."}
                  </span>

                  <Link
                    href={signedIn ? "/cucian-baru" : "/login"}
                    className="rc-btn rc-btn-secondary rc-btn-sm"
                    data-action="simulate-print-invoice"
                  >
                    <Printer size={14} aria-hidden="true" />
                    Buat Nota Asli
                  </Link>
                </div>

                {printFeedback ? (
                  <div
                    role="status"
                    style={{
                      marginTop: "var(--space-3)",
                      padding: "var(--space-3)",
                      borderRadius: "var(--radius-sm)",
                      backgroundColor: "var(--color-primary-soft)",
                      color: "var(--color-primary-text)",
                      fontSize: "var(--text-xs)",
                      fontWeight: "var(--weight-medium)",
                      display: "flex",
                      alignItems: "center",
                      gap: "var(--space-2)",
                    }}
                  >
                    <FileCheck2 size={15} aria-hidden="true" />
                    <span>
                      Simulasi estimasi siap dicatat di menu Cucian Baru.
                    </span>
                  </div>
                ) : null}
              </div>
            </div>
            )}
          </div>
        </section>

        {/* SECTION 5: LIVE CUSTOMER TRACKER DEMO */}
        <section
          id="lacak-demo"
          className="rc-section rc-dark-band"
          aria-labelledby="landing-tracker-heading"
          data-node-id="landing.tracker"
          style={{
            backgroundColor: "var(--color-ink)",
            color: "var(--color-text-inverse)",
          }}
        >
          <div className="rc-container rc-track-grid">
            <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-5)" }}>
              <h2
                id="landing-tracker-heading"
                className="rc-section-title"
                style={{
                  fontFamily: "var(--font-display)",
                  fontWeight: "var(--weight-semibold)",
                  color: "var(--color-text-inverse)",
                  marginBottom: "var(--space-0)",
                }}
              >
                Pelanggan lacak sendiri, tanpa buat akun.
              </h2>

              <p
                style={{
                  fontSize: "var(--text-base)",
                  lineHeight: "var(--leading-normal)",
                  color: "var(--color-text-inverse-muted)",
                  margin: "var(--space-0)",
                }}
              >
                Bagikan tautan halaman lacak beserta kode pesanan saat cucian diterima. Pelanggan hanya perlu memasukkan kode pesanan dan nomor HP yang terdaftar. Halaman bersifat hanya-baca agar data pelanggan lain tetap terjaga.
              </p>

              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "var(--space-3)",
                  paddingTop: "var(--space-2)",
                }}
                data-node-id="landing.tracker-presets"
              >
                <span
                  style={{
                    fontSize: "var(--text-xs)",
                    fontWeight: "var(--weight-semibold)",
                    color: "var(--color-primary-inverse)",
                  }}
                >
                  Terhubung langsung ke data pesanan outlet:
                </span>
                <p
                  style={{
                    margin: "var(--space-0)",
                    fontSize: "var(--text-sm)",
                    lineHeight: "var(--leading-normal)",
                    color: "var(--color-text-inverse-muted)",
                  }}
                >
                  Mendukung kode pesanan (<span style={{ fontFamily: "var(--font-mono)" }}>LDY-…</span>) maupun nomor invoice (<span style={{ fontFamily: "var(--font-mono)" }}>INV-…</span>) yang tertera pada nota cucian Anda.
                </p>
                <div>
                  <Link
                    href="/lacak"
                    className="rc-chip"
                    data-action="open-dedicated-lacak"
                  >
                    <Ticket size={15} aria-hidden="true" style={{ flexShrink: 0 }} />
                    <span>Buka halaman lacak penuh (/lacak) →</span>
                  </Link>
                </div>
              </div>
            </div>

            <div
              data-node-id="landing.tracker-card"
              style={{
                backgroundColor: "var(--color-surface-elevated)",
                color: "var(--color-text)",
                borderRadius: "var(--radius-xl)",
                padding: "var(--space-6)",
                border: "1px solid var(--color-border-inverse)",
              }}
            >
              <form
                onSubmit={handleTrackSubmit}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "var(--space-4)",
                  paddingBottom: "var(--space-5)",
                  borderBottom: "1px solid var(--color-border)",
                }}
              >
                <div className="rc-track-form-row">
                  <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-1)" }}>
                    <label
                      htmlFor={trackCodeId}
                      style={{
                        fontSize: "var(--text-xs)",
                        fontWeight: "var(--weight-semibold)",
                        color: "var(--color-text)",
                      }}
                    >
                      Kode Pesanan
                    </label>
                    <input
                      ref={trackCodeInputRef}
                      id={trackCodeId}
                      type="text"
                      className="rc-input rc-tabular"
                      placeholder="LDY-240612-001"
                      value={trackCode}
                      onChange={(event) => setTrackCode(event.target.value)}
                      style={{ fontFamily: "var(--font-mono)", fontSize: "var(--text-sm)" }}
                    />
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-1)" }}>
                    <label
                      htmlFor={trackPhoneId}
                      style={{
                        fontSize: "var(--text-xs)",
                        fontWeight: "var(--weight-semibold)",
                        color: "var(--color-text)",
                      }}
                    >
                      Nomor HP Terdaftar
                    </label>
                    <input
                      id={trackPhoneId}
                      type="tel"
                      className="rc-input rc-tabular"
                      placeholder="0812-3456-7890"
                      value={trackPhone}
                      onChange={(event) => setTrackPhone(event.target.value)}
                      style={{ fontFamily: "var(--font-mono)", fontSize: "var(--text-sm)" }}
                    />
                  </div>
                </div>

                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "var(--space-3)",
                  }}
                >
                  <button
                    type="submit"
                    disabled={trackingLoading}
                    className="rc-btn rc-btn-primary"
                    data-action="submit-track-order"
                  >
                    {trackingLoading ? (
                      <LoaderCircle size={15} className="animate-spin" aria-hidden="true" />
                    ) : (
                      <Search size={15} aria-hidden="true" />
                    )}
                    {trackingLoading ? "Mencari…" : "Cek Status Cucian"}
                  </button>
                  <Link href="/lacak" className="rc-nav-link" data-action="open-full-tracker-page">
                    Halaman lacak penuh →
                  </Link>
                </div>
              </form>

              <div aria-live="polite" style={{ paddingTop: "var(--space-5)" }} data-node-id="landing.tracker-result">
                {!hasTracked ? (
                  <div
                    style={{
                      padding: "var(--space-4)",
                      borderRadius: "var(--radius-md)",
                      backgroundColor: "var(--color-bg)",
                      border: "1px solid var(--color-border)",
                      color: "var(--color-text-secondary)",
                      fontSize: "var(--text-xs)",
                      lineHeight: "var(--leading-normal)",
                    }}
                  >
                    Masukkan kode pesanan (atau nomor invoice) dan nomor HP Anda lalu klik <strong>Cek Status Cucian</strong> untuk menarik data langsung dari sistem outlet.
                  </div>
                ) : trackedOrder ? (
                  <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
                    <div
                      style={{
                        display: "flex",
                        flexWrap: "wrap",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: "var(--space-2)",
                      }}
                    >
                      <div>
                        <div
                          className="rc-tabular"
                          style={{
                            fontFamily: "var(--font-mono)",
                            fontSize: "var(--text-sm)",
                            fontWeight: "var(--weight-semibold)",
                            color: "var(--color-text)",
                          }}
                        >
                          {trackedOrder.orderCode} • {trackedOrder.invoiceNumber}
                        </div>
                        <div style={{ fontSize: "var(--text-xs)", color: "var(--color-text-muted)" }}>
                          Estimasi selesai: {formatDateTimeId(trackedOrder.estimatedDone)}
                        </div>
                      </div>
                      <StatusBadge statusIndex={getStageIndexFromStatus(trackedOrder.status)} />
                    </div>

                    <ProgressTrack currentIndex={getStageIndexFromStatus(trackedOrder.status)} />

                    <div
                      style={{
                        display: "flex",
                        flexWrap: "wrap",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: "var(--space-3)",
                        padding: "var(--space-4)",
                        backgroundColor: "var(--color-bg)",
                        borderRadius: "var(--radius-md)",
                        border: "1px solid var(--color-border)",
                      }}
                    >
                      <div>
                        <div
                          style={{
                            fontSize: "var(--text-sm)",
                            fontWeight: "var(--weight-semibold)",
                            color: "var(--color-text)",
                          }}
                        >
                          {trackedOrder.items
                            .map(
                              (item) =>
                                `${item.serviceName} (${formatQty(item.qty, item.unit === "pcs" ? "pcs" : "kg")})`,
                            )
                            .join(", ")}
                        </div>
                        <div style={{ fontSize: "var(--text-xs)", color: "var(--color-text-muted)" }}>
                          Masuk: {formatDateTimeId(trackedOrder.intakeDate)}
                        </div>
                      </div>

                      <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "flex-end",
                          gap: "var(--space-1)",
                        }}
                      >
                        <span
                          className="rc-tabular"
                          style={{
                            fontFamily: "var(--font-mono)",
                            fontSize: "var(--text-base)",
                            fontWeight: "var(--weight-bold)",
                            color: "var(--color-text)",
                          }}
                        >
                          {formatRupiah(trackedOrder.totalAmount)}
                        </span>
                        <PaymentBadge
                          status={trackedOrder.paymentStatus}
                          method={null}
                        />
                      </div>
                    </div>
                  </div>
                ) : (
                  <div
                    role="alert"
                    style={{
                      padding: "var(--space-4)",
                      borderRadius: "var(--radius-md)",
                      backgroundColor: "var(--color-danger-soft)",
                      color: "var(--color-danger-text)",
                      display: "flex",
                      alignItems: "flex-start",
                      gap: "var(--space-3)",
                    }}
                  >
                    <AlertCircle size={18} aria-hidden="true" style={{ flexShrink: 0, marginTop: "var(--space-1)" }} />
                    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-1)" }}>
                      <span style={{ fontSize: "var(--text-sm)", fontWeight: "var(--weight-semibold)" }}>
                        Pesanan tidak ditemukan
                      </span>
                      <span style={{ fontSize: "var(--text-xs)", lineHeight: "var(--leading-normal)" }}>
                        {trackError || "Pastikan kode pesanan dan nomor HP sesuai dengan yang dicatat outlet."}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 6: BUILT FOR ONE OUTLET + FINAL CTA */}
        <section
          id="area-staff"
          className="rc-section"
          aria-labelledby="landing-ops-heading"
          data-node-id="landing.ops"
        >
          <div className="rc-container">
            <div className="rc-ops-grid" style={{ marginBottom: "var(--space-16)" }}>
              <div>
                <h2
                  id="landing-ops-heading"
                  className="rc-section-title"
                  style={{
                    fontFamily: "var(--font-display)",
                    fontWeight: "var(--weight-semibold)",
                  }}
                >
                  Dirancang khusus untuk ritme satu outlet rumahan
                </h2>
                <p
                  style={{
                    fontSize: "var(--text-base)",
                    lineHeight: "var(--leading-normal)",
                    color: "var(--color-text-secondary)",
                    margin: "var(--space-0)",
                  }}
                >
                  Tidak ada menu multi-cabang yang membingungkan atau biaya tambahan yang tidak perlu. Semua yang dibutuhkan staff outlet tersedia rapi dalam satu akun dan tetap ringan dijalankan setiap hari.
                </p>
              </div>

              <div data-node-id="landing.ops-list" style={{ borderTop: "1px solid var(--color-border)" }}>
                <div
                  style={{
                    display: "flex",
                    gap: "var(--space-4)",
                    paddingBlock: "var(--space-5)",
                    borderBottom: "1px solid var(--color-border)",
                  }}
                >
                  <LayoutList size={20} aria-hidden="true" style={{ color: "var(--color-primary-text)", flexShrink: 0, marginTop: "var(--space-1)" }} />
                  <div>
                    <h3
                      style={{
                        fontSize: "var(--text-base)",
                        fontWeight: "var(--weight-semibold)",
                        margin: "var(--space-0) var(--space-0) var(--space-1)",
                      }}
                    >
                      Dashboard cucian masuk yang langsung terbaca
                    </h3>
                    <p
                      style={{
                        fontSize: "var(--text-sm)",
                        lineHeight: "var(--leading-normal)",
                        color: "var(--color-text-secondary)",
                        margin: "var(--space-0)",
                      }}
                    >
                      Saring pesanan berdasarkan status seperti Sedang Dicuci atau Siap Diambil, dan cari nama pelanggan atau kode pesanan dalam sekejap.
                    </p>
                  </div>
                </div>

                <div
                  style={{
                    display: "flex",
                    gap: "var(--space-4)",
                    paddingBlock: "var(--space-5)",
                    borderBottom: "1px solid var(--color-border)",
                  }}
                >
                  <Users size={20} aria-hidden="true" style={{ color: "var(--color-primary-text)", flexShrink: 0, marginTop: "var(--space-1)" }} />
                  <div>
                    <h3
                      style={{
                        fontSize: "var(--text-base)",
                        fontWeight: "var(--weight-semibold)",
                        margin: "var(--space-0) var(--space-0) var(--space-1)",
                      }}
                    >
                      Data pelanggan lama &amp; katalog layanan fleksibel
                    </h3>
                    <p
                      style={{
                        fontSize: "var(--text-sm)",
                        lineHeight: "var(--leading-normal)",
                        color: "var(--color-text-secondary)",
                        margin: "var(--space-0)",
                      }}
                    >
                      Pilih pelanggan lama tanpa mengetik ulang nomor HP, simpan preferensi cucian, dan atur harga per kg atau per pcs beserta estimasi hari.
                    </p>
                  </div>
                </div>

                <div
                  style={{
                    display: "flex",
                    gap: "var(--space-4)",
                    paddingBlock: "var(--space-5)",
                    borderBottom: "1px solid var(--color-border)",
                  }}
                >
                  <Wallet size={20} aria-hidden="true" style={{ color: "var(--color-primary-text)", flexShrink: 0, marginTop: "var(--space-1)" }} />
                  <div>
                    <h3
                      style={{
                        fontSize: "var(--text-base)",
                        fontWeight: "var(--weight-semibold)",
                        margin: "var(--space-0) var(--space-0) var(--space-1)",
                      }}
                    >
                      Pencatatan pelunasan di tempat tanpa ribet
                    </h3>
                    <p
                      style={{
                        fontSize: "var(--text-sm)",
                        lineHeight: "var(--leading-normal)",
                        color: "var(--color-text-secondary)",
                        margin: "var(--space-0)",
                      }}
                    >
                      Tandai invoice lunas untuk pembayaran tunai maupun transfer manual beserta tanggal bayar, dan pantau total belum lunas langsung di dashboard.
                    </p>
                  </div>
                </div>

                <div
                  style={{
                    display: "flex",
                    gap: "var(--space-4)",
                    paddingBlock: "var(--space-5)",
                    borderBottom: "1px solid var(--color-border)",
                  }}
                >
                  <Store size={20} aria-hidden="true" style={{ color: "var(--color-primary-text)", flexShrink: 0, marginTop: "var(--space-1)" }} />
                  <div>
                    <h3
                      style={{
                        fontSize: "var(--text-base)",
                        fontWeight: "var(--weight-semibold)",
                        margin: "var(--space-0) var(--space-0) var(--space-1)",
                      }}
                    >
                      Riwayat transaksi &amp; identitas outlet sendiri
                    </h3>
                    <p
                      style={{
                        fontSize: "var(--text-sm)",
                        lineHeight: "var(--leading-normal)",
                        color: "var(--color-text-secondary)",
                        margin: "var(--space-0)",
                      }}
                    >
                      Pesanan selesai tersimpan rapi untuk laporan harian atau bulanan, lengkap dengan pengaturan nama outlet, alamat, dan catatan kaki invoice.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="rc-cta-band" data-node-id="landing.final-cta">
              <div style={{ maxWidth: "52ch" }}>
                <h2
                  style={{
                    fontFamily: "var(--font-display)",
                    fontSize: "var(--text-3xl)",
                    fontWeight: "var(--weight-semibold)",
                    lineHeight: "var(--leading-tight)",
                    letterSpacing: "var(--tracking-tight)",
                    margin: "var(--space-0) var(--space-0) var(--space-2)",
                  }}
                >
                  Mulai rapikan meja kasir laundry hari ini
                </h2>
                <p
                  style={{
                    fontSize: "var(--text-base)",
                    lineHeight: "var(--leading-normal)",
                    color: "var(--color-text-secondary)",
                    margin: "var(--space-0)",
                  }}
                >
                  Masuk ke area staff untuk mencatat cucian masuk atau coba simulasi pelacakan untuk melihat pengalaman pelanggan.
                </p>
              </div>

              <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-3)" }}>
                <Link href={dashboardHref} className="rc-btn rc-btn-primary" data-action="footer-open-staff-login">
                  {signedIn ? "Buka Dashboard Staff" : "Buat Akun Staff"}
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
                <Link href="/lacak" className="rc-btn rc-btn-secondary" data-action="footer-open-customer-tracker">
                  Buka Halaman Lacak
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer
        data-node-id="landing.footer"
        style={{
          borderTop: "1px solid var(--color-border)",
          backgroundColor: "var(--color-surface)",
          paddingBlock: "var(--space-12) var(--space-8)",
        }}
      >
        <div className="rc-container">
          <div
            className="rc-footer-grid"
            style={{
              paddingBottom: "var(--space-8)",
              borderBottom: "1px solid var(--color-border)",
            }}
          >
            <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
              <div style={{ display: "inline-flex", alignItems: "center", gap: "var(--space-3)" }}>
                <BrandMark />
                <span
                  style={{
                    fontFamily: "var(--font-display)",
                    fontSize: "var(--text-lg)",
                    fontWeight: "var(--weight-semibold)",
                  }}
                >
                  Ruang Cuci
                </span>
              </div>
              <p
                style={{
                  fontSize: "var(--text-sm)",
                  lineHeight: "var(--leading-normal)",
                  color: "var(--color-text-secondary)",
                  margin: "var(--space-0)",
                  maxWidth: "38ch",
                }}
              >
                Aplikasi pencatatan cucian, pembaruan status, invoice otomatis, dan pelacakan pesanan mandiri untuk outlet laundry kiloan rumahan.
              </p>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
              <div
                style={{
                  fontSize: "var(--text-sm)",
                  fontWeight: "var(--weight-semibold)",
                  color: "var(--color-text)",
                  marginBottom: "var(--space-1)",
                }}
              >
                Akses Aplikasi
              </div>
              <Link href="/dashboard" className="rc-footer-link">
                Dashboard Staff
              </Link>
              <Link href="/login" className="rc-footer-link">
                Masuk Akun Staff
              </Link>
              <Link href="/sign-up" className="rc-footer-link">
                Buat Akun Staff
              </Link>
              <Link href="/lacak" className="rc-footer-link">
                Lacak Pesanan Pelanggan
              </Link>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
              <div
                style={{
                  fontSize: "var(--text-sm)",
                  fontWeight: "var(--weight-semibold)",
                  color: "var(--color-text)",
                  marginBottom: "var(--space-1)",
                }}
              >
                Di Halaman Ini
              </div>
              <a href="#alur-kerja" className="rc-footer-link">
                Lima Tahap Status
              </a>
              <a href="#tarif" className="rc-footer-link">
                Simulasi Hitung &amp; Invoice
              </a>
              <a href="#lacak-demo" className="rc-footer-link">
                Uji Lacak Pesanan
              </a>
              <a href="#area-staff" className="rc-footer-link">
                Fitur Outlet Rumahan
              </a>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "var(--space-3)",
              paddingTop: "var(--space-6)",
              fontSize: "var(--text-xs)",
              color: "var(--color-text-muted)",
            }}
          >
            <span>© 2026 Ruang Cuci. Dirancang untuk satu outlet laundry kiloan yang rapi.</span>
            <span>Pembayaran dicatat langsung di tempat • Halaman lacak publik hanya-baca.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
