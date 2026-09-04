import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { isGroupMember } from "@/lib/access";

const inviteSchema = z.object({
  email: z.string().email(),
});

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const group = await prisma.group.findUnique({ where: { id } });
  if (!group) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  if (!(await isGroupMember(id, session.user.id))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const body = await request.json();
  const parsed = inviteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }

  const invitedUser = await prisma.user.findUnique({
    where: { email: parsed.data.email },
  });
  if (!invitedUser) {
    return NextResponse.json(
      { error: "Akun dengan email tersebut belum terdaftar" },
      { status: 404 }
    );
  }

  const existingMembership = await prisma.groupMember.findUnique({
    where: { groupId_userId: { groupId: id, userId: invitedUser.id } },
  });
  if (existingMembership) {
    return NextResponse.json(
      { error: "Akun tersebut sudah jadi anggota grup" },
      { status: 409 }
    );
  }

  const member = await prisma.groupMember.create({
    data: { groupId: id, userId: invitedUser.id },
    include: { user: { select: { name: true, email: true } } },
  });

  return NextResponse.json(member, { status: 201 });
}
