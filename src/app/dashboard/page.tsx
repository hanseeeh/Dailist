import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { WeeklyBoard } from "./WeeklyBoard";
import { ProjectsBoard } from "./ProjectsBoard";
import { ProfileMenu } from "./ProfileMenu";

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-[#faf3ea]">
      <div className="mx-auto max-w-7xl px-4 py-8 space-y-6">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="font-serif text-3xl sm:text-4xl text-amber-700">
              Dailist
            </h1>
            <p className="text-sm text-stone-500 mt-1">
              Halo, {session.user.name ?? session.user.email}
            </p>
          </div>
          <ProfileMenu
            name={session.user.name}
            email={session.user.email}
            isAdmin={session.user.role === "ADMIN"}
          />
        </div>

        <ProjectsBoard currentUserId={session.user.id} />

        <WeeklyBoard />
      </div>
    </div>
  );
}
