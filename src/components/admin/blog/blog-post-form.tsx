'use client';

import Link from 'next/link';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { PageHeader } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { ImageUploadField } from '@/components/ui/image-upload-field';
import { BlogBodyBlockEditor } from '@/components/admin/blog/blog-body-block-editor';
import { BlogPostStatus } from '@/lib/graphql/generated/graphql';
import { getErrorMessage } from '@/lib/api/errors';
import { blogPostFormSchema, type BlogPostFormValues } from '@/lib/validations/blog';

export type BlogPostFormProps = {
  title: string;
  defaultValues?: Partial<BlogPostFormValues>;
  isPending?: boolean;
  submitLabel?: string;
  onSubmit: (values: BlogPostFormValues) => Promise<void>;
  onDelete?: () => Promise<void>;
  isDeleting?: boolean;
};

const defaultBlogPostValues: BlogPostFormValues = {
  title: '',
  slug: '',
  excerpt: '',
  bodyMarkdown: '',
  coverImageUrl: null,
  status: BlogPostStatus.Draft,
};

export function BlogPostForm({
  title,
  defaultValues,
  isPending = false,
  submitLabel = 'บันทึก',
  onSubmit,
  onDelete,
  isDeleting = false,
}: BlogPostFormProps) {
  const form = useForm<BlogPostFormValues>({
    resolver: zodResolver(blogPostFormSchema),
    defaultValues: { ...defaultBlogPostValues, ...defaultValues },
  });

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = form;

  return (
    <div>
      <PageHeader
        title={title}
        description="เขียนบทความสำหรับหน้าร้านค้า — ฉบับร่างจะไม่แสดงบนเว็บไซต์"
        action={
          <Button type="button" variant="outline" asChild>
            <Link href="/admin/blog">กลับไปรายการบทความ</Link>
          </Button>
        }
      />

      <form
        className="mt-6 max-w-3xl space-y-6"
        onSubmit={handleSubmit(async (values) => {
          try {
            await onSubmit({
              ...values,
              slug: values.slug?.trim() ? values.slug.trim() : undefined,
            });
          } catch (err) {
            form.setError('root', {
              message: getErrorMessage(err, 'บันทึกบทความไม่สำเร็จ'),
            });
          }
        })}
        noValidate
      >
        {errors.root ? (
          <p
            className="rounded-lg border border-danger/20 bg-danger-bg px-4 py-3 text-sm text-danger"
            role="alert"
          >
            {errors.root.message}
          </p>
        ) : null}

        <div className="space-y-2">
          <Label htmlFor="blog-title">หัวข้อ</Label>
          <Input
            id="blog-title"
            {...register('title')}
            disabled={isPending}
            aria-invalid={!!errors.title}
          />
          {errors.title ? (
            <p className="text-sm text-danger" role="alert">
              {errors.title.message}
            </p>
          ) : null}
        </div>

        <div className="space-y-2">
          <Label htmlFor="blog-slug">Slug (ไม่บังคับ)</Label>
          <Input
            id="blog-slug"
            {...register('slug')}
            disabled={isPending}
            placeholder="ปล่อยว่างเพื่อสร้างจากหัวข้ออัตโนมัติ"
            aria-invalid={!!errors.slug}
          />
          {errors.slug ? (
            <p className="text-sm text-danger" role="alert">
              {errors.slug.message}
            </p>
          ) : null}
        </div>

        <div className="space-y-2">
          <Label htmlFor="blog-excerpt">คำอธิบายสั้น</Label>
          <Textarea
            id="blog-excerpt"
            rows={3}
            {...register('excerpt')}
            disabled={isPending}
            aria-invalid={!!errors.excerpt}
          />
          {errors.excerpt ? (
            <p className="text-sm text-danger" role="alert">
              {errors.excerpt.message}
            </p>
          ) : null}
        </div>

        <Controller
          name="coverImageUrl"
          control={control}
          render={({ field }) => (
            <ImageUploadField
              label="รูปปก"
              folder="blog"
              value={field.value ?? ''}
              onChange={field.onChange}
              disabled={isPending}
              onClear={() => field.onChange(null)}
            />
          )}
        />

        <div className="space-y-2">
          <Label htmlFor="blog-body">เนื้อหา</Label>
          <div className="rounded-xl border border-border bg-white">
            <Controller
              name="bodyMarkdown"
              control={control}
              render={({ field }) => (
                <BlogBodyBlockEditor
                  id="blog-body"
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  disabled={isPending}
                  aria-invalid={!!errors.bodyMarkdown}
                  aria-describedby={errors.bodyMarkdown ? 'blog-body-error' : undefined}
                />
              )}
            />
          </div>
          {errors.bodyMarkdown ? (
            <p id="blog-body-error" className="text-sm text-danger" role="alert">
              {errors.bodyMarkdown.message}
            </p>
          ) : null}
        </div>

        <div className="space-y-2">
          <Label htmlFor="blog-status">สถานะ</Label>
          <Controller
            name="status"
            control={control}
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange} disabled={isPending}>
                <SelectTrigger id="blog-status" className="max-w-xs">
                  <SelectValue placeholder="เลือกสถานะ" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={BlogPostStatus.Draft}>ฉบับร่าง</SelectItem>
                  <SelectItem value={BlogPostStatus.Published}>เผยแพร่</SelectItem>
                </SelectContent>
              </Select>
            )}
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <Button type="submit" disabled={isPending || isDeleting}>
            {isPending ? 'กำลังบันทึก...' : submitLabel}
          </Button>
          {onDelete ? (
            <Button
              type="button"
              variant="destructive"
              disabled={isPending || isDeleting}
              onClick={() => void onDelete()}
            >
              {isDeleting ? 'กำลังลบ...' : 'ลบบทความ'}
            </Button>
          ) : null}
        </div>
      </form>
    </div>
  );
}
