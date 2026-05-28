export function isFilled(value: string) {
  return value.trim().length > 0;
}

export function minLength(value: string, length: number) {
  return value.trim().length >= length;
}
