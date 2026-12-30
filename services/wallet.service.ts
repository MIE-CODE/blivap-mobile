import { IResponse } from "../types/api-response";
import { api } from "./fetcher";

export default () => {
  return {
    async summary(): Promise<IResponse<unknown>> {
      return await api("/wallet", { method: "GET" });
    },
    async startTopup(payload: {
      amountKobo: number;
      callbackUrl: string;
    }): Promise<IResponse<unknown>> {
      return await api("/wallet/topups", {
        method: "POST",
        body: JSON.stringify(payload),
      });
    },
    async verifyTopup(reference: string): Promise<IResponse<unknown>> {
      return await api(
        `/wallet/topups/${encodeURIComponent(reference)}/verify`,
        { method: "POST" },
      );
    },
    async listBanks(): Promise<IResponse<unknown>> {
      return await api("/wallet/banks", { method: "GET" });
    },
    async resolveBankAccount(payload: {
      accountNumber: string;
      bank?: string;
    }): Promise<IResponse<unknown>> {
      return await api("/wallet/bank-accounts/resolve", {
        method: "POST",
        body: JSON.stringify(payload),
      });
    },
    async listBankAccounts(): Promise<IResponse<unknown>> {
      return await api("/wallet/bank-accounts", { method: "GET" });
    },
    async addBankAccount(payload: {
      accountNumber: string;
      bank?: string;
    }): Promise<IResponse<unknown>> {
      return await api("/wallet/bank-accounts", {
        method: "POST",
        body: JSON.stringify(payload),
      });
    },
    async setPrimaryBankAccount(id: string): Promise<IResponse<unknown>> {
      return await api(
        `/wallet/bank-accounts/${encodeURIComponent(id)}/primary`,
        { method: "POST" },
      );
    },
    async deleteBankAccount(id: string): Promise<IResponse<unknown>> {
      return await api(`/wallet/bank-accounts/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
    },
    async requestPayout(payload: {
      amountKobo: number;
      bankAccountId?: string;
    }): Promise<IResponse<unknown>> {
      return await api("/wallet/payouts", {
        method: "POST",
        body: JSON.stringify(payload),
      });
    },
    async confirmPayout(id: string, otp: string): Promise<IResponse<unknown>> {
      return await api(
        `/wallet/payouts/${encodeURIComponent(id)}/confirm`,
        {
          method: "POST",
          body: JSON.stringify({ otp }),
        },
      );
    },
    async resendPayoutOtp(id: string): Promise<IResponse<unknown>> {
      return await api(
        `/wallet/payouts/${encodeURIComponent(id)}/resend-otp`,
        { method: "POST" },
      );
    },
    async listPayouts(params?: {
      skip?: number;
      limit?: number;
    }): Promise<IResponse<unknown>> {
      const query = new URLSearchParams();
      if (params?.skip != null) query.set("skip", String(params.skip));
      if (params?.limit != null) query.set("limit", String(params.limit));
      const qs = query.toString();
      return await api(`/wallet/payouts${qs ? `?${qs}` : ""}`, {
        method: "GET",
      });
    },
    async getPayout(id: string): Promise<IResponse<unknown>> {
      return await api(`/wallet/payouts/${encodeURIComponent(id)}`, {
        method: "GET",
      });
    },
    async payoutReceipt(id: string): Promise<IResponse<unknown>> {
      return await api(
        `/wallet/payouts/${encodeURIComponent(id)}/receipt`,
        { method: "GET" },
      );
    },
  };
};
