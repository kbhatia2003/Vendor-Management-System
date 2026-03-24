import React, { createContext, useContext, useState } from "react";
import { Role } from "../constants";

export interface MockUser {
  id: string;
  name: string;
  role: Role;
  phone: string;
  title: string;
  initials: string;
  avatarColor: string;
}

export const MOCK_USERS: MockUser[] = [
  { id: "u1", name: "Arjun Mehta",   role: Role.SUPER_ADMIN,  phone: "9000000001", title: "Super Admin",     initials: "AM", avatarColor: "bg-purple-600" },
  { id: "u2", name: "Priya Sharma",  role: Role.SCM,          phone: "9000000002", title: "Sourcing Manager", initials: "PS", avatarColor: "bg-indigo-600" },
  { id: "u3", name: "Rajan Patel",   role: Role.APPROVER_L1,  phone: "9000000003", title: "Approver (L1)",   initials: "RP", avatarColor: "bg-cyan-600"   },
  { id: "u4", name: "Mukesh Joshi",  role: Role.VENDOR,       phone: "9000000004", title: "Vendor Partner",  initials: "MJ", avatarColor: "bg-amber-600"  },
  { id: "u5", name: "Sneha Gupta",   role: Role.VIEWER,       phone: "9000000005", title: "Audit Viewer",    initials: "SG", avatarColor: "bg-rose-600"   },
];

interface RoleContextType {
  currentRole: Role;
  currentUser: MockUser | null;
  setRole: (role: Role) => void;
  setCurrentUser: (user: MockUser) => void;
  isVendor: boolean;
  isSCM: boolean;
  isApprover: boolean;
  isSuperAdmin: boolean;
  isViewer: boolean;
}

const RoleContext = createContext<RoleContextType | undefined>(undefined);

export function RoleProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<MockUser | null>(MOCK_USERS[1]); // default SCM
  const [currentRole, setRole] = useState<Role>(Role.SCM);

  const handleSetUser = (user: MockUser) => {
    setCurrentUser(user);
    setRole(user.role);
  };

  const isVendor     = currentRole === Role.VENDOR;
  const isSCM        = currentRole === Role.SCM || currentRole === Role.SUPER_ADMIN;
  const isApprover   = [Role.APPROVER_L1, Role.APPROVER_L2, Role.APPROVER_L3, Role.SUPER_ADMIN].includes(currentRole);
  const isSuperAdmin = currentRole === Role.SUPER_ADMIN;
  const isViewer     = currentRole === Role.VIEWER;

  return (
    <RoleContext.Provider value={{ currentRole, currentUser, setRole, setCurrentUser: handleSetUser, isVendor, isSCM, isApprover, isSuperAdmin, isViewer }}>
      {children}
    </RoleContext.Provider>
  );
}

export function useRole() {
  const context = useContext(RoleContext);
  if (!context) throw new Error("useRole must be used within RoleProvider");
  return context;
}
