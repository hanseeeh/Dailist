import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { WeeklyBoard } from "./WeeklyBoard";
import { SignOutButton } from "./SignOutButton";

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-[#faf3ea]">
      <div className="mx-auto max-w-6xl px-4 py-8 space-y-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-semibold tracking-widest text-amber-700 uppercase">
              Dailist
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl text-stone-800 mt-1">
              Weekly To-Do List
            </h1>
            <p className="text-sm text-stone-500 mt-1">
              Halo, {session.user.name ?? session.user.email}
            </p>
          </div>
          <div className="flex items-center gap-4">
            {session.user.role === "ADMIN" && (
              <a
                href="/admin"
                className="text-sm font-medium text-stone-500 hover:text-stone-800 underline"
              >
                Kelola Akun
              </a>
            )}
            <SignOutButton />
          </div>
        </div>

        <WeeklyBoard />
      </div>
    </div>
  );
}
