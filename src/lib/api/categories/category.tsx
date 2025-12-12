import http from "@/lib/axios/http";
import { CATEGORY_URL } from "@/lib/constants";
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

export function useGetCategories(
  params?: Record<string, string | string[] | number | boolean>,
) {
  return useQuery({
    queryKey: ["category", params],
    queryFn: async () => {
      const response = await http.get(`${CATEGORY_URL}`, {
        params: params,
      });
      return response.data;
    },
    placeholderData: keepPreviousData,
  });
}

export function useAddCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: ["add-category"],
    mutationFn: async (data) => {
      const response = await http.post(`${CATEGORY_URL}`, data);
      return response.data;
    },
    onSettled: async () => {
      return await queryClient.invalidateQueries({ queryKey: ["category"] });
    },
  });
}

export function useGetCategorybyId(id: any) {
  return useQuery({
    queryKey: ["category-by-id"],
    queryFn: async () => {
      const response = await http.get(`${CATEGORY_URL}/${id}`);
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
