import { FileUpload, type FileUploadProps } from "@/features/file-upload";

export interface FormInputFileProps extends FileUploadProps {}

export function FormInputFile(props: FormInputFileProps) {
  return <FileUpload {...props} />;
}
