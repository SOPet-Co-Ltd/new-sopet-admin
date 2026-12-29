'use client';

import Link from 'next/link';
import { HiArrowTopRightOnSquare, HiNewspaper } from 'react-icons/hi2';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { BlogPostStatus } from '@/lib/graphql/generated/graphql';
import type { BlogPost } from '@/lib/api/blog';
import { cn } from '@/lib/utils';

function formatUpdatedAt(value: string): string {
  return new Date(value).toLocaleString('th-TH', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

function statusBadgeKey(status: BlogPostStatus): string {
  return status === BlogPostStatus.Published ? 'published' : 'draft';
}

function statusLabel(status: BlogPostStatus): string {
  return status === BlogPostStatus.Published ? 'เผยแพร่' : 'ฉบับร่าง';
}

export type BlogPostListItemProps = {
  post: BlogPost;
  storefrontUrl?: string | null;
};

export function BlogPostListItem({ post, storefrontUrl }: BlogPostListItemProps) {
  const editHref = `/admin/blog/${post.id}/edit`;
  const slug = post.slug?.trim();
  const excerpt = post.excerpt?.trim();
  const storefrontPostUrl =
    storefrontUrl && slug && post.status === BlogPostStatus.Published
      ? `${storefrontUrl.replace(/\/$/, '')}/blog/${encodeURIComponent(slug)}`
      : null;

  return (
    <li
      className={cn(
        'flex flex-col gap-4 px-4 py-4 transition-colors duration-150 ease-out sm:flex-row sm:items-center',
        'hover:bg-surface/80 motion-reduce:transition-none',
      )}
    >
      <div className="flex min-w-0 flex-1 gap-3 sm:items-center">
        <BlogPostCoverThumb coverImageUrl={post.coverImageUrl} title={post.title} />
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={editHref}
              className="truncate font-medium text-ink hover:text-brand focus-visible:rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
            >
              {post.title}
            </Link>
            <Badge status={statusBadgeKey(post.status)}>{statusLabel(post.status)}</Badge>
          </div>
          {excerpt ? (
            <p className="line-clamp-2 text-sm text-muted-foreground text-pretty sm:line-clamp-1">
              {excerpt}
            </p>
          ) : null}
          <p className="text-xs text-muted-foreground tabular-nums">
            {slug ? `/blog/${slug}` : 'ยังไม่มี slug'}
            <span aria-hidden="true"> · </span>
            <span>อัปเดต {formatUpdatedAt(post.updatedAt)}</span>
          </p>
        </div>
      </div>

      <div className="flex shrink-0 flex-wrap items-center gap-2 sm:justify-end">
        {storefrontPostUrl ? (
          <Button size="sm" variant="ghost" className="text-muted-foreground" asChild>
            <a href={storefrontPostUrl} target="_blank" rel="noopener noreferrer">
              หน้าร้าน
              <HiArrowTopRightOnSquare className="size-3.5" aria-hidden="true" />
            </a>
          </Button>
        ) : null}
        <Button size="sm" variant="outline" asChild>
          <Link href={editHref}>แก้ไข</Link>
        </Button>
      </div>
    </li>
  );
}

function BlogPostCoverThumb({
  coverImageUrl,
  title,
}: {
  coverImageUrl: string | null;
  title: string;
}) {
  const alt = title ? `รูปปก: ${title}` : 'รูปปกบทความ';

  return (
    <div
      className="relative size-14 shrink-0 overflow-hidden rounded-lg border border-border bg-surface sm:size-16"
      aria-hidden={!coverImageUrl}
    >
      {coverImageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={coverImageUrl} alt={alt} className="size-full object-cover" loading="lazy" />
      ) : (
        <span className="flex size-full items-center justify-center text-muted-foreground">
          <HiNewspaper className="size-6" aria-hidden="true" />
        </span>
      )}
    </div>
  );
}
