'use client';

import { useParams, useRouter } from 'next/navigation';
import { BlogPostForm } from '@/components/admin/blog/blog-post-form';
import { Button } from '@/components/ui/button';
import { useAdminBlogPost, useDeleteBlogPost, useUpdateBlogPost } from '@/hooks/useBlog';
import { BlogPostStatus } from '@/lib/graphql/generated/graphql';
import { getErrorMessage } from '@/lib/api/errors';
import type { BlogPostFormValues } from '@/lib/validations/blog';

export default function AdminBlogEditPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const postId = params.id;

  const { data: post, isLoading, error } = useAdminBlogPost(postId);
  const updateMutation = useUpdateBlogPost();
  const deleteMutation = useDeleteBlogPost();

  if (isLoading) {
    return (
      <div className="rounded-xl border border-border bg-white p-8 text-center text-muted-foreground">
        กำลังโหลดบทความ...
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="space-y-4 rounded-xl border border-danger/20 bg-danger-bg p-6 text-danger">
        <p role="alert">{getErrorMessage(error, 'ไม่พบบทความ')}</p>
        <Button type="button" variant="outline" onClick={() => router.push('/admin/blog')}>
          กลับไปรายการบทความ
        </Button>
      </div>
    );
  }

  async function handleSubmit(values: BlogPostFormValues) {
    await updateMutation.mutateAsync({
      id: postId,
      input: {
        title: values.title,
        excerpt: values.excerpt,
        bodyMarkdown: values.bodyMarkdown,
        coverImageUrl: values.coverImageUrl,
        status: values.status,
        ...(values.slug ? { slug: values.slug } : {}),
      },
    });
  }

  const resolvedPost = post;

  async function handleDelete() {
    const confirmed = window.confirm(`ลบบทความ "${resolvedPost.title}" หรือไม่?`);
    if (!confirmed) return;

    await deleteMutation.mutateAsync(postId);
    router.push('/admin/blog');
  }

  return (
    <BlogPostForm
      title="แก้ไขบทความ"
      defaultValues={{
        title: resolvedPost.title,
        slug: resolvedPost.slug,
        excerpt: resolvedPost.excerpt,
        bodyMarkdown: resolvedPost.bodyMarkdown,
        coverImageUrl: resolvedPost.coverImageUrl,
        status: resolvedPost.status as BlogPostStatus,
      }}
      isPending={updateMutation.isPending}
      isDeleting={deleteMutation.isPending}
      submitLabel="บันทึกการเปลี่ยนแปลง"
      onSubmit={handleSubmit}
      onDelete={handleDelete}
    />
  );
}
