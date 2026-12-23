import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import AdminSearchKeywordsPage from './page';

vi.mock('@/hooks/useSearchAdmin', () => ({
  useSearchKeywordRules: () => ({
    data: [
      {
        id: 'r1',
        keyword: 'ยาเห็บ',
        matchTerms: ['bravecto'],
        isActive: true,
        updatedAt: new Date(),
      },
    ],
    isLoading: false,
    error: null,
  }),
  useCreateSearchKeywordRule: () => ({ mutateAsync: vi.fn(), isPending: false }),
  useUpdateSearchKeywordRule: () => ({
    mutate: vi.fn(),
    mutateAsync: vi.fn().mockResolvedValue({}),
    isPending: false,
  }),
  useDeleteSearchKeywordRule: () => ({ mutateAsync: vi.fn(), isPending: false }),
  useReapplySearchKeywords: () => ({ mutateAsync: vi.fn(), isPending: false }),
  useAdminProductKeywordLookup: () => ({ data: [], isFetching: false }),
  useUpdateProductSearchKeywords: () => ({ mutateAsync: vi.fn(), isPending: false }),
}));

vi.mock('@/hooks/useProduct', () => ({
  useProduct: () => ({ data: null, isLoading: false, error: null }),
}));

vi.mock('@/hooks/useProductMutations', () => ({
  useUpdateProduct: () => ({ mutateAsync: vi.fn(), isPending: false }),
}));

describe('AdminSearchKeywordsPage', () => {
  it('renders keyword rules and create form', () => {
    render(<AdminSearchKeywordsPage />);
    expect(screen.getByRole('heading', { name: 'ติดคำบนสินค้า' })).toBeInTheDocument();
    expect(screen.getByText(/ติดเมื่อสินค้ามี:/)).toBeInTheDocument();
    expect(screen.getByText(/ตัวอย่าง:/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'ขยายคำค้น' })).toHaveAttribute(
      'href',
      '/admin/search/synonyms',
    );
    expect(screen.getByRole('button', { name: 'เพิ่มกฎติดคำ' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'แก้ไข' })).toBeInTheDocument();
  });

  it('opens inline edit for a keyword rule', async () => {
    const user = userEvent.setup();
    render(<AdminSearchKeywordsPage />);

    await user.click(screen.getByRole('button', { name: 'แก้ไข' }));

    expect(document.getElementById('edit-keyword-r1')).toHaveValue('ยาเห็บ');
    expect(document.getElementById('edit-match-r1')).toHaveValue('bravecto');
    expect(screen.getByRole('button', { name: 'บันทึก' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'ยกเลิก' })).toBeInTheDocument();
  });
});
