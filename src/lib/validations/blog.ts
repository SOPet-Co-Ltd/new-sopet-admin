import { z } from 'zod';
import { BlogPostStatus } from '@/lib/graphql/generated/graphql';

export const blogPostFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'กรุณากรอกหัวข้อบทความ')
    .max(255, 'หัวข้อต้องไม่เกิน 255 ตัวอักษร'),
  slug: z.string().trim().max(255, 'slug ต้องไม่เกิน 255 ตัวอักษร').optional().or(z.literal('')),
  excerpt: z
    .string()
    .trim()
    .min(1, 'กรุณากรอกคำอธิบายสั้น')
    .max(500, 'คำอธิบายสั้นต้องไม่เกิน 500 ตัวอักษร'),
  bodyMarkdown: z.string().min(1, 'กรุณากรอกเนื้อหาบทความ'),
  coverImageUrl: z.string().nullable(),
  status: z.nativeEnum(BlogPostStatus),
});

export type BlogPostFormValues = z.infer<typeof blogPostFormSchema>;
