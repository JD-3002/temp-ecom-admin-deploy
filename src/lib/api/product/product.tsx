import http from "@/lib/axios/http";
import { PRODUCT_URL } from "@/lib/constants";
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

export function useAddProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: ["add-product"],
    mutationFn: async (data) => {
      const response = await http.post(`${PRODUCT_URL}`, data);
      return response.data;
    },
    onSettled: async () => {
      return await queryClient.invalidateQueries({ queryKey: ["product"] });
    },
  });
}

export function useEditProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: ["edit-product"],
    mutationFn: async ({ id, data }: { id: string; data: unknown }) => {
      const response = await http.patch(`${PRODUCT_URL}/${id}`, data);
      return response.data;
    },
    onSettled: async () => {
      return await queryClient.invalidateQueries({ queryKey: ["product"] });
    },
  });
}

export function useGetProducts(params?: unknown) {
  return useQuery({
    queryKey: ["product"],
    queryFn: async () => {
      const response = await http.get(`${PRODUCT_URL}`, {
        params: params,
      });
      return response.data;
    },
    placeholderData: keepPreviousData,
  });
}

export function useGetProductbyId(id: any) {
  return useQuery({
    queryKey: ["productbyID"],
    queryFn: async () => {
      const response = await http.get(`${PRODUCT_URL}/${id}`);
      return response.data;
    },
    placeholderData: keepPreviousData,
  });
}

export function useDeleteProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["product-delete"],
    mutationFn: async ({ id }: { id: string }) => {
      const response = await http.delete(`${PRODUCT_URL}/${id}`);
      return response.data;
    },
    onSettled: async () => {
      return await queryClient.invalidateQueries({ queryKey: ["product"] });
    },
  });
}
