"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRef } from "react";
import { Icon } from "@/components/elements/icon";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export function ProductPageAction() {
  const pathname = usePathname();
  const name = pathname.split("/").pop();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files && files.length > 0) {
      // Handle file upload logic here
      console.log("Selected files:", files);
      // You can add your file processing logic here
    }
  };

  return (
    <div className="flex space-x-1">
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            onClick={handleUploadClick}
            className="flex items-center gap-2"
            variant="outline"
          >
            <Upload className="h-4 w-4" />
            Upload
          </Button>
        </TooltipTrigger>
        <TooltipContent className="bg-accent text-foreground border font-semibold dark:bg-zinc-900">
          <p>Upload {name}</p>
        </TooltipContent>
      </Tooltip>

      <input
        ref={fileInputRef}
        type="file"
        accept=".csv,.xlsx,.xls"
        onChange={handleFileChange}
        className="hidden"
      />

      <Tooltip>
        <TooltipTrigger asChild>
          <Button size={"icon"} asChild>
            <Link href={`/dashboard/parent-category/form`}>
              <Icon name="Plus" className="h-4 w-4" />
            </Link>
          </Button>
        </TooltipTrigger>
        <TooltipContent className="bg-accent text-foreground border font-semibold dark:bg-zinc-900">
          <p>Add {name}</p>
        </TooltipContent>
      </Tooltip>
    </div>
  );
}
