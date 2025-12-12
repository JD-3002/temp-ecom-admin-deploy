import http from "@/lib/axios/http";
import { ORDERS_ADMIN_URL, ORDERS_URL } from "@/lib/constants";
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

type OrdersQueryParams =
  | Record<string, string | string[] | number | boolean>
  | URLSearchParams
  | undefined;

export function useGetOrders(params?: OrdersQueryParams) {
  return useQuery({
    queryKey: ["orders", params ?? {}],
    queryFn: async () => {
      const response = await http.get(`${ORDERS_ADMIN_URL}`, {
        params,
      });
      return response.data.orders;
    },
    placeholderData: keepPreviousData,
  });
}

export function useEditOrderStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: ["edit-order-status"],
    mutationFn: async ({
      orderId,
      data,
      params,
    }: {
      orderId: string;
      data: unknown;
      params?: URLSearchParams | Record<string, any>;
    }) => {
      const response = await http.put(`${ORDERS_URL}/${orderId}/status`, data, {
        params,
      });
      return response.data;
    },
    onSettled: async () => {
      return await queryClient.invalidateQueries({
        queryKey: ["order_status"],
      });
    },
  });
}
