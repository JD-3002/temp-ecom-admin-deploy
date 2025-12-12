import {
  NumericScrubber,
  type NumericScrubberProps,
} from "@/features/numeric-scrubber";

export interface FormInputNumberProps extends NumericScrubberProps {}

export function FormInputNumber(props: FormInputNumberProps) {
  return <NumericScrubber {...props} />;
}
