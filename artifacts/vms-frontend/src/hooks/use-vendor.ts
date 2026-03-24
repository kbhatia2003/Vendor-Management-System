import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { mockMappings } from "../utils/mock-data";
import { VendorMapping } from "../models";

const delay = (ms: number) => new Promise((res) => setTimeout(res, ms));

export function useVendorMappings() {
  return useQuery({
    queryKey: ["vendor-mappings"],
    queryFn: async () => {
      await delay(400);
      return [...mockMappings];
    },
  });
}

export function useCreateMapping() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (mapping: Omit<VendorMapping, "id">) => {
      await delay(600);
      const newMapping = { ...mapping, id: `m-${Date.now()}` };
      mockMappings.push(newMapping);
      return newMapping;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["vendor-mappings"] });
    },
  });
}

export function useToggleMapping() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (id: string) => {
      await delay(300);
      const index = mockMappings.findIndex((m) => m.id === id);
      if (index > -1) {
        mockMappings[index].isActive = !mockMappings[index].isActive;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["vendor-mappings"] });
    },
  });
}
