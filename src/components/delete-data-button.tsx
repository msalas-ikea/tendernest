"use client";

import { useState } from "react";

export function DeleteDataButton() {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function handleDelete() {
    setBusy(true);
    setMessage(null);

    try {
      const response = await fetch("/api/session", { method: "DELETE" });

      if (!response.ok) {
        throw new Error("delete_failed");
      }

      setMessage("Your anonymous TenderNest data was deleted.");
    } catch {
      setMessage("Delete request failed. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-3.5">
      <button
        type="button"
        onClick={() => void handleDelete()}
        disabled={busy}
        className="rounded-full bg-[color:var(--foreground)] px-6 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-60"
      >
        {busy ? "Deleting..." : "Delete my data"}
      </button>
      {message ? <p className="text-sm text-[color:var(--muted)]">{message}</p> : null}
    </div>
  );
}