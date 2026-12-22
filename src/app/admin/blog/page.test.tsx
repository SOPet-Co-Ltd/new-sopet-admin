import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import AdminBlogPage from './page';
import { BlogPostStatus } from '@/lib/graphql/generated/graphql';

const useAdminBlogPostsPage = vi.fn();

vi.mock('@/hooks/useBlog', () => ({
  useAdminBlogPostsPage: () => useAdminBlogPostsPage(),
  useAdminBlogPosts: () => ({
    data: [],
    isLoading: false,
    error: null,
    refetch: vi.fn(),
  }),
}));

vi.mock('@/hooks/usePlatformStorefrontUrl', () => ({
  usePlatformStorefrontUrl: () => ({
    data: 'https://www.sopet.org',
    isLoading: false,
  }),
}));

const samplePost = {
  id: 'post-1',
  title: 'ยาหมัดสำหรับสุนัข',
  slug: 'flea-dog',
  excerpt: 'สรุป',
  bodyMarkdown: 'เนื้อหา',
  coverImageUrl: null,
  status: BlogPostStatus.Published,
  publishedAt: '2026-01-01T00:00:00.000Z',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-02T00:00:00.000Z',
  tags: [],
  autoTags: [],
  authorName: 'Sopet',
  seoTitle: null,
  seoDescription: null,
  faqs: [],
  relatedLinkRefs: [],
  relatedLinks: [],
};

describe('AdminBlogPage', () => {
  beforeEach(() => {
    useAdminBlogPostsPage.mockReset();
  });

  it('shows skeleton while loading', () => {
    useAdminBlogPostsPage.mockReturnValue({
      data: undefined,
      isLoading: true,
      error: null,
      refetch: vi.fn(),
      isFetching: false,
    });

    render(<AdminBlogPage />);

    expect(screen.getByLabelText('กำลังโหลดบทความ')).toBeInTheDocument();
  });

  it('lists posts when loaded', () => {
    useAdminBlogPostsPage.mockReturnValue({
      data: {
        items: [samplePost],
        pagination: { page: 1, limit: 20, total: 1, totalPages: 1 },
      },
      isLoading: false,
      error: null,
      refetch: vi.fn(),
      isFetching: false,
    });

    render(<AdminBlogPage />);

    expect(screen.getByRole('link', { name: 'ยาหมัดสำหรับสุนัข' })).toHaveAttribute(
      'href',
      '/admin/blog/post-1/edit',
    );
    expect(screen.getByText('เผยแพร่')).toBeInTheDocument();
    expect(screen.getByText('/blog/flea-dog')).toBeInTheDocument();
    expect(screen.getByText('แสดง 1–1 จาก 1 รายการ')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /หน้าร้าน/ })).toHaveAttribute(
      'href',
      'https://www.sopet.org/blog/flea-dog',
    );
  });

  it('shows pagination controls when multiple pages exist', () => {
    useAdminBlogPostsPage.mockReturnValue({
      data: {
        items: [samplePost],
        pagination: { page: 1, limit: 20, total: 25, totalPages: 2 },
      },
      isLoading: false,
      error: null,
      refetch: vi.fn(),
      isFetching: false,
    });

    render(<AdminBlogPage />);

    expect(screen.getByText('หน้า 1 จาก 2')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'ถัดไป' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'ก่อนหน้า' })).toBeDisabled();
  });
});
