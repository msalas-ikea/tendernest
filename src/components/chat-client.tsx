"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import { parseAssistantSections } from "@/lib/assistantSections";
import { getAvatarEmoji } from "@/lib/childProfiles";

type ChildOption = {
  id: string;
  avatar?: string;
  name: string | null;
  age: number | null;
};

type ConversationDetail = {
  id: string;
  title: string;
  childId: string | null;
  messages: Array<{
    id: string;
    role: "USER" | "ASSISTANT";
    kind: string;
    content: string;
    createdAt: string;
  }>;
};

export function ChatClient() {
  const searchParams = useSearchParams();
  const requestedConversationId = searchParams.get("conversationId");
  const [children, setChildren] = useState<ChildOption[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ConversationDetail["messages"]>([]);
  const [selectedChildId, setSelectedChildId] = useState<string>("");
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadInitial() {
      try {
        const profileResponse = await fetch("/api/profile", { cache: "no-store" });

        const profile = (await profileResponse.json()) as { children: ChildOption[] };

        if (cancelled) {
          return;
        }

        setChildren(profile.children);
      } catch {
        if (!cancelled) {
          setError("Unable to load your profile.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadInitial();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    setActiveConversationId(requestedConversationId ?? null);
    setMessages([]);
    setDraft("");
    setError(null);
  }, [requestedConversationId]);

  useEffect(() => {
    if (!activeConversationId) {
      setMessages([]);
      return;
    }

    let cancelled = false;

    async function loadConversation() {
      try {
        const response = await fetch(`/api/conversations/${activeConversationId}`, { cache: "no-store" });
        const data = (await response.json()) as { conversation: ConversationDetail };

        if (cancelled) {
          return;
        }

        setMessages(data.conversation.messages);
        setSelectedChildId(data.conversation.childId ?? "");
      } catch {
        if (!cancelled) {
          setError("Unable to load this conversation.");
        }
      }
    }

    void loadConversation();

    return () => {
      cancelled = true;
    };
  }, [activeConversationId]);

  async function createConversation() {
    const response = await fetch("/api/conversations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ childId: selectedChildId || null }),
    });

    const data = (await response.json()) as { conversation: { id: string } };
    setActiveConversationId(data.conversation.id);

    return data.conversation.id;
  }

  async function handleSubmit() {
    const text = draft.trim();

    if (!text) {
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const conversationId = activeConversationId ?? (await createConversation());
      const response = await fetch(`/api/conversations/${conversationId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, childId: selectedChildId || null }),
      });

      if (!response.ok) {
        throw new Error("message_failed");
      }

      const data = (await response.json()) as { conversation: ConversationDetail & { tags: string[] } };
      setMessages(data.conversation.messages);
      setDraft("");
    } catch {
      setError("TenderNest could not answer right now.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section>
      <div className="rounded-[2.2rem] border border-[color:var(--border)] bg-[color:var(--surface-strong)] p-6 shadow-[var(--shadow)] sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.28em] text-[color:var(--accent-strong)]">Ask TenderNest for guidance</p>
          </div>

          <label className="flex flex-col gap-2 text-sm text-[color:var(--muted)]">
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => setSelectedChildId("")}
                className={`rounded-full border px-4 py-2.5 text-sm font-semibold transition-colors ${
                  selectedChildId === ""
                    ? "border-black bg-black !text-white"
                    : "border-[color:var(--border)] bg-white text-[color:var(--foreground)] hover:border-[color:var(--accent)]"
                }`}
              >
                no-child
              </button>
              {children.map((child) => (
                <button
                  key={child.id}
                  type="button"
                  onClick={() => setSelectedChildId(child.id)}
                  className={`rounded-full border px-4 py-2.5 text-sm font-semibold transition-colors ${
                    selectedChildId === child.id
                      ? "border-black bg-black !text-white"
                      : "border-[color:var(--border)] bg-white text-[color:var(--foreground)] hover:border-[color:var(--accent)]"
                  }`}
                >
                  <span className="mr-2">{getAvatarEmoji(child.avatar ?? "fox")}</span>
                  {child.name || `Age ${child.age}`}
                </button>
              ))}
            </div>
          </label>
        </div>

        <div className="mt-8 space-y-5">
          {messages.map((message) => (
            <article
              key={message.id}
              className={`rounded-[1.7rem] p-5 sm:p-6 ${
                message.role === "USER"
                  ? "ml-auto max-w-2xl border border-[color:var(--accent)]/30 bg-[color:var(--accent)]/16 text-[color:var(--foreground)]"
                  : "border border-[color:var(--border)] bg-white/92"
              }`}
            >
              {message.role === "USER" ? (
                <p className="whitespace-pre-wrap text-sm leading-7">{message.content}</p>
              ) : (
                <div className="space-y-4">
                  {parseAssistantSections(message.content).map((section) => (
                    <section key={`${message.id}-${section.heading}`}>
                      <h3 className="text-sm font-semibold uppercase tracking-[0.16em] text-[color:var(--accent-strong)]">
                        {section.heading}
                      </h3>
                      <p className="mt-2.5 whitespace-pre-wrap text-sm leading-7 text-[color:var(--foreground)]">{section.body}</p>
                    </section>
                  ))}
                </div>
              )}
            </article>
          ))}
        </div>

        {error ? <p className="mt-4 text-sm text-red-600">{error}</p> : null}

        <div className="mt-8 rounded-[1.8rem] border border-[color:var(--border)] bg-white/95 p-5 shadow-sm sm:p-6">
          <textarea
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                void handleSubmit();
              }
            }}
            placeholder="Describe what happened and how you're feeling."
            rows={6}
            className="w-full resize-none border-0 bg-transparent text-sm leading-7 outline-none focus:bg-[color:var(--surface)]"
          />
          <div className="mt-4 flex items-center justify-end gap-4">
            <button
              type="button"
              onClick={() => void handleSubmit()}
              disabled={submitting}
              className="rounded-full bg-black px-6 py-3 text-sm font-semibold !text-white transition hover:bg-[#333333] disabled:opacity-60"
            >
              {submitting ? "Sending..." : "Ask TenderNest"}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}