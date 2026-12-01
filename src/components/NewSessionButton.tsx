"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function NewSessionButton({
  label = "New session",
  from,
}: {
  label?: string;
  from?: "today" | "calendar";
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleClick() {
    setLoading(true);
    try {
      const response = await fetch("/api/sessions", { method: "POST" });
      if (!response.ok) throw new Error("Failed to create session");
      const data = (await response.json()) as { session: { id: string } };
      const params = new URLSearchParams({ edit: "1" });
      if (from) params.set("from", from);
      router.push(`/session/${data.session.id}?${params}`);
    } catch {
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={loading}
      className="inline-flex min-h-12 items-center justify-center rounded-full bg-clay-800 px-5 text-sm font-medium text-white transition hover:bg-clay-900 disabled:opacity-60"
    >
      {loading ? "Creating…" : label}
    </button>
  );
}
