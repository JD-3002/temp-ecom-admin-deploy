import http from "@/lib/axios/http";
import { BRANDS_URL } from "@/lib/constants";
import {
  keepPreviousData,
  useMutation,
  useQuery,
  UseMutationResult,
  useQueryClient,
} from "@tanstack/react-query";

export interface BrandPayload {
  name: string;
  description?: string;
}

export function useGetBrands(params?: unknown) {
  return useQuery({
    queryKey: ["brands"],
    queryFn: async () => {
      const response = await http.get(`${BRANDS_URL}`, {
        params: params,
      });
      return response.data;
    },
    placeholderData: keepPreviousData,
  });
}

export function useCreateBrand(): UseMutationResult<
  any,
  unknown,
  BrandPayload
> {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: ["create-brand"],
    mutationFn: async (payload: BrandPayload) => {
      const response = await http.post(`${BRANDS_URL}`, payload);
      return response.data;
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["brands"] });
    },
  });
}

export function useDeleteBrand() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["brand-delete"],
    mutationFn: async ({ id }: { id: string }) => {
      const response = await http.delete(`${BRANDS_URL}/${id}`);
      return response.data;
    },
    onSettled: async () => {
      return await queryClient.invalidateQueries({ queryKey: ["brands"] });
    },
  });
}

export function useUpdateBrand(): UseMutationResult<
  any,
  unknown,
  { id: string; data: BrandPayload }
> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["update-brand"],
    mutationFn: async ({ id, data }) => {
      const response = await http.put(`${BRANDS_URL}/${id}`, data);
      return response.data;
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["brands"] });
    },
  });
}
