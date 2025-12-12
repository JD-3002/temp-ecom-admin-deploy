export function isEmpty(value: any): boolean {
  if (Array.isArray(value) || typeof value === "string")
    return value.length === 0;
  if (value && typeof value === "object")
    return Object.keys(value).length === 0;
  return !value;
}

export function isNotEmpty(value: any): boolean {
  return !isEmpty(value);
}
