'use client';

import Link from 'next/link';
import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { HiArrowLeft, HiArrowTopRightOnSquare, HiEye } from 'react-icons/hi2';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { BlogBodyEditor } from '@/components/admin/blog/blog-body-editor';
import { BlogCoverImageField } from '@/components/admin/blog/blog-cover-image-field';
import { BlogPostPreviewDialog } from '@/components/admin/blog/blog-post-preview';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardBody, CardHeader, PageHeader } from '@/components/ui/card';
import { ConfirmDeleteButton } from '@/components/ui/confirm-delete-button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { usePlatformStorefrontUrl } from '@/hooks/usePlatformStorefrontUrl';
import { BlogPostStatus } from '@/lib/graphql/generated/graphql';
import { formatBlogCustomJsonLdError } from '@/lib/api/blog-form';
import { getErrorMessage } from '@/lib/api/errors';
import { BlogSeoFields } from '@/components/admin/blog/blog-seo-fields';
import type { BlogPost } from '@/lib/api/blog';
import {
  blogPostFormSchema,
  emptyBlogPostFormValues,
  type BlogPostFormValues,
} from '@/lib/validations/blog';
import { cn } from '@/lib/utils';

const EXCERPT_MAX = 500;

export type BlogPostFormProps = {
  title: string;
  defaultValues?: Partial<BlogPostFormValues>;
  isPending?: boolean;
  submitLabel?: string;
  onSubmit: (values: BlogPostFormValues) => Promise<BlogPost | void>;
  postId?: string;
  resolvedRelatedLinks?: BlogPost['relatedLinks'];
  onDelete?: () => Promise<void>;
  isDeleting?: boolean;
  deleteConfirmLabel?: string;
};

function statusBadgeKey(status: BlogPostStatus): string {
  return status === BlogPostStatus.Published ? 'published' : 'draft';
}

function statusLabel(status: BlogPostStatus): string {
  return status === BlogPostStatus.Published ? 'เผยแพร่' : 'ฉบับร่าง';
}

export function BlogPostForm({
  title,
  defaultValues,
  isPending = false,
  submitLabel = 'บันทึก',
  onSubmit,
  onDelete,
  isDeleting = false,
  deleteConfirmLabel,
  postId,
  resolvedRelatedLinks,
}: BlogPostFormProps) {
  const [previewOpen, setPreviewOpen] = useState(false);
  const { data: storefrontUrl } = usePlatformStorefrontUrl();

  const form = useForm<BlogPostFormValues>({
    resolver: zodResolver(blogPostFormSchema),
    defaultValues: { ...emptyBlogPostFormValues(), ...defaultValues },
  });

  const {
    register,
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isDirty },
  } = form;

  const watched = useWatch({ control });
  const status = watched.status ?? BlogPostStatus.Draft;
  const slugValue = (watched.slug ?? '').trim() || (defaultValues?.slug ?? '').trim();
  const storefrontPostUrl =
    storefrontUrl && slugValue && status === BlogPostStatus.Published
      ? `${storefrontUrl.replace(/\/$/, '')}/blog/${encodeURIComponent(slugValue)}`
      : null;

  const previewSnapshot = {
    title: watched.title ?? '',
    excerpt: watched.excerpt ?? '',
    bodyMarkdown: watched.bodyMarkdown ?? '',
    coverImageUrl: watched.coverImageUrl ?? null,
    status,
    tags: watched.tags ?? [],
    autoTags: watched.autoTags ?? [],
    seoTitle: watched.seoTitle ?? '',
    seoDescription: watched.seoDescription ?? '',
    faqs: (watched.faqs ?? []).map((row) => ({
      question: row.question ?? '',
      answer: row.answer ?? '',
    })),
    customJsonLd: watched.customJsonLd ?? '',
    relatedLinkRefs: (watched.relatedLinkRefs ?? []).map((link) => ({
      type: link.type ?? 'blog',
      targetId: link.targetId ?? '',
    })),
    resolvedRelatedLinks: resolvedRelatedLinks ?? [],
  };

  const excerptLength = (watched.excerpt ?? '').length;
  const deleteLabel = deleteConfirmLabel ?? watched.title ?? 'บทความนี้';

  return (
    <div>
      <PageHeader
        title={title}
        description="เขียนบทความสำหรับหน้าร้านค้า — ฉบับร่างจะไม่แสดงบนเว็บไซต์"
        back={
          <Link
            href="/admin/blog"
            className="inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-brand focus-visible:rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
          >
            <HiArrowLeft className="size-3.5" aria-hidden="true" />
            กลับไปรายการบทความ
          </Link>
        }
        action={
          <div className="flex flex-wrap items-center justify-end gap-2">
            <Badge status={statusBadgeKey(status)} className="hidden sm:inline-flex">
              {statusLabel(status)}
            </Badge>
            {isDirty ? (
              <span className="text-xs text-muted-foreground" role="status">
                ยังไม่ได้บันทึก
              </span>
            ) : null}
            <Button type="button" variant="outline" onClick={() => setPreviewOpen(true)}>
              <HiEye className="size-4" aria-hidden="true" />
              ดูตัวอย่าง
            </Button>
            <Button
              type="submit"
              form="blog-post-form"
              disabled={isPending || isDeleting}
              aria-busy={isPending}
            >
              {isPending ? 'กำลังบันทึก...' : submitLabel}
            </Button>
          </div>
        }
      />

      <form
        id="blog-post-form"
        className="space-y-6"
        onSubmit={handleSubmit(async (values) => {
          try {
            const payload = {
              ...values,
              slug: values.slug?.trim() ? values.slug.trim() : undefined,
              faqs: values.faqs.filter(
                (row) => row.question.trim().length > 0 && row.answer.trim().length > 0,
              ),
            };
            const saved = await onSubmit(payload);
            reset({
              ...values,
              slug: values.slug?.trim() ?? '',
              autoTags: saved?.autoTags ?? values.autoTags,
              tags: saved?.tags ?? values.tags,
              customJsonLd: saved ? (saved.customJsonLd ?? '') : values.customJsonLd,
            });
          } catch (err) {
            const jsonLdError = formatBlogCustomJsonLdError(err);
            if (jsonLdError) {
              form.setError('customJsonLd', { message: jsonLdError });
              form.setError('root', { message: jsonLdError });
              return;
            }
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

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
          <div className="space-y-6 lg:order-1">
            <Card>
              <CardHeader>
                <h2 className="text-balance font-display font-medium text-ink">ข้อมูลบทความ</h2>
              </CardHeader>
              <CardBody className="space-y-5">
                <div>
                  <Label htmlFor="blog-title" required>
                    หัวข้อ
                  </Label>
                  <Input
                    id="blog-title"
                    className="mt-1.5"
                    {...register('title')}
                    disabled={isPending}
                    aria-invalid={!!errors.title}
                  />
                  {errors.title ? (
                    <p className="mt-1 text-xs text-danger" role="alert">
                      {errors.title.message}
                    </p>
                  ) : null}
                </div>

                <div>
                  <Label htmlFor="blog-excerpt" required>
                    คำอธิบายสั้น
                  </Label>
                  <Textarea
                    id="blog-excerpt"
                    rows={3}
                    className="mt-1.5"
                    {...register('excerpt')}
                    disabled={isPending}
                    aria-invalid={!!errors.excerpt}
                    aria-describedby="blog-excerpt-count"
                  />
                  <div className="mt-1 flex items-start justify-between gap-2">
                    {errors.excerpt ? (
                      <p className="text-xs text-danger" role="alert">
                        {errors.excerpt.message}
                      </p>
                    ) : (
                      <span />
                    )}
                    <p
                      id="blog-excerpt-count"
                      className={cn(
                        'shrink-0 text-xs text-muted-foreground',
                        excerptLength > EXCERPT_MAX && 'text-danger',
                      )}
                      aria-live="polite"
                    >
                      {excerptLength.toLocaleString('th-TH')}/{EXCERPT_MAX.toLocaleString('th-TH')}
                    </p>
                  </div>
                </div>
              </CardBody>
            </Card>

            <Card>
              <CardHeader>
                <h2 className="text-balance font-display font-medium text-ink">เนื้อหา</h2>
              </CardHeader>
              <CardBody>
                <Controller
                  name="bodyMarkdown"
                  control={control}
                  render={({ field }) => (
                    <BlogBodyEditor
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
                {errors.bodyMarkdown ? (
                  <p id="blog-body-error" className="mt-2 text-xs text-danger" role="alert">
                    {errors.bodyMarkdown.message}
                  </p>
                ) : null}
              </CardBody>
            </Card>

            <Card>
              <CardHeader>
                <h2 className="text-balance font-display font-medium text-ink">SEO, AEO และ GEO</h2>
                <p className="mt-1 text-sm text-muted-foreground text-pretty">
                  เพิ่มแท็กและตั้งค่าเสริมเมื่อต้องการ —
                  ส่วนอื่นใช้หัวข้อและคำอธิบายสั้นโดยอัตโนมัติ
                </p>
              </CardHeader>
              <CardBody>
                <BlogSeoFields
                  control={control}
                  register={register}
                  setValue={setValue}
                  clearErrors={form.clearErrors}
                  errors={errors}
                  disabled={isPending}
                  postId={postId}
                  resolvedRelatedLinks={resolvedRelatedLinks}
                />
              </CardBody>
            </Card>
          </div>

          <div className="space-y-6 lg:sticky lg:top-4 lg:order-2 lg:self-start">
            <Card>
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-balance font-display font-medium text-ink">การเผยแพร่</h2>
                  <Badge status={statusBadgeKey(status)} className="sm:hidden">
                    {statusLabel(status)}
                  </Badge>
                </div>
              </CardHeader>
              <CardBody className="space-y-5">
                <div>
                  <Label htmlFor="blog-status">สถานะ</Label>
                  <Controller
                    name="status"
                    control={control}
                    render={({ field }) => (
                      <Select
                        value={field.value}
                        onValueChange={field.onChange}
                        disabled={isPending}
                      >
                        <SelectTrigger id="blog-status" className="mt-1.5 w-full">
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

                <div>
                  <Label htmlFor="blog-slug">Slug (ไม่บังคับ)</Label>
                  <Input
                    id="blog-slug"
                    className="mt-1.5"
                    {...register('slug')}
                    disabled={isPending}
                    placeholder="ปล่อยว่างเพื่อสร้างจากหัวข้ออัตโนมัติ"
                    aria-invalid={!!errors.slug}
                    aria-describedby={errors.slug ? 'blog-slug-error' : 'blog-slug-hint'}
                  />
                  {errors.slug ? (
                    <p id="blog-slug-error" className="mt-1 text-xs text-danger" role="alert">
                      {errors.slug.message}
                    </p>
                  ) : (
                    <p
                      id="blog-slug-hint"
                      className="mt-1 text-xs text-muted-foreground text-pretty"
                    >
                      {slugValue
                        ? `เส้นทางบนหน้าร้าน: /blog/${slugValue}`
                        : 'ปล่อยว่างเพื่อสร้าง slug อัตโนมัติจากหัวข้อ'}
                    </p>
                  )}
                  {storefrontPostUrl ? (
                    <a
                      href={storefrontPostUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-brand hover:underline"
                    >
                      เปิดบนหน้าร้าน
                      <HiArrowTopRightOnSquare className="size-3.5" aria-hidden="true" />
                    </a>
                  ) : null}
                </div>
              </CardBody>
            </Card>

            <Card>
              <CardBody>
                <Controller
                  name="coverImageUrl"
                  control={control}
                  render={({ field }) => (
                    <BlogCoverImageField
                      value={field.value}
                      onChange={field.onChange}
                      disabled={isPending}
                      onClear={() => field.onChange(null)}
                    />
                  )}
                />
              </CardBody>
            </Card>

            {onDelete ? (
              <Card className="border-danger/30 bg-danger-bg/30">
                <CardHeader>
                  <h2 className="text-balance font-display font-medium text-danger">โซนอันตราย</h2>
                </CardHeader>
                <CardBody className="space-y-3">
                  <p className="text-sm text-muted-foreground text-pretty">
                    การลบบทความไม่สามารถย้อนกลับได้ บทความจะหายจากหน้าร้านทันทีหากเคยเผยแพร่
                  </p>
                  <ConfirmDeleteButton
                    confirmLabel={deleteLabel}
                    title="ลบบทความ"
                    confirmButtonLabel="ลบบทความ"
                    variant="destructive"
                    size="default"
                    disabled={isPending || isDeleting}
                    isDeleting={isDeleting}
                    onConfirm={onDelete}
                  >
                    ลบบทความ
                  </ConfirmDeleteButton>
                </CardBody>
              </Card>
            ) : null}
          </div>
        </div>
      </form>

      <BlogPostPreviewDialog
        open={previewOpen}
        onOpenChange={setPreviewOpen}
        post={previewSnapshot}
      />
    </div>
  );
}
