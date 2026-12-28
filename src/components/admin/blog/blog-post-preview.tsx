'use client';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { ProductDescriptionMarkdown } from '@/lib/markdown/product-description-markdown';
import { BlogPostStatus, BlogRelatedLinkKind } from '@/lib/graphql/generated/graphql';
import type { BlogPost } from '@/lib/api/blog';
import type { BlogPostFormValues } from '@/lib/validations/blog';

export type BlogPostPreviewSnapshot = {
  title: string;
  excerpt: string;
  bodyMarkdown: string;
  coverImageUrl: string | null;
  status: BlogPostStatus;
  tags: string[];
  autoTags: string[];
  seoTitle: string;
  seoDescription: string;
  faqs: BlogPostFormValues['faqs'];
  relatedLinkRefs: BlogPostFormValues['relatedLinkRefs'];
  resolvedRelatedLinks: BlogPost['relatedLinks'];
};

export type BlogPostPreviewDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  post: BlogPostPreviewSnapshot;
};

function mergedKeywords(tags: string[], autoTags: string[]): string[] {
  const seen = new Set<string>();
  const merged: string[] = [];
  for (const tag of [...tags, ...autoTags]) {
    const key = tag.trim().toLocaleLowerCase('th-TH');
    if (!key || seen.has(key)) {
      continue;
    }
    seen.add(key);
    merged.push(tag.trim());
  }
  return merged;
}

export function BlogPostPreviewDialog({ open, onOpenChange, post }: BlogPostPreviewDialogProps) {
  const title = post.title.trim();
  const excerpt = post.excerpt.trim();
  const bodyEmpty = post.bodyMarkdown.trim().length === 0;
  const isDraft = post.status === BlogPostStatus.Draft;
  const metaTitle = (post.seoTitle.trim() || title).trim();
  const metaDescription = (post.seoDescription.trim() || excerpt).trim();
  const keywords = mergedKeywords(post.tags, post.autoTags);

  const relatedLabels = post.relatedLinkRefs.map((ref) => {
    const resolved = post.resolvedRelatedLinks.find((link) => {
      const type = ref.type === 'blog' ? BlogRelatedLinkKind.Blog : BlogRelatedLinkKind.Product;
      return link.type === type;
    });
    if (resolved) {
      return resolved.title;
    }
    return ref.type === 'blog' ? `บทความ (${ref.targetId})` : `สินค้า (${ref.targetId})`;
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[85vh] max-w-2xl flex-col">
        <DialogHeader>
          <DialogTitle>ตัวอย่างบทความ</DialogTitle>
          <DialogDescription>
            {isDraft
              ? 'ฉบับร่างจะไม่แสดงบนหน้าร้านค้า — ตัวอย่างนี้เพื่อตรวจสอบก่อนบันทึก'
              : 'แสดงผลแบบใกล้เคียงหน้าบทความบน SOPet'}
          </DialogDescription>
        </DialogHeader>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto py-2">
          <div className="rounded-lg border border-border bg-surface/50 p-3 text-sm">
            <p className="text-xs font-medium text-muted-foreground">SEO</p>
            <p className="mt-1 font-medium text-ink">{metaTitle || '—'}</p>
            <p className="mt-1 text-muted-foreground">{metaDescription || '—'}</p>
          </div>

          <p className="text-xs text-muted-foreground">
            ผู้เขียน: <span className="text-ink">Sopet</span>
          </p>

          {keywords.length > 0 ? (
            <ul className="flex flex-wrap gap-2">
              {keywords.map((tag) => (
                <li key={tag}>
                  <Badge status="draft">{tag}</Badge>
                </li>
              ))}
            </ul>
          ) : null}

          {title ? (
            <h2 className="font-display text-2xl font-semibold text-ink text-balance">{title}</h2>
          ) : (
            <p className="text-sm text-muted-foreground">ยังไม่มีหัวข้อ</p>
          )}
          {excerpt ? (
            <p className="text-base text-muted-foreground text-pretty">{excerpt}</p>
          ) : null}
          {post.coverImageUrl ? (
            <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-border bg-surface">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={post.coverImageUrl} alt="" className="h-full w-full object-cover" />
            </div>
          ) : null}
          {bodyEmpty ? (
            <p className="py-4 text-center text-sm text-muted-foreground">ยังไม่มีเนื้อหา</p>
          ) : (
            <ProductDescriptionMarkdown description={post.bodyMarkdown} />
          )}

          {relatedLabels.length > 0 ? (
            <div>
              <p className="text-sm font-medium text-ink">ลิงก์ที่เกี่ยวข้อง</p>
              <ul className="mt-1 list-disc pl-5 text-sm text-muted-foreground">
                {relatedLabels.map((label, index) => (
                  <li key={index}>{label}</li>
                ))}
              </ul>
            </div>
          ) : null}

          {post.faqs.length > 0 ? (
            <div>
              <p className="text-sm font-medium text-ink">คำถามที่พบบ่อย</p>
              <dl className="mt-2 space-y-3">
                {post.faqs.map((row, index) => (
                  <div key={index}>
                    <dt className="font-medium text-ink">{row.question || '—'}</dt>
                    <dd className="text-sm text-muted-foreground">{row.answer || '—'}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ) : null}
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            ปิด
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
