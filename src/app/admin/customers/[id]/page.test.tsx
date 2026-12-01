import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import AdminCustomerEditPage from './page';

const mutateAsync = vi.fn();
const setActiveMutate = vi.fn();

const mockCustomer = {
  id: 'cust-1',
  phone: '0812345678',
  fullName: 'สมชาย ใจดี',
  email: 'somchai@example.com',
  dateOfBirth: '1990-05-15',
  isVerified: true,
  isActive: true,
  lastLoginAt: '2026-01-10T08:00:00.000Z',
  createdAt: '2025-12-01T10:00:00.000Z',
  updatedAt: '2026-01-10T08:00:00.000Z',
  insights: {
    totalSpent: 2500,
    orderCount: 2,
    averageOrderValue: 1250,
    lastOrderAt: '2026-01-08T12:00:00.000Z',
    addressCount: 1,
    favoriteCount: 3,
    recentOrders: [
      {
        id: 'order-1',
        orderNumber: 'ORD-001',
        status: 'paid',
        total: 1500,
        createdAt: '2026-01-08T12:00:00.000Z',
        items: [
          {
            productName: 'อาหารสุนัขพรีเมียม',
            quantity: 1,
            unitPrice: 1500,
            subtotal: 1500,
          },
        ],
      },
    ],
  },
};

const useAdminCustomerDetailMock = vi.fn();

vi.mock('next/navigation', () => ({
  useParams: () => ({ id: 'cust-1' }),
  useRouter: () => ({ push: vi.fn() }),
}));

vi.mock('@/components/ui/date-picker', () => ({
  DatePicker: ({ id }: { id: string }) => <input id={id} aria-label="วันเกิด" readOnly />,
}));

vi.mock('@/hooks/useAdminCustomers', () => ({
  useAdminCustomerDetail: (...args: unknown[]) => useAdminCustomerDetailMock(...args),
  useUpdateCustomerAsAdmin: () => ({
    mutateAsync,
    isPending: false,
    isError: false,
    error: null,
  }),
  useSetCustomerActive: () => ({
    mutate: setActiveMutate,
    isPending: false,
    isError: false,
    error: null,
  }),
  useVerifyCustomerPhoneAsAdmin: () => ({
    mutateAsync: vi.fn(),
    isPending: false,
    isError: false,
    error: null,
    reset: vi.fn(),
  }),
  useAdminCustomerAddresses: () => ({
    data: [],
    isLoading: false,
    isError: false,
    error: null,
  }),
  useCreateCustomerAddressAsAdmin: () => ({
    mutateAsync: vi.fn(),
    isPending: false,
    isError: false,
    error: null,
  }),
  useUpdateCustomerAddressAsAdmin: () => ({
    mutateAsync: vi.fn(),
    isPending: false,
    isError: false,
    error: null,
  }),
  useDeleteCustomerAddressAsAdmin: () => ({
    mutateAsync: vi.fn(),
    isPending: false,
    isError: false,
    error: null,
  }),
  useSetCustomerDefaultAddressAsAdmin: () => ({
    mutateAsync: vi.fn(),
    isPending: false,
    isError: false,
    error: null,
  }),
}));

vi.mock('@/hooks/useCustomerSummaries', () => ({
  useCustomerPurchaseSummary: () => ({
    data: {
      year: 2026,
      month: 3,
      purchasesInMonth: 2,
      averageOrderValue: 1250,
      cohortLabel: 'old',
      cohortLabelTh: 'ลูกค้าเก่า',
      lastOrderAt: '2026-01-08T12:00:00.000Z',
      monthsSinceLastOrder: 2,
      daysSinceLastOrder: 16,
    },
    isLoading: false,
    error: null,
  }),
  useStoreCustomerSummary: vi.fn(),
}));

describe('AdminCustomerEditPage', () => {
  beforeEach(() => {
    useAdminCustomerDetailMock.mockReturnValue({
      data: mockCustomer,
      isLoading: false,
      error: null,
    });
  });

  it('renders customer insights, account info, and order history', () => {
    render(<AdminCustomerEditPage />);

    expect(screen.getByRole('heading', { name: 'สมชาย ใจดี' })).toBeInTheDocument();
    expect(screen.getByText('0812345678')).toBeInTheDocument();
    expect(screen.getByText('ใช้งานอยู่')).toBeInTheDocument();
    expect(screen.getByText('ยืนยันแล้ว')).toBeInTheDocument();
    expect(screen.getByText('ยอดใช้จ่ายรวม')).toBeInTheDocument();
    expect(screen.getByText('จำนวนคำสั่งซื้อ')).toBeInTheDocument();
    expect(screen.getByText('สั่งซื้อครั้งล่าสุด')).toBeInTheDocument();
    expect(screen.getByText('Purchases per Month')).toBeInTheDocument();
    expect(screen.getByText('สถานะลูกค้า')).toBeInTheDocument();
    expect(screen.getByText('ที่อยู่จัดส่งที่บันทึกไว้')).toBeInTheDocument();
    expect(screen.getByText('สินค้าที่ชอบ')).toBeInTheDocument();
    expect(screen.getByText('ORD-001')).toBeInTheDocument();
    expect(screen.getByText('อาหารสุนัขพรีเมียม')).toBeInTheDocument();
    expect(screen.getByLabelText('ชื่อ-นามสกุล')).toHaveValue('สมชาย ใจดี');
    expect(screen.getByRole('link', { name: 'กลับรายการลูกค้า' })).toHaveAttribute(
      'href',
      '/admin/customers',
    );
  });

  it('shows a skeleton while loading', () => {
    useAdminCustomerDetailMock.mockReturnValue({
      data: undefined,
      isLoading: true,
      error: null,
    });

    render(<AdminCustomerEditPage />);

    expect(screen.getByLabelText('กำลังโหลดรายละเอียดลูกค้า')).toBeInTheDocument();
  });

  it('renders a read-only guest profile without account editing', () => {
    useAdminCustomerDetailMock.mockReturnValue({
      data: {
        id: 'guest:0899999999',
        phone: '0899999999',
        fullName: 'Guest Buyer',
        email: null,
        dateOfBirth: null,
        isVerified: false,
        isActive: true,
        isGuest: true,
        lastLoginAt: null,
        createdAt: '2026-02-01T00:00:00.000Z',
        updatedAt: '2026-02-01T00:00:00.000Z',
        insights: {
          totalSpent: 900,
          orderCount: 1,
          averageOrderValue: 900,
          lastOrderAt: '2026-02-01T00:00:00.000Z',
          addressCount: 0,
          favoriteCount: 0,
          recentOrders: [
            {
              id: 'order-guest-1',
              orderNumber: 'ORD-GUEST',
              status: 'paid',
              total: 900,
              createdAt: '2026-02-01T00:00:00.000Z',
              items: [
                {
                  productName: 'Dog Treats',
                  quantity: 1,
                  unitPrice: 900,
                  subtotal: 900,
                },
              ],
            },
          ],
        },
      },
      isLoading: false,
      error: null,
    });

    render(<AdminCustomerEditPage />);

    expect(screen.getByRole('heading', { name: 'Guest Buyer' })).toBeInTheDocument();
    expect(screen.getByText('ผู้เยี่ยมชม')).toBeInTheDocument();
    expect(screen.getByText('ข้อมูลติดต่อ')).toBeInTheDocument();
    expect(screen.getByText('ORD-GUEST')).toBeInTheDocument();
    expect(screen.queryByText('แก้ไขข้อมูลลูกค้า')).not.toBeInTheDocument();
    expect(screen.queryByLabelText('ชื่อ-นามสกุล')).not.toBeInTheDocument();
    expect(screen.queryByText('ที่อยู่จัดส่งที่บันทึกไว้')).not.toBeInTheDocument();
  });

  it('shows an error with a recovery link when the customer is missing', () => {
    useAdminCustomerDetailMock.mockReturnValue({
      data: undefined,
      isLoading: false,
      error: new Error('โหลดไม่สำเร็จ'),
    });

    render(<AdminCustomerEditPage />);

    expect(screen.getByRole('alert')).toHaveTextContent('ไม่พบลูกค้า');
    expect(screen.getByRole('link', { name: 'กลับรายการลูกค้า' })).toHaveAttribute(
      'href',
      '/admin/customers',
    );
  });
});
