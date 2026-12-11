'use client';

import { useEffect, useState, DragEvent, ReactNode } from "react";
import { monthLabel, toDateInputValue } from "@/lib/date";
import { ProjectDrawer, ProjectDrawerValue } from "./ProjectDrawer";
import { QuickAddProject, QuickAddValue } from "./QuickAddProject";

type Priority = "LOW" | "MEDIUM" | "HIGH";
type ProjectStatus = "TODO" | "IN_PROGRESS" | "PENDING" | "COMPLETED";

type Project = {
  id: string;
  title: string;
  description: string | null;
  status: ProjectStatus;
  priority: Priority;
  assignee: string | null;
  startDate: string | null;
  endDate: string | null;
  progress: number;
  order: number;
};

const STATUSES: ProjectStatus[] = ["TODO", "IN_PROGRESS", "PENDING", "COMPLETED"];

const STATUS_LABEL: Record<ProjectStatus, string> = {
  TODO: "To Do",
  IN_PROGRESS: "In Progress",
  PENDING: "Pending",
  COMPLETED: "Completed",
};

const STATUS_HEADER: Record<ProjectStatus, string> = {
  TODO: "bg-stone-200 text-stone-700",
  IN_PROGRESS: "bg-sky-100 text-sky-800",
  PENDING: "bg-amber-100 text-amber-800",
  COMPLETED: "bg-emerald-100 text-emerald-800",
};

const PRIORITY_BADGE: Record<Priority, string> = {
  LOW: "bg-sky-100 text-sky-700",
  MEDIUM: "bg-amber-100 text-amber-700",
  HIGH: "bg-rose-100 text-rose-700",
};

function formatDate(value: string | null) {
  if (!value) return null;
  const d = new Date(value);
  return `${d.getDate()} ${monthLabel(d)}, ${d.getFullYear()}`;
}

export function ProjectBoardSection({
  groupId,
  title,
  currentUserId,
  headerExtra,
}: {
  groupId: string | null;
  title: string;
  currentUserId: string;
  headerExtra?: ReactNode;
}) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [dragOverStatus, setDragOverStatus] = useState<ProjectStatus | null>(null);
  const [quickAddStatus, setQuickAddStatus] = useState<ProjectStatus | null>(null);
  const [editingProject, setEditingProject] = useState<Project | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setIsLoading(true);
      const url = groupId ? `/api/projects?groupId=${groupId}` : "/api/projects";
      const res = await fetch(url);
      const data = await res.json();
      if (!cancelled) {
        setProjects(data);
        setIsLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [groupId]);

  async function createProject(status: ProjectStatus, value: QuickAddValue) {
    const res = await fetch("/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: value.title.trim(),
        description: value.description.trim() || undefined,
        priority: value.priority,
        status,
        endDate: value.deadline ? new Date(value.deadline).toISOString() : undefined,
        groupId: groupId ?? undefined,
      }),
    });
    if (!res.ok) return;
    const created = await res.json();
    setProjects((prev) => [...prev, created]);
    setQuickAddStatus(null);
  }

  async function updateProject(id: string, value: ProjectDrawerValue) {
    const res = await fetch(`/api/projects/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: value.title.trim(),
        description: value.description.trim() || null,
        priority: value.priority,
        endDate: value.deadline ? new Date(value.deadline).toISOString() : null,
      }),
    });
    if (!res.ok) return;
    const updated = await res.json();
    setProjects((prev) => prev.map((p) => (p.id === id ? updated : p)));
    setEditingProject(null);
  }

  async function deleteProject(id: string) {
    const previous = projects;
    setProjects((prev) => prev.filter((p) => p.id !== id));
    const res = await fetch(`/api/projects/${id}`, { method: "DELETE" });
    if (!res.ok) setProjects(previous);
  }

  async function moveProject(id: string, status: ProjectStatus) {
    setProjects((prev) => prev.map((p) => (p.id === id ? { ...p, status } : p)));
    const res = await fetch(`/api/projects/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (!res.ok) {
      const url = groupId ? `/api/projects?groupId=${groupId}` : "/api/projects";
      const res2 = await fetch(url);
      setProjects(await res2.json());
    }
  }

  function handleDrop(e: DragEvent<HTMLDivElement>, status: ProjectStatus) {
    e.preventDefault();
    setDragOverStatus(null);
    const id = e.dataTransfer.getData("text/project-id");
    if (!id) return;
    const project = projects.find((p) => p.id === id);
    if (!project || project.status === status) return;
    moveProject(id, status);
  }

  const editingValue: ProjectDrawerValue = editingProject
    ? {
        title: editingProject.title,
        description: editingProject.description ?? "",
        deadline: editingProject.endDate
          ? toDateInputValue(new Date(editingProject.endDate))
          : "",
        priority: editingProject.priority,
      }
    : { title: "", description: "", deadline: "", priority: "MEDIUM" };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-serif text-lg text-stone-700">{title}</h3>
        {headerExtra}
      </div>

      {isLoading ? (
        <ProjectBoardSkeleton />
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {STATUSES.map((status) => {
            const items = projects
              .filter((p) => p.status === status)
              .sort((a, b) => a.order - b.order);

            return (
              <div
                key={status}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOverStatus(status);
                }}
                onDragLeave={() => setDragOverStatus(null)}
                onDrop={(e) => handleDrop(e, status)}
                className={`rounded-2xl border p-3 space-y-2 transition ${
                  dragOverStatus === status
                    ? "border-amber-400 bg-amber-50/50"
                    : "border-stone-200 bg-white/50"
                }`}
              >
                <span
                  className={`inline-block rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS_HEADER[status]}`}
                >
                  {STATUS_LABEL[status]}
                </span>

                <div className="space-y-2">
                  {items.map((project) => (
                    <ProjectCard
                      key={project.id}
                      project={project}
                      onOpen={() => setEditingProject(project)}
                      onDelete={deleteProject}
                    />
                  ))}
                </div>

                {quickAddStatus === status ? (
                  <QuickAddProject
                    onSubmit={(value) => createProject(status, value)}
                    onCancel={() => setQuickAddStatus(null)}
                  />
                ) : (
                  <button
                    onClick={() => setQuickAddStatus(status)}
                    className="w-full text-left text-sm text-stone-400 hover:text-stone-600 px-1 py-1"
                  >
                    + New item
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      <ProjectDrawer
        open={editingProject !== null}
        resetKey={editingProject?.id ?? "none"}
        heading="Detail Project"
        projectId={editingProject?.id ?? null}
        currentUserId={currentUserId}
        initialValue={editingValue}
        showDelete
        onClose={() => setEditingProject(null)}
        onSubmit={(value) => {
          if (editingProject) updateProject(editingProject.id, value);
        }}
        onDelete={() => {
          if (editingProject) {
            deleteProject(editingProject.id);
            setEditingProject(null);
          }
        }}
      />
    </div>
  );
}

function ProjectBoardSkeleton() {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {STATUSES.map((status) => (
        <div
          key={status}
          className="rounded-2xl border border-stone-200 bg-white/50 p-3 space-y-2"
        >
          <div className="h-5 w-16 rounded-full bg-stone-200 animate-pulse" />
          <div className="space-y-2">
            <div className="h-20 rounded-xl border border-stone-200 bg-stone-100 animate-pulse" />
            <div className="h-20 rounded-xl border border-stone-200 bg-stone-100 animate-pulse" />
          </div>
        </div>
      ))}
    </div>
  );
}

function ProjectCard({
  project,
  onOpen,
  onDelete,
}: {
  project: Project;
  onOpen: () => void;
  onDelete: (id: string) => void;
}) {
  const deadline = formatDate(project.endDate);
  const isCompleted = project.status === "COMPLETED";

  return (
    <div
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData("text/project-id", project.id);
        e.dataTransfer.effectAllowed = "move";
      }}
      onClick={onOpen}
      className={`group cursor-pointer rounded-xl border p-3 space-y-2 transition ${
        isCompleted
          ? "border-stone-200 bg-stone-100 opacity-70 hover:border-stone-300"
          : "border-stone-200 bg-white shadow-sm hover:border-amber-300"
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <p
          className={`text-sm font-semibold ${
            isCompleted ? "text-stone-500" : "text-stone-800"
          }`}
        >
          {project.title}
        </p>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete(project.id);
          }}
          className="opacity-0 group-hover:opacity-100 text-stone-300 hover:text-rose-500 text-xs shrink-0 transition"
          aria-label="Hapus"
        >
          ✕
        </button>
      </div>

      {deadline && <p className="text-xs text-stone-400">{deadline}</p>}

      <span
        className={`inline-block rounded-full px-2 py-0.5 text-[11px] font-medium ${PRIORITY_BADGE[project.priority]}`}
      >
        {project.priority}
      </span>

      {project.description && (
        <p className="text-xs text-stone-500 line-clamp-2">{project.description}</p>
      )}
    </div>
  );
}
