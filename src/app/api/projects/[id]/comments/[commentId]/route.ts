import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string; commentId: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id, commentId } = await params;
  const comment = await prisma.comment.findUnique({ where: { id: commentId } });
  if (!comment || comment.projectId !== id) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (comment.userId !== session.user.id) {
    return NextResponse.json(
      { error: "Cuma pengirim yang bisa menghapus comment ini" },
      { status: 403 }
    );
  }

  await prisma.comment.deleteMany({ where: { id: commentId } });

  return NextResponse.json({ success: true });
}
