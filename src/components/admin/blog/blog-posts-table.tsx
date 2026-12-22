'use client';

import Link from 'next/link';
import { BlogPostStatus } from '@/lib/graphql/generated/graphql';
import type { BlogPost } from '@/lib/api/blog';
import { cn } from '@/lib/utils';

type BlogPostsTableProps = {
  posts: BlogPost[];
};

function formatUpdatedAt(value: string): string {
  return new Date(value).toLocaleString('th-TH', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

function statusLabel(status: BlogPostStatus): string {
  return status === BlogPostStatus.Published ? 'เผยแพร่' : 'ฉบับร่าง';
}

export function BlogPostsTable({ posts }: BlogPostsTableProps) {
  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-white">
      <table className="min-w-full text-left text-sm">
        <thead className="border-b border-border bg-surface text-muted-foreground">
          <tr>
            <th className="px-4 py-3 font-medium">หัวข้อ</th>
            <th className="px-4 py-3 font-medium">สถานะ</th>
            <th className="px-4 py-3 font-medium">อัปเดตล่าสุด</th>
            <th className="px-4 py-3 font-medium">
              <span className="sr-only">จัดการ</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {posts.map((post) => (
            <tr key={post.id} className="border-b border-border last:border-b-0">
              <td className="px-4 py-3 font-medium text-ink">{post.title}</td>
              <td className="px-4 py-3">
                <span
                  className={cn(
                    'inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium',
                    post.status === BlogPostStatus.Published
                      ? 'bg-success-bg text-success'
                      : 'bg-surface text-muted-foreground',
                  )}
                >
                  {statusLabel(post.status)}
                </span>
              </td>
              <td className="px-4 py-3 text-muted-foreground">{formatUpdatedAt(post.updatedAt)}</td>
              <td className="px-4 py-3 text-right">
                <Link
                  href={`/admin/blog/${post.id}/edit`}
                  className="font-medium text-primary hover:underline"
                >
                  แก้ไข
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
