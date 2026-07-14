import { z } from 'zod/v4';
import { emailSchema, passwordSchema, textSchema } from './common';
import { getMessage } from '../helpers/messages';

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, getMessage('password.required')),
});

export const registerSchema = z.object({
  fullName: textSchema(2, 100),
  email: emailSchema,
  password: passwordSchema,
  confirmPassword: z.string(),
}).refine(
  (data) => data.password === data.confirmPassword,
  { message: getMessage('password.noMatch'), path: ['confirmPassword'] },
);

export const otpSchema = z.object({
  code: z.string()
    .length(6, getMessage('otp.invalid'))
    .regex(/^\d{6}$/, getMessage('otp.invalid')),
});

export const forgotPasswordSchema = z.object({
  email: emailSchema,
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, getMessage('password.required')),
  newPassword: passwordSchema,
}).refine(
  (data) => data.currentPassword !== data.newPassword,
  { message: getMessage('password.sameAsCurrent'), path: ['newPassword'] },
);

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type OtpInput = z.infer<typeof otpSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
