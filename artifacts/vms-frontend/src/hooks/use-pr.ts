import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { mockPRs, mockPOs } from "../utils/mock-data";
import { PR, PRLineItem } from "../models";
import { PRStatus, POStatus, ApprovalTier } from "../constants";

// Simulate network delay
const delay = (ms: number) => new Promise((res) => setTimeout(res, ms));

export function usePRs() {
  return useQuery({
    queryKey: ["prs"],
    queryFn: async () => {
      await delay(400);
      return [...mockPRs];
    },
  });
}

export function usePR(id: string) {
  return useQuery({
    queryKey: ["prs", id],
    queryFn: async () => {
      await delay(300);
      const pr = mockPRs.find((p) => p.id === id);
      if (!pr) throw new Error("PR not found");
      return pr;
    },
  });
}

export function useApprovePR() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (id: string) => {
      await delay(600);
      const index = mockPRs.findIndex((p) => p.id === id);
      if (index === -1) throw new Error("PR not found");
      
      mockPRs[index].status = PRStatus.APPROVED;
      
      // Auto-generate a DRAFT PO when PR is approved
      mockPOs.push({
        id: `PO-${Date.now()}`,
        prId: mockPRs[index].id,
        vendorId: "v1", // Defaulting for demo
        vendorName: "TechSupplies Ltd",
        amount: mockPRs[index].lineItems.reduce((acc, item) => acc + ((item.modifiedQty || item.originalQty) * item.mrp), 0),
        status: POStatus.DRAFT,
        approvalTier: ApprovalTier.AUTO,
        warehouse: mockPRs[index].warehouse,
        createdDate: new Date().toISOString(),
        lineItems: mockPRs[index].lineItems.map(li => ({
          id: `pl-${Date.now()}-${Math.random()}`,
          skuCode: li.skuCode,
          quantity: li.modifiedQty || li.originalQty,
          unitCost: li.mrp,
          total: (li.modifiedQty || li.originalQty) * li.mrp
        })),
        chatHistory: []
      });

      return mockPRs[index];
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["prs"] });
      queryClient.invalidateQueries({ queryKey: ["pos"] });
    },
  });
}

export function useUpdatePRLineItem() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ prId, itemId, qty, comment }: { prId: string, itemId: string, qty: number, comment: string }) => {
      await delay(500);
      const prIndex = mockPRs.findIndex((p) => p.id === prId);
      if (prIndex === -1) throw new Error("PR not found");
      
      const itemIndex = mockPRs[prIndex].lineItems.findIndex(li => li.id === itemId);
      if (itemIndex === -1) throw new Error("Item not found");

      mockPRs[prIndex].lineItems[itemIndex].modifiedQty = qty;
      mockPRs[prIndex].lineItems[itemIndex].comment = comment;
      mockPRs[prIndex].status = PRStatus.MODIFIED;

      return mockPRs[prIndex];
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["prs"] });
      queryClient.invalidateQueries({ queryKey: ["prs", variables.prId] });
    },
  });
}
