export type SupportSenderType = "user" | "bot" | "agent" | "system";

export type SupportChatMessage = {
  id: string;
  senderType: SupportSenderType;
  content: string;
  messageType: string;
  createdAt: string | null;
};

export type SupportPendingClarification = {
  question: string;
  options: string[];
};

export type SupportConversation = {
  id: string;
  status: string;
  category: string;
  currentIntent: string | null;
  priority: string;
  lastMessageAt: string | null;
  state: string;
  pendingClarification: SupportPendingClarification | null;
  preview?: string | null;
};

export type SupportTurn = {
  conversationId: string;
  responseType: string;
  message: SupportChatMessage;
  state: SupportConversation;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object";
}

function text(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

export function parseSupportMessage(
  value: unknown,
): SupportChatMessage | null {
  if (!isRecord(value)) return null;
  const id = text(value.id);
  const content = typeof value.content === "string" ? value.content : null;
  if (!id || content == null) return null;
  const sender = value.senderType;
  const senderType: SupportSenderType =
    sender === "user" ||
    sender === "bot" ||
    sender === "agent" ||
    sender === "system"
      ? sender
      : "bot";
  return {
    id,
    senderType,
    content,
    messageType: text(value.messageType) ?? "text",
    createdAt: typeof value.createdAt === "string" ? value.createdAt : null,
  };
}

export function parsePendingClarification(
  value: unknown,
): SupportPendingClarification | null {
  if (!isRecord(value) || !Array.isArray(value.options)) return null;
  const options: string[] = [];
  for (const option of value.options) {
    if (typeof option === "string" && option.trim()) {
      options.push(option.trim());
      continue;
    }
    if (isRecord(option)) {
      const label = text(option.label);
      if (label) options.push(label);
    }
  }
  const question = typeof value.question === "string" ? value.question : "";
  if (!question && options.length === 0) return null;
  return { question, options };
}

export function parseSupportConversation(
  value: unknown,
): SupportConversation | null {
  if (!isRecord(value)) return null;
  const id = text(value.id);
  if (!id) return null;
  return {
    id,
    status: text(value.status) ?? "bot",
    category: text(value.category) ?? "general_enquiries",
    currentIntent:
      typeof value.currentIntent === "string" ? value.currentIntent : null,
    priority: text(value.priority) ?? "medium",
    lastMessageAt:
      typeof value.lastMessageAt === "string" ? value.lastMessageAt : null,
    state: text(value.state) ?? "idle",
    pendingClarification: parsePendingClarification(value.pendingClarification),
    preview: typeof value.preview === "string" ? value.preview : null,
  };
}

export function parseSupportConversations(
  value: unknown,
): SupportConversation[] {
  if (!Array.isArray(value)) return [];
  return value
    .map(parseSupportConversation)
    .filter((item): item is SupportConversation => item != null);
}

export function parseSupportMessages(value: unknown): SupportChatMessage[] {
  if (!Array.isArray(value)) return [];
  return value
    .map(parseSupportMessage)
    .filter((item): item is SupportChatMessage => item != null)
    .reverse();
}

export function parseSupportTurn(value: unknown): SupportTurn | null {
  if (!isRecord(value)) return null;
  const message = parseSupportMessage(value.message);
  const state = parseSupportConversation(value.state);
  if (!message || !state) return null;
  return {
    conversationId: text(value.conversationId) ?? state.id,
    responseType: text(value.responseType) ?? "ANSWERED",
    message,
    state,
  };
}

export function readBliivaData<T>(
  body: unknown,
  parse: (data: unknown) => T | null,
): T {
  if (!isRecord(body) || body.success !== true) {
    const message = isRecord(body) ? text(body.message) : null;
    throw new Error(message ?? "Support chat could not be read.");
  }
  const data = parse(body.data);
  if (data == null) {
    throw new Error(text(body.message) ?? "Support chat could not be read.");
  }
  return data;
}
