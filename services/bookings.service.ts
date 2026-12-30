import { IResponse } from "../types/api-response";
import { listFromResponse } from "../src/utils/api-lists";
import { api } from "./fetcher";

export type CreateBookingPayload = {
  donorUserId: string;
  hospitalId: string;
  scheduledAt: string;
};

export type BookingListFilter =
  | "incoming"
  | "outgoing"
  | "pending"
  | "accepted"
  | "rejected"
  | "cancelled"
  | "expired"
  | "completed"
  | "no-show"
  | "no_show"
  | "awaiting_welfare_funding"
  | (string & {});

export type BookingListParams = {
  page?: number;
  limit?: number;
  filter?: BookingListFilter;
  /** Calendar day in `YYYY-MM-DD`. */
  date?: string;
};

const MAX_LIMIT = 100;
const MAX_PAGES = 20;

function clampLimit(limit: number | undefined) {
  const value = limit ?? 50;
  if (!Number.isFinite(value)) return 50;
  return Math.min(Math.max(Math.trunc(value), 1), MAX_LIMIT);
}

function bookingsQuery(params: BookingListParams = {}) {
  const query = new URLSearchParams();
  query.set("page", String(params.page ?? 1));
  query.set("limit", String(clampLimit(params.limit)));
  if (params.filter) query.set("filter", params.filter);
  if (params.date) query.set("date", params.date);
  return query.toString();
}

export default () => {
  const list = async (
    params?: BookingListParams,
  ): Promise<IResponse<unknown>> => {
    const query = bookingsQuery(params);
    return await api(`/bookings?${query}`, { method: "GET" });
  };

  return {
    async request(payload: CreateBookingPayload): Promise<IResponse<unknown>> {
      return await api("/bookings/request", {
        method: "POST",
        body: JSON.stringify(payload),
      });
    },
    list,
    async listAll(
      params?: Omit<BookingListParams, "page">,
    ): Promise<IResponse<unknown[]>> {
      const limit = clampLimit(params?.limit ?? MAX_LIMIT);
      const items: unknown[] = [];
      let last: IResponse<unknown> | undefined;

      for (let page = 1; page <= MAX_PAGES; page += 1) {
        last = await list({ ...params, page, limit });
        const batch = listFromResponse(last);
        items.push(...batch);
        const meta =
          last && typeof last === "object" && "meta" in last
            ? (last as { meta?: { hasNextPage?: boolean } }).meta
            : undefined;
        if (meta?.hasNextPage === false) break;
        if (meta?.hasNextPage !== true && batch.length < limit) break;
      }

      return {
        data: items,
        message: last?.message ?? "",
        status: last?.status ?? 200,
        error: last?.error,
        errors: last?.errors,
      };
    },
    async accept(id: string): Promise<IResponse<unknown>> {
      return await api(`/bookings/${encodeURIComponent(id)}/accept`, {
        method: "PATCH",
      });
    },
    async decline(id: string): Promise<IResponse<unknown>> {
      return await api(`/bookings/${encodeURIComponent(id)}/decline`, {
        method: "PATCH",
      });
    },
    /** Requester only — cancels pending, accepted, or awaiting-welfare bookings. */
    async cancel(id: string): Promise<IResponse<unknown>> {
      return await api(`/bookings/${encodeURIComponent(id)}/cancel`, {
        method: "PATCH",
      });
    },
    async report(
      id: string,
      payload: { reason: string; details?: string },
    ): Promise<IResponse<unknown>> {
      return await api(`/bookings/${encodeURIComponent(id)}/report`, {
        method: "PATCH",
        body: JSON.stringify(payload),
      });
    },
    async submitRating(
      bookingId: string,
      payload: { score: number; comment?: string },
    ): Promise<IResponse<unknown>> {
      return await api(`/bookings/${encodeURIComponent(bookingId)}/rating`, {
        method: "POST",
        body: JSON.stringify(payload),
      });
    },
    async meetupCareQuote(params: {
      donorId: string;
      hospitalId?: string;
    }): Promise<IResponse<unknown>> {
      const query = new URLSearchParams({ donorId: params.donorId });
      if (params.hospitalId) query.set("hospitalId", params.hospitalId);
      return await api(`/bookings/meetup-care-quote?${query.toString()}`, {
        method: "GET",
      });
    },
  };
};
