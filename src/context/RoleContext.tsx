import { createContext, useContext, useState, type ReactNode } from "react";

export type Role = "learner" | "trainer" | "admin";

interface RoleContextValue {
  role: Role;
  setRole: (role: Role) => void;
}

const RoleContext = createContext<RoleContextValue | undefined>(undefined);

/**
 * A session-only "view as" switch — NOT authentication. The whole app is a single
 * React tree with one real learner (Aaron Smith); flipping to "trainer" simply
 * shows the faculty portal over the same underlying live state.
 */
export function RoleProvider({ children }: { children: ReactNode }) {
  const [role, setRole] = useState<Role>("learner");

  return <RoleContext.Provider value={{ role, setRole }}>{children}</RoleContext.Provider>;
}

export function useRole() {
  const ctx = useContext(RoleContext);
  if (!ctx) throw new Error("useRole must be used within RoleProvider");
  return ctx;
}
