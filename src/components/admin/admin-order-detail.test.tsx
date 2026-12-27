import { render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AdminOrderDetail } from './admin-order-detail';
import type { AdminOrder } from '@/lib/api/admin-orders';
import { ADMIN_DEBUG_STORAGE_KEY, ADMIN_DEBUG_STORAGE_VALUE } from '@/lib/admin-debug';

vi.mock('@/hooks/useAdminOrders', () => ({
  useUpdateAdminOrderStatus: () => ({
    mutateAsync: vi.fn(),
    isPending: false,
    isError: false,
    error: null,
    reset: vi.fn(),
  }),
  useUpdateAdminOrderShippingAddress: () => ({
    mutateAsync: vi.fn(),
    isPending: false,
    isError: false,
    error: null,
    reset: vi.fn(),
  }),
}));

const multiStoreOrder: AdminOrder = {
  order: {
    id: 'order-1',
    orderNumber: 'ORD-100',
    status: 'paid',
    createdAt: '2026-01-01T10:00:00.000Z',
    subtotal: 500,
    shippingFee: 80,
    discountAmount: 0,
    total: 580,
    paymentMethod: 'promptpay',
    guestName: null,
    guestPhone: null,
    guestEmail: null,
    shippingAddress: {
      fullName: 'Somchai',
      phone: '0811111111',
      addressLine1: '123 Main',
      amphoe: 'Bang Kapi',
      province: 'Bangkok',
      postalCode: '10240',
    },
    storeShippings: [
      { storeId: 'store-1', optionName: 'Standard', shippingFee: 40 },
      { storeId: 'store-2', optionName: 'Express', shippingFee: 40 },
    ],
    items: [
      {
        id: 'item-1',
        storeId: 'store-1',
        productName: 'Dog Food',
        unitPrice: 250,
        quantity: 1,
        subtotal: 250,
        fulfillmentStatus: 'pending',
        trackingNumber: null,
      },
      {
        id: 'item-2',
        storeId: 'store-2',
        productName: 'Cat Litter',
        unitPrice: 250,
        quantity: 1,
        subtotal: 250,
        fulfillmentStatus: 'shipped',
        trackingNumber: 'TH123',
      },
    ],
  },
  stores: [
    { id: 'store-1', name: 'Pet Shop A' },
    { id: 'store-2', name: 'Pet Shop B' },
  ],
  customer: {
    id: 'cust-1',
    fullName: 'Somchai',
    phone: '0811111111',
    email: 'a@example.com',
  },
  beamChargeId: null,
  beamTransactionUrl: null,
};

const guestOrder: AdminOrder = {
  ...multiStoreOrder,
  customer: null,
  order: {
    ...multiStoreOrder.order,
    guestName: 'Guest User',
    guestPhone: '0822222222',
    guestEmail: 'guest@example.com',
    shippingAddress: multiStoreOrder.order.shippingAddress,
  },
};

describe('AdminOrderDetail', () => {
  beforeEach(() => {
    window.localStorage.removeItem(ADMIN_DEBUG_STORAGE_KEY);
  });

  it('groups line items under each store and links customer', () => {
    render(<AdminOrderDetail record={multiStoreOrder} />);

    const storeALinks = screen.getAllByRole('link', { name: 'Pet Shop A' });
    const storeBLinks = screen.getAllByRole('link', { name: 'Pet Shop B' });
    expect(storeALinks.length).toBeGreaterThan(0);
    expect(storeBLinks.length).toBeGreaterThan(0);
    expect(storeALinks[0]).toHaveAttribute('href', '/admin/stores/store-1');
    expect(storeBLinks[0]).toHaveAttribute('href', '/admin/stores/store-2');
    expect(screen.getByText('Dog Food')).toBeInTheDocument();
    expect(screen.getByText('Cat Litter')).toBeInTheDocument();
    expect(screen.getByText('TH123')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Somchai' })).toHaveAttribute(
      'href',
      '/admin/customers/cust-1',
    );
    expect(screen.queryByText('ขั้นตอนถัดไป')).not.toBeInTheDocument();
    expect(screen.queryByText('บันทึกออเดอร์')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'แก้ไขสถานะ' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'แก้ไขที่อยู่' })).toBeInTheDocument();
  });

  it('hides status edit when localStorage value does not match ADMIN_DEBUG_STORAGE_VALUE', () => {
    window.localStorage.setItem(ADMIN_DEBUG_STORAGE_KEY, '1');
    render(<AdminOrderDetail record={multiStoreOrder} />);

    expect(screen.queryByRole('button', { name: 'แก้ไขสถานะ' })).not.toBeInTheDocument();
  });

  it('shows status edit when admin-debug key and value match', async () => {
    window.localStorage.setItem(ADMIN_DEBUG_STORAGE_KEY, ADMIN_DEBUG_STORAGE_VALUE);
    render(<AdminOrderDetail record={multiStoreOrder} />);

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'แก้ไขสถานะ' })).toBeInTheDocument();
    });
    expect(
      screen.queryByRole('button', { name: 'ยืนยันการชำระเงิน (Manual)' }),
    ).not.toBeInTheDocument();
  });

  it('shows manual pay button only in admin-debug mode for pending_payment orders', async () => {
    const pendingRecord = {
      ...multiStoreOrder,
      order: {
        ...multiStoreOrder.order,
        status: 'pending_payment',
        paymentMethod: 'promptpay',
      },
    };
    const { unmount } = render(<AdminOrderDetail record={pendingRecord} />);
    expect(
      screen.queryByRole('button', { name: 'ยืนยันการชำระเงิน (Manual)' }),
    ).not.toBeInTheDocument();
    unmount();

    window.localStorage.setItem(ADMIN_DEBUG_STORAGE_KEY, ADMIN_DEBUG_STORAGE_VALUE);
    render(<AdminOrderDetail record={pendingRecord} />);

    await waitFor(() => {
      expect(
        screen.getByRole('button', { name: 'ยืนยันการชำระเงิน (Manual)' }),
      ).toBeInTheDocument();
    });
  });

  it('shows guest contact without a customer link', () => {
    render(<AdminOrderDetail record={guestOrder} />);

    expect(screen.getByText('Guest User')).toBeInTheDocument();
    expect(screen.getByText('0822222222')).toBeInTheDocument();
    expect(screen.getByText('guest@example.com')).toBeInTheDocument();
    expect(screen.getByText('ลูกค้าทั่วไป')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Guest User' })).not.toBeInTheDocument();
  });

  it('shows Beam charge id and Lighthouse link when present', () => {
    render(
      <AdminOrderDetail
        record={{
          ...multiStoreOrder,
          beamChargeId: 'ch_beam_abc',
          beamTransactionUrl:
            'https://playground-lighthouse.beamcheckout.com/merchant/sopet-uyz0k6/accounting/transaction-history/ch_beam_abc',
        }}
      />,
    );

    expect(screen.getByText('ch_beam_abc')).toBeInTheDocument();
    const link = screen.getByRole('link', { name: 'เปิดใน Beam Lighthouse' });
    expect(link).toHaveAttribute(
      'href',
      'https://playground-lighthouse.beamcheckout.com/merchant/sopet-uyz0k6/accounting/transaction-history/ch_beam_abc',
    );
    expect(link).toHaveAttribute('target', '_blank');
  });

  it('lists platform and store coupon codes separately', () => {
    render(
      <AdminOrderDetail
        record={{
          ...multiStoreOrder,
          order: {
            ...multiStoreOrder.order,
            discountAmount: 150,
            promotionApplications: [
              {
                code: 'SAVE10',
                name: 'Platform',
                scope: 'platform',
                storeId: null,
                discountAmount: 50,
              },
              {
                code: 'SHOP20',
                name: 'Shop',
                scope: 'store',
                storeId: 'store-1',
                discountAmount: 100,
              },
            ],
          },
        }}
      />,
    );

    expect(screen.getByText('โค้ดส่วนลดแพลตฟอร์ม SAVE10')).toBeInTheDocument();
    expect(screen.getByText('โค้ดส่วนลดร้านค้า SHOP20 (Pet Shop A)')).toBeInTheDocument();
  });

  it('hides Beam reference when charge id is absent', () => {
    render(<AdminOrderDetail record={multiStoreOrder} />);

    expect(screen.queryByText('Beam Reference')).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'เปิดใน Beam Lighthouse' })).not.toBeInTheDocument();
  });
});
