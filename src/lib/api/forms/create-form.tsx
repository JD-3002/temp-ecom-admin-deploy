import { useMutation, useQueryClient } from "@tanstack/react-query";

import http from "@/lib/axios/http";
import { USER_URL, SERVICE_GROUP_URL } from "@/lib/constants";

// Form types for type safety
export type FormType = "user" | "service-group";

// URL mapping for different form types
const FORM_URLS: Record<FormType, string> = {
  user: USER_URL,

  "service-group": SERVICE_GROUP_URL,
};

// Generic create form hook
export function useCreateForm(formType: FormType) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: [`create-${formType}`],
    mutationFn: async (data: unknown) => {
      const url = FORM_URLS[formType];
      const response = await http.post(url, data);
      return response.data;
    },
    onSuccess: () => {
      // Invalidate the corresponding query cache
      queryClient.invalidateQueries({ queryKey: [`${formType}s`] });
    },
    onError: (error) => {
      console.error(`Error creating ${formType}:`, error);
    },
  });
}

// Generic update form hook
export function useUpdateForm(formType: FormType) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: [`update-${formType}`],
    mutationFn: async ({ id, data }: { id: string; data: unknown }) => {
      const url = FORM_URLS[formType];
      const response = await http.put(`${url}/${id}`, data);
      return response.data;
    },
    onSuccess: () => {
      // Invalidate the corresponding query cache
      queryClient.invalidateQueries({ queryKey: [`${formType}s`] });
      queryClient.invalidateQueries({ queryKey: [formType] });
    },
    onError: (error) => {
      console.error(`Error updating ${formType}:`, error);
    },
  });
}

// Generic delete form hook
export function useDeleteForm(formType: FormType) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: [`delete-${formType}`],
    mutationFn: async (id: string) => {
      const url = FORM_URLS[formType];
      const response = await http.delete(`${url}/${id}`);
      return response.data;
    },
    onSuccess: () => {
      // Invalidate the corresponding query cache
      queryClient.invalidateQueries({ queryKey: [`${formType}s`] });
    },
    onError: (error) => {
      console.error(`Error deleting ${formType}:`, error);
    },
  });
}

// Specific form hooks for better type safety and convenience

export const useCreateUser = () => useCreateForm("user");
export const useCreateServiceGroup = () => useCreateForm("service-group");

export const useUpdateUser = () => useUpdateForm("user");
export const useUpdateServiceGroup = () => useUpdateForm("service-group");

export const useDeleteUser = () => useDeleteForm("user");
export const useDeleteServiceGroup = () => useDeleteForm("service-group");
