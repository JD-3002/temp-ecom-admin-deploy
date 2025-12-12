import http from "@/lib/axios/http";
import { WHOLESALE_ORDERS_URL } from "@/lib/constants";
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

export function useGetWholesaleOrders(params?: unknown) {
  return useQuery({
    queryKey: ["wholesale-orders"],
    queryFn: async () => {
      const response = await http.get(`${WHOLESALE_ORDERS_URL}`, {
        params,
      });
      return response.data;
    },
    placeholderData: keepPreviousData,
  });
}

export function useUpdateWholesaleOrderStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: ["update-wholesale-order-status"],
    mutationFn: async ({
      id,
      data,
    }: {
      id: string;
      data: { status: string; adminNotes?: string };
    }) => {
      const response = await http.patch(
        `${WHOLESALE_ORDERS_URL}/${id}/status`,
        data,
      );
      return response.data;
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["wholesale-orders"],
      });
    },
  });
}
