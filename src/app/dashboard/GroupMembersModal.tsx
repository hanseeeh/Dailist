'use client';

import { useState, FormEvent } from "react";

export type Group = {
  id: string;
  name: string;
  ownerId: string;
  members: { userId: string; user: { name: string | null; email: string } }[];
  owner: { name: string | null; email: string };
};

export function GroupMembersModal({
  group,
  onClose,
  onUpdated,
  onGroupDeleted,
}: {
  group: Group;
  onClose: () => void;
  onUpdated: () => void;
  onGroupDeleted: () => void;
}) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleInvite(e: FormEvent) {
    e.preventDefault();
    setError(null);
    const trimmed = email.trim();
    if (!trimmed) return;

    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/groups/${group.id}/members`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmed }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Terjadi kesalahan");
        return;
      }
      setEmail("");
      onUpdated();
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleRemove(userId: string) {
    const res = await fetch(`/api/groups/${group.id}/members/${userId}`, {
      method: "DELETE",
    });
    if (res.ok) onUpdated();
  }

  async function handleDeleteGroup() {
    const res = await fetch(`/api/groups/${group.id}`, { method: "DELETE" });
    if (res.ok) onGroupDeleted();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 px-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm rounded-2xl bg-white shadow-xl p-5 space-y-4"
      >
        <div className="flex items-center justify-between">
          <h3 className="font-serif text-xl text-stone-800">{group.name}</h3>
          <button
            type="button"
            onClick={onClose}
            className="text-stone-400 hover:text-stone-700"
            aria-label="Tutup"
          >
            ✕
          </button>
        </div>

        <div className="space-y-1.5 max-h-56 overflow-y-auto">
          {group.members.map((member) => (
            <div
              key={member.userId}
              className="flex items-center justify-between rounded-lg px-2 py-1.5 hover:bg-stone-50"
            >
              <div className="text-sm">
                <span className="text-stone-700">
                  {member.user.name ?? member.user.email}
                </span>
                {member.userId === group.ownerId && (
                  <span className="ml-1.5 text-xs text-amber-700">(Owner)</span>
                )}
              </div>
              {member.userId !== group.ownerId && (
                <button
                  type="button"
                  onClick={() => handleRemove(member.userId)}
                  className="text-xs text-stone-300 hover:text-rose-500"
                >
                  Keluarkan
                </button>
              )}
            </div>
          ))}
        </div>

        <form onSubmit={handleInvite} className="space-y-2">
          <label className="block text-xs font-medium text-stone-500">
            Undang akun (email)
          </label>
          <div className="flex items-center gap-2">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="email@contoh.com"
              className="flex-1 min-w-0 rounded-lg border border-stone-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-300"
            />
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-lg bg-amber-700 text-white px-3 py-2 text-sm font-medium hover:bg-amber-800 disabled:opacity-50"
            >
              Undang
            </button>
          </div>
          {error && <p className="text-xs text-rose-600">{error}</p>}
        </form>

        <div className="pt-2 border-t border-stone-100">
          <button
            type="button"
            onClick={handleDeleteGroup}
            className="text-xs text-rose-600 hover:text-rose-700"
          >
            Hapus Grup
          </button>
        </div>
      </div>
    </div>
  );
}
