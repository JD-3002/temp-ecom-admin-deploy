"use client";

import { useDeleteMedia, useGetMedias } from "@/lib/api/media/media";
import { MEDIA_URL } from "@/lib/constants";
import * as React from "react";

// Import your custom hook
// import { useGetMedias } from "@/hooks/useGetMedias"; // Adjust the import path as needed

// Types for the API response
interface MediaFile {
  Key: string;
  LastModified: string;
  ETag: string;
  ChecksumAlgorithm: string[];
  Size: number;
  StorageClass: string;
}

interface ApiResponse {
  success: boolean;
  message: string;
  data: {
    IsTruncated: boolean;
    Contents: MediaFile[];
    Name: string;
    Prefix: string;
    MaxKeys: number;
    CommonPrefixes: any[];
    KeyCount: number;
  };
}

// Transform API data to our media format
interface MediaItem {
  id: string;
  name: string;
  url: string;
  type: "image" | "video" | "audio";
  size: number;
  lastModified: string;
  key: string;
}

interface MediaData {
  images: MediaItem[];
  videos: MediaItem[];
  audio: MediaItem[];
}

export type MediaContextType = {
  selectedMedia: { [key: string]: any };
  setSelectedMedia: React.Dispatch<
    React.SetStateAction<{ [key: string]: any }>
  >;
  mediaData: MediaData;
  loading: boolean;
  error: string | null;
  refetchMedia: () => Promise<void>;
};

const MediaContext = React.createContext<MediaContextType | undefined>(
  undefined,
);

// Helper function to determine file type from extension
function getFileType(filename: string): "image" | "video" | "audio" | null {
  const extension = filename.toLowerCase().split(".").pop();

  const imageExts = ["jpg", "jpeg", "png", "gif", "webp", "svg", "bmp"];
  const videoExts = ["mp4", "avi", "mov", "wmv", "flv", "webm", "mkv"];
  const audioExts = ["mp3", "wav", "ogg", "aac", "flac", "m4a"];

  if (extension && imageExts.includes(extension)) return "image";
  if (extension && videoExts.includes(extension)) return "video";
  if (extension && audioExts.includes(extension)) return "audio";

  return null;
}

// Helper function to get filename from key
function getFilename(key: string): string {
  return key.split("/").pop() || key;
}

// Helper function to transform API data
function transformMediaData(apiData: MediaFile[]): MediaData {
  const mediaData: MediaData = {
    images: [],
    videos: [],
    audio: [],
  };

  apiData.forEach((file) => {
    const fileType = getFileType(file.Key);
    if (!fileType) return; // Skip unknown file types

    const mediaItem: MediaItem = {
      id: file.Key, // Using Key as unique ID
      name: getFilename(file.Key),
      url: `${MEDIA_URL}/${file.Key}`, // Construct full URL
      type: fileType,
      size: file.Size,
      lastModified: file.LastModified,
      key: file.Key,
    };

    mediaData[`${fileType}s` as keyof MediaData].push(mediaItem);
  });

  return mediaData;
}

export function MediaProvider({
  children,
  // mediaUrl,
}: {
  children: React.ReactNode;
  mediaUrl?: string;
}) {
  const [selectedMedia, setSelectedMedia] = React.useState<{
    [key: string]: any;
  }>({});
  const [mediaData, setMediaData] = React.useState<MediaData>({
    images: [],
    videos: [],
    audio: [],
  });

  // const MEDIA_URL = mediaUrl || process.env.NEXT_PUBLIC_MEDIA_URL || "";

  // Use your custom hook instead of fetch
  const {
    data: mediadata,
    isLoading: loading,
    error: hookError,
    refetch,
  } = useGetMedias();
  console.log(mediadata, "media");

  // Transform error to string format
  const error = hookError
    ? hookError instanceof Error
      ? hookError.message
      : "Failed to fetch media"
    : null;

  // Transform and set media data when hook data changes
  React.useEffect(() => {
    if (mediadata?.data?.Contents) {
      const transformedData = transformMediaData(mediadata.data.Contents);
      setMediaData(transformedData);
    }
  }, [mediadata]);

  const refetchMedia = React.useCallback(async () => {
    if (refetch) {
      await refetch();
    }
  }, [refetch]);

  return (
    <MediaContext.Provider
      value={{
        selectedMedia,
        setSelectedMedia,
        mediaData,
        loading,
        error,
        refetchMedia,
      }}
    >
      {children}
    </MediaContext.Provider>
  );
}

export function useMedia() {
  const ctx = React.useContext(MediaContext);
  if (!ctx) throw new Error("useMedia must be used within a MediaProvider");
  return ctx;
}
