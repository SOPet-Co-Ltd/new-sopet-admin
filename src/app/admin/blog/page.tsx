'use client';

import Link from 'next/link';
import { useState } from 'react';
import { HiNewspaper, HiPlus } from 'react-icons/hi2';
import { BlogPostsTable } from '@/components/admin/blog/blog-posts-table';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/ui/card';
import { usePlatformStorefrontUrl } from '@/hooks/usePlatformStorefrontUrl';
import { useAdminBlogPostsPage } from '@/hooks/useBlog';
import { getErrorMessage } from '@/lib/api/errors';

const ADMIN_BLOG_PAGE_SIZE = 20;

function BlogListSkeleton() {
  return (
    <div
      className="overflow-hidden rounded-xl border border-border bg-card shadow-[var(--shadow-card)]"
      aria-busy="true"
      aria-label="กำลังโหลดบทความ"
    >
      {Array.from({ length: 4 }).map((_, index) => (
        <div
          key={index}
          className="flex gap-3 border-b border-border px-4 py-4 last:border-b-0 sm:items-center"
        >
          <div className="size-14 shrink-0 animate-pulse rounded-lg bg-surface motion-reduce:animate-none sm:size-16" />
          <div className="min-w-0 flex-1 space-y-2">
            <div className="h-4 w-2/3 max-w-xs animate-pulse rounded bg-surface motion-reduce:animate-none" />
            <div className="h-3 w-full max-w-md animate-pulse rounded bg-surface motion-reduce:animate-none" />
            <div className="h-3 w-1/2 animate-pulse rounded bg-surface motion-reduce:animate-none" />
          </div>
        </div>
      ))}
      <span className="sr-only">กำลังโหลดบทความ...</span>
    </div>
  );
}

function BlogEmptyState() {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-border bg-card px-6 py-16 text-center shadow-[var(--shadow-card)]">
      <div
        className="flex size-12 items-center justify-center rounded-full bg-brand-tint text-brand"
        aria-hidden="true"
      >
        <HiNewspaper className="size-6" />
      </div>
      <p className="mt-4 font-display font-medium text-ink">ยังไม่มีบทความ</p>
      <p className="mt-1 max-w-sm text-sm text-muted-foreground text-pretty">
        สร้างบทความแรกเพื่อแสดงบนหน้าร้านและช่วยให้ลูกค้าค้นหาข้อมูลได้ง่ายขึ้น
      </p>
      <Button type="button" asChild className="mt-5">
        <Link href="/admin/blog/new">
          <HiPlus className="size-4" aria-hidden="true" />
          สร้างบทความ
        </Link>
      </Button>
    </div>
  );
}

export default function AdminBlogPage() {
  const [page, setPage] = useState(1);
  const { data, isLoading, error, refetch, isFetching } = useAdminBlogPostsPage({
    page,
    limit: ADMIN_BLOG_PAGE_SIZE,
  });
  const { data: storefrontUrl } = usePlatformStorefrontUrl();

  const posts = data?.items ?? [];
  const pagination = data?.pagination;
  const showEmpty = !isLoading && !error && pagination?.total === 0;
  const showList = !isLoading && !error && pagination && pagination.total > 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title="บทความ"
        description="เขียนและเผยแพร่บทความบนหน้าร้าน — ช่วย SEO และคำตอบสำหรับลูกค้า"
        action={
          <Button type="button" asChild>
            <Link href="/admin/blog/new">
              <HiPlus className="size-4" aria-hidden="true" />
              สร้างบทความ
            </Link>
          </Button>
        }
      />

      {error ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-danger/20 bg-danger-bg px-4 py-3 text-sm text-danger">
          <span role="alert">{getErrorMessage(error, 'โหลดรายการไม่สำเร็จ')}</span>
          <Button type="button" size="sm" variant="outline" onClick={() => void refetch()}>
            ลองอีกครั้ง
          </Button>
        </div>
      ) : null}

      {isLoading ? <BlogListSkeleton /> : null}

      {showEmpty ? <BlogEmptyState /> : null}

      {showList && pagination ? (
        <>
          <div className={isFetching ? 'opacity-70 transition-opacity' : undefined}>
            <BlogPostsTable posts={posts} pagination={pagination} storefrontUrl={storefrontUrl} />
          </div>

          {pagination.totalPages > 1 ? (
            <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground">
              <span className="tabular-nums">
                หน้า {pagination.page.toLocaleString('th-TH')} จาก{' '}
                {pagination.totalPages.toLocaleString('th-TH')}
              </span>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={page <= 1 || isFetching}
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
                >
                  ก่อนหน้า
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={page >= pagination.totalPages || isFetching}
                  onClick={() => setPage((current) => current + 1)}
                >
                  ถัดไป
                </Button>
              </div>
            </div>
          ) : null}
        </>
      ) : null}
    </div>
  );
}
