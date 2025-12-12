import { TimePicker, type TimePickerProps } from "@/features/date-time-picker";

export interface FormInputTimeProps extends TimePickerProps {}

export function FormInputTime(props: FormInputTimeProps) {
  return <TimePicker {...props} />;
}
