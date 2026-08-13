import { ProjectPermission } from "@/generated/prisma/client";

export type MembershipRecord = {
  id: string;
  projectId: string;
  userId: string;
  role: string;
  permission: ProjectPermission;
};

export class MembershipDomainError extends Error {
  constructor(
    readonly code: "FORBIDDEN" | "NOT_FOUND" | "CONFLICT",
    message: string,
  ) {
    super(message);
    this.name = "MembershipDomainError";
  }
}

export function assertCanAddMember(actor: MembershipRecord, permission: ProjectPermission) {
  if (actor.permission === ProjectPermission.EXECUTOR) {
    throw new MembershipDomainError("FORBIDDEN", "Executors cannot add team members.");
  }
  if (actor.permission === ProjectPermission.ADMIN && permission !== ProjectPermission.EXECUTOR) {
    throw new MembershipDomainError("FORBIDDEN", "Admins can only add Executors.");
  }
  if (permission === ProjectPermission.OWNER) {
    throw new MembershipDomainError("FORBIDDEN", "Transfer ownership after adding the member.");
  }
}

export function assertCanEditMember(
  actor: MembershipRecord,
  target: MembershipRecord,
  permission: ProjectPermission,
) {
  if (target.permission === ProjectPermission.OWNER) {
    throw new MembershipDomainError("FORBIDDEN", "Owner access can only change by transfer.");
  }
  if (permission === ProjectPermission.OWNER) {
    throw new MembershipDomainError("FORBIDDEN", "Use ownership transfer to assign Owner access.");
  }
  if (actor.permission === ProjectPermission.EXECUTOR) {
    throw new MembershipDomainError("FORBIDDEN", "Executors cannot edit team members.");
  }
  if (actor.permission === ProjectPermission.ADMIN) {
    if (
      target.permission !== ProjectPermission.EXECUTOR ||
      permission !== ProjectPermission.EXECUTOR
    ) {
      throw new MembershipDomainError("FORBIDDEN", "Admins can only edit Executors.");
    }
  }
}

export function assertCanRemoveMember(actor: MembershipRecord, target: MembershipRecord) {
  if (target.permission === ProjectPermission.OWNER) {
    throw new MembershipDomainError("FORBIDDEN", "Transfer ownership before removing the Owner.");
  }
  if (actor.permission === ProjectPermission.EXECUTOR) {
    throw new MembershipDomainError("FORBIDDEN", "Executors cannot remove team members.");
  }
  if (
    actor.permission === ProjectPermission.ADMIN &&
    target.permission !== ProjectPermission.EXECUTOR
  ) {
    throw new MembershipDomainError("FORBIDDEN", "Admins can only remove Executors.");
  }
}

export function assertCanTransferOwnership(actor: MembershipRecord, target: MembershipRecord) {
  if (actor.permission !== ProjectPermission.OWNER) {
    throw new MembershipDomainError("FORBIDDEN", "Only the Owner can transfer ownership.");
  }
  if (actor.userId === target.userId) {
    throw new MembershipDomainError("CONFLICT", "Choose another team member as the new Owner.");
  }
}

export async function transferOwnershipWithStore(
  store: {
    findOwner(projectId: string): Promise<MembershipRecord | null>;
    findMember(projectId: string, userId: string): Promise<MembershipRecord | null>;
    updatePermission(id: string, permission: ProjectPermission): Promise<unknown>;
  },
  actorUserId: string,
  projectId: string,
  targetUserId: string,
) {
  const owner = await store.findOwner(projectId);
  const target = await store.findMember(projectId, targetUserId);
  if (!owner || owner.userId !== actorUserId) {
    throw new MembershipDomainError("FORBIDDEN", "Only the current Owner can transfer ownership.");
  }
  if (!target)
    throw new MembershipDomainError("NOT_FOUND", "The new Owner must already be a member.");
  assertCanTransferOwnership(owner, target);
  await store.updatePermission(owner.id, ProjectPermission.ADMIN);
  await store.updatePermission(target.id, ProjectPermission.OWNER);
  return { previousOwnerId: owner.id, ownerId: target.id };
}
