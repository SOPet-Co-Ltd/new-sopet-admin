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

export function mapBlogPostFormToMutationInput(
  values: BlogPostFormValues,
): Pick<CreateBlogPostInput, 'tags' | 'seoTitle' | 'seoDescription' | 'faqs' | 'relatedLinkRefs'> {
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
    relatedLinkRefs: (post.relatedLinkRefs ?? []).map((ref) => ({
      type: ref.type === BlogRelatedLinkKind.Blog ? 'blog' : 'product',
      targetId: ref.targetId,
    })),
  };
}
