import { DatePicker, type DatePickerProps } from "@/features/date-time-picker";

export interface FormInputDateProps extends DatePickerProps {}

export function FormInputDate(props: FormInputDateProps) {
  return <DatePicker {...props} />;
}
