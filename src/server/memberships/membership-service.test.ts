import { describe, expect, it, vi } from "vitest";
import { ProjectPermission } from "@/generated/prisma/client";
import {
  assertCanAddMember,
  assertCanEditMember,
  assertCanRemoveMember,
  MembershipDomainError,
  transferOwnershipWithStore,
  type MembershipRecord,
} from "./membership-service";

const membership = (
  permission: ProjectPermission,
  userId = permission.toLowerCase(),
): MembershipRecord => ({ id: `m_${userId}`, projectId: "p1", userId, role: "Member", permission });

describe("project membership rules", () => {
  it("allows Owner to add Admin or Executor, but not another Owner", () => {
    expect(() =>
      assertCanAddMember(membership(ProjectPermission.OWNER), ProjectPermission.ADMIN),
    ).not.toThrow();
    expect(() =>
      assertCanAddMember(membership(ProjectPermission.OWNER), ProjectPermission.OWNER),
    ).toThrow(MembershipDomainError);
  });
  it("allows Admin to add only Executor", () => {
    expect(() =>
      assertCanAddMember(membership(ProjectPermission.ADMIN), ProjectPermission.EXECUTOR),
    ).not.toThrow();
    expect(() =>
      assertCanAddMember(membership(ProjectPermission.ADMIN), ProjectPermission.ADMIN),
    ).toThrow("Admins can only add Executors");
  });
  it("prevents Executor mutations", () => {
    const actor = membership(ProjectPermission.EXECUTOR, "actor");
    const target = membership(ProjectPermission.EXECUTOR, "target");
    expect(() => assertCanAddMember(actor, ProjectPermission.EXECUTOR)).toThrow();
    expect(() => assertCanEditMember(actor, target, ProjectPermission.EXECUTOR)).toThrow();
    expect(() => assertCanRemoveMember(actor, target)).toThrow();
  });
  it("does not edit, downgrade or remove Owner normally", () => {
    const owner = membership(ProjectPermission.OWNER, "owner");
    expect(() => assertCanEditMember(owner, owner, ProjectPermission.ADMIN)).toThrow(
      "only change by transfer",
    );
    expect(() => assertCanRemoveMember(owner, owner)).toThrow("Transfer ownership");
  });
  it("prevents Admin from editing Admin or Owner", () => {
    const admin = membership(ProjectPermission.ADMIN, "actor");
    expect(() =>
      assertCanEditMember(
        admin,
        membership(ProjectPermission.ADMIN, "target"),
        ProjectPermission.EXECUTOR,
      ),
    ).toThrow();
    expect(() =>
      assertCanRemoveMember(admin, membership(ProjectPermission.OWNER, "owner")),
    ).toThrow();
  });
});

describe("ownership transfer", () => {
  it("updates exactly current and target memberships", async () => {
    const owner = membership(ProjectPermission.OWNER, "owner");
    const target = membership(ProjectPermission.EXECUTOR, "target");
    const updatePermission = vi.fn(async () => undefined);
    await transferOwnershipWithStore(
      { findOwner: async () => owner, findMember: async () => target, updatePermission },
      owner.userId,
      owner.projectId,
      target.userId,
    );
    expect(updatePermission).toHaveBeenCalledTimes(2);
    expect(updatePermission).toHaveBeenNthCalledWith(1, owner.id, ProjectPermission.ADMIN);
    expect(updatePermission).toHaveBeenNthCalledWith(2, target.id, ProjectPermission.OWNER);
  });
  it("rejects self-transfer, missing target and non-owner actor", async () => {
    const owner = membership(ProjectPermission.OWNER, "owner");
    const updatePermission = vi.fn(async () => undefined);
    await expect(
      transferOwnershipWithStore(
        { findOwner: async () => owner, findMember: async () => owner, updatePermission },
        owner.userId,
        "p1",
        owner.userId,
      ),
    ).rejects.toMatchObject({ code: "CONFLICT" });
    await expect(
      transferOwnershipWithStore(
        { findOwner: async () => owner, findMember: async () => null, updatePermission },
        owner.userId,
        "p1",
        "missing",
      ),
    ).rejects.toMatchObject({ code: "NOT_FOUND" });
    await expect(
      transferOwnershipWithStore(
        {
          findOwner: async () => owner,
          findMember: async () => membership(ProjectPermission.EXECUTOR, "target"),
          updatePermission,
        },
        "not-owner",
        "p1",
        "target",
      ),
    ).rejects.toMatchObject({ code: "FORBIDDEN" });
    expect(updatePermission).not.toHaveBeenCalled();
  });
});
