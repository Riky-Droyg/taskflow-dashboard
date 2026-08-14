import type { ProjectPermission } from "@/generated/prisma/client";
import type { ServerProjectMember, SharedMember } from "@/types/server-team";

function initials(name: string) {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "?"
  );
}

export function toServerProjectMember(membership: {
  id: string;
  role: string;
  permission: ProjectPermission;
  user: {
    id: string;
    name: string;
    email: string;
    image: string | null;
    jobTitle: string | null;
  };
}): ServerProjectMember {
  return {
    membershipId: membership.id,
    id: membership.user.id,
    name: membership.user.name,
    email: membership.user.email,
    image: membership.user.image,
    jobTitle: membership.user.jobTitle ?? "",
    role: membership.role,
    permission: membership.permission.toLowerCase() as ServerProjectMember["permission"],
    initials: initials(membership.user.name),
  };
}

export function toSharedMember(user: {
  id: string;
  name: string;
  email: string;
  image: string | null;
  jobTitle: string | null;
  memberships: Array<{ project: { id: string; name: string } }>;
}): SharedMember {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    image: user.image,
    jobTitle: user.jobTitle ?? "",
    initials: initials(user.name),
    sharedProjects: user.memberships.map(({ project }) => project),
  };
}
