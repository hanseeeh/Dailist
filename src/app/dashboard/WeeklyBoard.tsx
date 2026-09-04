'use client';

import { useEffect, useMemo, useState, FormEvent } from "react";
import {
  addDays,
  dayLabel,
  formatWeekRange,
  isSameDay,
  monthLabel,
  startOfDay,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  toDateInputValue,
} from "@/lib/date";

type Priority = "LOW" | "MEDIUM" | "HIGH";

type Todo = {
  id: string;
  title: string;
  done: boolean;
  priority: Priority;
  date: string;
};

type ViewMode = "week" | "month";

const THEMES: Record<string, string[]> = {
  warm: [
    "bg-orange-100 text-orange-900",
    "bg-amber-100 text-amber-900",
    "bg-yellow-100 text-yellow-900",
    "bg-emerald-100 text-emerald-900",
  ],
  berry: [
    "bg-rose-100 text-rose-900",
    "bg-pink-100 text-pink-900",
    "bg-fuchsia-100 text-fuchsia-900",
    "bg-purple-100 text-purple-900",
  ],
  ocean: [
    "bg-sky-100 text-sky-900",
    "bg-cyan-100 text-cyan-900",
    "bg-blue-100 text-blue-900",
    "bg-indigo-100 text-indigo-900",
  ],
  forest: [
    "bg-lime-100 text-lime-900",
    "bg-green-100 text-green-900",
    "bg-emerald-100 text-emerald-900",
    "bg-teal-100 text-teal-900",
  ],
};

const THEME_SWATCH: Record<string, string> = {
  warm: "bg-gradient-to-br from-orange-200 to-emerald-200",
  berry: "bg-gradient-to-br from-rose-200 to-purple-200",
  ocean: "bg-gradient-to-br from-sky-200 to-indigo-200",
  forest: "bg-gradient-to-br from-lime-200 to-teal-200",
};

export function WeeklyBoard() {
  const [viewMode, setViewMode] = useState<ViewMode>("week");
  const [anchorDate, setAnchorDate] = useState(() => startOfDay(new Date()));
  const [todos, setTodos] = useState<Todo[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [theme, setTheme] = useState("warm");

  useEffect(() => {
    const saved = window.localStorage.getItem("todo-theme");
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (saved && THEMES[saved]) setTheme(saved);
  }, []);

  function selectTheme(key: string) {
    setTheme(key);
    window.localStorage.setItem("todo-theme", key);
  }

  const range = useMemo(() => {
    if (viewMode === "week") {
      const start = startOfWeek(anchorDate);
      return { start, end: addDays(start, 6) };
    }
    return { start: startOfMonth(anchorDate), end: endOfMonth(anchorDate) };
  }, [viewMode, anchorDate]);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setIsLoading(true);
      const res = await fetch(
        `/api/todos?start=${range.start.toISOString()}&end=${range.end.toISOString()}`
      );
      const data = await res.json();
      if (!cancelled) {
        setTodos(data);
        setIsLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [range]);

  async function addTodo(date: Date, title: string) {
    const trimmed = title.trim();
    if (!trimmed) return;

    const res = await fetch("/api/todos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: trimmed, date: date.toISOString() }),
    });
    if (!res.ok) return;
    const created = await res.json();
    setTodos((prev) => [...prev, created]);
  }

  async function toggleDone(todo: Todo) {
    const nextDone = !todo.done;
    setTodos((prev) =>
      prev.map((t) => (t.id === todo.id ? { ...t, done: nextDone } : t))
    );
    const res = await fetch(`/api/todos/${todo.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ done: nextDone }),
    });
    if (!res.ok) {
      setTodos((prev) =>
        prev.map((t) => (t.id === todo.id ? { ...t, done: todo.done } : t))
      );
    }
  }

  async function deleteTodo(id: string) {
    const previous = todos;
    setTodos((prev) => prev.filter((t) => t.id !== id));
    const res = await fetch(`/api/todos/${id}`, { method: "DELETE" });
    if (!res.ok) setTodos(previous);
  }

  const palette = THEMES[theme];

  return (
    <div className="space-y-5">
      <h2 className="font-serif text-3xl text-stone-800">Weekly To-Do List</h2>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-lg border border-stone-200 bg-white/70 p-1 text-sm">
          {(["week", "month"] as ViewMode[]).map((mode) => (
            <button
              key={mode}
              onClick={() => setViewMode(mode)}
              className={`px-3 py-1.5 rounded-md font-medium transition ${
                viewMode === mode
                  ? "bg-stone-800 text-white"
                  : "text-stone-500 hover:text-stone-800"
              }`}
            >
              {mode === "week" ? "This Week" : "This Month"}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setAnchorDate((d) => addDays(d, viewMode === "week" ? -7 : -30))}
            className="h-8 w-8 rounded-lg border border-stone-200 bg-white/70 text-stone-500 hover:text-stone-800"
            aria-label="Sebelumnya"
          >
            ‹
          </button>
          <input
            type="date"
            value={toDateInputValue(anchorDate)}
            onChange={(e) => {
              if (e.target.value) setAnchorDate(startOfDay(new Date(e.target.value)));
            }}
            className="rounded-lg border border-stone-200 bg-white/70 px-2 py-1.5 text-sm text-stone-600"
          />
          <button
            onClick={() => setAnchorDate((d) => addDays(d, viewMode === "week" ? 7 : 30))}
            className="h-8 w-8 rounded-lg border border-stone-200 bg-white/70 text-stone-500 hover:text-stone-800"
            aria-label="Berikutnya"
          >
            ›
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="text-xs text-stone-400 mr-1">Tema</span>
          {Object.keys(THEMES).map((key) => (
            <button
              key={key}
              onClick={() => selectTheme(key)}
              className={`h-6 w-6 rounded-full ${THEME_SWATCH[key]} ${
                theme === key ? "ring-2 ring-offset-2 ring-stone-400" : ""
              }`}
              aria-label={`Tema ${key}`}
            />
          ))}
        </div>
      </div>

      <p className="text-sm text-stone-500">
        {viewMode === "week"
          ? `Minggu ${formatWeekRange(range.start)}`
          : `${monthLabel(anchorDate)} ${anchorDate.getFullYear()}`}
      </p>

      {isLoading ? (
        <p className="text-sm text-stone-400 py-10 text-center">Memuat...</p>
      ) : viewMode === "week" ? (
        <WeekChecklist
          weekStart={range.start}
          todos={todos}
          palette={palette}
          onAdd={addTodo}
          onToggle={toggleDone}
          onDelete={deleteTodo}
        />
      ) : (
        <MonthGroups
          todos={todos}
          onAdd={addTodo}
          onToggle={toggleDone}
          onDelete={deleteTodo}
        />
      )}
    </div>
  );
}

function WeekChecklist({
  weekStart,
  todos,
  palette,
  onAdd,
  onToggle,
  onDelete,
}: {
  weekStart: Date;
  todos: Todo[];
  palette: string[];
  onAdd: (date: Date, title: string) => void;
  onToggle: (todo: Todo) => void;
  onDelete: (id: string) => void;
}) {
  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  const today = new Date();

  return (
    <div className="flex flex-col gap-4">
      {days.map((day, index) => {
        const dayTodos = todos.filter((t) => isSameDay(new Date(t.date), day));
        const doneCount = dayTodos.filter((t) => t.done).length;
        const total = dayTodos.length;
        const progress = total === 0 ? 0 : Math.round((doneCount / total) * 100);
        const isToday = isSameDay(day, today);

        return (
          <div
            key={day.toISOString()}
            className="rounded-2xl border border-stone-200 bg-white/70 shadow-sm overflow-hidden"
          >
            <div
              className={`px-5 py-4 ${palette[index % palette.length]} flex items-center justify-between gap-3`}
            >
              <div className="flex items-center gap-2.5">
                <p className="text-base font-semibold">{dayLabel(day)}</p>
                <p className="text-sm opacity-70">
                  {day.getDate()} {monthLabel(day)}
                </p>
                {isToday && (
                  <span className="text-xs font-bold uppercase bg-rose-600 text-white rounded-full px-2.5 py-1 shadow-sm">
                    Today
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2 w-40">
                <div className="h-2 flex-1 rounded-full bg-white/50 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-stone-800"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <p className="text-sm opacity-70 shrink-0">
                  {doneCount}/{total}
                </p>
              </div>
            </div>

            <div className="p-4">
              <div className="flex flex-col gap-1">
                {dayTodos.map((todo) => (
                  <TodoRow
                    key={todo.id}
                    todo={todo}
                    onToggle={onToggle}
                    onDelete={onDelete}
                  />
                ))}
                <AddTaskInput onSubmit={(title) => onAdd(day, title)} />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function MonthGroups({
  todos,
  onAdd,
  onToggle,
  onDelete,
}: {
  todos: Todo[];
  onAdd: (date: Date, title: string) => void;
  onToggle: (todo: Todo) => void;
  onDelete: (id: string) => void;
}) {
  const groups = useMemo(() => {
    const map = new Map<string, { date: Date; items: Todo[] }>();
    for (const todo of todos) {
      const d = startOfDay(new Date(todo.date));
      const key = d.toISOString();
      if (!map.has(key)) map.set(key, { date: d, items: [] });
      map.get(key)!.items.push(todo);
    }
    return Array.from(map.values()).sort(
      (a, b) => a.date.getTime() - b.date.getTime()
    );
  }, [todos]);

  if (groups.length === 0) {
    return (
      <EmptyMonthState onAdd={onAdd} />
    );
  }

  return (
    <div className="space-y-3">
      {groups.map((group) => {
        const doneCount = group.items.filter((t) => t.done).length;
        return (
          <div
            key={group.date.toISOString()}
            className="rounded-2xl border border-stone-200 bg-white/70 shadow-sm p-4"
          >
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-semibold text-stone-700">
                {dayLabel(group.date)}, {group.date.getDate()} {monthLabel(group.date)}
              </p>
              <p className="text-xs text-stone-400">
                {doneCount}/{group.items.length}
              </p>
            </div>
            <div className="space-y-1.5">
              {group.items.map((todo) => (
                <TodoRow
                  key={todo.id}
                  todo={todo}
                  onToggle={onToggle}
                  onDelete={onDelete}
                />
              ))}
              <AddTaskInput onSubmit={(title) => onAdd(group.date, title)} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

function EmptyMonthState({
  onAdd,
}: {
  onAdd: (date: Date, title: string) => void;
}) {
  return (
    <div className="rounded-2xl border border-stone-200 bg-white/70 shadow-sm p-4">
      <p className="text-sm text-stone-500 mb-2">
        Belum ada to-do bulan ini. Tambahkan untuk hari ini:
      </p>
      <AddTaskInput onSubmit={(title) => onAdd(new Date(), title)} />
    </div>
  );
}

function TodoRow({
  todo,
  onToggle,
  onDelete,
}: {
  todo: Todo;
  onToggle: (todo: Todo) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <div className="group flex items-center gap-3 rounded-lg px-2 py-2.5 hover:bg-stone-50">
      <input
        type="checkbox"
        checked={todo.done}
        onChange={() => onToggle(todo)}
        className="h-5 w-5 accent-amber-600 shrink-0"
      />
      <span
        className={`flex-1 text-base truncate ${
          todo.done ? "line-through text-stone-400" : "text-stone-700"
        }`}
      >
        {todo.title}
      </span>
      <button
        onClick={() => onDelete(todo.id)}
        className="opacity-0 group-hover:opacity-100 text-stone-300 hover:text-rose-500 text-sm shrink-0 transition"
        aria-label="Hapus"
      >
        ✕
      </button>
    </div>
  );
}

function AddTaskInput({ onSubmit }: { onSubmit: (title: string) => void }) {
  const [value, setValue] = useState("");

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!value.trim()) return;
    onSubmit(value);
    setValue("");
  }

  return (
    <form onSubmit={handleSubmit} className="flex items-center gap-2 px-2 py-2">
      <span className="h-2.5 w-2.5 rounded-full border border-dashed border-stone-300 shrink-0" />
      <input
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Tambah..."
        className="flex-1 min-w-0 bg-transparent text-base text-stone-500 placeholder:text-stone-300 focus:outline-none"
      />
      <button type="submit" className="sr-only">
        Tambah
      </button>
    </form>
  );
}
