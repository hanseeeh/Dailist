import { prisma } from "@/lib/prisma";

export async function isGroupMember(groupId: string, userId: string) {
  const membership = await prisma.groupMember.findUnique({
    where: { groupId_userId: { groupId, userId } },
  });
  return !!membership;
}

export async function getAccessibleProject(id: string, userId: string) {
  const project = await prisma.project.findUnique({ where: { id } });
  if (!project) return null;
  if (project.userId === userId) return project;
  if (project.groupId && (await isGroupMember(project.groupId, userId))) {
    return project;
  }
  return null;
}
