import { IResponse } from "../types/api-response";
import { api } from "./fetcher";

export type NewsItem = {
  id: string;
  title: string;
  description: string;
  url: string;
  image: string | null;
  publishedAt: string | null;
  source: string;
};

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

function pickString(value: unknown) {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

export function parseNewsItems(body: unknown): NewsItem[] {
  const root = asRecord(body);
  const nested = asRecord(root?.data) ?? root;
  const rows = Array.isArray(nested?.results)
    ? nested.results
    : Array.isArray(nested?.articles)
      ? nested.articles
      : Array.isArray(root?.data)
        ? root.data
        : [];

  return rows.flatMap((item, index) => {
    const row = asRecord(item);
    if (!row) return [];
    const title = pickString(row.title);
    const url = pickString(row.link ?? row.url);
    if (!title || !url) return [];
    return [
      {
        id: pickString(row.article_id ?? row.id) ?? `${url}-${index}`,
        title,
        description: pickString(row.description) ?? "",
        url,
        image: pickString(row.image_url ?? row.image),
        publishedAt: pickString(row.pubDate ?? row.publishedAt),
        source: pickString(row.source_name ?? row.source) ?? "News",
      },
    ];
  });
}

export default () => {
  return {
    async list(params?: {
      q?: string;
      category?: string;
      page?: number;
    }): Promise<IResponse<unknown>> {
      const query = new URLSearchParams();
      if (params?.q) query.set("q", params.q);
      if (params?.category) query.set("category", params.category);
      if (params?.page) query.set("page", String(params.page));
      query.set("country", "ng");
      query.set("language", "en");
      const qs = query.toString();
      return await api(`/news${qs ? `?${qs}` : ""}`, { method: "GET" });
    },
  };
};
