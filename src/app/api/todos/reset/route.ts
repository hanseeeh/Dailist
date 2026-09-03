import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const resetSchema = z.object({
  start: z.coerce.date(),
  end: z.coerce.date(),
});

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const parsed = resetSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }

  await prisma.todo.updateMany({
    where: {
      userId: session.user.id,
      date: { gte: parsed.data.start, lte: parsed.data.end },
    },
    data: { done: false },
  });

  return NextResponse.json({ success: true });
}
