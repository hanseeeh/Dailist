'use client';

import { useEffect, useMemo, useState, FormEvent } from "react";
import {
  addDays,
  addMonths,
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
import { DatePickerField } from "./DatePickerField";

type Priority = "LOW" | "MEDIUM" | "HIGH";

type Todo = {
  id: string;
  title: string;
  done: boolean;
  priority: Priority;
  date: string;
};

type Deadline = {
  id: string;
  title: string;
  priority: Priority;
  endDate: string;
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
  sunset: [
    "bg-red-100 text-red-900",
    "bg-orange-100 text-orange-900",
    "bg-amber-100 text-amber-900",
    "bg-rose-100 text-rose-900",
  ],
  pastel: [
    "bg-violet-100 text-violet-900",
    "bg-sky-100 text-sky-900",
    "bg-teal-100 text-teal-900",
    "bg-pink-100 text-pink-900",
  ],
};

const THEME_SWATCH: Record<string, string> = {
  warm: "bg-gradient-to-br from-orange-200 to-emerald-200",
  berry: "bg-gradient-to-br from-rose-200 to-purple-200",
  ocean: "bg-gradient-to-br from-sky-200 to-indigo-200",
  forest: "bg-gradient-to-br from-lime-200 to-teal-200",
  sunset: "bg-gradient-to-br from-red-200 to-amber-200",
  pastel: "bg-gradient-to-br from-violet-200 to-pink-200",
};

export function WeeklyBoard() {
  const [viewMode, setViewMode] = useState<ViewMode>("week");
  const [anchorDate, setAnchorDate] = useState(() => startOfDay(new Date()));
  const [todos, setTodos] = useState<Todo[]>([]);
  const [deadlines, setDeadlines] = useState<Deadline[]>([]);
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

  const fetchRange = useMemo(() => {
    if (viewMode === "week") return range;
    const gridStart = startOfWeek(range.start);
    return { start: gridStart, end: addDays(gridStart, 41) };
  }, [viewMode, range]);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setIsLoading(true);
      try {
        const res = await fetch(
          `/api/todos?start=${fetchRange.start.toISOString()}&end=${fetchRange.end.toISOString()}`
        );
        if (!res.ok) return;
        const data = await res.json();
        if (!cancelled) setTodos(data);
      } catch {
        return;
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [fetchRange]);

  useEffect(() => {
    let cancelled = false;

    async function loadDeadlines() {
      try {
        const groupsRes = await fetch("/api/groups");
        const groups: { id: string }[] = groupsRes.ok ? await groupsRes.json() : [];
        const urls = [
          "/api/projects",
          ...groups.map((g) => `/api/projects?groupId=${g.id}`),
        ];
        const results = await Promise.all(
          urls.map((url) =>
            fetch(url).then((res) => (res.ok ? res.json() : []))
          )
        );
        const all: Deadline[] = results
          .flat()
          .filter((p: { endDate: string | null }) => p.endDate);
        if (!cancelled) setDeadlines(all);
      } catch {
        return;
      }
    }

    loadDeadlines();
    return () => {
      cancelled = true;
    };
  }, []);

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
      <h2 className="font-serif text-3xl text-stone-800">List Your To-Do Here!</h2>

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
            onClick={() =>
              setAnchorDate((d) =>
                viewMode === "week" ? addDays(d, -7) : addMonths(d, -1)
              )
            }
            className="h-8 w-8 rounded-lg border border-stone-200 bg-white/70 text-stone-500 hover:text-stone-800"
            aria-label="Sebelumnya"
          >
            ‹
          </button>

          <DatePickerField
            value={toDateInputValue(anchorDate)}
            onChange={(v) => {
              if (v) setAnchorDate(startOfDay(new Date(v)));
            }}
            trigger={
              <span className="px-2 text-sm font-medium text-stone-700 hover:text-amber-700 transition whitespace-nowrap">
                {viewMode === "week"
                  ? formatWeekRange(range.start)
                  : `${monthLabel(anchorDate)} ${anchorDate.getFullYear()}`}
              </span>
            }
          />

          <button
            onClick={() =>
              setAnchorDate((d) =>
                viewMode === "week" ? addDays(d, 7) : addMonths(d, 1)
              )
            }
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

      {isLoading ? (
        viewMode === "week" ? (
          <WeekSkeleton />
        ) : (
          <MonthSkeleton />
        )
      ) : viewMode === "week" ? (
        <WeekChecklist
          weekStart={range.start}
          todos={todos}
          deadlines={deadlines}
          palette={palette}
          onAdd={addTodo}
          onToggle={toggleDone}
          onDelete={deleteTodo}
        />
      ) : (
        <MonthCalendarGrid
          monthStart={range.start}
          todos={todos}
          deadlines={deadlines}
          onAdd={addTodo}
          onToggle={toggleDone}
          onDelete={deleteTodo}
        />
      )}
    </div>
  );
}

function WeekSkeleton() {
  return (
    <div className="flex flex-col gap-4">
      {Array.from({ length: 7 }, (_, i) => (
        <div
          key={i}
          className="rounded-2xl border border-stone-200 bg-white/70 shadow-sm overflow-hidden animate-pulse"
        >
          <div className="px-5 py-4 bg-stone-100 flex items-center justify-between gap-3">
            <div className="h-4 w-32 rounded bg-stone-200" />
            <div className="h-2 w-40 rounded-full bg-stone-200" />
          </div>
          <div className="p-4 space-y-2">
            <div className="h-6 rounded-lg bg-stone-100" />
            <div className="h-6 rounded-lg bg-stone-100" />
          </div>
        </div>
      ))}
    </div>
  );
}

function MonthSkeleton() {
  const cells = Array.from({ length: 42 }, (_, i) => i);
  return (
    <div className="rounded-2xl border border-stone-200 bg-white shadow-sm overflow-hidden">
      <div className="grid grid-cols-7 border-b border-stone-200 bg-stone-50">
        {WEEKDAY_HEADERS.map((label) => (
          <div
            key={label}
            className="px-3 py-3 text-center text-sm font-semibold text-stone-500 tracking-wide"
          >
            {label}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7">
        {cells.map((i) => (
          <div
            key={i}
            className="min-h-[170px] border-b border-r border-stone-100 p-2.5 space-y-2 animate-pulse"
          >
            <div className="h-7 w-7 rounded-full bg-stone-100" />
            <div className="h-5 rounded-md bg-stone-100" />
          </div>
        ))}
      </div>
    </div>
  );
}

function WeekChecklist({
  weekStart,
  todos,
  deadlines,
  palette,
  onAdd,
  onToggle,
  onDelete,
}: {
  weekStart: Date;
  todos: Todo[];
  deadlines: Deadline[];
  palette: string[];
  onAdd: (date: Date, title: string) => void;
  onToggle: (todo: Todo) => void;
  onDelete: (id: string) => void;
}) {
  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  return (
    <div className="flex flex-col gap-4">
      {days.map((day, index) => (
        <DayCard
          key={day.toISOString()}
          day={day}
          todos={todos.filter((t) => isSameDay(new Date(t.date), day))}
          deadlines={deadlines.filter((d) => isSameDay(new Date(d.endDate), day))}
          colorClass={palette[index % palette.length]}
          onAdd={onAdd}
          onToggle={onToggle}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}

const WEEKDAY_HEADERS = ["SEN", "SEL", "RAB", "KAM", "JUM", "SAB", "MIN"];

function MonthCalendarGrid({
  monthStart,
  todos,
  deadlines,
  onAdd,
  onToggle,
  onDelete,
}: {
  monthStart: Date;
  todos: Todo[];
  deadlines: Deadline[];
  onAdd: (date: Date, title: string) => void;
  onToggle: (todo: Todo) => void;
  onDelete: (id: string) => void;
}) {
  const gridStart = startOfWeek(monthStart);
  const monthEnd = endOfMonth(monthStart);
  const days = Array.from({ length: 42 }, (_, i) => addDays(gridStart, i));
  const today = new Date();
  const [addingKey, setAddingKey] = useState<string | null>(null);

  return (
    <div className="rounded-2xl border border-stone-200 bg-white shadow-sm overflow-hidden">
      <div className="grid grid-cols-7 border-b border-stone-200 bg-stone-50">
        {WEEKDAY_HEADERS.map((label) => (
          <div
            key={label}
            className="px-3 py-3 text-center text-sm font-semibold text-stone-500 tracking-wide"
          >
            {label}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7">
        {days.map((day) => {
          const key = day.toISOString();
          const inMonth = day >= monthStart && day <= monthEnd;
          const dayTodos = todos.filter((t) => isSameDay(new Date(t.date), day));
          const dayDeadlines = deadlines.filter((d) =>
            isSameDay(new Date(d.endDate), day)
          );
          const isToday = isSameDay(day, today);
          const isAdding = addingKey === key;
          const visible = dayTodos.slice(0, 4);
          const overflow = dayTodos.length - visible.length;

          return (
            <div
              key={key}
              className={`min-h-[170px] border-b border-r border-stone-100 p-2.5 flex flex-col gap-2 ${
                inMonth ? "bg-white" : "bg-stone-50/60"
              }`}
            >
              <span
                className={`text-sm font-semibold h-7 w-7 flex items-center justify-center rounded-full ${
                  isToday
                    ? "bg-rose-600 text-white"
                    : inMonth
                    ? "text-stone-700"
                    : "text-stone-300"
                }`}
              >
                {day.getDate()}
              </span>

              <div className="flex-1 flex flex-col gap-1 overflow-hidden">
                {dayDeadlines.map((deadline) => (
                  <div
                    key={deadline.id}
                    className="flex items-center gap-1 rounded-md bg-amber-100 px-2 py-1 text-sm leading-tight text-amber-800"
                  >
                    <span aria-hidden="true">🎯</span>
                    <span className="min-w-0 truncate">{deadline.title}</span>
                  </div>
                ))}
                {visible.map((todo) => (
                  <div
                    key={todo.id}
                    className={`group relative flex items-center rounded-md px-2 py-1 text-sm leading-tight ${
                      todo.done
                        ? "bg-stone-100 text-stone-400 line-through"
                        : "bg-sky-100 text-sky-800"
                    }`}
                  >
                    <button
                      onClick={() => onToggle(todo)}
                      className="flex-1 min-w-0 text-left truncate"
                    >
                      {todo.title}
                    </button>
                    <button
                      onClick={() => onDelete(todo.id)}
                      className="hidden group-hover:block shrink-0 text-stone-400 hover:text-rose-500 pl-1"
                      aria-label="Hapus"
                    >
                      ✕
                    </button>
                  </div>
                ))}
                {overflow > 0 && (
                  <span className="text-xs text-stone-400 px-2">
                    +{overflow} lagi
                  </span>
                )}
              </div>

              {isAdding ? (
                <input
                  autoFocus
                  type="text"
                  onBlur={() => setAddingKey(null)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      const value = e.currentTarget.value.trim();
                      if (value) onAdd(day, value);
                      setAddingKey(null);
                    }
                    if (e.key === "Escape") setAddingKey(null);
                  }}
                  placeholder="Tambah..."
                  className="w-full text-sm bg-stone-50 rounded-md px-2 py-1 border border-stone-200 focus:outline-none focus:ring-1 focus:ring-amber-300"
                />
              ) : (
                <button
                  onClick={() => setAddingKey(key)}
                  className="text-xs text-stone-300 hover:text-stone-500 text-left px-1"
                >
                  + Tambah
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function DayCard({
  day,
  todos,
  deadlines,
  colorClass,
  onAdd,
  onToggle,
  onDelete,
}: {
  day: Date;
  todos: Todo[];
  deadlines: Deadline[];
  colorClass: string;
  onAdd: (date: Date, title: string) => void;
  onToggle: (todo: Todo) => void;
  onDelete: (id: string) => void;
}) {
  const doneCount = todos.filter((t) => t.done).length;
  const total = todos.length;
  const progress = total === 0 ? 0 : Math.round((doneCount / total) * 100);
  const isToday = isSameDay(day, new Date());

  return (
    <div className="rounded-2xl border border-stone-200 bg-white/70 shadow-sm overflow-hidden">
      <div
        className={`px-5 py-4 ${colorClass} flex items-center justify-between gap-3`}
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
          {deadlines.map((deadline) => (
            <div
              key={deadline.id}
              className="flex items-center gap-2 rounded-lg bg-amber-50 px-2 py-2.5"
            >
              <span aria-hidden="true">🎯</span>
              <span className="flex-1 text-base text-amber-800 truncate">
                {deadline.title}
              </span>
              <span className="text-xs font-medium text-amber-500 shrink-0">
                Deadline
              </span>
            </div>
          ))}
          {todos.map((todo) => (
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
