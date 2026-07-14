export const validationMessages = {
  'email.invalid': 'Enter a valid email address.',
  'email.required': 'Email is required.',
  'email.max': 'Email must be at most 254 characters.',
  'password.required': 'Password is required.',
  'password.min': 'Password must be at least 8 characters.',
  'password.max': 'Password must be at most 100 characters.',
  'password.weak': 'Password must contain at least one letter and one number.',
  'password.noMatch': 'Passwords do not match.',
  'password.sameAsCurrent': 'New password must be different from current password.',
  'phone.invalid': 'Enter a valid phone number.',
  'url.invalid': 'Enter a valid URL.',
  'number.invalid': 'Enter a valid number.',
  'number.min': 'Value must be at least {min}.',
  'number.max': 'Value must be at most {max}.',
  'date.invalid': 'Enter a valid date.',
  'date.range': 'End date must be after start date.',
  'time.invalid': 'Enter a valid time in HH:MM format.',
  'uuid.invalid': 'Enter a valid UUID.',
  'slug.invalid': 'Slug must contain only lowercase letters, numbers, and hyphens.',
  'text.required': 'This field is required.',
  'text.min': 'Must be at least {min} characters.',
  'text.max': 'Must be at most {max} characters.',
  'otp.invalid': 'Enter a valid 6-digit code.',
  'otp.required': 'Verification code is required.',
  'file.required': 'A file is required.',
  'file.size': 'File must be under {maxSize} MB.',
  'file.type': 'File type is not supported.',
  'file.extension': 'File extension is not allowed.',
  'image.type': 'Image must be JPEG, PNG, or WebP.',
  'id.required': 'ID is required.',
  'search.max': 'Search query must be at most 200 characters.',
  'required': 'This field is required.',
} as const;

export type ValidationMessageKey = keyof typeof validationMessages;

export function getMessage(key: ValidationMessageKey, params?: Record<string, string | number>): string {
  let msg: string = validationMessages[key];
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      msg = msg.replace(`{${k}}`, String(v));
    }
  }
  return msg;
}
