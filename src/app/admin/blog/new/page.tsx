'use client';

import { useRouter } from 'next/navigation';
import { BlogPostForm } from '@/components/admin/blog/blog-post-form';
import { useCreateBlogPost } from '@/hooks/useBlog';
import { mapBlogPostFormToCreateInput } from '@/lib/api/blog-form';
import type { BlogPostFormValues } from '@/lib/validations/blog';

export default function AdminBlogCreatePage() {
  const router = useRouter();
  const createMutation = useCreateBlogPost();

  async function handleSubmit(values: BlogPostFormValues) {
    const post = await createMutation.mutateAsync(mapBlogPostFormToCreateInput(values));
    router.push(`/admin/blog/${post.id}/edit`);
    return post;
  }

  return (
    <BlogPostForm
      title="สร้างบทความ"
      isPending={createMutation.isPending}
      submitLabel="สร้างบทความ"
      onSubmit={handleSubmit}
    />
  );
}
