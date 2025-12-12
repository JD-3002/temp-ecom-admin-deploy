import { keepPreviousData, useQuery } from "@tanstack/react-query";

import http from "@/lib/axios/http";
import { APP_USER_URL } from "@/lib/constants";

export function useGetAppUser(id: string) {
  return useQuery({
    queryKey: ["user"],
    queryFn: async () => {
      const response = await http.get(`${APP_USER_URL}/${id}`);
      return response.data;
    },
  });
}

export function useGetAppUsers(params?: unknown) {
  return useQuery({
    queryKey: ["users"],
    queryFn: async () => {
      const response = await http.get(`${APP_USER_URL}`, { params: params });
      return response.data;
    },
    placeholderData: keepPreviousData,
  });
}
