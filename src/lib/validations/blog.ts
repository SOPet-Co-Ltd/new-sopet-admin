import { z } from 'zod';
import { validateCustomJsonLdClient } from './blog-json-ld';
import { BlogPostStatus } from '@/lib/graphql/generated/graphql';

export const MAX_BLOG_MANUAL_TAGS = 10;
export const MAX_BLOG_TAG_LENGTH = 40;
export const MAX_BLOG_SEO_TITLE_LENGTH = 70;
export const MAX_BLOG_SEO_DESCRIPTION_LENGTH = 160;
export const MAX_BLOG_FAQ_ITEMS = 8;
export const MAX_BLOG_FAQ_QUESTION_LENGTH = 200;
export const MAX_BLOG_FAQ_ANSWER_LENGTH = 500;
export const MAX_BLOG_RELATED_LINKS = 6;
export const MAX_BLOG_CUSTOM_JSON_LD_LENGTH = 50_000;

const blogRelatedLinkRefSchema = z.object({
  type: z.enum(['blog', 'product']),
  targetId: z.string().uuid('ลิงก์ที่เลือกไม่ถูกต้อง'),
});

const blogFaqRowSchema = z.object({
  question: z
    .string()
    .trim()
    .min(1, 'กรุณากรอกคำถาม')
    .max(MAX_BLOG_FAQ_QUESTION_LENGTH, `คำถามต้องไม่เกิน ${MAX_BLOG_FAQ_QUESTION_LENGTH} ตัวอักษร`),
  answer: z
    .string()
    .trim()
    .min(1, 'กรุณากรอกคำตอบ')
    .max(MAX_BLOG_FAQ_ANSWER_LENGTH, `คำตอบต้องไม่เกิน ${MAX_BLOG_FAQ_ANSWER_LENGTH} ตัวอักษร`),
});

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
  tags: z
    .array(
      z
        .string()
        .trim()
        .min(1, 'แท็กต้องไม่ว่าง')
        .max(MAX_BLOG_TAG_LENGTH, `แท็กต้องไม่เกิน ${MAX_BLOG_TAG_LENGTH} ตัวอักษร`),
    )
    .max(MAX_BLOG_MANUAL_TAGS, `แท็กได้สูงสุด ${MAX_BLOG_MANUAL_TAGS} รายการ`),
  autoTags: z.array(z.string()),
  seoTitle: z
    .string()
    .max(MAX_BLOG_SEO_TITLE_LENGTH, `ชื่อ SEO ต้องไม่เกิน ${MAX_BLOG_SEO_TITLE_LENGTH} ตัวอักษร`),
  seoDescription: z
    .string()
    .max(
      MAX_BLOG_SEO_DESCRIPTION_LENGTH,
      `คำอธิบายเมตา ต้องไม่เกิน ${MAX_BLOG_SEO_DESCRIPTION_LENGTH} ตัวอักษร`,
    ),
  relatedLinkRefs: z
    .array(blogRelatedLinkRefSchema)
    .max(MAX_BLOG_RELATED_LINKS, `ลิงก์ที่เกี่ยวข้องได้สูงสุด ${MAX_BLOG_RELATED_LINKS} รายการ`),
  faqs: z
    .array(blogFaqRowSchema)
    .max(MAX_BLOG_FAQ_ITEMS, `คำถามที่พบบ่อยได้สูงสุด ${MAX_BLOG_FAQ_ITEMS} รายการ`),
  customJsonLd: z
    .string()
    .max(
      MAX_BLOG_CUSTOM_JSON_LD_LENGTH,
      `JSON-LD ต้องไม่เกิน ${MAX_BLOG_CUSTOM_JSON_LD_LENGTH.toLocaleString('th-TH')} ตัวอักษร`,
    )
    .superRefine((val, ctx) => {
      if (val.length > MAX_BLOG_CUSTOM_JSON_LD_LENGTH) {
        return;
      }
      const result = validateCustomJsonLdClient(val);
      if (result.status === 'invalid') {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: result.message,
        });
      }
    }),
});

export type BlogPostFormValues = z.infer<typeof blogPostFormSchema>;

export type BlogRelatedLinkRefFormValue = z.infer<typeof blogRelatedLinkRefSchema>;

export function emptyBlogPostFormValues(): BlogPostFormValues {
  return {
    title: '',
    slug: '',
    excerpt: '',
    bodyMarkdown: '',
    coverImageUrl: null,
    status: BlogPostStatus.Draft,
    tags: [],
    autoTags: [],
    seoTitle: '',
    seoDescription: '',
    relatedLinkRefs: [],
    faqs: [],
    customJsonLd: '',
  };
}
