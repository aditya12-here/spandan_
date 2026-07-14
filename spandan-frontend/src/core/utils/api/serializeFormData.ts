export function serializeFormData(
  obj: Record<string, unknown>,
): FormData {
  const formData = new FormData();
  for (const [key, value] of Object.entries(obj)) {
    if (value instanceof File || value instanceof Blob) {
      formData.append(key, value);
    } else if (value != null) {
      formData.append(key, String(value));
    }
  }
  return formData;
}
