"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { getAvatarEmoji, getRandomAvatar, normalizeAvatar, PERSONALITY_TRAIT_OPTIONS } from "@/lib/childProfiles";

type ChildForm = {
  id: string;
  avatar: string;
  name: string;
  age: string;
  personalityTraits: string[];
};

type ProfileResponse = {
  completedOnboarding: boolean;
  children: Array<{
    id: string;
    avatar: string;
    name: string | null;
    age: number | null;
    personalityTraits: string[];
  }>;
};

function emptyChild(): ChildForm {
  return {
    id: crypto.randomUUID(),
    avatar: getRandomAvatar(),
    name: "",
    age: "",
    personalityTraits: [],
  };
}

export function SettingsClient() {
  const [children, setChildren] = useState<ChildForm[]>([]);
  const [completedOnboarding, setCompletedOnboarding] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadProfile() {
      try {
        const response = await fetch("/api/profile", { cache: "no-store" });
        const data = (await response.json()) as ProfileResponse;

        if (cancelled) {
          return;
        }

        setCompletedOnboarding(data.completedOnboarding);

        if (data.children.length > 0) {
          setChildren(
            data.children.map((child) => ({
              id: child.id,
              avatar: normalizeAvatar(child.avatar),
              name: child.name ?? "",
              age: child.age?.toString() ?? "",
              personalityTraits: child.personalityTraits,
            })),
          );
        } else {
          setChildren([emptyChild()]);
        }
      } catch {
        if (!cancelled) {
          setError("Unable to load your profile right now.");
          setChildren([emptyChild()]);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadProfile();

    return () => {
      cancelled = true;
    };
  }, []);

  async function handleSave() {
    setSaving(true);
    setSaved(false);
    setError(null);

    try {
      const response = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          completedOnboarding: true,
          children,
        }),
      });

      if (!response.ok) {
        throw new Error("save_failed");
      }

      setCompletedOnboarding(true);
      setSaved(true);
    } catch {
      setError("Profile could not be saved.");
    } finally {
      setSaving(false);
    }
  }

  function updateChild(id: string, key: "name" | "age", value: string) {
    setChildren((current) => current.map((child) => (child.id === id ? { ...child, [key]: value } : child)));
  }

  function toggleTrait(id: string, trait: string) {
    setChildren((current) =>
      current.map((child) => {
        if (child.id !== id) {
          return child;
        }

        const exists = child.personalityTraits.includes(trait);

        return {
          ...child,
          personalityTraits: exists
            ? child.personalityTraits.filter((item) => item !== trait)
            : [...child.personalityTraits, trait],
        };
      }),
    );
  }

  function removeChild(id: string) {
    setChildren((current) => (current.length === 1 ? current : current.filter((child) => child.id !== id)));
  }

  const savedChildren = children.filter((c) => c.name || c.age);
  const editingChild = editingId ? children.find((c) => c.id === editingId) : null;

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-8">
        <p className="text-xs uppercase tracking-[0.28em] text-[color:var(--accent-strong)]">Settings</p>
        <h1 className="mt-3 text-3xl font-semibold leading-tight">Children profiles</h1>
        <p className="mt-3 text-sm leading-7 text-[color:var(--muted)]">
          Add your children so TenderNest can give more personal, context-aware guidance.
        </p>
      </div>

      {loading ? (
        <p className="mt-6 text-sm text-[color:var(--muted)]">Loading profile...</p>
      ) : (
        <>
          {/* Saved children cards */}
          {savedChildren.length > 0 && (
            <div className="mb-8">
              <h2 className="mb-4 text-lg font-semibold">Saved children</h2>
              <div className="space-y-3">
                {savedChildren.map((child) => (
                  <div
                    key={child.id}
                    className="flex items-start gap-4 rounded-[1.6rem] border border-[color:var(--border)] bg-white/88 p-5"
                  >
                    <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-full bg-[color:var(--accent)]/14 text-3xl">
                      <span aria-hidden="true">{getAvatarEmoji(child.avatar)}</span>
                    </div>

                    <div className="flex-1">
                      <h3 className="text-base font-semibold text-[color:var(--foreground)]">{child.name || "Unnamed"}</h3>
                      <p className="text-sm text-[color:var(--muted)]">
                        {child.age ? `Age ${child.age}` : "Age not set"}
                      </p>
                      {child.personalityTraits.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-2">
                          {child.personalityTraits.map((trait) => (
                            <span
                              key={trait}
                              className="rounded-full border border-[color:var(--border)] bg-[color:var(--surface)] px-3 py-1 text-xs font-medium text-[color:var(--foreground)]"
                            >
                              {trait}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="flex gap-2 flex-shrink-0">
                      <button
                        type="button"
                        onClick={() => setEditingId(child.id)}
                        className="rounded-full border border-[color:var(--border)] bg-white p-2.5 text-[color:var(--foreground)] hover:bg-[color:var(--surface)] transition"
                        aria-label={`Edit ${child.name || "child"}`}
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                        </svg>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (confirm(`Are you sure you want to remove ${child.name || "this child"}?`)) {
                            removeChild(child.id);
                          }
                        }}
                        className="rounded-full border border-[color:var(--border)] bg-white p-2.5 text-[color:var(--muted)] hover:text-red-600 hover:border-red-300 transition"
                        aria-label={`Remove ${child.name || "child"}`}
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <polyline points="3 6 5 6 21 6" />
                          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                          <line x1="10" y1="11" x2="10" y2="17" />
                          <line x1="14" y1="11" x2="14" y2="17" />
                        </svg>
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {savedChildren.length > 0 && (
                <button
                  type="button"
                  onClick={() => setChildren((current) => [...current, emptyChild()])}
                  className="mt-4 rounded-full border border-[color:var(--border)] bg-white px-5 py-2.5 text-sm font-semibold"
                >
                  + Add another child
                </button>
              )}
            </div>
          )}

          {/* Add new child button or form */}
          {savedChildren.length === 0 && !children.some((c) => !c.name && !c.age) ? (
            <button
              type="button"
              onClick={() => setChildren([emptyChild()])}
              className="rounded-full bg-black px-6 py-3 text-sm font-semibold !text-white transition hover:bg-[#333333]"
            >
              Add your first child
            </button>
          ) : children.some((c) => !c.name && !c.age) ? (
            <div className="rounded-[2.2rem] border border-[color:var(--border)] bg-[color:var(--surface)] p-8 shadow-[var(--shadow)] sm:p-10">
              <h2 className="mb-6 text-lg font-semibold">Add a new child</h2>

              {children
                .filter((c) => !c.name && !c.age)
                .map((child) => (
                  <div key={child.id} className="rounded-[1.6rem] border border-[color:var(--border)] bg-white/88 p-5">
                    <div className="mb-4 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[color:var(--accent)]/14 text-2xl">
                          <span aria-hidden="true">{getAvatarEmoji(child.avatar)}</span>
                        </div>
                        <div>
                          <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-[color:var(--accent-strong)]">
                            New child
                          </h3>
                          <p className="text-xs text-[color:var(--muted)]">
                            A random avatar is assigned when you add a child.
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <label className="flex flex-col gap-1.5 text-sm text-[color:var(--muted)]">
                        Name or nickname
                        <input
                          value={child.name}
                          onChange={(event) => updateChild(child.id, "name", event.target.value)}
                          className="rounded-2xl border border-[color:var(--border)] bg-white px-4 py-3 text-[color:var(--foreground)] focus:border-[color:var(--accent-strong)] focus:outline-none focus:ring-2 focus:ring-[color:var(--accent-strong)] focus:ring-offset-0"
                        />
                      </label>
                      <label className="flex flex-col gap-1.5 text-sm text-[color:var(--muted)]">
                        Age
                        <input
                          value={child.age}
                          onChange={(event) => updateChild(child.id, "age", event.target.value)}
                          inputMode="numeric"
                          className="rounded-2xl border border-[color:var(--border)] bg-white px-4 py-3 text-[color:var(--foreground)] focus:border-[color:var(--accent-strong)] focus:outline-none focus:ring-2 focus:ring-[color:var(--accent-strong)] focus:ring-offset-0"
                        />
                      </label>
                    </div>
                    <div className="mt-5 text-sm">
                      <p className="mb-2 text-[color:var(--muted)]">Personality traits</p>
                      <div className="flex flex-wrap gap-2">
                        {PERSONALITY_TRAIT_OPTIONS.map((trait) => {
                          const selected = child.personalityTraits.includes(trait);

                          return (
                            <button
                              key={trait}
                              type="button"
                              onClick={() => toggleTrait(child.id, trait)}
                              className={`rounded-full border px-3 py-2 text-sm transition ${
                                selected
                                  ? "border-black bg-black !text-white"
                                  : "border-[color:var(--border)] bg-white text-[color:var(--foreground)] hover:border-[color:var(--accent)]"
                              }`}
                            >
                              {trait}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                ))}

              {error ? <p className="mt-4 text-sm text-red-600">{error}</p> : null}

              <div className="mt-8 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => void handleSave()}
                  disabled={saving}
                  className="rounded-full bg-black px-6 py-3 text-sm font-semibold !text-white transition hover:bg-[#333333] disabled:opacity-60"
                >
                  {saving ? "Saving..." : "Save profile"}
                </button>
                <Link href="/chat" className="rounded-full border border-[color:var(--border)] bg-white px-6 py-3 text-sm font-semibold">
                  Go to Chat
                </Link>
              </div>
            </div>
          ) : null}

          {/* Saved indicator */}
          {completedOnboarding && saved && !editingId && (
            <div className="mt-8 rounded-[1.6rem] border border-emerald-200 bg-emerald-50 p-5 text-center">
              <p className="text-sm font-semibold text-emerald-700">✓ Profile saved</p>
            </div>
          )}

          {/* Edit modal */}
          {editingChild && (
            <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/30 p-4 sm:items-center sm:p-0">
              <div className="w-full max-w-lg rounded-t-[2.2rem] bg-[color:var(--surface-strong)] p-8 shadow-[var(--shadow)] sm:rounded-[2.2rem] sm:p-10">
                <div className="mb-6 flex items-center justify-between">
                  <h2 className="text-2xl font-semibold">Edit child</h2>
                  <button
                    type="button"
                    onClick={() => setEditingId(null)}
                    className="rounded-full border border-[color:var(--border)] bg-white p-2.5 text-[color:var(--foreground)] hover:bg-[color:var(--surface)] transition"
                    aria-label="Close"
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <line x1="18" y1="6" x2="6" y2="18" />
                      <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                  </button>
                </div>

                <div className="rounded-[1.6rem] border border-[color:var(--border)] bg-white/88 p-5">
                  <div className="mb-4 flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[color:var(--accent)]/14 text-2xl">
                      <span aria-hidden="true">{getAvatarEmoji(editingChild.avatar)}</span>
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-[color:var(--foreground)]">{editingChild.name || "Unnamed"}</h3>
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="flex flex-col gap-1.5 text-sm text-[color:var(--muted)]">
                      Name or nickname
                      <input
                        value={editingChild.name}
                        onChange={(event) => updateChild(editingChild.id, "name", event.target.value)}
                        className="rounded-2xl border border-[color:var(--border)] bg-white px-4 py-3 text-[color:var(--foreground)] focus:border-[color:var(--accent-strong)] focus:outline-none focus:ring-2 focus:ring-[color:var(--accent-strong)] focus:ring-offset-0"
                      />
                    </label>
                    <label className="flex flex-col gap-1.5 text-sm text-[color:var(--muted)]">
                      Age
                      <input
                        value={editingChild.age}
                        onChange={(event) => updateChild(editingChild.id, "age", event.target.value)}
                        inputMode="numeric"
                        className="rounded-2xl border border-[color:var(--border)] bg-white px-4 py-3 text-[color:var(--foreground)] focus:border-[color:var(--accent-strong)] focus:outline-none focus:ring-2 focus:ring-[color:var(--accent-strong)] focus:ring-offset-0"
                      />
                    </label>
                  </div>

                  <div className="mt-5 text-sm">
                    <p className="mb-2 text-[color:var(--muted)]">Personality traits</p>
                    <div className="flex flex-wrap gap-2">
                      {PERSONALITY_TRAIT_OPTIONS.map((trait) => {
                        const selected = editingChild.personalityTraits.includes(trait);

                        return (
                          <button
                            key={trait}
                            type="button"
                            onClick={() => toggleTrait(editingChild.id, trait)}
                            className={`rounded-full border px-3 py-2 text-sm transition ${
                              selected
                                ? "border-black bg-black !text-white"
                                : "border-[color:var(--border)] bg-white text-[color:var(--foreground)] hover:border-[color:var(--accent)]"
                            }`}
                          >
                            {trait}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {error ? <p className="mt-4 text-sm text-red-600">{error}</p> : null}

                <div className="mt-8 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => void handleSave()}
                    disabled={saving}
                    className="rounded-full bg-black px-6 py-3 text-sm font-semibold !text-white transition hover:bg-[#333333] disabled:opacity-60"
                  >
                    {saving ? "Saving..." : "Save"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingId(null)}
                    className="rounded-full border border-[color:var(--border)] bg-white px-6 py-3 text-sm font-semibold"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
