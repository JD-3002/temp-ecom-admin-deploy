import * as React from "react";
import { toast } from "sonner";
import axios, { AxiosError, type AxiosRequestConfig } from "axios";
import { getErrorMessage } from "@/lib/handle-error";

interface UseFileUploadProps {
  endpoint: string;
  method: AxiosRequestConfig["method"];
}

export const useFileUpload = ({
  endpoint,
  method = "POST",
}: UseFileUploadProps) => {
  const [uploadedFiles, setUploadedFiles] = React.useState<File[]>([]);
  const [progress, setProgress] = React.useState<Record<string, number>>({});
  const [isUploading, setIsUploading] = React.useState(false);

  async function onUpload(files: File[]) {
    setIsUploading(true);

    try {
      const formData = new FormData();
      files.forEach((file) => {
        formData.append("files", file);
      });

      const response = await axios(endpoint, {
        method,
        data: formData,
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total!,
          );
          setProgress((prev) => ({
            ...prev,
            [files[0].name]: percentCompleted,
          }));
        },
      });

      setUploadedFiles((prev) =>
        prev ? [...prev, ...response.data] : response.data,
      );
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setProgress({});
      setIsUploading(false);
    }
  }

  return { uploadedFiles, progress, isUploading, onUpload };
};
