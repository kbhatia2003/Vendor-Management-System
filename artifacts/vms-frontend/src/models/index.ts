import { Role, PRStatus, POStatus, ApprovalTier } from "../constants";

export interface User {
  id: string;
  name: string;
  role: Role;
  vendorId?: string; // If role is VENDOR
}

export interface SKU {
  id: string;
  code: string;
  name: string;
  category: string;
}

export interface Vendor {
  id: string;
  name: string;
  rating: number;
}

export interface PRLineItem {
  id: string;
  skuCode: string;
  originalQty: number;
  modifiedQty?: number;
  mrp: number;
  partId: string;
  comment?: string;
}

export interface PR {
  id: string;
  warehouse: string;
  status: PRStatus;
  createdDate: string;
  lineItems: PRLineItem[];
}

export interface POLineItem {
  id: string;
  skuCode: string;
  quantity: number;
  unitCost: number;
  total: number;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  role: Role;
  content: string;
  timestamp: string;
}

export interface PO {
  id: string;
  prId: string;
  vendorId: string;
  vendorName: string;
  amount: number;
  status: POStatus;
  approvalTier: ApprovalTier;
  warehouse: string;
  createdDate: string;
  lineItems: POLineItem[];
  chatHistory: ChatMessage[];
  currentApprovalLevel?: "L1" | "L2" | "L3";
}

export interface VendorMapping {
  id: string;
  skuCode: string;
  warehouse: string;
  vendorName: string;
  priority: number;
  unitCost: number;
  isActive: boolean;
}

export interface Notification {
  id: string;
  type: "NEW_PO" | "REJECTION" | "ESCALATION" | "TWEAK_SUGGESTION";
  message: string;
  timestamp: string;
  read: boolean;
}
