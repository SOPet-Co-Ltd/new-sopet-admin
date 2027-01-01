'use client';

import type { ReactNode } from 'react';
import { useMemo, useState } from 'react';
import { HiChevronDown, HiPlus, HiXMark } from 'react-icons/hi2';
import type {
  Control,
  FieldErrors,
  UseFormClearErrors,
  UseFormRegister,
  UseFormSetValue,
} from 'react-hook-form';
import { useWatch } from 'react-hook-form';
import { BlogCustomJsonLdField } from '@/components/admin/blog/blog-custom-json-ld-field';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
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
import { useAdminBlogPosts } from '@/hooks/useBlog';
import { usePlatformProducts } from '@/hooks/useVendorProducts';
import { BlogRelatedLinkKind } from '@/lib/graphql/generated/graphql';
import type { BlogPost } from '@/lib/api/blog';
import {
  MAX_BLOG_FAQ_ITEMS,
  MAX_BLOG_MANUAL_TAGS,
  MAX_BLOG_RELATED_LINKS,
  MAX_BLOG_SEO_DESCRIPTION_LENGTH,
  MAX_BLOG_SEO_TITLE_LENGTH,
  MAX_BLOG_TAG_LENGTH,
  type BlogPostFormValues,
} from '@/lib/validations/blog';
import { cn } from '@/lib/utils';

export type BlogSeoFieldsProps = {
  control: Control<BlogPostFormValues>;
  register: UseFormRegister<BlogPostFormValues>;
  setValue: UseFormSetValue<BlogPostFormValues>;
  clearErrors?: UseFormClearErrors<BlogPostFormValues>;
  errors: FieldErrors<BlogPostFormValues>;
  disabled?: boolean;
  postId?: string;
  resolvedRelatedLinks?: BlogPost['relatedLinks'];
};

function BlogSeoDisclosure({
  summary,
  defaultOpen = false,
  forceOpen = false,
  children,
  className,
}: {
  summary: ReactNode;
  defaultOpen?: boolean;
  forceOpen?: boolean;
  children: ReactNode;
  className?: string;
}) {
  const [open, setOpen] = useState(defaultOpen || forceOpen);
  const isOpen = open || forceOpen;

  return (
    <details
      open={isOpen}
      onToggle={(event) => setOpen(event.currentTarget.open)}
      className={cn(
        'group rounded-lg border border-border',
        '[&_summary::-webkit-details-marker]:hidden',
        className,
      )}
    >
      <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-3 py-2.5 text-sm font-medium text-ink">
        <span className="min-w-0 text-pretty">{summary}</span>
        <HiChevronDown
          className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180"
          aria-hidden="true"
        />
      </summary>
      <div className="space-y-4 border-t border-border px-3 py-3">{children}</div>
    </details>
  );
}

export function BlogSeoFields({
  control,
  register,
  setValue,
  clearErrors,
  errors,
  disabled = false,
  postId,
  resolvedRelatedLinks = [],
}: BlogSeoFieldsProps) {
  const [tagDraft, setTagDraft] = useState('');
  const [productSearch, setProductSearch] = useState('');
  const { data: allPosts = [] } = useAdminBlogPosts();
  const { data: productResults } = usePlatformProducts(
    { search: productSearch.trim() || undefined, page: 1, limit: 8 },
    { enabled: productSearch.trim().length >= 2 },
  );

  const tags = useWatch({ control, name: 'tags' }) ?? [];
  const autoTags = useWatch({ control, name: 'autoTags' }) ?? [];
  const relatedLinkRefs = useWatch({ control, name: 'relatedLinkRefs' }) ?? [];
  const faqs = useWatch({ control, name: 'faqs' }) ?? [];
  const seoTitle = useWatch({ control, name: 'seoTitle' }) ?? '';
  const seoDescription = useWatch({ control, name: 'seoDescription' }) ?? '';
  const articleTitle = useWatch({ control, name: 'title' }) ?? '';
  const articleExcerpt = useWatch({ control, name: 'excerpt' }) ?? '';

  const blogOptions = useMemo(
    () => allPosts.filter((post) => post.id !== postId),
    [allPosts, postId],
  );

  const selectedKeys = new Set(relatedLinkRefs.map((link) => `${link.type}:${link.targetId}`));
  const tagsAtLimit = tags.length >= MAX_BLOG_MANUAL_TAGS;
  const hasCustomSeo = seoTitle.trim().length > 0 || seoDescription.trim().length > 0;

  const snippetTitle = (seoTitle.trim() || articleTitle.trim()).trim();
  const snippetDescription = (seoDescription.trim() || articleExcerpt.trim()).trim();
  const usingArticleDefaults = !hasCustomSeo;

  function addTag() {
    const next = tagDraft.trim().replace(/\s+/g, ' ');
    if (!next || next.length > MAX_BLOG_TAG_LENGTH || tagsAtLimit) {
      return;
    }
    const key = next.toLocaleLowerCase('th-TH');
    if (tags.some((tag) => tag.toLocaleLowerCase('th-TH') === key)) {
      setTagDraft('');
      return;
    }
    setValue('tags', [...tags, next], { shouldDirty: true });
    setTagDraft('');
  }

  function removeTag(index: number) {
    setValue(
      'tags',
      tags.filter((_, i) => i !== index),
      { shouldDirty: true },
    );
  }

  function addRelatedLink(type: 'blog' | 'product', targetId: string) {
    if (relatedLinkRefs.length >= MAX_BLOG_RELATED_LINKS) {
      return;
    }
    const key = `${type}:${targetId}`;
    if (selectedKeys.has(key)) {
      return;
    }
    setValue('relatedLinkRefs', [...relatedLinkRefs, { type, targetId }], { shouldDirty: true });
  }

  function removeRelatedLink(index: number) {
    setValue(
      'relatedLinkRefs',
      relatedLinkRefs.filter((_, i) => i !== index),
      { shouldDirty: true },
    );
  }

  function labelForRef(ref: (typeof relatedLinkRefs)[number]): string {
    if (ref.type === 'blog') {
      return blogOptions.find((post) => post.id === ref.targetId)?.title ?? ref.targetId;
    }
    const fromSearch = productResults?.items.find((product) => product.id === ref.targetId);
    if (fromSearch) {
      return fromSearch.name;
    }
    const resolved = resolvedRelatedLinks.find(
      (link) =>
        link.type === BlogRelatedLinkKind.Product &&
        relatedLinkRefs.some((r) => r.targetId === ref.targetId),
    );
    return resolved?.title ?? ref.targetId;
  }

  return (
    <div className="space-y-4">
      <div>
        <div className="flex items-center justify-between gap-2">
          {tagsAtLimit ? (
            <span className="text-sm font-medium text-ink">แท็ก (คีย์เวิร์ด)</span>
          ) : (
            <Label htmlFor="blog-tag-draft">แท็ก (คีย์เวิร์ด)</Label>
          )}
          <span className="shrink-0 text-xs text-muted-foreground" aria-live="polite">
            {tags.length.toLocaleString('th-TH')}/{MAX_BLOG_MANUAL_TAGS.toLocaleString('th-TH')}
          </span>
        </div>
        <p className="mt-1 text-xs text-muted-foreground text-pretty">
          ช่วยให้ค้นหาและ AI จัดหมวดบทความ — แท็กอัตโนมัติจากเนื้อหามีเมื่อบันทึก
        </p>
        {!tagsAtLimit ? (
          <div className="mt-2 flex gap-2">
            <Input
              id="blog-tag-draft"
              value={tagDraft}
              onChange={(event) => setTagDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault();
                  addTag();
                }
              }}
              disabled={disabled}
              placeholder="พิมพ์แล้วกด Enter หรือเพิ่ม"
              maxLength={MAX_BLOG_TAG_LENGTH}
            />
            <Button
              type="button"
              variant="outline"
              className="shrink-0"
              onClick={addTag}
              disabled={disabled || !tagDraft.trim()}
            >
              เพิ่ม
            </Button>
          </div>
        ) : (
          <p className="mt-2 text-xs text-muted-foreground">
            ครบจำนวนแท็กสูงสุด — ลบแท็กเพื่อเพิ่มใหม่
          </p>
        )}
        {errors.tags?.message ? (
          <p className="mt-1 text-xs text-danger" role="alert">
            {errors.tags.message as string}
          </p>
        ) : null}
        {tags.length > 0 ? (
          <ul className="mt-2 flex flex-wrap gap-2">
            {tags.map((tag, index) => (
              <li key={`${tag}-${index}`}>
                <Badge className="gap-1 border border-border bg-surface pr-1">
                  {tag}
                  <button
                    type="button"
                    className="rounded p-0.5 hover:bg-surface"
                    aria-label={`ลบแท็ก ${tag}`}
                    onClick={() => removeTag(index)}
                    disabled={disabled}
                  >
                    <HiXMark className="size-3.5" aria-hidden="true" />
                  </button>
                </Badge>
              </li>
            ))}
          </ul>
        ) : null}

        {autoTags.length > 0 ? (
          <BlogSeoDisclosure
            summary={`แท็กอัตโนมัติ (${autoTags.length.toLocaleString('th-TH')} — อ่านอย่างเดียว)`}
            className="mt-3"
          >
            <ul className="flex flex-wrap gap-2">
              {autoTags.map((tag) => (
                <li key={tag}>
                  <Badge status="draft" className="opacity-90">
                    {tag}
                  </Badge>
                </li>
              ))}
            </ul>
          </BlogSeoDisclosure>
        ) : null}
      </div>

      <div
        data-testid="blog-seo-snippet-preview"
        className="rounded-lg border border-border bg-surface/50 px-3 py-2.5 text-sm"
      >
        <p className="text-xs font-medium text-muted-foreground">ตัวอย่างในผลค้นหา</p>
        <p className="mt-1 font-medium text-ink text-balance">{snippetTitle || '—'}</p>
        <p className="mt-0.5 line-clamp-2 text-muted-foreground text-pretty">
          {snippetDescription || '—'}
        </p>
        {usingArticleDefaults ? (
          <p className="mt-2 text-xs text-muted-foreground text-pretty">
            ใช้หัวข้อและคำอธิบายสั้นจากด้านบน — เปิดด้านล่างหากต้องการกำหนดเอง
          </p>
        ) : null}
      </div>

      <BlogSeoDisclosure
        summary="ปรับชื่อและคำอธิบายในผลค้นหา (ไม่บังคับ)"
        defaultOpen={hasCustomSeo}
      >
        <div>
          <div className="flex items-center justify-between gap-2">
            <Label htmlFor="blog-seo-title">ชื่อ SEO</Label>
            <span
              id="blog-seo-title-count"
              className="shrink-0 text-xs text-muted-foreground"
              aria-live="polite"
            >
              {seoTitle.length.toLocaleString('th-TH')}/
              {MAX_BLOG_SEO_TITLE_LENGTH.toLocaleString('th-TH')}
            </span>
          </div>
          <Input
            id="blog-seo-title"
            className="mt-1.5"
            {...register('seoTitle')}
            disabled={disabled}
            placeholder="ปล่อยว่างเพื่อใช้หัวข้อบทความ"
            aria-describedby="blog-seo-title-count"
          />
        </div>
        <div>
          <div className="flex items-center justify-between gap-2">
            <Label htmlFor="blog-seo-description">คำอธิบายเมตา</Label>
            <span
              id="blog-seo-description-count"
              className="shrink-0 text-xs text-muted-foreground"
              aria-live="polite"
            >
              {seoDescription.length.toLocaleString('th-TH')}/
              {MAX_BLOG_SEO_DESCRIPTION_LENGTH.toLocaleString('th-TH')}
            </span>
          </div>
          <Textarea
            id="blog-seo-description"
            rows={2}
            className="mt-1.5"
            {...register('seoDescription')}
            disabled={disabled}
            placeholder="ปล่อยว่างเพื่อใช้คำอธิบายสั้น"
            aria-describedby="blog-seo-description-count"
          />
        </div>
      </BlogSeoDisclosure>

      <BlogSeoDisclosure
        summary={`ลิงก์ที่เกี่ยวข้อง (${relatedLinkRefs.length.toLocaleString('th-TH')}/${MAX_BLOG_RELATED_LINKS.toLocaleString('th-TH')})`}
        defaultOpen={relatedLinkRefs.length > 0}
      >
        {relatedLinkRefs.length > 0 ? (
          <ul className="space-y-2">
            {relatedLinkRefs.map((ref, index) => (
              <li
                key={`${ref.type}-${ref.targetId}`}
                className="flex items-center justify-between gap-2 rounded-md border border-border px-2.5 py-2 text-sm"
              >
                <span className="flex min-w-0 items-center gap-2">
                  <Badge
                    className={cn('shrink-0 border border-border bg-surface text-muted-foreground')}
                  >
                    {ref.type === 'blog' ? 'บทความ' : 'สินค้า'}
                  </Badge>
                  <span className="truncate">{labelForRef(ref)}</span>
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="shrink-0"
                  onClick={() => removeRelatedLink(index)}
                  disabled={disabled}
                >
                  ลบ
                </Button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">
            ยังไม่มีลิงก์ — เพิ่มบทความหรือสินค้าด้านล่าง
          </p>
        )}

        <RelatedLinkAddSection
          disabled={disabled || relatedLinkRefs.length >= MAX_BLOG_RELATED_LINKS}
          blogOptions={blogOptions}
          selectedKeys={selectedKeys}
          onAddBlog={(id) => addRelatedLink('blog', id)}
          productSearch={productSearch}
          onProductSearchChange={setProductSearch}
          productItems={productResults?.items ?? []}
          onAddProduct={(id) => addRelatedLink('product', id)}
        />
      </BlogSeoDisclosure>

      <BlogFaqEditorSection
        disabled={disabled}
        faqs={faqs}
        errors={errors}
        setValue={setValue}
        defaultOpen={faqs.length > 0}
      />

      <BlogCustomJsonLdField
        control={control}
        register={register}
        setValue={setValue}
        clearErrors={clearErrors}
        errors={errors}
        disabled={disabled}
      />
    </div>
  );
}

type AddRelatedProps = {
  disabled: boolean;
  blogOptions: BlogPost[];
  selectedKeys: Set<string>;
  onAddBlog: (id: string) => void;
  productSearch: string;
  onProductSearchChange: (value: string) => void;
  productItems: { id: string; name: string }[];
  onAddProduct: (id: string) => void;
};

function RelatedLinkAddSection({
  disabled,
  blogOptions,
  selectedKeys,
  onAddBlog,
  productSearch,
  onProductSearchChange,
  productItems,
  onAddProduct,
}: AddRelatedProps) {
  const [blogPick, setBlogPick] = useState('');

  return (
    <div className="space-y-4">
      <div>
        <Label htmlFor="related-blog-pick">บทความ</Label>
        <div className="mt-1.5 flex gap-2">
          <Select
            value={blogPick}
            onValueChange={setBlogPick}
            disabled={disabled || blogOptions.length === 0}
          >
            <SelectTrigger id="related-blog-pick" className="min-w-0 flex-1">
              <SelectValue placeholder="เลือกบทความ" />
            </SelectTrigger>
            <SelectContent>
              {blogOptions.map((post) => (
                <SelectItem
                  key={post.id}
                  value={post.id}
                  disabled={selectedKeys.has(`blog:${post.id}`)}
                >
                  {post.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            type="button"
            variant="outline"
            className="shrink-0"
            disabled={disabled || !blogPick}
            aria-label="เพิ่มบทความที่เลือก"
            onClick={() => {
              if (blogPick) {
                onAddBlog(blogPick);
                setBlogPick('');
              }
            }}
          >
            เพิ่ม
          </Button>
        </div>
      </div>
      <div>
        <Label htmlFor="related-product-search">สินค้า</Label>
        <Input
          id="related-product-search"
          className="mt-1.5"
          value={productSearch}
          onChange={(event) => onProductSearchChange(event.target.value)}
          disabled={disabled}
          placeholder="ค้นหาชื่อสินค้า (อย่างน้อย 2 ตัวอักษร)"
        />
        {productSearch.trim().length >= 2 ? (
          <ul className="mt-2 max-h-28 space-y-1 overflow-y-auto">
            {productItems.length === 0 ? (
              <li className="text-xs text-muted-foreground">ไม่พบสินค้า</li>
            ) : (
              productItems.map((product) => {
                const taken = selectedKeys.has(`product:${product.id}`);
                return (
                  <li key={product.id}>
                    <button
                      type="button"
                      className={cn(
                        'flex w-full items-center justify-between rounded-md px-2 py-1.5 text-left text-sm hover:bg-surface',
                        taken && 'opacity-50',
                      )}
                      disabled={disabled || taken}
                      onClick={() => onAddProduct(product.id)}
                    >
                      <span className="truncate">{product.name}</span>
                      <span className="text-xs text-muted-foreground">
                        {taken ? 'เลือกแล้ว' : 'เพิ่ม'}
                      </span>
                    </button>
                  </li>
                );
              })
            )}
          </ul>
        ) : null}
      </div>
    </div>
  );
}

type FaqSectionProps = {
  disabled: boolean;
  faqs: BlogPostFormValues['faqs'];
  errors: FieldErrors<BlogPostFormValues>;
  setValue: UseFormSetValue<BlogPostFormValues>;
  defaultOpen: boolean;
};

function BlogFaqEditorSection({ disabled, faqs, errors, setValue, defaultOpen }: FaqSectionProps) {
  return (
    <BlogSeoDisclosure
      summary={`คำถามที่พบบ่อย (${faqs.length.toLocaleString('th-TH')}/${MAX_BLOG_FAQ_ITEMS.toLocaleString('th-TH')})`}
      defaultOpen={defaultOpen}
    >
      <div className="flex justify-end">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={disabled || faqs.length >= MAX_BLOG_FAQ_ITEMS}
          onClick={() =>
            setValue('faqs', [...faqs, { question: '', answer: '' }], { shouldDirty: true })
          }
        >
          <HiPlus className="size-4" aria-hidden="true" />
          เพิ่มคำถาม
        </Button>
      </div>
      {errors.faqs?.message ? (
        <p className="text-xs text-danger" role="alert">
          {errors.faqs.message as string}
        </p>
      ) : null}
      {faqs.length === 0 ? (
        <p className="text-sm text-muted-foreground">ยังไม่มี FAQ — จะไม่แสดงบนหน้าร้าน</p>
      ) : (
        <ul className="space-y-3">
          {faqs.map((_, index) => (
            <li key={index} className="space-y-2 rounded-lg border border-border p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-muted-foreground">คำถาม {index + 1}</span>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={disabled}
                  onClick={() =>
                    setValue(
                      'faqs',
                      faqs.filter((__, i) => i !== index),
                      { shouldDirty: true },
                    )
                  }
                >
                  ลบ
                </Button>
              </div>
              <Input
                id={`faq-q-${index}`}
                aria-label="คำถาม"
                value={faqs[index]?.question ?? ''}
                onChange={(event) => {
                  const next = [...faqs];
                  next[index] = { ...next[index], question: event.target.value };
                  setValue('faqs', next, { shouldDirty: true });
                }}
                disabled={disabled}
                placeholder="คำถาม"
              />
              {errors.faqs?.[index]?.question?.message ? (
                <p className="text-xs text-danger">{errors.faqs[index]?.question?.message}</p>
              ) : null}
              <Textarea
                id={`faq-a-${index}`}
                rows={2}
                aria-label="คำตอบ"
                value={faqs[index]?.answer ?? ''}
                onChange={(event) => {
                  const next = [...faqs];
                  next[index] = { ...next[index], answer: event.target.value };
                  setValue('faqs', next, { shouldDirty: true });
                }}
                disabled={disabled}
                placeholder="คำตอบ"
              />
              {errors.faqs?.[index]?.answer?.message ? (
                <p className="text-xs text-danger">{errors.faqs[index]?.answer?.message}</p>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </BlogSeoDisclosure>
  );
}
