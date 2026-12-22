'use client';

import type { AdminBlogPostsPage, BlogPost } from '@/lib/api/blog';
import { BlogPostListItem } from '@/components/admin/blog/blog-post-list-item';

type BlogPostsTableProps = {
  posts: BlogPost[];
  pagination: AdminBlogPostsPage['pagination'];
  storefrontUrl?: string | null;
};

function formatPageRange(pagination: AdminBlogPostsPage['pagination']): string {
  if (pagination.total === 0) {
    return '0 รายการ';
  }
  const start = (pagination.page - 1) * pagination.limit + 1;
  const end = Math.min(pagination.page * pagination.limit, pagination.total);
  return `แสดง ${start.toLocaleString('th-TH')}–${end.toLocaleString('th-TH')} จาก ${pagination.total.toLocaleString('th-TH')} รายการ`;
}

export function BlogPostsTable({ posts, pagination, storefrontUrl }: BlogPostsTableProps) {
  return (
    <section
      className="overflow-hidden rounded-xl border border-border bg-card shadow-[var(--shadow-card)]"
      aria-label="รายการบทความ"
    >
      <div className="border-b border-border px-4 py-3 sm:px-5">
        <p className="text-sm text-muted-foreground tabular-nums" aria-live="polite">
          {formatPageRange(pagination)}
        </p>
      </div>

      <ul className="divide-y divide-border">
        {posts.map((post) => (
          <BlogPostListItem key={post.id} post={post} storefrontUrl={storefrontUrl} />
        ))}
      </ul>
    </section>
  );
}
