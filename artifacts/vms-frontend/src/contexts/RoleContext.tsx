import React, { createContext, useContext, useState } from "react";
import { Role } from "../constants";

interface RoleContextType {
  currentRole: Role;
  setRole: (role: Role) => void;
  isVendor: boolean;
  isSCM: boolean;
  isApprover: boolean;
}

const RoleContext = createContext<RoleContextType | undefined>(undefined);

export function RoleProvider({ children }: { children: React.ReactNode }) {
  // Hardcoded for demo, defaults to SCM
  const [currentRole, setRole] = useState<Role>(Role.SCM);

  const isVendor = currentRole === Role.VENDOR;
  const isSCM = currentRole === Role.SCM || currentRole === Role.SUPER_ADMIN;
  const isApprover = currentRole === Role.APPROVER_L1 || currentRole === Role.APPROVER_L2 || currentRole === Role.APPROVER_L3 || currentRole === Role.SUPER_ADMIN;

  return (
    <RoleContext.Provider value={{ currentRole, setRole, isVendor, isSCM, isApprover }}>
      {children}
    </RoleContext.Provider>
  );
}

export function useRole() {
  const context = useContext(RoleContext);
  if (!context) throw new Error("useRole must be used within RoleProvider");
  return context;
}
