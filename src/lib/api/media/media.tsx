import http from "@/lib/axios/http";
import { MEDIA_URL } from "@/lib/constants";
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

export function useGetMedias(params?: unknown) {
  return useQuery({
    queryKey: ["users"],
    queryFn: async () => {
      const response = await http.get(`${MEDIA_URL}/objects/resources`, {
        params: params,
      });
      return response.data;
    },
    placeholderData: keepPreviousData,
  });
}

export function useDeleteMedia() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["media-delete"],
    mutationFn: async ({ key }: { key: string }) => {
      const response = await http.delete(`${MEDIA_URL}/${key}`);
      return response.data;
    },
    onSettled: async () => {
      return await queryClient.invalidateQueries({ queryKey: ["media"] });
    },
  });
}
