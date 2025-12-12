import {
  useMutation,
  useQuery,
  useQueryClient,
  keepPreviousData,
} from "@tanstack/react-query";

import http from "@/lib/axios/http";
import { USER_URL } from "@/lib/constants";
import qs from "qs";

export function useLoginUser() {
  return useMutation({
    mutationKey: ["user-login"],
    mutationFn: async (data: { email: string; password: string }) => {
      const response = await http.post(`${USER_URL}/login`, data);
      return response.data;
    },
  });
}

export function useLogoutUser() {
  return useMutation({
    mutationKey: ["user-logout"],
    mutationFn: async () => {
      const response = await http.post(`${USER_URL}/logout`);
      return response.data;
    },
  });
}
export function useAddUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["user-add"],
    mutationFn: async (data) => {
      const response = await http.post(`${USER_URL}`, qs.stringify(data), {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
      });
      return response.data;
    },
    onSettled: async () => {
      return await queryClient.invalidateQueries({ queryKey: ["users"] });
    },
  });
}

export function useRegisterWholesaler() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["wholesaler-register"],
    mutationFn: async (data: {
      username: string;
      firstname: string;
      lastname: string;
      phone: string;
      email: string;
      password: string;
    }) => {
      const response = await http.post(
        `${USER_URL}/register/wholesaler`,
        data,
      );
      return response.data;
    },
    onSettled: async () => {
      return await queryClient.invalidateQueries({ queryKey: ["wholesalers"] });
    },
  });
}
export function useEditUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["user-edit"],
    mutationFn: async ({ id, data }: { id: string; data: unknown }) => {
      const response = await http.put(`${USER_URL}/${id}`, data);
      return response.data;
    },
    onSettled: async () => {
      return await queryClient.invalidateQueries({ queryKey: ["users"] });
    },
  });
}
export function useDeleteUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["user-delete"],
    mutationFn: async ({ id }: { id: string }) => {
      const response = await http.delete(`${USER_URL}/users/${id}`);
      return response.data;
    },
    onSettled: async () => {
      return await queryClient.invalidateQueries({ queryKey: ["users"] });
    },
  });
}
export function useChangePassword() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["changepassword"],
    mutationFn: async () => {
      const response = await http.post(`${USER_URL}/change-password`);
      return response.data;
    },
    onSettled: async () => {
      return await queryClient.invalidateQueries({ queryKey: ["users"] });
    },
  });
}

export function useGetUser(id: string) {
  return useQuery({
    queryKey: ["user", id],
    queryFn: async () => {
      const response = await http.get(`${USER_URL}/users/${id}`);
      return response.data;
    },
  });
}

export function useGetUsers(params?: unknown) {
  return useQuery({
    queryKey: ["users"],
    queryFn: async () => {
      const response = await http.get(`${USER_URL}/users`, {
        params: params,
      });
      // console.log(response.data);
      return response.data;
    },
    placeholderData: keepPreviousData,
  });
}

export function useGetWholesaler(params?: unknown) {
  return useQuery({
    queryKey: ["wholesalers"],
    queryFn: async () => {
      const response = await http.get(`${USER_URL}/users?role=wholesaler`, {
        params: params,
      });
      // console.log(response.data);
      return response.data;
    },
    placeholderData: keepPreviousData,
  });
}
