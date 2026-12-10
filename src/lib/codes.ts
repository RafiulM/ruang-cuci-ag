import "server-only";
import { randomBytes } from "node:crypto";

// Unambiguous uppercase alphanumeric characters (excludes 0, O, 1, I).
const ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";

function randomToken(length: number): string {
  const bytes = randomBytes(length);
  let token = "";
  for (let i = 0; i < length; i++) {
    token += ALPHABET[bytes[i] % ALPHABET.length];
  }
  return token;
}

function formatDateSegment(date: Date): string {
  const yy = String(date.getFullYear()).slice(-2);
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  return `${yy}${mm}${dd}`;
}

export function generateOrderCode(date = new Date()): string {
  return `LDY-${formatDateSegment(date)}-${randomToken(6)}`;
}

export function generateInvoiceNumber(date = new Date()): string {
  return `INV-${formatDateSegment(date)}-${randomToken(6)}`;
}
