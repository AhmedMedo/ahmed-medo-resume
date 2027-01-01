import { useCallback, useRef, useState } from "react";
import { asset } from "./asset";
import { MAX_MESSAGE_LENGTH, MAX_MESSAGES } from "./chat-limits";

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export type ChatStatus = "idle" | "thinking" | "error";

const CONNECTION_LOST = "The connection dropped. Please try again in a moment.";

/** The latest messages, cut to what the server accepts. Answers can be longer than questions. */
function toRequest(messages: ChatMessage[]): ChatMessage[] {
  const latest = messages.slice(-MAX_MESSAGES);
  return latest
    .slice(latest.findIndex(({ role }) => role === "user"))
    .map(({ role, content }) => ({ role, content: content.slice(0, MAX_MESSAGE_LENGTH) }));
}

export function useChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [status, setStatus] = useState<ChatStatus>("idle");
  const [error, setError] = useState("");
  // Only answered questions, so a failed one is never sent again with the next.
  const answered = useRef<ChatMessage[]>([]);
  const busy = useRef(false);

  const sendMessage = useCallback(async (text: string) => {
    const content = text.trim();
    if (!content || busy.current) return;
    busy.current = true;

    const question: ChatMessage = { role: "user", content };
    const history = [...answered.current, question];
    setMessages((shown) => [...shown, question]);
    setStatus("thinking");
    setError("");

    const fail = (message: string) => {
      setError(message);
      setStatus("error");
    };

    try {
      const response = await fetch(asset("/api/chat"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: toRequest(history) }),
      });
      if (!response.ok || !response.body) {
        const data = await response.json().catch(() => null);
        fail(data?.error ?? CONNECTION_LOST);
        return;
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let answer = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        const first = !answer;
        answer += decoder.decode(value, { stream: true });
        const reply: ChatMessage = { role: "assistant", content: answer };
        setMessages((shown) => [...(first ? shown : shown.slice(0, -1)), reply]);
      }
      answered.current = [...history, { role: "assistant", content: answer }];
      setStatus("idle");
    } catch {
      fail(CONNECTION_LOST);
    } finally {
      busy.current = false;
    }
  }, []);

  return { messages, status, error, sendMessage };
}
