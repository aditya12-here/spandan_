import { z } from 'zod/v4';
import { getMessage } from '../helpers/messages';

export const emailSchema = z.string().trim().email(getMessage('email.invalid')).max(254, getMessage('email.max'));

export const passwordSchema = z.string()
  .min(8, getMessage('password.min'))
  .max(100, getMessage('password.max'))
  .refine(
    (val) => /[a-zA-Z]/.test(val) && /[0-9]/.test(val),
    { message: getMessage('password.weak') },
  );

export const phoneSchema = z.string().trim().regex(
  /^\+?[\d\s\-()]{7,15}$/,
  getMessage('phone.invalid'),
);

export const urlSchema = z.string().trim().url(getMessage('url.invalid'));

export const numberSchema = z.coerce.number();

export const intSchema = z.coerce.number().int();

export const positiveNumberSchema = z.coerce.number().positive();

export const dateSchema = z.string().datetime({ offset: true }).or(z.coerce.date());

export const timeSchema = z.string().trim().regex(
  /^\d{2}:\d{2}$/,
  getMessage('time.invalid'),
);

export const uuidSchema = z.string().trim().uuid(getMessage('uuid.invalid'));

export const slugSchema = z.string().trim().regex(
  /^[a-z0-9-]+$/,
  getMessage('slug.invalid'),
);

export const searchSchema = z.string().trim().max(200, getMessage('search.max'));

export const textSchema = (min = 1, max = 1000) =>
  z.string().trim().min(min, getMessage('text.min', { min })).max(max, getMessage('text.max', { max }));

export const requiredTextSchema = z.string().trim().min(1, getMessage('text.required'));

export const idSchema = z.string().min(1, getMessage('id.required'));

export interface PaginationParams {
  page?: number;
  pageSize?: number;
  sort?: string;
  filter?: string;
}

export const paginationParamsSchema = z.object({
  page: z.coerce.number().int().positive().optional().default(1),
  pageSize: z.coerce.number().int().positive().max(100).optional().default(20),
  sort: z.string().optional(),
  filter: z.string().optional(),
}) satisfies z.ZodType<PaginationParams>;

export const dateRangeSchema = z.object({
  start: z.string().datetime({ offset: true }).or(z.coerce.date()),
  end: z.string().datetime({ offset: true }).or(z.coerce.date()),
}).refine(
  (data) => {
    const start = typeof data.start === 'string' ? new Date(data.start) : data.start;
    const end = typeof data.end === 'string' ? new Date(data.end) : data.end;
    return start <= end;
  },
  { message: getMessage('date.range'), path: ['end'] },
);
