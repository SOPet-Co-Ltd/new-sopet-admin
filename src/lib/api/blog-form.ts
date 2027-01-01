import { normalizeError } from '@/lib/api/errors';
import {
  BlogRelatedLinkKind,
  type CreateBlogPostInput,
  type UpdateBlogPostInput,
} from '@/lib/graphql/generated/graphql';
import type { BlogPost } from '@/lib/api/blog';
import type { BlogPostFormValues } from '@/lib/validations/blog';

function optionalSeoField(value: string): string | null {
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export function formatBlogCustomJsonLdError(err: unknown): string | null {
  const normalized = normalizeError(err);
  if (!normalized.code.startsWith('BLOG_CUSTOM_JSON_LD_')) {
    return null;
  }

  const ext = normalized.details as { details?: Record<string, unknown> } | undefined;
  const d = ext?.details;
  const path = typeof d?.path === 'string' && d.path ? d.path : null;

  switch (normalized.code) {
    case 'BLOG_CUSTOM_JSON_LD_PARSE_ERROR':
      return `รูปแบบ JSON-LD ไม่ถูกต้อง${d?.reason ? `: ${String(d.reason)}` : ''}`;
    case 'BLOG_CUSTOM_JSON_LD_INVALID_ROOT':
      return `JSON-LD ต้องเป็น JSON object หรือ array ของ object${path ? ` (พบที่ ${path})` : ''}`;
    case 'BLOG_CUSTOM_JSON_LD_MISSING_TYPE':
      return `กรุณาระบุ "@type" ใน JSON-LD${path ? ` (พบที่ ${path})` : ''}`;
    case 'BLOG_CUSTOM_JSON_LD_DISALLOWED_SYSTEM_TYPE':
      return `ไม่อนุญาตให้ใช้ @type "${String(d?.type ?? '')}"${path ? ` (${path})` : ''} เนื่องจากระบบสร้างให้อัตโนมัติอยู่แล้ว`;
    case 'BLOG_CUSTOM_JSON_LD_UNSUPPORTED_TYPE': {
      const allowed = Array.isArray(d?.allowedTypes)
        ? d.allowedTypes.join(', ')
        : 'VideoObject, ItemList, MedicalWebPage';
      return `ไม่อนุญาตให้ใช้ @type "${String(d?.type ?? '')}"${path ? ` (${path})` : ''} (รองรับเฉพาะ: ${allowed})`;
    }
    case 'BLOG_CUSTOM_JSON_LD_FORBIDDEN_FIELD':
      return `ไม่อนุญาตให้มี "${String(d?.field ?? 'review / aggregateRating')}" ใน schema${path ? ` (พบที่ ${path})` : ''}`;
    case 'BLOG_CUSTOM_JSON_LD_PLACEHOLDER_VALUE':
      return `กรุณาแก้ไขค่าตัวอย่าง "${String(d?.placeholder ?? '')}" ก่อนบันทึก${path ? ` (พบที่ ${path})` : ''}`;
    case 'BLOG_CUSTOM_JSON_LD_TOO_LARGE':
      return `ข้อมูล JSON-LD ยาวเกินกำหนด (สูงสุด ${Number(d?.maxLength ?? 50000).toLocaleString('th-TH')} ตัวอักษร)`;
    case 'BLOG_CUSTOM_JSON_LD_TOO_MANY_BLOCKS':
      return `ใส่ schema เสริมได้สูงสุด ${Number(d?.maxBlocks ?? 5).toLocaleString('th-TH')} รายการ`;
    case 'BLOG_CUSTOM_JSON_LD_TOO_DEEP':
      return `โครงสร้าง JSON-LD ซ้อนกันลึกเกินกำหนด (สูงสุด ${Number(d?.maxDepth ?? 12).toLocaleString('th-TH')} ชั้น${path ? `, พบที่ ${path}` : ''})`;
    case 'BLOG_CUSTOM_JSON_LD_INVALID_CONTEXT':
      return `@context ใน JSON-LD ต้องเป็น "https://schema.org"${path ? ` (พบที่ ${path})` : ''}`;
    case 'BLOG_CUSTOM_JSON_LD_UNSAFE_VALUE': {
      const reason = typeof d?.reason === 'string' ? d.reason : '';
      if (reason === 'script_tag') {
        return `ไม่อนุญาตให้มีแท็ก <script> หรือ <!-- ใน JSON-LD${path ? ` (พบที่ ${path})` : ''}`;
      }
      if (reason === 'unsafe_url_scheme') {
        return `ไม่อนุญาตให้ใช้ URL แบบ javascript:, vbscript: หรือ data:${path ? ` (พบที่ ${path})` : ''}`;
      }
      if (reason === 'forbidden_key') {
        return `ไม่อนุญาตให้ใช้คีย์ "${String(d?.field ?? '')}" ใน JSON-LD${path ? ` (พบที่ ${path})` : ''}`;
      }
      return `พบข้อมูลที่ไม่อนุญาตเพื่อความปลอดภัยใน JSON-LD${path ? ` (พบที่ ${path})` : ''}`;
    }
    default:
      return normalized.message;
  }
}

export function mapBlogPostFormToMutationInput(
  values: BlogPostFormValues,
): Pick<
  CreateBlogPostInput,
  'tags' | 'seoTitle' | 'seoDescription' | 'faqs' | 'customJsonLd' | 'relatedLinkRefs'
> {
  const faqs = values.faqs
    .map((row) => ({
      question: row.question.trim(),
      answer: row.answer.trim(),
    }))
    .filter((row) => row.question && row.answer);

  return {
    tags: values.tags,
    seoTitle: optionalSeoField(values.seoTitle),
    seoDescription: optionalSeoField(values.seoDescription),
    faqs,
    customJsonLd: optionalSeoField(values.customJsonLd),
    relatedLinkRefs: values.relatedLinkRefs.map((link) => ({
      type: link.type,
      targetId: link.targetId,
    })),
  };
}

export function mapBlogPostFormToCreateInput(values: BlogPostFormValues): CreateBlogPostInput {
  return {
    title: values.title,
    excerpt: values.excerpt,
    bodyMarkdown: values.bodyMarkdown,
    coverImageUrl: values.coverImageUrl,
    status: values.status,
    ...(values.slug?.trim() ? { slug: values.slug.trim() } : {}),
    ...mapBlogPostFormToMutationInput(values),
  };
}

export function mapBlogPostFormToUpdateInput(values: BlogPostFormValues): UpdateBlogPostInput {
  return {
    title: values.title,
    excerpt: values.excerpt,
    bodyMarkdown: values.bodyMarkdown,
    coverImageUrl: values.coverImageUrl,
    status: values.status,
    ...(values.slug?.trim() ? { slug: values.slug.trim() } : {}),
    ...mapBlogPostFormToMutationInput(values),
  };
}

export function mapBlogPostToFormValues(post: BlogPost): BlogPostFormValues {
  return {
    title: post.title,
    slug: post.slug,
    excerpt: post.excerpt,
    bodyMarkdown: post.bodyMarkdown,
    coverImageUrl: post.coverImageUrl,
    status: post.status,
    tags: post.tags ?? [],
    autoTags: post.autoTags ?? [],
    seoTitle: post.seoTitle ?? '',
    seoDescription: post.seoDescription ?? '',
    faqs: (post.faqs ?? []).map((row) => ({
      question: row.question,
      answer: row.answer,
    })),
    customJsonLd: post.customJsonLd ?? '',
    relatedLinkRefs: (post.relatedLinkRefs ?? []).map((ref) => ({
      type: ref.type === BlogRelatedLinkKind.Blog ? 'blog' : 'product',
      targetId: ref.targetId,
    })),
  };
}
