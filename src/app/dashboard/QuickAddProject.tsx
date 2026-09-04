'use client';

import { useEffect, useRef, useState, FormEvent } from "react";
import { DatePickerField } from "./DatePickerField";
import { PriorityPicker } from "./PriorityPicker";

type Priority = "LOW" | "MEDIUM" | "HIGH";
type ActiveField = "description" | null;

export type QuickAddValue = {
  title: string;
  deadline: string;
  priority: Priority;
  description: string;
};

export function QuickAddProject({
  onSubmit,
  onCancel,
}: {
  onSubmit: (value: QuickAddValue) => void;
  onCancel: () => void;
}) {
  const [title, setTitle] = useState("");
  const [deadline, setDeadline] = useState("");
  const [priority, setPriority] = useState<Priority | "">("");
  const [description, setDescription] = useState("");
  const [activeField, setActiveField] = useState<ActiveField>(null);
  const titleRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    titleRef.current?.focus();
  }, []);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    onSubmit({ title, deadline, priority: priority || "MEDIUM", description });
  }

  return (
    <div className="rounded-xl border border-amber-300 bg-white shadow-sm p-2.5 space-y-1.5">
      <form onSubmit={handleSubmit}>
        <input
          ref={titleRef}
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Escape") onCancel();
          }}
          placeholder="Type a name..."
          className="w-full bg-transparent text-sm font-semibold text-stone-800 placeholder:text-stone-400 focus:outline-none pb-2 border-b border-stone-100"
        />

        <div className="pt-1 space-y-0.5">
          <div className="px-1.5 py-1">
            <DatePickerField
              value={deadline}
              onChange={setDeadline}
              placeholder="Add Deadline"
              className="text-xs text-left w-full"
              emptyClassName="text-stone-400"
              filledClassName="text-stone-600"
            />
          </div>

          <div className="px-1.5 py-1">
            <PriorityPicker
              value={priority}
              onChange={setPriority}
              placeholder="Add Priority"
              className="text-xs text-left w-full"
              colored={false}
            />
          </div>

          {activeField === "description" ? (
            <textarea
              autoFocus
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              onBlur={() => setActiveField(null)}
              className="w-full bg-transparent text-xs text-stone-600 px-1.5 py-1 rounded resize-none focus:outline-none focus:bg-stone-50"
            />
          ) : (
            <button
              type="button"
              onClick={() => setActiveField("description")}
              className="w-full text-left text-xs text-stone-400 hover:bg-stone-50 rounded px-1.5 py-1 transition truncate"
            >
              {description || "Add Description"}
            </button>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="text-xs text-stone-400 hover:text-stone-600 px-2 py-1"
          >
            Batal
          </button>
          <button
            type="submit"
            className="text-xs bg-amber-700 text-white rounded-md px-3 py-1 hover:bg-amber-800"
          >
            Tambah
          </button>
        </div>
      </form>
    </div>
  );
}
