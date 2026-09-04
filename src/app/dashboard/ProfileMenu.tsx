'use client';

import { useEffect, useRef, useState } from "react";
import { signOut } from "next-auth/react";
import { EditProfileModal } from "./EditProfileModal";

export function ProfileMenu({
  name,
  email,
  isAdmin,
}: {
  name: string | null | undefined;
  email: string | null | undefined;
  isAdmin: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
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

  const initial = (name?.trim()?.[0] ?? email?.trim()?.[0] ?? "?").toUpperCase();

  return (
    <div className="relative" ref={containerRef}>
      <button
        onClick={() => setOpen((v) => !v)}
        className="h-9 w-9 rounded-full bg-amber-700 text-white text-sm font-semibold flex items-center justify-center hover:bg-amber-800 transition"
        aria-label="Menu profil"
        aria-expanded={open}
      >
        {initial}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-44 rounded-lg border border-stone-200 bg-white shadow-lg py-1 z-10">
          <button
            type="button"
            onClick={() => {
              setProfileOpen(true);
              setOpen(false);
            }}
            className="block w-full text-left px-3 py-2 text-sm text-stone-600 hover:bg-stone-50"
          >
            Edit Profile
          </button>
          {isAdmin && (
            <a
              href="/admin"
              className="block px-3 py-2 text-sm text-stone-600 hover:bg-stone-50"
            >
              Kelola Akun
            </a>
          )}
          <button
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="block w-full text-left px-3 py-2 text-sm text-rose-600 hover:bg-rose-50"
          >
            Logout
          </button>
        </div>
      )}

      {profileOpen && (
        <EditProfileModal
          name={name ?? ""}
          email={email ?? ""}
          onClose={() => setProfileOpen(false)}
        />
      )}
    </div>
  );
}
