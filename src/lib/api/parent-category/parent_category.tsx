import http from "@/lib/axios/http";
import { CATEGORY_URL, PARENT_CATEGORY_URL } from "@/lib/constants";
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

export function useGetParentCategories(params?: unknown) {
  return useQuery({
    queryKey: ["parent-category"],
    queryFn: async () => {
      const response = await http.get(`${PARENT_CATEGORY_URL}`, {
        params: params,
      });
      return response.data;
    },
    placeholderData: keepPreviousData,
  });
}

export function useDeleteCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["category-delete"],
    mutationFn: async ({ id }: { id: string }) => {
      const response = await http.delete(`${CATEGORY_URL}/${id}`);
      return response.data;
    },
    onSettled: async () => {
      return await queryClient.invalidateQueries({ queryKey: ["category"] });
    },
  });
}

export function useCreateParentCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["parent-category-create"],
    mutationFn: async (data: {
      name: string;
      description?: string;
      image?: string;
    }) => {
      const response = await http.post(`${PARENT_CATEGORY_URL}`, data);
      return response.data;
    },
    onSettled: async () => {
      return await queryClient.invalidateQueries({
        queryKey: ["parent-category"],
      });
    },
  });
}
