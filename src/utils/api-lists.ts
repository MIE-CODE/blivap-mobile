export function asRecord(value: unknown): Record<string, unknown> | null {
  if (value == null || typeof value !== "object" || Array.isArray(value)) {
    return null;
  }
  return value as Record<string, unknown>;
}

export function listFromResponse(body: unknown): unknown[] {
  const root = asRecord(body);
  const data = root?.data ?? body;
  if (Array.isArray(data)) return data;
  const nested = asRecord(data);
  if (nested && Array.isArray(nested.items)) return nested.items;
  if (nested && Array.isArray(nested.data)) return nested.data;
  return [];
}

export function pickString(value: unknown): string | null {
  if (typeof value === "string" && value.trim()) return value.trim();
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  return null;
}

export type PaginationMeta = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
};

export function paginationFromResponse(body: unknown): PaginationMeta | null {
  const meta = asRecord(asRecord(body)?.meta);
  if (!meta) return null;
  return {
    page: Number(meta.page) || 1,
    limit: Number(meta.limit) || 0,
    total: Number(meta.total) || 0,
    totalPages: Number(meta.totalPages) || 0,
    hasNextPage: Boolean(meta.hasNextPage),
    hasPreviousPage: Boolean(meta.hasPreviousPage),
  };
}

export function hasMorePages(
  body: unknown,
  batchLength: number,
  limit: number,
): boolean {
  const meta = paginationFromResponse(body);
  if (meta) return meta.hasNextPage;
  return batchLength >= limit;
}
