'use client';

import { useEffect, useRef, useState, ReactNode } from "react";
import {
  addDays,
  dayLabel,
  endOfMonth,
  isSameDay,
  monthLabel,
  startOfDay,
  startOfMonth,
  startOfWeek,
  toDateInputValue,
} from "@/lib/date";

function parseValue(value: string): Date | null {
  if (!value) return null;
  const [y, m, d] = value.split("-").map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d);
}

export function DatePickerField({
  value,
  onChange,
  placeholder = "Pilih tanggal",
  align = "left",
  className = "text-sm",
  emptyClassName = "text-stone-400",
  filledClassName = "text-stone-700",
  trigger,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  align?: "left" | "right";
  className?: string;
  emptyClassName?: string;
  filledClassName?: string;
  trigger?: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const selected = parseValue(value);
  const [viewMonth, setViewMonth] = useState(() => startOfMonth(selected ?? new Date()));
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function openPicker() {
    setViewMonth(startOfMonth(selected ?? new Date()));
    setOpen(true);
  }

  const gridStart = startOfWeek(startOfMonth(viewMonth));
  const days = Array.from({ length: 42 }, (_, i) => addDays(gridStart, i));
  const monthEnd = endOfMonth(viewMonth);
  const today = new Date();

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => (open ? setOpen(false) : openPicker())}
        className={
          trigger
            ? undefined
            : `hover:opacity-80 transition ${className} ${
                value ? filledClassName : emptyClassName
              }`
        }
      >
        {trigger ??
          (selected
            ? `${selected.getDate()} ${monthLabel(selected)} ${selected.getFullYear()}`
            : placeholder)}
      </button>

      {open && (
        <div
          className={`absolute z-20 mt-2 w-64 rounded-xl border border-stone-200 bg-white shadow-lg p-3 ${
            align === "right" ? "right-0" : "left-0"
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <button
              type="button"
              onClick={() => setViewMonth((m) => addDays(startOfMonth(m), -1))}
              className="h-6 w-6 rounded text-stone-400 hover:bg-stone-100 hover:text-stone-700"
            >
              ‹
            </button>
            <p className="text-sm font-semibold text-stone-700">
              {monthLabel(viewMonth)} {viewMonth.getFullYear()}
            </p>
            <button
              type="button"
              onClick={() => setViewMonth((m) => addDays(endOfMonth(m), 1))}
              className="h-6 w-6 rounded text-stone-400 hover:bg-stone-100 hover:text-stone-700"
            >
              ›
            </button>
          </div>

          <div className="grid grid-cols-7 gap-0.5 text-center">
            {["Sn", "Sl", "Rb", "Km", "Jm", "Sb", "Mg"].map((d) => (
              <span key={d} className="text-[11px] font-medium text-stone-400 py-1">
                {d}
              </span>
            ))}
            {days.map((day) => {
              const inMonth = day >= startOfMonth(viewMonth) && day <= monthEnd;
              const isSelected = selected && isSameDay(day, selected);
              const isToday = isSameDay(day, today);
              return (
                <button
                  type="button"
                  key={day.toISOString()}
                  onClick={() => {
                    onChange(toDateInputValue(day));
                    setOpen(false);
                  }}
                  title={dayLabel(day)}
                  className={`h-7 w-7 text-xs rounded-full transition ${
                    isSelected
                      ? "bg-amber-700 text-white font-semibold"
                      : isToday
                      ? "border border-amber-400 text-amber-700"
                      : inMonth
                      ? "text-stone-600 hover:bg-amber-50"
                      : "text-stone-300 hover:bg-stone-50"
                  }`}
                >
                  {day.getDate()}
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between mt-2 pt-2 border-t border-stone-100">
            <button
              type="button"
              onClick={() => {
                onChange("");
                setOpen(false);
              }}
              className="text-xs text-stone-400 hover:text-stone-600"
            >
              Hapus
            </button>
            <button
              type="button"
              onClick={() => {
                onChange(toDateInputValue(startOfDay(new Date())));
                setOpen(false);
              }}
              className="text-xs text-amber-700 hover:text-amber-800 font-medium"
            >
              Hari ini
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
