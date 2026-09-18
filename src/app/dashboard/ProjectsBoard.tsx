'use client';

import { useEffect, useState, FormEvent } from "react";
import { ProjectBoardSection } from "./ProjectBoardSection";
import { GroupMembersModal, Group } from "./GroupMembersModal";

export function ProjectsBoard({ currentUserId }: { currentUserId: string }) {
  const [groups, setGroups] = useState<Group[]>([]);
  const [creating, setCreating] = useState(false);
  const [newGroupName, setNewGroupName] = useState("");
  const [manageGroupId, setManageGroupId] = useState<string | null>(null);

  async function loadGroups() {
    try {
      const res = await fetch("/api/groups");
      if (!res.ok) return;
      setGroups(await res.json());
    } catch {
      return;
    }
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadGroups();
  }, []);

  async function handleCreateGroup(e: FormEvent) {
    e.preventDefault();
    const trimmed = newGroupName.trim();
    if (!trimmed) return;

    const res = await fetch("/api/groups", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: trimmed }),
    });
    if (!res.ok) return;
    const created = await res.json();
    setGroups((prev) => [...prev, created]);
    setNewGroupName("");
    setCreating(false);
  }

  const managedGroup = groups.find((g) => g.id === manageGroupId) ?? null;

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h2 className="font-serif text-2xl text-stone-800">Projects Status</h2>

        {creating ? (
          <form onSubmit={handleCreateGroup} className="flex items-center gap-2">
            <input
              autoFocus
              type="text"
              value={newGroupName}
              onChange={(e) => setNewGroupName(e.target.value)}
              onBlur={() => {
                if (!newGroupName.trim()) setCreating(false);
              }}
              placeholder="Nama grup..."
              className="rounded-lg border border-stone-200 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-300"
            />
            <button
              type="submit"
              className="rounded-lg bg-amber-700 text-white px-3 py-1.5 text-sm font-medium hover:bg-amber-800"
            >
              Buat
            </button>
          </form>
        ) : (
          <button
            type="button"
            onClick={() => setCreating(true)}
            className="text-sm font-medium text-amber-700 hover:text-amber-800"
          >
            + Buat Grup Baru
          </button>
        )}
      </div>

      {groups.map((group) => (
        <ProjectBoardSection
          key={group.id}
          groupId={group.id}
          title={group.name}
          currentUserId={currentUserId}
          headerExtra={
            <button
              type="button"
              onClick={() => setManageGroupId(group.id)}
              className="text-sm text-stone-400 hover:text-stone-600 underline"
            >
              Kelola Anggota
            </button>
          }
        />
      ))}

      <ProjectBoardSection
        groupId={null}
        title="Personal"
        currentUserId={currentUserId}
      />

      {managedGroup && (
        <GroupMembersModal
          group={managedGroup}
          onClose={() => setManageGroupId(null)}
          onUpdated={loadGroups}
          onGroupDeleted={() => {
            setManageGroupId(null);
            loadGroups();
          }}
        />
      )}
    </div>
  );
}
