import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import type { Todo } from "@/generated/prisma/client";
import { TodoList } from "./TodoList";
import { SignOutButton } from "./SignOutButton";

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  const todos = await prisma.todo.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="flex-1 px-4 py-10">
      <div className="mx-auto max-w-lg space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold">To-Do List</h1>
            <p className="text-sm text-gray-500">
              Halo, {session.user.name ?? session.user.email}
            </p>
          </div>
          <SignOutButton />
        </div>

        <TodoList
          initialTodos={todos.map((todo: Todo) => ({
            id: todo.id,
            title: todo.title,
            done: todo.done,
          }))}
        />
      </div>
    </div>
  );
}
