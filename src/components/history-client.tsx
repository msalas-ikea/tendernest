"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

type ConversationListItem = {
  id: string;
  title: string;
  updatedAt: string;
  tags: string[];
};

export function HistoryClient() {
  const [conversations, setConversations] = useState<ConversationListItem[]>([]);
  const [selectedTag, setSelectedTag] = useState<string>("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      const response = await fetch("/api/conversations", { cache: "no-store" });
      const data = (await response.json()) as { conversations: ConversationListItem[] };

      if (!cancelled) {
        setConversations(data.conversations);
        setLoading(false);
      }
    }

    void load();

    return () => {
      cancelled = true;
    };
  }, []);

  const topicCounts = useMemo(() => {
    const counts = new Map<string, number>();

    for (const conversation of conversations) {
      for (const tag of conversation.tags) {
        counts.set(tag, (counts.get(tag) ?? 0) + 1);
      }
    }

    return Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
  }, [conversations]);

  const filtered = selectedTag === "" ? conversations : conversations.filter((conversation) => conversation.tags.includes(selectedTag));

  return (
    <section className="space-y-8">
      <div className="rounded-[2.2rem] border border-[color:var(--border)] bg-[color:var(--surface)] p-7 shadow-[var(--shadow)] sm:p-9">
        <p className="text-xs uppercase tracking-[0.28em] text-[color:var(--accent-strong)]">Topics view</p>
        <h1 className="mt-3 text-4xl leading-tight font-semibold">History and recurring themes</h1>
        
        {topicCounts.length > 0 && (
          <>
            <div className="mt-8 flex flex-wrap items-end justify-center gap-4">
              {topicCounts.map(([topic, count]) => {
                const maxCount = Math.max(...topicCounts.map(([, c]) => c));
                const minCount = Math.min(...topicCounts.map(([, c]) => c));
                const range = maxCount - minCount || 1;
                const normalizedSize = (count - minCount) / range;
                const size = 14 + normalizedSize * 28;
                const opacity = 0.6 + normalizedSize * 0.4;

                return (
                  <button
                    key={topic}
                    type="button"
                    onClick={() => setSelectedTag(selectedTag === topic ? "" : topic)}
                    className={`rounded-full border-2 px-4 py-2 font-semibold transition-colors ${
                      selectedTag === topic
                        ? "border-black bg-black !text-white"
                        : "border-[color:var(--border)] bg-white text-[color:var(--foreground)] hover:border-black"
                    }`}
                    style={{
                      fontSize: `${size}px`,
                      opacity: selectedTag === topic ? 1 : opacity,
                    }}
                    title={`${count} conversation${count > 1 ? "s" : ""}`}
                  >
                    {topic}
                  </button>
                );
              })}
            </div>
            {selectedTag && (
              <div className="mt-4 text-center">
                <button
                  type="button"
                  onClick={() => setSelectedTag("")}
                  className="text-xs text-[color:var(--muted)] hover:text-[color:var(--foreground)] transition"
                >
                  Show all topics
                </button>
              </div>
            )}
          </>
        )}
      </div>

      <div className="grid gap-5">
        {loading ? <p className="text-sm text-[color:var(--muted)]">Loading history...</p> : null}

        {!loading && filtered.length > 0 && (
          <p className="text-sm text-[color:var(--muted)]">
            {selectedTag ? `${filtered.length} conversation${filtered.length > 1 ? "s" : ""} about "${selectedTag}"` : `${filtered.length} conversation${filtered.length > 1 ? "s" : ""}`}
          </p>
        )}

        {!loading && filtered.length === 0 && (
          <p className="text-sm text-[color:var(--muted)]">No conversations found.</p>
        )}

        {filtered.map((conversation) => (
          <Link
            key={conversation.id}
            href={`/chat?conversationId=${conversation.id}`}
            className="rounded-[1.8rem] border border-[color:var(--border)] bg-[color:var(--surface-strong)] p-6 shadow-[var(--shadow)] transition hover:translate-y-[-2px]"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="text-xl font-semibold">{conversation.title}</h2>
              <p className="text-sm text-[color:var(--muted)]">{new Date(conversation.updatedAt).toLocaleString()}</p>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {conversation.tags.map((tag) => (
                <span key={tag} className="rounded-full border border-[color:var(--border)] bg-white px-3 py-1 text-xs font-semibold text-[color:var(--muted)]">
                  {tag}
                </span>
              ))}
            </div>
          </Link>
        ))}

        {!loading && filtered.length === 0 ? (
          <div className="rounded-[1.8rem] border border-dashed border-[color:var(--border)] bg-white/60 p-6 text-sm text-[color:var(--muted)]">
            No conversations match this topic yet.
          </div>
        ) : null}
      </div>
    </section>
  );
}