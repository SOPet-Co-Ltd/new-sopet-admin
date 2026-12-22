'use client';

import Link from 'next/link';
import { HiNewspaper } from 'react-icons/hi2';
import { BlogPostsTable } from '@/components/admin/blog/blog-posts-table';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/ui/card';
import { useAdminBlogPosts } from '@/hooks/useBlog';
import { getErrorMessage } from '@/lib/api/errors';

function BlogListSkeleton() {
  return (
    <div
      className="space-y-2 rounded-xl border border-border bg-white p-4"
      aria-busy="true"
      aria-label="กำลังโหลดบทความ"
    >
      {Array.from({ length: 4 }).map((_, index) => (
        <div
          key={index}
          className="h-10 animate-pulse rounded bg-surface motion-reduce:animate-none"
        />
      ))}
      <span className="sr-only">กำลังโหลดบทความ...</span>
    </div>
  );
}

function BlogEmptyState() {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-border bg-white px-6 py-14 text-center">
      <div
        className="flex size-12 items-center justify-center rounded-full bg-surface text-muted-foreground"
        aria-hidden="true"
      >
        <HiNewspaper className="size-6" />
      </div>
      <p className="mt-4 font-medium text-ink">ยังไม่มีบทความ</p>
      <Button type="button" asChild className="mt-4">
        <Link href="/admin/blog/new">สร้างบทความ</Link>
      </Button>
    </div>
  );
}

export default function AdminBlogPage() {
  const { data: posts = [], isLoading, error, refetch } = useAdminBlogPosts();

  return (
    <div>
      <PageHeader
        title="บทความ"
        description="จัดการบทความสำหรับ SEO บนหน้าร้านค้า Sopet"
        action={
          <Button type="button" asChild>
            <Link href="/admin/blog/new">สร้างบทความ</Link>
          </Button>
        }
      />

      {error ? (
        <div className="mb-4 flex items-center justify-between gap-4 rounded-lg border border-danger/20 bg-danger-bg px-4 py-3 text-sm text-danger">
          <span role="alert">{getErrorMessage(error, 'โหลดรายการไม่สำเร็จ')}</span>
          <Button type="button" size="sm" variant="outline" onClick={() => void refetch()}>
            ลองอีกครั้ง
          </Button>
        </div>
      ) : null}

      {!error ? (
        <p className="mb-3 text-sm text-muted-foreground" aria-live="polite">
          {isLoading ? 'กำลังโหลดรายการ...' : `${posts.length.toLocaleString('th-TH')} รายการ`}
        </p>
      ) : null}

      {isLoading ? <BlogListSkeleton /> : null}

      {!isLoading && !error && posts.length === 0 ? <BlogEmptyState /> : null}

      {!isLoading && !error && posts.length > 0 ? <BlogPostsTable posts={posts} /> : null}
    </div>
  );
}
