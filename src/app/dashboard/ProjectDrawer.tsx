'use client';

import { useEffect, useRef, useState, FormEvent } from "react";
import { DatePickerField } from "./DatePickerField";
import { PriorityPicker } from "./PriorityPicker";

type Priority = "LOW" | "MEDIUM" | "HIGH";

type Comment = {
  id: string;
  content: string;
  createdAt: string;
  userId: string;
  user: { name: string | null; email: string };
};

const MIN_WIDTH = 400;
const MAX_WIDTH = 1400;

export type ProjectDrawerValue = {
  title: string;
  description: string;
  deadline: string;
  priority: Priority;
};

export function ProjectDrawer({
  open,
  resetKey,
  heading,
  projectId,
  currentUserId,
  initialValue,
  showDelete,
  onClose,
  onSubmit,
  onDelete,
}: {
  open: boolean;
  resetKey: string;
  heading: string;
  projectId: string | null;
  currentUserId: string;
  initialValue: ProjectDrawerValue;
  showDelete: boolean;
  onClose: () => void;
  onSubmit: (value: ProjectDrawerValue) => void;
  onDelete?: () => void;
}) {
  const [value, setValue] = useState(initialValue);
  const [width, setWidth] = useState(600);
  const [comments, setComments] = useState<Comment[]>([]);
  const [commentText, setCommentText] = useState("");
  const isResizing = useRef(false);
  const deletingCommentIds = useRef<Set<string>>(new Set());

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setWidth(Math.round(window.innerWidth / 2));
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setValue(initialValue);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetKey]);

  useEffect(() => {
    if (!open || !projectId) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setComments([]);
      return;
    }
    let cancelled = false;
    async function loadComments() {
      try {
        const res = await fetch(`/api/projects/${projectId}/comments`);
        if (!res.ok) return;
        const data = await res.json();
        if (!cancelled) setComments(data);
      } catch {
        return;
      }
    }
    loadComments();
    return () => {
      cancelled = true;
    };
  }, [open, projectId]);

  useEffect(() => {
    function handleMouseMove(e: MouseEvent) {
      if (!isResizing.current) return;
      const newWidth = window.innerWidth - e.clientX;
      setWidth(Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, newWidth)));
    }
    function handleMouseUp() {
      isResizing.current = false;
    }
    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };
  }, []);

  async function submitComment(e: FormEvent) {
    e.preventDefault();
    const trimmed = commentText.trim();
    if (!trimmed || !projectId) return;

    const res = await fetch(`/api/projects/${projectId}/comments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: trimmed }),
    });
    if (!res.ok) return;
    const created = await res.json();
    setComments((prev) => [...prev, created]);
    setCommentText("");
  }

  async function deleteComment(commentId: string) {
    if (!projectId || deletingCommentIds.current.has(commentId)) return;
    deletingCommentIds.current.add(commentId);
    const previous = comments;
    setComments((prev) => prev.filter((c) => c.id !== commentId));
    try {
      const res = await fetch(
        `/api/projects/${projectId}/comments/${commentId}`,
        { method: "DELETE" }
      );
      if (!res.ok && res.status !== 404) setComments(previous);
    } finally {
      deletingCommentIds.current.delete(commentId);
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!value.title.trim()) return;
    onSubmit(value);
  }

  return (
    <>
      <div
        onClick={onClose}
        className={`fixed inset-0 z-40 ${open ? "" : "pointer-events-none"}`}
      />
      <div
        style={{ width }}
        className={`fixed right-0 top-0 h-full bg-[#faf3ea] border-l border-stone-200 shadow-2xl z-50 transition-transform duration-300 ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div
          onMouseDown={() => {
            isResizing.current = true;
          }}
          className="group absolute -left-1.5 top-0 h-full w-3 cursor-col-resize z-10"
          title="Geser untuk mengubah lebar"
        >
          <div className="h-full w-1.5 mx-auto group-hover:bg-amber-300/50 group-active:bg-amber-400/60 transition" />
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col gap-1 rounded-full bg-white border border-stone-300 shadow-sm px-1 py-2 group-hover:border-amber-400 transition">
            <span className="h-1 w-1 rounded-full bg-stone-400 group-hover:bg-amber-500" />
            <span className="h-1 w-1 rounded-full bg-stone-400 group-hover:bg-amber-500" />
            <span className="h-1 w-1 rounded-full bg-stone-400 group-hover:bg-amber-500" />
          </div>
        </div>

        <div className="flex flex-col h-full">
          <div className="flex items-center justify-between px-8 pt-6">
            <p className="text-sm font-semibold tracking-widest text-amber-700 uppercase">
              {heading}
            </p>
            <button
              type="button"
              onClick={onClose}
              className="text-stone-400 hover:text-stone-700 text-lg"
              aria-label="Tutup"
            >
              ✕
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-8 py-5">
            <form onSubmit={handleSubmit} className="space-y-5">
              <input
                type="text"
                required
                placeholder="Nama Project"
                value={value.title}
                onChange={(e) =>
                  setValue((v) => ({ ...v, title: e.target.value }))
                }
                className="w-full bg-transparent border-none font-serif text-3xl text-stone-800 placeholder:text-stone-300 focus:outline-none"
              />

              <div className="border-t border-stone-200 pt-1">
                <div className="flex items-center justify-between py-3 border-b border-stone-200">
                  <span className="text-base text-stone-400">Deadline</span>
                  <DatePickerField
                    value={value.deadline}
                    onChange={(deadline) => setValue((v) => ({ ...v, deadline }))}
                    align="right"
                    className="text-base text-right"
                    filledClassName="text-stone-700"
                    emptyClassName="text-stone-400"
                  />
                </div>

                <div className="flex items-center justify-between py-3 border-b border-stone-200">
                  <span className="text-base text-stone-400">Priority</span>
                  <PriorityPicker
                    value={value.priority}
                    onChange={(priority) => setValue((v) => ({ ...v, priority }))}
                    align="right"
                    className="text-base text-right"
                  />
                </div>
              </div>

              <textarea
                rows={4}
                placeholder="Tambahkan deskripsi..."
                value={value.description}
                onChange={(e) =>
                  setValue((v) => ({ ...v, description: e.target.value }))
                }
                className="w-full bg-transparent border-none resize-none text-base text-stone-600 placeholder:text-stone-300 focus:outline-none"
              />

              <div className="flex items-center justify-end pt-2">
                <button
                  type="submit"
                  className="rounded-lg bg-amber-700 text-white px-5 py-2.5 text-base font-medium hover:bg-amber-800"
                >
                  Simpan
                </button>
              </div>
            </form>

            {projectId && (
              <div className="border-t border-stone-200 mt-6 pt-4 space-y-3">
                <p className="text-base font-semibold text-stone-700">Comments</p>

                <div className="space-y-2">
                  {comments.length === 0 ? (
                    <p className="text-sm text-stone-400">Belum ada comment.</p>
                  ) : (
                    comments.map((comment) => (
                      <div
                        key={comment.id}
                        className="group rounded-2xl rounded-tl-sm bg-white border border-stone-200 px-4 py-2.5 max-w-[85%]"
                      >
                        <div className="flex items-baseline gap-2">
                          <span className="text-sm font-semibold text-stone-700">
                            {comment.user.name ?? comment.user.email}
                          </span>
                          <span className="text-xs text-stone-400">
                            {new Date(comment.createdAt).toLocaleString("id-ID", {
                              day: "numeric",
                              month: "short",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                          {comment.userId === currentUserId && (
                            <button
                              type="button"
                              onClick={() => deleteComment(comment.id)}
                              className="ml-auto opacity-0 group-hover:opacity-100 text-xs text-stone-300 hover:text-rose-500 transition"
                              aria-label="Hapus comment"
                            >
                              ✕
                            </button>
                          )}
                        </div>
                        <p className="text-base text-stone-700 mt-0.5">
                          {comment.content}
                        </p>
                      </div>
                    ))
                  )}
                </div>

                <form onSubmit={submitComment} className="flex items-center gap-2 pt-1">
                  <input
                    type="text"
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="Tulis comment..."
                    className="flex-1 min-w-0 rounded-full border border-stone-200 bg-white px-4 py-2 text-base focus:outline-none focus:ring-2 focus:ring-amber-300"
                  />
                  <button
                    type="submit"
                    className="rounded-full bg-amber-700 text-white text-base px-4 py-2 hover:bg-amber-800"
                  >
                    Kirim
                  </button>
                </form>
              </div>
            )}
          </div>

          {showDelete && (
            <div className="flex justify-end px-8 py-4 border-t border-stone-200">
              <button
                type="button"
                onClick={onDelete}
                className="text-sm text-rose-600 hover:text-rose-700"
              >
                Hapus Project
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
