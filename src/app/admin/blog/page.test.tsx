import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import AdminBlogPage from './page';
import { BlogPostStatus } from '@/lib/graphql/generated/graphql';

const useAdminBlogPosts = vi.fn();

vi.mock('@/hooks/useBlog', () => ({
  useAdminBlogPosts: () => useAdminBlogPosts(),
}));

describe('AdminBlogPage', () => {
  beforeEach(() => {
    useAdminBlogPosts.mockReset();
  });

  it('shows skeleton while loading', () => {
    useAdminBlogPosts.mockReturnValue({
      data: [],
      isLoading: true,
      error: null,
      refetch: vi.fn(),
    });

    render(<AdminBlogPage />);

    expect(screen.getByLabelText('กำลังโหลดบทความ')).toBeInTheDocument();
  });

  it('lists posts when loaded', () => {
    useAdminBlogPosts.mockReturnValue({
      data: [
        {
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
        },
      ],
      isLoading: false,
      error: null,
      refetch: vi.fn(),
    });

    render(<AdminBlogPage />);

    expect(screen.getByText('ยาหมัดสำหรับสุนัข')).toBeInTheDocument();
    expect(screen.getByText('เผยแพร่')).toBeInTheDocument();
  });
});
