import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { CreateUserForm } from "./CreateUserForm";
import { UserManagementTable } from "./UserManagementTable";

export default async function AdminPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }
  if (session.user.role !== "ADMIN") {
    redirect("/dashboard");
  }

  const users = await prisma.user.findMany({
    select: { id: true, name: true, email: true, role: true, createdAt: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="min-h-screen bg-[#faf3ea]">
      <div className="mx-auto max-w-[60rem] px-4 py-10 space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold tracking-widest text-amber-700 uppercase">
              Admin
            </p>
            <h1 className="font-serif text-3xl text-stone-800">Kelola Akun</h1>
          </div>
          <a
            href="/dashboard"
            className="text-sm font-medium text-stone-500 hover:text-stone-800 underline"
          >
            Ke Dashboard
          </a>
        </div>

        <CreateUserForm />

        <UserManagementTable
          initialUsers={users.map(({ id, name, email, role }) => ({
            id,
            name,
            email,
            role,
          }))}
          currentUserId={session.user.id}
        />
      </div>
    </div>
  );
}
