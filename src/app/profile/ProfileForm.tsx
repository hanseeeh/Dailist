'use client';

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";

export function ProfileForm({ name, email }: { name: string; email: string }) {
  const router = useRouter();
  const [nameValue, setNameValue] = useState(name);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    if (newPassword && newPassword !== confirmPassword) {
      setError("Konfirmasi password baru tidak cocok");
      return;
    }

    setIsSubmitting(true);
    try {
      const body: Record<string, string> = {};
      if (nameValue.trim() && nameValue.trim() !== name) {
        body.name = nameValue.trim();
      }
      if (newPassword) {
        body.currentPassword = currentPassword;
        body.newPassword = newPassword;
      }

      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? "Terjadi kesalahan");
        return;
      }

      setSuccess("Profil berhasil diperbarui");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      router.refresh();
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-stone-200 bg-white/70 shadow-sm p-5 space-y-5"
    >
      <div>
        <label className="block text-xs font-medium text-stone-500 mb-1">
          Email
        </label>
        <input
          type="email"
          value={email}
          disabled
          className="w-full rounded-lg border border-stone-200 bg-stone-100 px-3 py-2 text-sm text-stone-400"
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-stone-500 mb-1">
          Nama
        </label>
        <input
          type="text"
          required
          value={nameValue}
          onChange={(e) => setNameValue(e.target.value)}
          className="w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-300"
        />
      </div>

      <div className="border-t border-stone-100 pt-4 space-y-4">
        <p className="text-sm font-medium text-stone-700">Ganti Password</p>

        <div>
          <label className="block text-xs font-medium text-stone-500 mb-1">
            Password Saat Ini
          </label>
          <input
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            placeholder="Kosongkan jika tidak ingin ganti password"
            className="w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-300"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-stone-500 mb-1">
            Password Baru
          </label>
          <input
            type="password"
            minLength={8}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-300"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-stone-500 mb-1">
            Konfirmasi Password Baru
          </label>
          <input
            type="password"
            minLength={8}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-300"
          />
        </div>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}
      {success && <p className="text-sm text-emerald-600">{success}</p>}

      <button
        type="submit"
        disabled={isSubmitting}
        className="rounded-lg bg-amber-700 text-white px-4 py-2 text-sm font-medium hover:bg-amber-800 disabled:opacity-50"
      >
        {isSubmitting ? "Menyimpan..." : "Simpan Perubahan"}
      </button>
    </form>
  );
}
