import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import AdminSearchSynonymsPage from './page';

vi.mock('@/hooks/useSearchAdmin', () => ({
  useSearchSynonyms: () => ({
    data: [
      {
        id: 's1',
        terms: ['royal', 'rc'],
        expansion: 'Royal Canin',
        isActive: true,
        updatedAt: new Date(),
      },
    ],
    isLoading: false,
    error: null,
  }),
  useCreateSearchSynonym: () => ({ mutateAsync: vi.fn(), isPending: false }),
  useUpdateSearchSynonym: () => ({ mutate: vi.fn(), isPending: false }),
  useDeleteSearchSynonym: () => ({ mutateAsync: vi.fn(), isPending: false }),
}));

describe('AdminSearchSynonymsPage', () => {
  it('renders guidance, example, cross-link, and list', () => {
    render(<AdminSearchSynonymsPage />);

    expect(screen.getByRole('heading', { name: 'ขยายคำค้น' })).toBeInTheDocument();
    expect(screen.getByText(/ตัวอย่าง:/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'ติดคำบนสินค้า' })).toHaveAttribute(
      'href',
      '/admin/search/keywords',
    );
    expect(screen.getByText(/ลูกค้าพิมพ์:/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'เพิ่มการขยายคำ' })).toBeInTheDocument();
  });
});
