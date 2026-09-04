'use client';

import { useEffect, useRef, useState } from "react";

type Priority = "LOW" | "MEDIUM" | "HIGH";

const PRIORITIES: Priority[] = ["LOW", "MEDIUM", "HIGH"];

const PRIORITY_TEXT: Record<Priority, string> = {
  LOW: "text-sky-700",
  MEDIUM: "text-amber-700",
  HIGH: "text-rose-700",
};

const PRIORITY_DOT: Record<Priority, string> = {
  LOW: "bg-sky-500",
  MEDIUM: "bg-amber-500",
  HIGH: "bg-rose-500",
};

export function PriorityPicker({
  value,
  onChange,
  placeholder = "Pilih priority",
  align = "left",
  className = "text-sm",
  colored = true,
}: {
  value: Priority | "";
  onChange: (value: Priority) => void;
  placeholder?: string;
  align?: "left" | "right";
  className?: string;
  colored?: boolean;
}) {
  const [open, setOpen] = useState(false);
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

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={`font-medium hover:opacity-80 transition ${className} ${
          !value
            ? "text-stone-400"
            : colored
            ? PRIORITY_TEXT[value]
            : "text-stone-600"
        }`}
      >
        {value || placeholder}
      </button>

      {open && (
        <div
          className={`absolute z-20 mt-2 w-36 rounded-xl border border-stone-200 bg-white shadow-lg py-1 ${
            align === "right" ? "right-0" : "left-0"
          }`}
        >
          {PRIORITIES.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => {
                onChange(p);
                setOpen(false);
              }}
              className={`w-full flex items-center gap-2 px-3 py-1.5 text-sm hover:bg-stone-50 ${
                value === p ? "font-semibold text-stone-800" : "text-stone-600"
              }`}
            >
              <span className={`h-2 w-2 rounded-full shrink-0 ${PRIORITY_DOT[p]}`} />
              {p}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
