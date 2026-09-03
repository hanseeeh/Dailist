import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const createTodoSchema = z.object({
  title: z.string().min(1).max(200),
  date: z.coerce.date(),
  priority: z.enum(["LOW", "MEDIUM", "HIGH"]).default("MEDIUM"),
});

export async function GET(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const start = searchParams.get("start");
  const end = searchParams.get("end");

  const todos = await prisma.todo.findMany({
    where: {
      userId: session.user.id,
      ...(start && end
        ? { date: { gte: new Date(start), lte: new Date(end) } }
        : {}),
    },
    orderBy: { date: "asc" },
  });

  return NextResponse.json(todos);
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const parsed = createTodoSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }

  const todo = await prisma.todo.create({
    data: {
      title: parsed.data.title,
      date: parsed.data.date,
      priority: parsed.data.priority,
      userId: session.user.id,
    },
  });

  return NextResponse.json(todo, { status: 201 });
}
