import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { isGroupMember } from "@/lib/access";

const createProjectSchema = z.object({
  title: z.string().min(1).max(200),
  status: z
    .enum(["TODO", "IN_PROGRESS", "PENDING", "COMPLETED"])
    .default("TODO"),
  priority: z.enum(["LOW", "MEDIUM", "HIGH"]).default("MEDIUM"),
  assignee: z.string().max(100).optional(),
  description: z.string().max(1000).optional(),
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().optional(),
  progress: z.number().int().min(0).max(100).default(0),
  groupId: z.string().optional(),
});

export async function GET(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const groupId = searchParams.get("groupId");

  if (groupId) {
    if (!(await isGroupMember(groupId, session.user.id))) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }
    const projects = await prisma.project.findMany({
      where: { groupId },
      orderBy: { order: "asc" },
    });
    return NextResponse.json(projects);
  }

  const projects = await prisma.project.findMany({
    where: { userId: session.user.id, groupId: null },
    orderBy: { order: "asc" },
  });

  return NextResponse.json(projects);
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const parsed = createProjectSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }

  const { groupId, ...data } = parsed.data;

  if (groupId && !(await isGroupMember(groupId, session.user.id))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const last = await prisma.project.findFirst({
    where: groupId
      ? { groupId, status: parsed.data.status }
      : { userId: session.user.id, groupId: null, status: parsed.data.status },
    orderBy: { order: "desc" },
  });

  const project = await prisma.project.create({
    data: {
      ...data,
      groupId: groupId ?? null,
      order: (last?.order ?? -1) + 1,
      userId: session.user.id,
    },
  });

  return NextResponse.json(project, { status: 201 });
}
