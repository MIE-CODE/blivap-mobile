import { api } from "./fetcher";
import {
  parseSupportConversation,
  parseSupportConversations,
  parseSupportMessages,
  parseSupportTurn,
  readBliivaData,
} from "../src/utils/support";

export default () => {
  return {
    async createConversation() {
      const body = await api("/support/conversations", {
        method: "POST",
        body: JSON.stringify({}),
      });
      return readBliivaData(body, parseSupportConversation);
    },
    async conversations(params?: { page?: number; limit?: number }) {
      const query = new URLSearchParams({
        page: String(params?.page ?? 1),
        limit: String(params?.limit ?? 20),
      });
      const body = await api(`/support/conversations?${query.toString()}`, {
        method: "GET",
      });
      return readBliivaData(body, parseSupportConversations);
    },
    async conversation(id: string) {
      const body = await api(
        `/support/conversations/${encodeURIComponent(id)}`,
        { method: "GET" },
      );
      return readBliivaData(body, parseSupportConversation);
    },
    async messages(id: string, params?: { page?: number; limit?: number }) {
      const query = new URLSearchParams({
        page: String(params?.page ?? 1),
        limit: String(params?.limit ?? 20),
      });
      const body = await api(
        `/support/conversations/${encodeURIComponent(id)}/messages?${query.toString()}`,
        { method: "GET" },
      );
      return readBliivaData(body, parseSupportMessages);
    },
    async sendMessage(id: string, content: string) {
      const body = await api(
        `/support/conversations/${encodeURIComponent(id)}/messages`,
        {
          method: "POST",
          body: JSON.stringify({ content }),
        },
      );
      return readBliivaData(body, parseSupportTurn);
    },
  };
};
