export const roles = ["OWNER", "ADMIN", "MEMBER"] as const;
export type Role = (typeof roles)[number];

export const roleLabels: Record<Role, string> = {
  OWNER: "Owner",
  ADMIN: "Admin",
  MEMBER: "Member",
};

export const roleDescriptions: Record<Role, string> = {
  OWNER: "Full workspace control, including billing and ownership transfer.",
  ADMIN: "Runs day-to-day operations and manages members below admin level.",
  MEMBER: "Works with calls and workspace data without administration access.",
};

export const permissions = {
  inviteMember: ["OWNER", "ADMIN"],
  removeMember: ["OWNER", "ADMIN"],
  changeMemberRole: ["OWNER"],
  manageAgents: ["OWNER", "ADMIN"],
  manageContacts: ["OWNER", "ADMIN"],
  placeCalls: ["OWNER", "ADMIN", "MEMBER"],
  viewCalls: ["OWNER", "ADMIN", "MEMBER"],
  manageKnowledge: ["OWNER", "ADMIN"],
  viewBilling: ["OWNER", "ADMIN"],
  manageBilling: ["OWNER"],
  manageWorkspace: ["OWNER"],
} as const satisfies Record<string, readonly Role[]>;

export type Permission = keyof typeof permissions;

export function can(role: Role, permission: Permission) {
  return (permissions[permission] as readonly Role[]).includes(role);
}

export function canRemoveMember(actor: Role, target: Role) {
  if (target === "OWNER") return false;
  return actor === "OWNER" || (actor === "ADMIN" && target === "MEMBER");
}
