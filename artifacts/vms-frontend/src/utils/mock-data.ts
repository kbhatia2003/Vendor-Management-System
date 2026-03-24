import { PR, PO, VendorMapping, Notification, SKU, Vendor } from "../models";
import { PRStatus, POStatus, ApprovalTier, Role } from "../constants";

export const mockUsers = [
  { id: "u1", name: "Arjun Mehta",  role: Role.SUPER_ADMIN },
  { id: "u2", name: "Priya Sharma", role: Role.SCM },
  { id: "u3", name: "Rajan Patel",  role: Role.APPROVER_L1 },
  { id: "u4", name: "Mukesh Joshi", role: Role.VENDOR, vendorId: "v1" },
  { id: "u5", name: "Sneha Gupta",  role: Role.VIEWER },
];

export const mockSKUs: SKU[] = [
  { id: "sku1", code: "LAP-001",  name: "Dell Latitude 5420", category: "Electronics" },
  { id: "sku2", code: "MON-002",  name: "LG 27 inch 4K",      category: "Electronics" },
  { id: "sku3", code: "DESK-01",  name: "Standing Desk",       category: "Furniture"   },
  { id: "sku4", code: "CHAIR-05", name: "Ergo Chair Pro",      category: "Furniture"   },
];

export const mockVendors: Vendor[] = [
  { id: "v1", name: "TechSupplies Ltd",    rating: 4.8 },
  { id: "v2", name: "Agro Corp",           rating: 4.2 },
  { id: "v3", name: "Metro Distributors",  rating: 4.5 },
];

export let mockPRs: PR[] = [
  {
    id: "PR-2024-001",
    warehouse: "WH-001 (Mumbai)",
    status: PRStatus.PENDING,
    createdDate: new Date(Date.now() - 86400000).toISOString(),
    lineItems: [
      { id: "li1", skuCode: "LAP-001", originalQty: 10, mrp: 1200, partId: "P-101" },
      { id: "li2", skuCode: "MON-002", originalQty: 20, mrp: 300,  partId: "P-102" },
    ],
  },
  {
    id: "PR-2024-002",
    warehouse: "WH-002 (Delhi)",
    status: PRStatus.MODIFIED,
    createdDate: new Date(Date.now() - 172800000).toISOString(),
    lineItems: [
      { id: "li3", skuCode: "DESK-01", originalQty: 50, modifiedQty: 30, mrp: 250, partId: "P-201", comment: "Budget constraints" },
    ],
  },
  {
    id: "PR-2024-003",
    warehouse: "WH-003 (Bangalore)",
    status: PRStatus.APPROVED,
    createdDate: new Date(Date.now() - 259200000).toISOString(),
    lineItems: [
      { id: "li4", skuCode: "CHAIR-05", originalQty: 100, mrp: 150, partId: "P-301" },
    ],
  }
];

/**
 * CORRECT APPROVAL FLOW:
 * DRAFT → UNDER_INTERNAL_APPROVAL (L1/L2/L3 rounds) → APPROVED (internally)
 * → SENT_TO_VENDOR → VENDOR_ACCEPTED / VENDOR_REJECTED / TWEAKED → CLOSED
 *
 * Vendor ONLY sees POs at SENT_TO_VENDOR or later vendor statuses.
 */
export let mockPOs: PO[] = [
  {
    // PO going through internal L1 approval — NOT visible to vendor yet
    id: "PO-2024-1001",
    prId: "PR-2024-001",
    vendorId: "v1",
    vendorName: "TechSupplies Ltd",
    amount: 18000,
    status: POStatus.UNDER_INTERNAL_APPROVAL,
    approvalTier: ApprovalTier.L1_L2,
    warehouse: "WH-001 (Mumbai)",
    createdDate: new Date(Date.now() - 43200000).toISOString(),
    currentApprovalLevel: "L1",
    lineItems: [
      { id: "pl1", skuCode: "LAP-001", quantity: 10, unitCost: 1100, total: 11000 },
      { id: "pl2", skuCode: "MON-002", quantity: 20, unitCost: 250,  total: 5000  },
    ],
    chatHistory: [
      { id: "c1", senderId: "u2", senderName: "Priya (SCM)", role: Role.SCM,
        content: "Submitted for L1 approval. Please review quantities.", timestamp: new Date(Date.now() - 3600000).toISOString() }
    ]
  },
  {
    // PO internally approved, now sent to vendor — vendor CAN see & act on this
    id: "PO-2024-1002",
    prId: "PR-2024-002",
    vendorId: "v1",
    vendorName: "TechSupplies Ltd",
    amount: 7500,
    status: POStatus.SENT_TO_VENDOR,
    approvalTier: ApprovalTier.L1,
    warehouse: "WH-002 (Delhi)",
    createdDate: new Date(Date.now() - 86400000).toISOString(),
    currentApprovalLevel: null,
    lineItems: [
      { id: "pl3", skuCode: "DESK-01", quantity: 30, unitCost: 250, total: 7500 },
    ],
    chatHistory: [
      { id: "c2", senderId: "u2", senderName: "Priya (SCM)", role: Role.SCM,
        content: "Hi Mukesh, PO approved internally. Please review and confirm.", timestamp: new Date(Date.now() - 7200000).toISOString() }
    ]
  },
  {
    // High-value PO under L1_L2_L3 approval — not visible to vendor
    id: "PO-2024-1003",
    prId: "PR-2024-003",
    vendorId: "v3",
    vendorName: "Metro Distributors",
    amount: 45000,
    status: POStatus.UNDER_INTERNAL_APPROVAL,
    approvalTier: ApprovalTier.L1_L2_L3,
    warehouse: "WH-001 (Mumbai)",
    createdDate: new Date(Date.now() - 172800000).toISOString(),
    currentApprovalLevel: "L1",
    lineItems: [
      { id: "pl4", skuCode: "LAP-001", quantity: 40, unitCost: 1125, total: 45000 },
    ],
    chatHistory: []
  },
  {
    // PO vendor tweaked — visible to vendor and SCM
    id: "PO-2024-1004",
    prId: "PR-2024-003",
    vendorId: "v1",
    vendorName: "TechSupplies Ltd",
    amount: 12000,
    status: POStatus.TWEAKED,
    approvalTier: ApprovalTier.AUTO,
    warehouse: "WH-003 (Bangalore)",
    createdDate: new Date(Date.now() - 259200000).toISOString(),
    currentApprovalLevel: null,
    lineItems: [
      { id: "pl5", skuCode: "CHAIR-05", quantity: 80, unitCost: 150, total: 12000 },
    ],
    chatHistory: [
      { id: "c3", senderId: "u4", senderName: "Mukesh (Vendor)", role: Role.VENDOR,
        content: "Due to supply shortage, I can only fulfil 80 units at the same price. Please approve the updated qty.", timestamp: new Date(Date.now() - 86400000).toISOString() }
    ]
  },
  {
    // Completed PO — visible to all
    id: "PO-2024-1005",
    prId: "PR-2024-001",
    vendorId: "v1",
    vendorName: "TechSupplies Ltd",
    amount: 9000,
    status: POStatus.CLOSED,
    approvalTier: ApprovalTier.AUTO,
    warehouse: "WH-001 (Mumbai)",
    createdDate: new Date(Date.now() - 432000000).toISOString(),
    currentApprovalLevel: null,
    lineItems: [
      { id: "pl6", skuCode: "MON-002", quantity: 30, unitCost: 300, total: 9000 },
    ],
    chatHistory: [
      { id: "c4", senderId: "u2", senderName: "Priya (SCM)", role: Role.SCM,
        content: "PO fulfilled and closed. Thank you!", timestamp: new Date(Date.now() - 345600000).toISOString() }
    ]
  },
];

export let mockMappings: VendorMapping[] = [
  { id: "m1", skuCode: "LAP-001",  warehouse: "WH-001", vendorName: "TechSupplies Ltd",   priority: 1, unitCost: 1100, isActive: true  },
  { id: "m2", skuCode: "LAP-001",  warehouse: "WH-001", vendorName: "Metro Distributors", priority: 2, unitCost: 1150, isActive: true  },
  { id: "m3", skuCode: "DESK-01",  warehouse: "WH-002", vendorName: "Agro Corp",           priority: 1, unitCost: 240,  isActive: false },
];

export let mockNotifications: Notification[] = [
  { id: "n1", type: "NEW_PO",           message: "PO-2024-1002 has been sent to vendor TechSupplies Ltd",         timestamp: new Date(Date.now() - 3600000).toISOString(),   read: false },
  { id: "n2", type: "TWEAK_SUGGESTION", message: "Vendor Mukesh Joshi suggested tweaks on PO-2024-1004",          timestamp: new Date(Date.now() - 86400000).toISOString(),  read: false },
  { id: "n3", type: "ESCALATION",       message: "PO-2024-1003 approval pending for over 24 hrs — escalating",   timestamp: new Date(Date.now() - 172800000).toISOString(), read: true  },
  { id: "n4", type: "NEW_PO",           message: "PO-2024-1001 submitted to approver Rajan Patel (L1)",          timestamp: new Date(Date.now() - 7200000).toISOString(),   read: true  },
];
