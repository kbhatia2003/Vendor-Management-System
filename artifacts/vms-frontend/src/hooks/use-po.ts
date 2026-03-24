import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { mockPOs } from "../utils/mock-data";
import { PO } from "../models";
import { POStatus, Role } from "../constants";

const delay = (ms: number) => new Promise((res) => setTimeout(res, ms));

export function usePOs() {
  return useQuery({
    queryKey: ["pos"],
    queryFn: async () => {
      await delay(400);
      return [...mockPOs];
    },
  });
}

export function usePO(id: string) {
  return useQuery({
    queryKey: ["pos", id],
    queryFn: async () => {
      await delay(300);
      const po = mockPOs.find((p) => p.id === id);
      if (!po) throw new Error("PO not found");
      return po;
    },
  });
}

export function useUpdatePOStatus() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, status }: { id: string, status: POStatus }) => {
      await delay(600);
      const index = mockPOs.findIndex((p) => p.id === id);
      if (index === -1) throw new Error("PO not found");
      
      mockPOs[index].status = status;
      return mockPOs[index];
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["pos"] });
      queryClient.invalidateQueries({ queryKey: ["pos", variables.id] });
    },
  });
}

export function useAddPOChatMessage() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, content, senderName, role }: { id: string, content: string, senderName: string, role: Role }) => {
      await delay(300);
      const index = mockPOs.findIndex((p) => p.id === id);
      if (index === -1) throw new Error("PO not found");
      
      mockPOs[index].chatHistory.push({
        id: `chat-${Date.now()}`,
        senderId: "current-user",
        senderName,
        role,
        content,
        timestamp: new Date().toISOString()
      });
      return mockPOs[index];
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["pos", variables.id] });
    },
  });
}
