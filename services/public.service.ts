import { IResponse } from "../types/api-response";
import { api } from "./fetcher";

export default () => {
  return {
    async sendContact(payload: {
      name: string;
      email: string;
      message: string;
      company?: string;
    }): Promise<IResponse<unknown>> {
      return await api("/public/contact", {
        method: "POST",
        body: JSON.stringify(payload),
      });
    },
    async joinWaitlist(payload: {
      email: string;
      store: "ios" | "android" | "both";
      source?: string;
      company?: string;
    }): Promise<IResponse<unknown>> {
      return await api("/public/waitlist", {
        method: "POST",
        body: JSON.stringify(payload),
      });
    },
  };
};
