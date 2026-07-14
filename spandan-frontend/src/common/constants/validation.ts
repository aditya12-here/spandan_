export const DEFAULT_MAX_SIZE_MB = 10 as const;
export const IMAGE_MAX_SIZE_MB = 5 as const;
export const PASSWORD_MIN_LENGTH = 8 as const;
export const PASSWORD_MAX_LENGTH = 100 as const;
export const EMAIL_MAX_LENGTH = 254 as const;
export const OTP_CODE_LENGTH = 6 as const;
export const PHONE_MIN_LENGTH = 7 as const;
export const PHONE_MAX_LENGTH = 15 as const;
export const SEARCH_MAX_LENGTH = 200 as const;
export const TEXT_MAX_LENGTH_DEFAULT = 500 as const;
export const TITLE_MAX_LENGTH = 200 as const;
export const DESCRIPTION_MAX_LENGTH = 2000 as const;

export const DEFAULT_ALLOWED_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'application/pdf',
  'text/plain',
  'text/csv',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
] as const;

export const DEFAULT_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;

export const ALLOWED_UPLOAD_EXTENSIONS = [
  '.jpg',
  '.jpeg',
  '.png',
  '.webp',
  '.gif',
  '.pdf',
  '.txt',
  '.csv',
  '.xlsx',
  '.docx',
] as const;
