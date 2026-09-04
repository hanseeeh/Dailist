import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string; userId: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id, userId } = await params;
  const group = await prisma.group.findUnique({ where: { id } });
  if (!group) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const isSelf = userId === session.user.id;
  const isOwner = group.ownerId === session.user.id;
  if (!isSelf && !isOwner) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }
  if (userId === group.ownerId) {
    return NextResponse.json(
      { error: "Pemilik grup tidak bisa dikeluarkan. Hapus grup untuk membubarkannya." },
      { status: 400 }
    );
  }

  await prisma.groupMember.deleteMany({ where: { groupId: id, userId } });

  return NextResponse.json({ success: true });
}
