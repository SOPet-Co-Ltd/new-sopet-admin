import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { BlogPostForm } from '@/components/admin/blog/blog-post-form';
import { BlogPostStatus } from '@/lib/graphql/generated/graphql';

vi.mock('next/dynamic', () => ({
  default: () => {
    function MockBlockEditor({
      id,
      value,
      onChange,
    }: {
      id: string;
      value: string;
      onChange: (value: string) => void;
    }) {
      return (
        <textarea
          id={id}
          aria-label="เนื้อหา"
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
      );
    }
    return MockBlockEditor;
  },
}));

vi.mock('@/hooks/usePlatformStorefrontUrl', () => ({
  usePlatformStorefrontUrl: () => ({
    data: 'https://www.sopet.org',
    isLoading: false,
  }),
}));

vi.mock('@/hooks/useBlog', () => ({
  useAdminBlogPosts: () => ({
    data: [
      {
        id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
        title: 'บทความอื่น',
        slug: 'other',
      },
    ],
    isLoading: false,
  }),
}));

const OTHER_POST_ID = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';

vi.mock('@/hooks/useVendorProducts', () => ({
  usePlatformProducts: () => ({
    data: { items: [{ id: 'prod-1', name: 'อาหารสุนัข' }] },
    isLoading: false,
  }),
}));

describe('BlogPostForm', () => {
  const onSubmit = vi.fn().mockResolvedValue(undefined);

  beforeEach(() => {
    onSubmit.mockClear();
  });

  it('renders core fields and back link', () => {
    render(
      <BlogPostForm
        title="แก้ไขบทความ"
        submitLabel="บันทึกการเปลี่ยนแปลง"
        onSubmit={onSubmit}
        defaultValues={{
          title: 'หัวข้อทดสอบ',
          excerpt: 'คำอธิบาย',
          bodyMarkdown: 'เนื้อหา',
          slug: 'test-post',
          status: BlogPostStatus.Draft,
        }}
      />,
    );

    expect(screen.getByRole('link', { name: /กลับไปรายการบทความ/ })).toHaveAttribute(
      'href',
      '/admin/blog',
    );
    expect(screen.getByLabelText(/^หัวข้อ/)).toHaveValue('หัวข้อทดสอบ');
    expect(screen.getByLabelText(/^คำอธิบายสั้น/)).toHaveValue('คำอธิบาย');
    expect(screen.getByLabelText('เนื้อหา')).toHaveValue('เนื้อหา');
    expect(screen.getByLabelText('Slug (ไม่บังคับ)')).toHaveValue('test-post');
  });

  it('does not show raw cover image URL text', () => {
    const longUrl = 'http://minio.example/sopet/blog/cover.webp';

    render(
      <BlogPostForm
        title="แก้ไขบทความ"
        onSubmit={onSubmit}
        defaultValues={{
          title: 'หัวข้อ',
          excerpt: 'คำอธิบาย',
          bodyMarkdown: 'เนื้อหา',
          coverImageUrl: longUrl,
        }}
      />,
    );

    expect(screen.queryByText(longUrl)).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'เปลี่ยนรูปภาพ' })).toBeInTheDocument();
  });

  it('submits trimmed values without empty slug', async () => {
    const user = userEvent.setup();

    render(
      <BlogPostForm
        title="สร้างบทความ"
        submitLabel="สร้างบทความ"
        onSubmit={onSubmit}
        defaultValues={{
          title: 'หัวข้อใหม่',
          excerpt: 'สรุป',
          bodyMarkdown: 'เนื้อหา',
          slug: '',
          status: BlogPostStatus.Draft,
        }}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'สร้างบทความ' }));

    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'หัวข้อใหม่',
        excerpt: 'สรุป',
        bodyMarkdown: 'เนื้อหา',
        slug: undefined,
        status: BlogPostStatus.Draft,
      }),
    );
  });

  it('opens preview dialog from header action', async () => {
    const user = userEvent.setup();

    render(
      <BlogPostForm
        title="แก้ไขบทความ"
        onSubmit={onSubmit}
        defaultValues={{
          title: 'ตัวอย่างหัวข้อ',
          excerpt: 'ตัวอย่างคำอธิบาย',
          bodyMarkdown: '## หัวข้อย่อย',
          status: BlogPostStatus.Draft,
        }}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'ดูตัวอย่าง' }));

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'ตัวอย่างหัวข้อ' })).toBeInTheDocument();
    expect(screen.getAllByText('ตัวอย่างคำอธิบาย').length).toBeGreaterThan(0);
  });

  it('shows delete confirm on edit mode only', async () => {
    const user = userEvent.setup();
    const onDelete = vi.fn().mockResolvedValue(undefined);

    render(
      <BlogPostForm
        title="แก้ไขบทความ"
        onSubmit={onSubmit}
        onDelete={onDelete}
        deleteConfirmLabel="บทความที่จะลบ"
        defaultValues={{
          title: 'บทความที่จะลบ',
          excerpt: 'สรุป',
          bodyMarkdown: 'เนื้อหา',
        }}
      />,
    );

    expect(screen.queryByRole('button', { name: 'สร้างบทความ' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'ลบบทความ' }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('omits delete zone in create mode', () => {
    render(<BlogPostForm title="สร้างบทความ" submitLabel="สร้างบทความ" onSubmit={onSubmit} />);

    expect(screen.queryByRole('button', { name: 'ลบบทความ' })).not.toBeInTheDocument();
  });

  it('adds and removes manual tags', async () => {
    const user = userEvent.setup();

    render(
      <BlogPostForm
        title="สร้างบทความ"
        submitLabel="สร้างบทความ"
        onSubmit={onSubmit}
        defaultValues={{
          title: 'หัวข้อ',
          excerpt: 'สรุป',
          bodyMarkdown: 'เนื้อหา',
        }}
      />,
    );

    const tagInput = screen.getByLabelText('แท็ก (คีย์เวิร์ด)');
    await user.type(tagInput, 'สุนัข{Enter}');
    expect(screen.getByText('สุนัข')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'ลบแท็ก สุนัข' }));
    expect(screen.queryByText('สุนัข')).not.toBeInTheDocument();
  });

  it('submits SEO fields and FAQ rows', async () => {
    const user = userEvent.setup();

    render(
      <BlogPostForm
        title="สร้างบทความ"
        submitLabel="สร้างบทความ"
        onSubmit={onSubmit}
        defaultValues={{
          title: 'หัวข้อ',
          excerpt: 'สรุป',
          bodyMarkdown: 'เนื้อหา',
          seoTitle: 'SEO Title',
          seoDescription: 'Meta description',
          tags: ['แมว'],
        }}
      />,
    );

    await user.click(screen.getByText('คำถามที่พบบ่อย (0/8)'));
    await user.click(screen.getByRole('button', { name: 'เพิ่มคำถาม' }));
    await user.type(screen.getByLabelText(/^คำถาม$/), 'ถามอะไร?');
    await user.type(screen.getByLabelText(/^คำตอบ$/), 'ตอบว่า');

    await user.click(screen.getByRole('button', { name: 'สร้างบทความ' }));

    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        tags: ['แมว'],
        seoTitle: 'SEO Title',
        seoDescription: 'Meta description',
        faqs: [{ question: 'ถามอะไร?', answer: 'ตอบว่า' }],
      }),
    );
  });

  it('keeps SEO UI focused on editable fields and collapsible optional blocks', () => {
    render(
      <BlogPostForm
        title="สร้างบทความ"
        submitLabel="สร้างบทความ"
        onSubmit={onSubmit}
        defaultValues={{
          title: 'หัวข้อ',
          excerpt: 'สรุป',
          bodyMarkdown: 'เนื้อหา',
        }}
      />,
    );

    expect(screen.getByLabelText('แท็ก (คีย์เวิร์ด)')).toBeInTheDocument();
    expect(screen.getByTestId('blog-seo-snippet-preview')).toBeInTheDocument();
    expect(screen.queryByText('ผู้เขียนบนหน้าร้านแสดงเป็น Sopet เสมอ')).not.toBeInTheDocument();
    expect(screen.getByText('ปรับชื่อและคำอธิบายในผลค้นหา (ไม่บังคับ)')).toBeInTheDocument();
  });

  it('shows search snippet preview from title and excerpt when SEO fields are empty', () => {
    render(
      <BlogPostForm
        title="สร้างบทความ"
        submitLabel="สร้างบทความ"
        onSubmit={onSubmit}
        defaultValues={{
          title: 'หัวข้อบทความ',
          excerpt: 'คำอธิบายสั้นของบทความ',
          bodyMarkdown: 'เนื้อหา',
          seoTitle: '',
          seoDescription: '',
        }}
      />,
    );

    const preview = screen.getByTestId('blog-seo-snippet-preview');
    expect(preview).toHaveTextContent('หัวข้อบทความ');
    expect(preview).toHaveTextContent('คำอธิบายสั้นของบทความ');
  });

  it('submits related blog link selection in payload', async () => {
    const user = userEvent.setup();

    render(
      <BlogPostForm
        title="สร้างบทความ"
        submitLabel="สร้างบทความ"
        onSubmit={onSubmit}
        defaultValues={{
          title: 'หัวข้อ',
          excerpt: 'สรุป',
          bodyMarkdown: 'เนื้อหา',
          relatedLinkRefs: [{ type: 'blog', targetId: OTHER_POST_ID }],
        }}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'สร้างบทความ' }));

    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        relatedLinkRefs: [{ type: 'blog', targetId: OTHER_POST_ID }],
      }),
    );
  });

  it('submits customJsonLd in payload', async () => {
    const user = userEvent.setup();
    const customSchema = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'VideoObject',
      name: 'Vet tutorial',
    });

    render(
      <BlogPostForm
        title="สร้างบทความ"
        submitLabel="สร้างบทความ"
        onSubmit={onSubmit}
        defaultValues={{
          title: 'หัวข้อ',
          excerpt: 'สรุป',
          bodyMarkdown: 'เนื้อหา',
          customJsonLd: customSchema,
        }}
      />,
    );

    expect(screen.getByLabelText('JSON-LD กำหนดเอง')).toHaveValue(customSchema);

    await user.click(screen.getByRole('button', { name: 'สร้างบทความ' }));

    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        customJsonLd: customSchema,
      }),
    );
  });

  it('displays detailed backend JSON-LD error on field and opens disclosure', async () => {
    const user = userEvent.setup();
    const { ApiError } = await import('@/lib/api/errors-core');
    onSubmit.mockRejectedValueOnce(
      new ApiError({
        code: 'BLOG_CUSTOM_JSON_LD_FORBIDDEN_FIELD',
        message: 'BLOG_CUSTOM_JSON_LD_FORBIDDEN_FIELD',
        status: 400,
        details: {
          code: 'BLOG_CUSTOM_JSON_LD_FORBIDDEN_FIELD',
          details: { field: 'aggregateRating', path: 'itemListElement[0].aggregateRating' },
        },
      }),
    );

    render(
      <BlogPostForm
        title="สร้างบทความ"
        submitLabel="สร้างบทความ"
        onSubmit={onSubmit}
        defaultValues={{
          title: 'หัวข้อ',
          excerpt: 'สรุป',
          bodyMarkdown: 'เนื้อหา',
          customJsonLd: '',
        }}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'สร้างบทความ' }));

    const expectedMessage =
      'ไม่อนุญาตให้มี "aggregateRating" ใน schema (พบที่ itemListElement[0].aggregateRating)';
    await waitFor(() => expect(screen.getAllByText(expectedMessage)).toHaveLength(2));
    expect(screen.getByLabelText('JSON-LD กำหนดเอง')).toBeVisible();
    expect(screen.getByLabelText('JSON-LD กำหนดเอง')).toHaveAttribute('aria-invalid', 'true');
  });

  it('inserts JSON-LD templates, appends as array, formats, and clears', async () => {
    const user = userEvent.setup();

    render(
      <BlogPostForm
        title="สร้างบทความ"
        submitLabel="สร้างบทความ"
        onSubmit={onSubmit}
        defaultValues={{
          title: 'คู่มือสุนัข',
          excerpt: 'สรุปการดูแล',
          bodyMarkdown: 'เนื้อหา',
          customJsonLd: '',
        }}
      />,
    );

    await user.click(screen.getByText('Schema เสริม (JSON-LD)'));
    await user.click(screen.getByRole('button', { name: 'VideoObject' }));

    const textarea = screen.getByLabelText('JSON-LD กำหนดเอง') as HTMLTextAreaElement;
    expect(JSON.parse(textarea.value)).toMatchObject({
      '@type': 'VideoObject',
      name: 'คู่มือสุนัข',
      description: 'สรุปการดูแล',
      embedUrl: 'https://www.youtube.com/embed/VIDEO_ID',
    });
    expect(
      screen.getByText(
        'กรุณาแก้ไขค่าตัวอย่าง "sopet.org/images/thumbnail.jpg" ก่อนบันทึก (พบที่ thumbnailUrl[0])',
      ),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'สร้างบทความ' }));
    await waitFor(() => expect(textarea).toHaveAttribute('aria-invalid', 'true'));
    expect(onSubmit).not.toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: 'ItemList' }));
    const parsedArray = JSON.parse(textarea.value) as Array<Record<string, unknown>>;
    expect(parsedArray).toHaveLength(2);
    expect(parsedArray.map((item) => item['@type'])).toEqual(['VideoObject', 'ItemList']);

    await user.click(screen.getByRole('button', { name: 'จัดรูปแบบ' }));
    expect(textarea.value).toContain('\n  {');

    await user.click(screen.getByRole('button', { name: 'ล้าง' }));
    expect(textarea.value).toBe('');
  });

  it('shows live validation error for unsafe or disallowed JSON-LD before submit', async () => {
    const user = userEvent.setup();

    render(
      <BlogPostForm
        title="สร้างบทความ"
        submitLabel="สร้างบทความ"
        onSubmit={onSubmit}
        defaultValues={{
          title: 'หัวข้อ',
          excerpt: 'สรุป',
          bodyMarkdown: 'เนื้อหา',
          customJsonLd: '{"@type":"VideoObject","contentUrl":"javascript:alert(1)"}',
        }}
      />,
    );

    const textarea = screen.getByLabelText('JSON-LD กำหนดเอง');
    expect(textarea).toHaveAttribute('aria-invalid', 'true');
    expect(
      screen.getByText(
        'ไม่อนุญาตให้ใช้ URL แบบ javascript:, vbscript: หรือ data: (พบที่ contentUrl)',
      ),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'ล้าง' }));
    expect(textarea).toHaveAttribute('aria-invalid', 'false');
  });
});
