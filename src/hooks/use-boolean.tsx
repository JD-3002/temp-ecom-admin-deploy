import { useState, useCallback } from "react";

type TParams =
  | boolean
  | string
  | number
  | null
  | undefined
  | ((...args: never) => boolean);

export function useBoolean(defaultValue: TParams = false) {
  const [value, setValue] = useState(!!defaultValue);

  const onTrue = useCallback(() => {
    setValue(true);
  }, []);

  const onFalse = useCallback(() => {
    setValue(false);
  }, []);

  const onToggle = useCallback(() => {
    setValue((prev) => !prev);
  }, []);

  return {
    value,
    onTrue,
    onFalse,
    onToggle,
    setValue,
  };
}
