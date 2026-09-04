'use client';

import { useState } from "react";

type Role = "ADMIN" | "USER";

type User = {
  id: string;
  name: string | null;
  email: string;
  role: Role;
};

export function UserManagementTable({
  initialUsers,
  currentUserId,
}: {
  initialUsers: User[];
  currentUserId: string;
}) {
  const [users, setUsers] = useState(initialUsers);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Role>("USER");
  const [newPassword, setNewPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function startEdit(user: User) {
    setEditingId(user.id);
    setName(user.name ?? "");
    setEmail(user.email);
    setRole(user.role);
    setNewPassword("");
    setError(null);
  }

  function cancelEdit() {
    setEditingId(null);
    setError(null);
  }

  async function saveEdit(id: string) {
    setError(null);
    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/admin/users/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          role,
          ...(newPassword ? { password: newPassword } : {}),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Terjadi kesalahan");
        return;
      }
      setUsers((prev) => prev.map((u) => (u.id === id ? data : u)));
      setEditingId(null);
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDelete(id: string, email: string) {
    if (!window.confirm(`Hapus akun ${email}? Semua data miliknya juga akan terhapus.`)) {
      return;
    }
    const previous = users;
    setUsers((prev) => prev.filter((u) => u.id !== id));
    const res = await fetch(`/api/admin/users/${id}`, { method: "DELETE" });
    if (!res.ok) setUsers(previous);
  }

  return (
    <div className="rounded-2xl border border-stone-200 bg-white/70 shadow-sm overflow-hidden">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-stone-100 text-left text-stone-500">
            <th className="px-4 py-3 font-medium">Nama</th>
            <th className="px-4 py-3 font-medium">Email</th>
            <th className="px-4 py-3 font-medium">Role</th>
            <th className="px-4 py-3 font-medium text-right">Aksi</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) =>
            editingId === user.id ? (
              <tr key={user.id} className="border-t border-stone-100 bg-amber-50/40">
                <td className="px-4 py-2">
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full rounded-md border border-stone-200 bg-white px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-amber-300"
                  />
                </td>
                <td className="px-4 py-2">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-md border border-stone-200 bg-white px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-amber-300"
                  />
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Password baru (opsional)"
                    minLength={8}
                    className="mt-1 w-full rounded-md border border-stone-200 bg-white px-2 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-amber-300"
                  />
                </td>
                <td className="px-4 py-2">
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as Role)}
                    className="rounded-md border border-stone-200 bg-white px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-amber-300"
                  >
                    <option value="USER">USER</option>
                    <option value="ADMIN">ADMIN</option>
                  </select>
                </td>
                <td className="px-4 py-2">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      onClick={cancelEdit}
                      className="text-xs text-stone-400 hover:text-stone-600"
                    >
                      Batal
                    </button>
                    <button
                      onClick={() => saveEdit(user.id)}
                      disabled={isSubmitting}
                      className="rounded-md bg-amber-700 text-white px-2.5 py-1 text-xs font-medium hover:bg-amber-800 disabled:opacity-50"
                    >
                      Simpan
                    </button>
                  </div>
                  {error && (
                    <p className="text-right text-xs text-rose-600 mt-1">{error}</p>
                  )}
                </td>
              </tr>
            ) : (
              <tr key={user.id} className="border-t border-stone-100">
                <td className="px-4 py-3 text-stone-700">{user.name}</td>
                <td className="px-4 py-3 text-stone-500">{user.email}</td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                      user.role === "ADMIN"
                        ? "bg-amber-100 text-amber-700"
                        : "bg-emerald-100 text-emerald-700"
                    }`}
                  >
                    {user.role}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-3">
                    <button
                      onClick={() => startEdit(user)}
                      className="text-xs text-stone-500 hover:text-stone-800 underline"
                    >
                      Edit
                    </button>
                    {user.id !== currentUserId && (
                      <button
                        onClick={() => handleDelete(user.id, user.email)}
                        className="text-xs text-rose-500 hover:text-rose-700"
                      >
                        Hapus
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            )
          )}
        </tbody>
      </table>
    </div>
  );
}
