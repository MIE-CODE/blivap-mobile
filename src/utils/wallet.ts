import { asRecord, listFromResponse, pickString } from "./api-lists";
import {
  EMPTY_WALLET_SUMMARY,
  WALLET_LEDGER_CATALOG,
  type WalletBank,
  type WalletBankAccount,
  type WalletBankResolveResult,
  type WalletLedgerDirection,
  type WalletLedgerEntry,
  type WalletLedgerEntryStatus,
  type WalletPayout,
  type WalletPayoutStatus,
  type WalletResolvedBankAccount,
  type WalletSummary,
  type WalletTopupSession,
} from "../../types/wallet";

function pickNonNegInt(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value) && value >= 0) {
    return Math.trunc(value);
  }
  if (typeof value === "string" && /^\d+$/.test(value.trim())) {
    return Number(value.trim());
  }
  return null;
}

function pickPositiveInt(value: unknown): number | null {
  const n = pickNonNegInt(value);
  return n != null && n > 0 ? n : null;
}

function unwrap(body: unknown): Record<string, unknown> | null {
  const root = asRecord(body);
  if (!root) return null;
  const data = asRecord(root.data);
  return data ?? root;
}

function pickDirection(value: unknown): WalletLedgerDirection | null {
  if (value === "credit" || value === "debit") return value;
  return null;
}

function pickLedgerStatus(value: unknown): WalletLedgerEntryStatus {
  if (typeof value !== "string") return "success";
  const normalized = value.trim().toLowerCase();
  if (normalized === "pending" || normalized === "processing") return "pending";
  if (
    ["failed", "failure", "error", "cancelled", "canceled", "expired"].includes(
      normalized,
    )
  ) {
    return "failed";
  }
  return "success";
}

export function parseWalletLedgerEntry(
  raw: unknown,
): WalletLedgerEntry | null {
  const row = asRecord(raw);
  if (!row) return null;
  const typeRaw = pickString(row.type);
  const amountKobo = pickNonNegInt(row.amountKobo);
  if (!typeRaw || amountKobo == null) return null;
  const known =
    typeRaw in WALLET_LEDGER_CATALOG
      ? WALLET_LEDGER_CATALOG[typeRaw as keyof typeof WALLET_LEDGER_CATALOG]
      : null;
  const direction = pickDirection(row.direction) ?? known?.direction ?? null;
  const label = pickString(row.label) ?? known?.label ?? null;
  if (!direction || !label) return null;
  return {
    type: known?.type ?? typeRaw,
    label,
    direction,
    amountKobo,
    bookingId: pickString(row.bookingId),
    status: pickLedgerStatus(row.status),
    reference: pickString(row.reference),
    createdAt: pickString(row.createdAt),
  };
}

export function parseWalletSummary(body: unknown): WalletSummary {
  const data = unwrap(body) ?? {};
  const entriesRaw = Array.isArray(data.entries) ? data.entries : [];
  return {
    availableKobo: pickNonNegInt(data.availableKobo) ?? 0,
    heldKobo: pickNonNegInt(data.heldKobo) ?? 0,
    payoutHeldKobo: pickNonNegInt(data.payoutHeldKobo) ?? 0,
    currency: pickString(data.currency) ?? "NGN",
    entries: entriesRaw
      .map(parseWalletLedgerEntry)
      .filter((entry): entry is WalletLedgerEntry => entry != null),
  };
}

export function parseWalletTopupSession(
  body: unknown,
): WalletTopupSession | null {
  const data = unwrap(body) ?? {};
  const reference = pickString(data.reference);
  const authorizationUrl = pickString(data.authorizationUrl);
  const accessCode = pickString(data.accessCode);
  const amountKobo = pickPositiveInt(data.amountKobo);
  if (!reference || !authorizationUrl || !accessCode || amountKobo == null) {
    return null;
  }
  return { reference, authorizationUrl, accessCode, amountKobo };
}

export function pickPaystackReference(url: string | null | undefined) {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    return (
      parsed.searchParams.get("reference")?.trim() ||
      parsed.searchParams.get("trxref")?.trim() ||
      null
    );
  } catch {
    return null;
  }
}

export function parseResolvedBankAccount(
  raw: unknown,
): WalletResolvedBankAccount | null {
  const row = asRecord(raw);
  if (!row) return null;
  const accountNumber = pickString(row.accountNumber);
  const accountName = pickString(row.accountName);
  const bankName = pickString(row.bankName);
  const bankCode = pickString(row.bankCode);
  if (!accountNumber || !accountName || !bankName || !bankCode) return null;
  return { accountNumber, accountName, bankName, bankCode };
}

export function parseBankResolveResult(
  body: unknown,
): WalletBankResolveResult | null {
  const data = unwrap(body);
  if (!data) return null;
  if (Array.isArray(data.matches)) {
    const accountNumber = pickString(data.accountNumber);
    const matches = data.matches
      .map(parseResolvedBankAccount)
      .filter((item): item is WalletResolvedBankAccount => item != null);
    if (!accountNumber || !matches.length) return null;
    return { accountNumber, matches };
  }
  return parseResolvedBankAccount(data);
}

export function parseWalletBankAccount(
  raw: unknown,
): WalletBankAccount | null {
  const row = unwrap(raw) ?? asRecord(raw);
  if (!row) return null;
  const id = pickString(row.id);
  const bankCode = pickString(row.bankCode);
  const bankName = pickString(row.bankName);
  const accountNumber = pickString(row.accountNumber);
  const accountName = pickString(row.accountName);
  if (!id || !bankCode || !bankName || !accountNumber || !accountName) {
    return null;
  }
  return {
    id,
    bankCode,
    bankName,
    accountNumber,
    accountName,
    isPrimary: row.isPrimary === true,
  };
}

export function parseWalletBankAccounts(body: unknown): WalletBankAccount[] {
  return listFromResponse(body)
    .map(parseWalletBankAccount)
    .filter((item): item is WalletBankAccount => item != null);
}

export function parseWalletBanks(body: unknown): WalletBank[] {
  return listFromResponse(body).flatMap((item) => {
    const row = asRecord(item);
    if (!row) return [];
    const bank = pickString(row.bank ?? row.name);
    const code = pickString(row.code ?? row.bankCode);
    if (!bank || !code) return [];
    return [{ bank, code }];
  });
}

const PAYOUT_STATUSES = new Set<WalletPayoutStatus>([
  "awaiting_otp",
  "processing",
  "paid",
  "failed",
  "expired",
]);

export function parseWalletPayout(raw: unknown): WalletPayout | null {
  const row = unwrap(raw) ?? asRecord(raw);
  if (!row) return null;
  const id = pickString(row.id);
  const reference = pickString(row.reference);
  const amountKobo = pickNonNegInt(row.amountKobo);
  const status =
    typeof row.status === "string" &&
    PAYOUT_STATUSES.has(row.status as WalletPayoutStatus)
      ? (row.status as WalletPayoutStatus)
      : null;
  const bankName = pickString(row.bankName);
  const accountName = pickString(row.accountName);
  const accountLast4 = pickString(row.accountLast4);
  if (
    !id ||
    !reference ||
    amountKobo == null ||
    !status ||
    !bankName ||
    !accountName ||
    !accountLast4
  ) {
    return null;
  }
  return {
    id,
    reference,
    amountKobo,
    currency: pickString(row.currency) ?? "NGN",
    status,
    bankName,
    accountName,
    accountLast4,
    failureReason: pickString(row.failureReason),
    receiptAvailable: row.receiptAvailable === true,
    createdAt: pickString(row.createdAt),
    paidAt: pickString(row.paidAt),
  };
}

export function nairaToKobo(naira: number) {
  if (!Number.isFinite(naira)) return 0;
  return Math.round(naira * 100);
}

export function koboToNaira(kobo: number) {
  if (!Number.isFinite(kobo)) return 0;
  return kobo / 100;
}

export { EMPTY_WALLET_SUMMARY };
