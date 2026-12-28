import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

export const registerSchema = z
  .object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().email('Invalid email address'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string(),
    department: z.string().optional(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const urlAnalysisSchema = z.object({
  url: z.string().url('Please enter a valid URL'),
});

export const quizCreateSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  difficulty: z.enum(['EASY', 'MEDIUM', 'HARD']),
});

export const domainSchema = z.object({
  domain: z
    .string()
    .min(3, 'Domain too short')
    .regex(/^[a-zA-Z0-9*.-]+\.[a-zA-Z]{2,}$/, 'Invalid domain format'),
  type: z.enum(['WHITELIST', 'BLACKLIST']),
});

export type LoginFormData = z.infer<typeof loginSchema>;
export type RegisterFormData = z.infer<typeof registerSchema>;
export type UrlAnalysisFormData = z.infer<typeof urlAnalysisSchema>;
export type QuizCreateFormData = z.infer<typeof quizCreateSchema>;
export type DomainFormData = z.infer<typeof domainSchema>;
