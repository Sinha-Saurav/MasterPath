
import { useState } from "react";
import {
  FiArrowUp,
  FiMessageCircle,
  FiPlus,
  FiFileText,
  FiCopy,
  FiCheck,
} from "react-icons/fi";
import { RiRobot3Fill } from "react-icons/ri";
import { HiMiniSparkles } from "react-icons/hi2";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

const suggestedPrompts = [
  "Explain this concept simply",
  "Give me a real-world example",
  "Walk me through a solution",
  "Generate practice questions",
];

function getErrorMessage(error) {
  return (
    error.response?.data?.error?.message ||
    error.response?.data?.detail ||
    error.response?.data?.message ||
    error.message ||
    "Sorry, I couldn't process that request. Please try again."
  );
}

function MessageContent({ message }) {
  const [copied, setCopied] = useState(false);

  async function copyMessage() {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="min-w-0">
      <div className="text-sm leading-6 text-foreground">
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          components={{
            h1: ({ children }) => (
              <h1 className="mb-2 mt-4 text-lg font-bold">{children}</h1>
            ),
            h2: ({ children }) => (
              <h2 className="mb-2 mt-4 text-base font-semibold">{children}</h2>
            ),
            h3: ({ children }) => (
              <h3 className="mb-2 mt-3 text-sm font-semibold">{children}</h3>
            ),
            p: ({ children }) => (
              <p className="mb-2 last:mb-0">{children}</p>
            ),
            ul: ({ children }) => (
              <ul className="mb-2 list-disc space-y-1 pl-5">{children}</ul>
            ),
            ol: ({ children }) => (
              <ol className="mb-2 list-decimal space-y-1 pl-5">{children}</ol>
            ),
            li: ({ children }) => <li>{children}</li>,
            strong: ({ children }) => (
              <strong className="font-semibold">{children}</strong>
            ),
            code: ({ children, className }) => {
              const isBlock = className?.includes("language-");

              return isBlock ? (
                <code className="font-mono text-xs">{children}</code>
              ) : (
                <code className="rounded bg-surface-secondary px-1 py-0.5 font-mono text-xs">
                  {children}
                </code>
              );
            },
            pre: ({ children }) => (
              <pre className="my-3 overflow-x-auto rounded-lg bg-surface-secondary p-3">
                {children}
              </pre>
            ),
            blockquote: ({ children }) => (
              <blockquote className="my-2 border-l-2 border-brand pl-3 text-muted">
                {children}
              </blockquote>
            ),
            table: ({ children }) => (
              <div className="my-3 overflow-x-auto">
                <table className="w-full border-collapse text-xs">
                  {children}
                </table>
              </div>
            ),
            th: ({ children }) => (
              <th className="border border-border px-2 py-1.5 text-left font-semibold">
                {children}
              </th>
            ),
            td: ({ children }) => (
              <td className="border border-border px-2 py-1.5">
                {children}
              </td>
            ),
          }}
        >
          {message.content}
        </ReactMarkdown>
      </div>

      {message.sources?.length > 0 && (
        <div className="mt-3 rounded-xl border border-border bg-surface p-3">
          <p className="mb-2 flex items-center gap-2 text-[11px] font-semibold text-foreground">
            <FiFileText size={13} />
            Retrieved sources
          </p>

          <div className="space-y-2">
            {message.sources.map((source, index) => (
              <div
                key={source.chunk_id || source.document_id || index}
                className="rounded-lg border border-border bg-app p-2.5"
              >
                <p className="text-[11px] font-semibold text-foreground">
                  {source.document_title || source.title || "Course document"}
                </p>

                {source.page_number != null && (
                  <p className="mt-1 text-[10px] text-brand-hover">
                    Page {source.page_number}
                  </p>
                )}

                {source.content && (
                  <p className="mt-1.5 text-[11px] leading-5 text-muted">
                    {source.content}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={copyMessage}
        className="mt-2 flex items-center gap-1.5 text-[10px] text-muted transition hover:text-brand-hover"
      >
        {copied ? <FiCheck size={12} /> : <FiCopy size={12} />}
        {copied ? "Copied" : "Copy response"}
      </button>
    </div>
  );
}

export default function TopicAITutor({
  topicTitle = "Current topic",
  onSendMessage,
}) {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([]);
  const [isThinking, setIsThinking] = useState(false);
  const [chatError, setChatError] = useState("");

  async function sendMessage(message = input) {
    const text = message.trim();

    if (!text || isThinking) return;

    if (typeof onSendMessage !== "function") {
      setChatError("The AI Tutor is not configured.");
      return;
    }

    const conversationHistory = messages
      .slice(-6)
      .map(({ role, content }) => ({
        role,
        content,
      }));

    const userMessage = {
      id: `${Date.now()}-user`,
      role: "user",
      content: text,
    };

    setMessages((current) => [...current, userMessage]);
    setInput("");
    setChatError("");
    setIsThinking(true);

    try {
      const reply = await onSendMessage(text, conversationHistory);

      const content =
        typeof reply === "string"
          ? reply
          : reply?.content || reply?.answer;

      if (typeof content !== "string" || !content.trim()) {
        throw new Error("The AI Tutor returned an unexpected response.");
      }

      setMessages((current) => [
        ...current,
        {
          id: `${Date.now()}-assistant`,
          role: "assistant",
          content,
          sources: Array.isArray(reply?.sources) ? reply.sources : [],
        },
      ]);
    } catch (error) {
      setChatError(getErrorMessage(error));
    } finally {
      setIsThinking(false);
    }
  }

  function startNewChat() {
    setMessages([]);
    setInput("");
    setChatError("");
  }

  return (
    <section className="flex h-[560px] min-h-0 flex-col overflow-hidden rounded-panel border border-border bg-surface">
      <header className="flex items-center justify-between gap-3 border-b border-border p-4">
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand">
            <RiRobot3Fill size={22} />
          </span>

          <div className="min-w-0">
            <h2 className="font-heading font-bold text-foreground">
              AI Tutor
            </h2>

            <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted">
              <span className="size-2 rounded-full bg-success" />
              Topic-aware assistant
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={startNewChat}
          disabled={isThinking}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-xs font-semibold text-foreground transition hover:bg-brand-wash disabled:opacity-50"
        >
          <FiPlus size={14} />
          New chat
        </button>
      </header>

      <div className="flex-1 space-y-4 overflow-y-auto p-4">
        {messages.length === 0 ? (
          <>
            <div className="rounded-xl bg-brand-wash p-4">
              <div className="flex items-center gap-2">
                <HiMiniSparkles className="text-brand" />
                <p className="text-sm font-semibold text-foreground">
                  Let's learn together!
                </p>
              </div>

              <p className="mt-2 text-sm leading-6 text-muted">
                Ask me anything about{" "}
                <span className="font-medium text-foreground">
                  {topicTitle}
                </span>
                . I'll use your course and topic context to help explain
                concepts, explore examples, and guide your problem-solving.
              </p>
            </div>

            <p className="text-xs font-semibold text-muted">
              SUGGESTED QUESTIONS
            </p>

            <div className="flex flex-col items-start gap-2">
              {suggestedPrompts.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => sendMessage(prompt)}
                  disabled={isThinking}
                  className="max-w-full rounded-full border border-border px-3 py-2 text-left text-xs leading-5 text-brand-hover transition hover:border-brand hover:bg-brand-wash disabled:opacity-50"
                >
                  <FiMessageCircle className="mr-1.5 inline" size={13} />
                  {prompt}
                </button>
              ))}
            </div>
          </>
        ) : (
          messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${
                message.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              <div
                className={`min-w-0 max-w-[95%] rounded-xl px-3.5 py-3 ${
                  message.role === "user"
                    ? "bg-brand text-white"
                    : "bg-app text-foreground"
                }`}
              >
                {message.role === "user" ? (
                  <p className="whitespace-pre-wrap text-sm leading-6">
                    {message.content}
                  </p>
                ) : (
                  <MessageContent message={message} />
                )}
              </div>
            </div>
          ))
        )}

        {isThinking && (
          <div
            role="status"
            className="flex items-center gap-2 text-xs text-muted"
          >
            <span className="size-2 animate-pulse rounded-full bg-brand" />
            Preparing a response...
          </div>
        )}

        {chatError && (
          <div className="rounded-lg border border-error/20 bg-error/5 p-3">
            <p className="text-xs leading-5 text-error">{chatError}</p>
          </div>
        )}
      </div>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          sendMessage();
        }}
        className="border-t border-border p-3"
      >
        <div className="flex items-end gap-2 rounded-xl border border-border bg-app p-2 transition focus-within:border-brand">
          <textarea
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                sendMessage();
              }
            }}
            rows={1}
            disabled={isThinking}
            placeholder={`Ask about ${topicTitle}...`}
            aria-label="Ask the AI Tutor a question"
            className="max-h-24 min-h-9 flex-1 resize-y bg-transparent px-1 py-2 text-sm text-foreground outline-none placeholder:text-muted disabled:opacity-60"
          />

          <button
            type="submit"
            disabled={!input.trim() || isThinking}
            aria-label="Send message"
            className="grid size-9 shrink-0 place-items-center rounded-lg bg-brand text-white transition hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-40"
          >
            <FiArrowUp size={18} />
          </button>
        </div>

        <p className="mt-2 text-center text-[10px] text-muted">
          Responses use your selected course and topic context.
        </p>
      </form>
    </section>
  );
}
