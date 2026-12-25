import type { UserRole } from "@/lib/types";

export const ROLE_LABELS: Record<UserRole, string> = {
  student: "Student / Player",
  facilitator: "Facilitator",
  institution: "Institution",
  super_admin: "Super Admin",
};

export const ROLE_HOME: Record<UserRole, string> = {
  student: "/dashboard",
  facilitator: "/facilitator",
  institution: "/institution",
  super_admin: "/admin",
};

export function canAccessRoute(role: UserRole, pathname: string): boolean {
  if (pathname.startsWith("/admin")) {
    return role === "super_admin";
  }
  if (pathname.startsWith("/institution")) {
    return role === "institution" || role === "super_admin";
  }
  if (pathname.startsWith("/facilitator")) {
    return role === "facilitator" || role === "super_admin";
  }
  // Shared student/learning routes are accessible to all signed-in roles (or facilitators previewing games)
  return true;
}

export function isStaffRole(role: UserRole): boolean {
  return role === "facilitator" || role === "institution" || role === "super_admin";
}
