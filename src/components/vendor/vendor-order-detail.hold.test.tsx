import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { VendorOrderDetail } from '@/components/vendor/vendor-order-detail';
import { createHoldOrderItem, createOnHoldOrder } from '@/test/fixtures/on-hold-order';

vi.mock('@/hooks/useOrderAuditLog', () => ({
  useOrderAuditLog: () => ({
    data: { orderId: 'ord-1', entries: [] },
    isLoading: false,
    error: null,
    refetch: vi.fn(),
    isFetching: false,
  }),
}));

vi.mock('@/hooks/useVendorOrderWorkflow', () => ({
  useAcknowledgeVendorOrder: () => ({ mutate: vi.fn(), isPending: false }),
  useCancelVendorOrder: () => ({ mutate: vi.fn(), isPending: false }),
  useMarkVendorOrderPaid: () => ({ mutate: vi.fn(), isPending: false }),
  useShipVendorOrder: () => ({ mutate: vi.fn(), isPending: false }),
}));

vi.mock('@/hooks/useShipping', () => ({
  useShippingProviders: () => ({ data: [] }),
}));

vi.mock('@/components/ui/toast', () => ({
  useToast: () => ({ show: vi.fn() }),
}));

describe('VendorOrderDetail hold UX (AC-016 / AC-034)', () => {
  it('shows hold labels without fulfill CTA or hold toggle controls', () => {
    render(<VendorOrderDetail order={createOnHoldOrder()} storeId="store-1" />);

    expect(screen.getAllByText(/พักการดำเนินการ/).length).toBeGreaterThan(0);
    expect(screen.getByText('พักจัดส่ง')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /ยืนยันชำระเงินแล้ว/ })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /รับคำสั่งซื้อ/ })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /บันทึกและจัดส่ง/ })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /ยกเลิกคำสั่งซื้อ/ })).not.toBeInTheDocument();
    expect(screen.queryByText(/ตั้งค่าพัก|เคลียร์พัก/)).not.toBeInTheDocument();
    expect(screen.getByText('ไม่มีการดำเนินการที่พร้อมใช้งานในขณะนี้')).toBeInTheDocument();
  });
});

describe('VendorOrderDetail Beam mark-paid (iss-0093)', () => {
  it('hides customer-has-paid for a pending PromptPay order', () => {
    render(
      <VendorOrderDetail
        storeId="store-1"
        order={createOnHoldOrder({
          status: 'pending_payment',
          paymentMethod: 'promptpay',
          items: [
            createHoldOrderItem({
              id: 'item-1',
              storeId: 'store-1',
              fulfillmentStatus: 'pending',
            }),
          ],
        })}
      />,
    );

    expect(screen.queryByRole('button', { name: 'ยืนยันชำระเงินแล้ว' })).not.toBeInTheDocument();
  });

  it('still shows customer-has-paid for a pending COD order', () => {
    render(
      <VendorOrderDetail
        storeId="store-1"
        order={createOnHoldOrder({
          status: 'pending_payment',
          paymentMethod: 'cod',
          items: [
            createHoldOrderItem({
              id: 'item-1',
              storeId: 'store-1',
              fulfillmentStatus: 'pending',
            }),
          ],
        })}
      />,
    );

    expect(screen.getByRole('button', { name: 'ยืนยันชำระเงินแล้ว' })).toBeInTheDocument();
  });
});
