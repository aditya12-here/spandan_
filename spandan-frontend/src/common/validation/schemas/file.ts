import { z } from 'zod/v4';
import { getMessage } from '../helpers/messages';

export interface FileValidationOptions {
  maxSizeMB?: number;
  allowedTypes?: string[];
  allowedExtensions?: string[];
}

const MB = 1024 * 1024;

export const DEFAULT_MAX_SIZE_MB = 10;
export const DEFAULT_ALLOWED_TYPES = [
  'image/jpeg', 'image/png', 'image/webp', 'image/gif',
  'application/pdf',
  'text/plain', 'text/csv',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];
export const DEFAULT_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const ALLOWED_UPLOAD_EXTENSIONS = [
  '.jpg', '.jpeg', '.png', '.webp', '.gif',
  '.pdf', '.txt', '.csv', '.xlsx', '.docx',
] as const;

export type AllowedExtension = typeof ALLOWED_UPLOAD_EXTENSIONS[number];

function getExtension(filename: string): string {
  const idx = filename.lastIndexOf('.');
  return idx === -1 ? '' : filename.slice(idx).toLowerCase();
}

export function createFileSchema(options: FileValidationOptions = {}) {
  const {
    maxSizeMB = DEFAULT_MAX_SIZE_MB,
    allowedTypes = DEFAULT_ALLOWED_TYPES,
    allowedExtensions,
  } = options;

  return z.custom<File>().superRefine((file, ctx) => {
    if (file.size === 0) {
      ctx.addIssue({ code: 'custom', message: getMessage('file.required') });
      return;
    }

    if (file.size > maxSizeMB * MB) {
      ctx.addIssue({
        code: 'custom',
        message: getMessage('file.size', { maxSize: maxSizeMB }),
      });
    }

    if (allowedTypes.length > 0 && !allowedTypes.includes(file.type)) {
      ctx.addIssue({ code: 'custom', message: getMessage('file.type') });
    }

    if (allowedExtensions) {
      const ext = getExtension(file.name);
      if (!allowedExtensions.includes(ext)) {
        ctx.addIssue({ code: 'custom', message: getMessage('file.extension') });
      }
    }
  });
}

export const imageSchema = z.custom<File>().superRefine((file, ctx) => {
  if (!DEFAULT_IMAGE_TYPES.includes(file.type)) {
    ctx.addIssue({ code: 'custom', message: getMessage('image.type') });
  }
  if (file.size > 5 * MB) {
    ctx.addIssue({ code: 'custom', message: getMessage('file.size', { maxSize: 5 }) });
  }
});

export const uploadSchema = z.object({
  file: z.custom<File>(),
  metadata: z.record(z.string(), z.string()).optional(),
});

export function validateFile(
  file: File,
  options: FileValidationOptions = {},
): string | null {
  const result = createFileSchema(options).safeParse(file);
  if (!result.success) {
    const firstIssue = result.error.issues[0];
    return firstIssue?.message ?? getMessage('file.required');
  }
  return null;
}
