import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Product } from '@/types';
import EditProductPage from './page';

// jsdom doesn't implement scrollIntoView, which Radix Select calls when opening.
Element.prototype.scrollIntoView = vi.fn();

const baseProduct: Product = {
  id: 'prod-1',
  storeId: 'store-1',
  name: 'อาหารสุนัขออร์แกนิก',
  slug: 'organic-dog-food',
  description: 'อาหารคุณภาพสูงสำหรับสุนัข',
  basePrice: 590,
  warning: '',
  expiryDate: '2027-01-15',
  status: 'draft',
  categoryId: 'cat-1',
  petTypeId: 'pet-1',
  brandId: 'brand-1',
  tags: [],
  tagIds: ['tag-1'],
  images: [
    {
      id: 'img-1',
      imageUrl: 'https://cdn.example.com/dog-food.jpg',
      sortOrder: 0,
      isThumbnail: true,
    },
  ],
  variants: [{ id: 'v1', sku: 'SKU1', price: 100, stockQuantity: 5 }],
};

let mockProduct: Product = baseProduct;
const updateMutateAsync = vi.fn().mockResolvedValue({});

// Avoid loading BlockNote/Mantine in page tests (jsdom lacks pointer APIs).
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
          aria-label="รายละเอียด"
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
      );
    }
    return MockBlockEditor;
  },
}));

vi.mock('next/navigation', () => ({
  useParams: () => ({ id: 'prod-1' }),
  useRouter: () => ({ push: vi.fn() }),
}));

vi.mock('@/hooks/useProduct', () => ({
  useProduct: () => ({ data: mockProduct, isLoading: false, error: null }),
}));

vi.mock('@/hooks/useProductMutations', () => ({
  useUpdateProduct: () => ({
    mutateAsync: updateMutateAsync,
    isPending: false,
    error: null,
  }),
  usePublishProduct: () => ({ mutateAsync: vi.fn(), isPending: false, error: null }),
  useDeleteProduct: () => ({ mutateAsync: vi.fn(), isPending: false, error: null }),
}));

vi.mock('@/hooks/useShipping', () => ({
  useMyStoreShippingOptions: () => ({ data: [{ id: 'ship-1' }], isLoading: false }),
}));

vi.mock('@/hooks/useTaxonomy', () => ({
  useApprovedCategories: () => ({
    data: [
      { id: 'cat-1', name: 'อาหารสุนัข', slug: 'dog-food', status: 'approved' },
      { id: 'cat-2', name: 'ยารักษาโรคสัตว์', slug: 'vet-meds', status: 'approved' },
    ],
    isLoading: false,
  }),
  useApprovedPetTypes: () => ({
    data: [{ id: 'pet-1', name: 'สุนัข', slug: 'dog', status: 'approved' }],
    isLoading: false,
  }),
  useApprovedBrands: () => ({
    data: [{ id: 'brand-1', name: 'SoPet Foods', slug: 'sopet-foods', status: 'approved' }],
    isLoading: false,
  }),
  useApprovedTags: () => ({
    data: [{ id: 'tag-1', name: 'ออร์แกนิก', slug: 'organic', status: 'approved' }],
    isLoading: false,
  }),
  useCreateCategory: () => ({ mutateAsync: vi.fn(), isPending: false, error: null }),
  useCreatePetType: () => ({ mutateAsync: vi.fn(), isPending: false, error: null }),
  useCreateBrand: () => ({ mutateAsync: vi.fn(), isPending: false, error: null }),
  useCreateTag: () => ({ mutateAsync: vi.fn(), isPending: false, error: null }),
}));

vi.mock('@/components/vendor/product-images-manager', () => ({
  ProductImagesManager: () => <div>images-manager</div>,
}));

function renderWithQueryClient(ui: ReactNode) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });

  return render(<QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>);
}

describe('EditProductPage', () => {
  beforeEach(() => {
    mockProduct = baseProduct;
    updateMutateAsync.mockClear();
    updateMutateAsync.mockResolvedValue({});
  });

  it('renders focused sections instead of one long field list', () => {
    renderWithQueryClient(<EditProductPage />);

    expect(screen.getByRole('heading', { name: 'อาหารสุนัขออร์แกนิก' })).toBeInTheDocument();
    expect(screen.getByText('แก้ไขข้อมูลสินค้า รูปภาพ และราคา')).toBeInTheDocument();
    expect(screen.queryByText(/จัดการตัวเลือกได้ที่หน้ารายการตัวเลือก/)).not.toBeInTheDocument();

    expect(screen.getByRole('heading', { name: 'ข้อมูลพื้นฐาน' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'รูปภาพสินค้า' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'ราคาขีดฆ่า' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'การจัดหมวดหมู่' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'ราคา' })).not.toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'รายละเอียดเพิ่มเติม (ไม่บังคับ)' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'การเผยแพร่' })).toBeInTheDocument();
    expect(screen.getByText('โซนอันตราย')).toBeInTheDocument();
  });

  it('shows a single, obvious publish control with the checklist alongside it', () => {
    renderWithQueryClient(<EditProductPage />);

    expect(screen.getByLabelText('สถานะสินค้า')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'เผยแพร่สินค้า' })).toBeEnabled();
    expect(screen.getAllByText('ประเภทสัตว์เลี้ยง').length).toBeGreaterThan(0);
  });

  it('does not show the price card or variants price link when the product has variants', () => {
    renderWithQueryClient(<EditProductPage />);

    expect(screen.queryByRole('heading', { name: 'ราคา' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'จัดการตัวเลือก' })).not.toBeInTheDocument();
    expect(screen.queryByLabelText('ราคาฐาน')).not.toBeInTheDocument();
    expect(screen.getByLabelText('ราคาขีดฆ่า (บาท)')).toBeInTheDocument();
  });

  it('removes the sticky global cancel/save footer and uses section save buttons', () => {
    renderWithQueryClient(<EditProductPage />);

    expect(screen.queryByRole('link', { name: 'ยกเลิก' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'บันทึก' })).not.toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: 'บันทึกส่วนนี้' })).toHaveLength(3);
  });

  it('saves only basic info fields from that section button', async () => {
    const user = userEvent.setup();
    renderWithQueryClient(<EditProductPage />);

    const nameInput = screen.getByRole('textbox', { name: /ชื่อสินค้า/ });
    await waitFor(() => {
      expect(nameInput).toHaveValue('อาหารสุนัขออร์แกนิก');
    });
    await user.clear(nameInput);
    await user.type(nameInput, 'ชื่อสินค้าใหม่');

    const [basicSave] = screen.getAllByRole('button', { name: 'บันทึกส่วนนี้' });
    await user.click(basicSave);

    await waitFor(() => {
      expect(updateMutateAsync).toHaveBeenCalledWith({
        id: 'prod-1',
        input: {
          name: 'ชื่อสินค้าใหม่',
          description: 'อาหารคุณภาพสูงสำหรับสุนัข',
        },
      });
    });

    expect(await screen.findByText('บันทึกแล้ว')).toBeInTheDocument();
  });

  it('saves compareAtPrice from the strikethrough pricing section', async () => {
    const user = userEvent.setup();
    mockProduct = { ...baseProduct, compareAtPrice: 690 };
    renderWithQueryClient(<EditProductPage />);

    const compareAtInput = screen.getByLabelText('ราคาขีดฆ่า (บาท)');
    await waitFor(() => {
      expect(compareAtInput).toHaveValue(690);
    });
    await user.clear(compareAtInput);
    await user.type(compareAtInput, '1000');

    const [, pricingSave] = screen.getAllByRole('button', { name: 'บันทึกส่วนนี้' });
    await user.click(pricingSave);

    await waitFor(() => {
      expect(updateMutateAsync).toHaveBeenCalledWith({
        id: 'prod-1',
        input: {
          compareAtPrice: 1000,
        },
      });
    });
  });

  it('clears compareAtPrice when the strikethrough field is emptied', async () => {
    const user = userEvent.setup();
    mockProduct = { ...baseProduct, compareAtPrice: 690 };
    renderWithQueryClient(<EditProductPage />);

    const compareAtInput = screen.getByLabelText('ราคาขีดฆ่า (บาท)');
    await waitFor(() => {
      expect(compareAtInput).toHaveValue(690);
    });
    await user.clear(compareAtInput);

    const [, pricingSave] = screen.getAllByRole('button', { name: 'บันทึกส่วนนี้' });
    await user.click(pricingSave);

    await waitFor(() => {
      expect(updateMutateAsync).toHaveBeenCalledWith({
        id: 'prod-1',
        input: {
          compareAtPrice: null,
        },
      });
    });
  });

  it('shows section copy that explains autosave and customer-facing fields', () => {
    renderWithQueryClient(<EditProductPage />);

    expect(
      screen.getByText('ชื่อและรายละเอียดสินค้าที่ลูกค้าจะเห็นบนหน้าร้าน'),
    ).toBeInTheDocument();
    expect(screen.getByText('บันทึกอัตโนมัติเมื่อมีการเปลี่ยนแปลง')).toBeInTheDocument();
    expect(screen.getByLabelText('ประเภทการแสดงสินค้า')).toBeInTheDocument();
    expect(
      screen.getByText('ประเภทการแสดง คำเตือน และวันหมดอายุ — คลิกเพื่อเปิดแก้ไข'),
    ).toBeInTheDocument();
    expect(screen.getByText(/ราคาเดิมถาวรระดับสินค้า \(ไม่แยก SKU\)/)).toBeInTheDocument();
  });

  it('autosaves taxonomy after debounce when category changes', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    renderWithQueryClient(<EditProductPage />);

    const categoryTrigger = screen.getByLabelText('หมวดหมู่');
    await waitFor(() => {
      expect(within(categoryTrigger).getByText('อาหารสุนัข')).toBeInTheDocument();
    });

    await user.click(categoryTrigger);
    await user.click(screen.getByRole('option', { name: 'ยารักษาโรคสัตว์' }));

    await vi.advanceTimersByTimeAsync(600);

    await waitFor(() => {
      expect(updateMutateAsync).toHaveBeenCalledWith({
        id: 'prod-1',
        input: {
          categoryId: 'cat-2',
        },
      });
    });

    vi.useRealTimers();
  });

  it('updates the publish checklist when the name field is cleared', async () => {
    const user = userEvent.setup();
    renderWithQueryClient(<EditProductPage />);

    expect(screen.getByRole('button', { name: 'เผยแพร่สินค้า' })).toBeEnabled();

    const nameInput = screen.getByRole('textbox', { name: /ชื่อสินค้า/ });
    await waitFor(() => {
      expect(nameInput).toHaveValue('อาหารสุนัขออร์แกนิก');
    });
    await user.clear(nameInput);

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'เผยแพร่สินค้า' })).toBeDisabled();
    });
  });
});
