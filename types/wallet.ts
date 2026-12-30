export type WalletLedgerEntryType =
  | "topup"
  | "welfare_payment"
  | "welfare_refund"
  | "welfare_reimbursement"
  | "withdrawal"
  | "withdrawal_reversal";

export type WalletLedgerDirection = "credit" | "debit";

export const WALLET_LEDGER_CATALOG = {
  topup: {
    type: "topup",
    direction: "credit" as const,
    label: "Wallet top-up",
    description: "Funds added to your available balance",
  },
  welfare_payment: {
    type: "welfare_payment",
    direction: "debit" as const,
    label: "Donor welfare",
    description: "Held for an active donation booking",
  },
  welfare_refund: {
    type: "welfare_refund",
    direction: "credit" as const,
    label: "Welfare refund",
    description: "Held funds returned to your available balance",
  },
  welfare_reimbursement: {
    type: "welfare_reimbursement",
    direction: "credit" as const,
    label: "Welfare reimbursement",
    description: "Support credited after a completed donation",
  },
  withdrawal: {
    type: "withdrawal",
    direction: "debit" as const,
    label: "Bank withdrawal",
    description: "Sent from your wallet to a saved bank account",
  },
  withdrawal_reversal: {
    type: "withdrawal_reversal",
    direction: "credit" as const,
    label: "Withdrawal returned",
    description: "A failed or reversed withdrawal returned to your balance",
  },
} as const;

export type WalletLedgerEntryStatus = "success" | "pending" | "failed";

export type WalletLedgerEntry = {
  type: WalletLedgerEntryType | (string & {});
  label: string;
  direction: WalletLedgerDirection;
  amountKobo: number;
  bookingId: string | null;
  status: WalletLedgerEntryStatus;
  reference: string | null;
  createdAt: string | null;
};

export type WalletSummary = {
  availableKobo: number;
  heldKobo: number;
  payoutHeldKobo: number;
  currency: "NGN" | (string & {});
  entries: WalletLedgerEntry[];
};

export const MAX_SAVED_BANK_ACCOUNTS = 3;

export type WalletBankAccount = {
  id: string;
  bankCode: string;
  bankName: string;
  accountNumber: string;
  accountName: string;
  isPrimary: boolean;
};

export type WalletResolvedBankAccount = {
  accountNumber: string;
  accountName: string;
  bankName: string;
  bankCode: string;
};

export type WalletBankResolveResult =
  | WalletResolvedBankAccount
  | {
      accountNumber: string;
      matches: WalletResolvedBankAccount[];
    };

export type WalletPayoutStatus =
  | "awaiting_otp"
  | "processing"
  | "paid"
  | "failed"
  | "expired";

export type WalletPayout = {
  id: string;
  reference: string;
  amountKobo: number;
  currency: "NGN" | (string & {});
  status: WalletPayoutStatus;
  bankName: string;
  accountName: string;
  accountLast4: string;
  failureReason: string | null;
  receiptAvailable: boolean;
  createdAt: string | null;
  paidAt: string | null;
};

export type WalletBank = {
  bank: string;
  code: string;
};

export const MIN_WALLET_TOPUP_KOBO = 10_000;
export const MIN_WALLET_PAYOUT_KOBO = MIN_WALLET_TOPUP_KOBO;

export type WalletTopupSession = {
  reference: string;
  authorizationUrl: string;
  accessCode: string;
  amountKobo: number;
};

export const EMPTY_WALLET_SUMMARY: WalletSummary = {
  availableKobo: 0,
  heldKobo: 0,
  payoutHeldKobo: 0,
  currency: "NGN",
  entries: [],
};
