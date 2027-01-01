import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { MAX_MESSAGE_LENGTH } from "@/lib/chat-limits";
import { profile } from "@/lib/data/resume";
import { useChat } from "@/lib/use-chat";
import { Heading } from "./views";

const SUGGESTIONS = [
  "What has he built with AI?",
  "Tell me about the Tap Payments MCP server",
  "How does he work with AI agents?",
  "Is he available, and for what kind of role?",
];

export function AskView() {
  const { messages, status, error, sendMessage } = useChat();
  const [draft, setDraft] = useState("");
  const form = useRef<HTMLFormElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const returnFocus = useRef(false);
  const thinking = status === "thinking";
  const waiting = thinking && messages[messages.length - 1]?.role === "user";

  // Keep the newest message and the box in sight, but let the visitor scroll while it streams.
  useEffect(() => {
    if (messages.length) form.current!.scrollIntoView({ block: "nearest" });
  }, [messages.length, status]);

  // Disabling the box while an answer streams drops its focus.
  useEffect(() => {
    if (thinking || !returnFocus.current) return;
    returnFocus.current = false;
    if (document.activeElement === document.body) input.current!.focus({ preventScroll: true });
  }, [thinking]);

  const submit = (event: FormEvent | KeyboardEvent) => {
    event.preventDefault();
    if (!draft.trim() || thinking) return;
    returnFocus.current = true;
    setDraft("");
    void sendMessage(draft);
  };

  return (
    <div className="ask">
      <Heading kicker="Request line">Ask Medo FM</Heading>
      <p className="note">
        An AI assistant that answers from Ahmed’s résumé. It can be wrong. For anything important,{" "}
        <a href={`mailto:${profile.email}`}>email Ahmed</a>.
      </p>
      <div className="suggestions">
        {SUGGESTIONS.map((question) => (
          <button key={question} type="button" disabled={thinking} onClick={() => void sendMessage(question)}>
            {question}
          </button>
        ))}
      </div>
      <div className="messages" role="log" aria-live="polite" aria-busy={thinking} aria-label="Conversation">
        <p className="answer">You’re on the request line. What would you like to know about Ahmed?</p>
        {messages.map(({ role, content }, index) => (
          <p key={index} dir="auto" className={role === "user" ? "question" : "answer"}>
            {content}
          </p>
        ))}
        {waiting && <p className="answer pending">Tuning in…</p>}
        {error && <p className="answer failed">{error}</p>}
      </div>
      <form ref={form} onSubmit={submit}>
        <textarea
          ref={input}
          rows={2}
          dir="auto"
          aria-label="Your question"
          placeholder="Ask about Ahmed’s work"
          maxLength={MAX_MESSAGE_LENGTH}
          value={draft}
          disabled={thinking}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) submit(event);
          }}
        />
        <button type="submit" disabled={thinking}>
          Send
        </button>
      </form>
    </div>
  );
}
