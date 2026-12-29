'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { HiArrowLeft } from 'react-icons/hi2';
import { BlogPostForm } from '@/components/admin/blog/blog-post-form';
import { useToast } from '@/components/ui/toast';
import { useAdminBlogPost, useDeleteBlogPost, useUpdateBlogPost } from '@/hooks/useBlog';
import { mapBlogPostFormToUpdateInput, mapBlogPostToFormValues } from '@/lib/api/blog-form';
import { getErrorMessage } from '@/lib/api/errors';
import type { BlogPostFormValues } from '@/lib/validations/blog';

export default function AdminBlogEditPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const postId = params.id;
  const { show } = useToast();

  const { data: post, isLoading, error } = useAdminBlogPost(postId);
  const updateMutation = useUpdateBlogPost();
  const deleteMutation = useDeleteBlogPost();

  if (isLoading) {
    return <p className="text-muted-foreground">กำลังโหลดบทความ...</p>;
  }

  if (error || !post) {
    return (
      <div className="space-y-4" role="alert">
        <p className="text-sm text-danger">{getErrorMessage(error, 'ไม่พบบทความ')}</p>
        <Link
          href="/admin/blog"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-brand focus-visible:rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
        >
          <HiArrowLeft className="size-3.5" aria-hidden="true" />
          กลับไปรายการบทความ
        </Link>
      </div>
    );
  }

  async function handleSubmit(values: BlogPostFormValues) {
    const updated = await updateMutation.mutateAsync({
      id: postId,
      input: mapBlogPostFormToUpdateInput(values),
    });
    show('บันทึกบทความแล้ว', 'success');
    return updated;
  }

  async function handleDelete() {
    await deleteMutation.mutateAsync(postId);
    router.push('/admin/blog');
  }

  return (
    <BlogPostForm
      title="แก้ไขบทความ"
      postId={postId}
      resolvedRelatedLinks={post.relatedLinks}
      defaultValues={mapBlogPostToFormValues(post)}
      isPending={updateMutation.isPending}
      isDeleting={deleteMutation.isPending}
      submitLabel="บันทึกการเปลี่ยนแปลง"
      deleteConfirmLabel={post.title}
      onSubmit={handleSubmit}
      onDelete={handleDelete}
    />
  );
}
