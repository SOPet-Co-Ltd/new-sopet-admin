import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  AdminOrderManualPayDialog,
  AdminOrderShippingEditDialog,
  AdminOrderStatusEditDialog,
} from './admin-order-edit-dialogs';
import type { Order } from '@/types';

// jsdom doesn't implement scrollIntoView, which Radix Select calls when opening.
Element.prototype.scrollIntoView = vi.fn();

const mutateStatus = vi.fn();
const mutateShipping = vi.fn();
const mutateManualPay = vi.fn();

vi.mock('@/hooks/useShipping', () => ({
  useShippingProviders: () => ({
    data: [{ id: 'prov-1', name: 'Kerry Express', isActive: true }],
  }),
}));

vi.mock('@/hooks/useAdminOrders', () => ({
  useUpdateAdminOrderStatus: () => ({
    mutateAsync: mutateStatus,
    isPending: false,
    isError: false,
    error: null,
    reset: vi.fn(),
  }),
  useUpdateAdminOrderShippingAddress: () => ({
    mutateAsync: mutateShipping,
    isPending: false,
    isError: false,
    error: null,
    reset: vi.fn(),
  }),
  useMarkAdminOrderPaidManual: () => ({
    mutateAsync: mutateManualPay,
    isPending: false,
    isError: false,
    error: null,
    reset: vi.fn(),
  }),
}));

const order: Order = {
  id: 'order-1',
  orderNumber: 'ORD-1',
  status: 'paid',
  createdAt: '2026-01-01T00:00:00.000Z',
  subtotal: 100,
  shippingFee: 0,
  discountAmount: 0,
  total: 100,
  paymentMethod: 'promptpay',
  shippingAddress: {
    fullName: 'Somchai',
    phone: '0812345678',
    addressLine1: '123 Main',
    amphoe: 'Bang Kapi',
    province: 'Bangkok',
    postalCode: '10240',
  },
  storeShippings: [],
  items: [],
};

function wrap(ui: React.ReactNode) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>);
}

describe('AdminOrder edit dialogs', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mutateStatus.mockResolvedValue({});
    mutateShipping.mockResolvedValue({});
    mutateManualPay.mockResolvedValue({});
  });

  it('saves a new order status from the status dialog', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    wrap(
      <AdminOrderStatusEditDialog
        open
        onOpenChange={onOpenChange}
        orderId="order-1"
        currentStatus="paid"
      />,
    );

    await user.click(screen.getByRole('combobox', { name: 'สถานะ' }));
    expect(screen.queryByRole('option', { name: 'พักการดำเนินการ' })).not.toBeInTheDocument();
    await user.click(await screen.findByRole('option', { name: 'กำลังดำเนินการ' }));
    await user.click(screen.getByRole('button', { name: 'บันทึก' }));

    await waitFor(() => {
      expect(mutateStatus).toHaveBeenCalledWith({ orderId: 'order-1', status: 'processing' });
    });
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('requires tracking and carrier when saving shipped status', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    wrap(
      <AdminOrderStatusEditDialog
        open
        onOpenChange={onOpenChange}
        orderId="order-1"
        currentStatus="paid"
      />,
    );

    await user.click(screen.getByRole('combobox', { name: 'สถานะ' }));
    await user.click(await screen.findByRole('option', { name: 'จัดส่งแล้ว' }));

    const saveButton = screen.getByRole('button', { name: 'บันทึก' });
    expect(saveButton).toBeDisabled();

    await user.click(screen.getByRole('combobox', { name: 'ผู้ให้บริการขนส่ง' }));
    await user.click(await screen.findByRole('option', { name: 'Kerry Express' }));
    await user.type(screen.getByPlaceholderText('เช่น TH123456789'), 'TH123456');

    expect(saveButton).not.toBeDisabled();
    await user.click(saveButton);

    await waitFor(() => {
      expect(mutateStatus).toHaveBeenCalledWith({
        orderId: 'order-1',
        status: 'shipped',
        fulfillmentProvider: 'Kerry Express',
        trackingNumber: 'TH123456',
        trackingUrl: null,
      });
    });
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('asks to refund TrueMoney manually before saving a cancellation', async () => {
    const user = userEvent.setup();
    wrap(
      <AdminOrderStatusEditDialog
        open
        onOpenChange={vi.fn()}
        orderId="order-1"
        currentStatus="paid"
        paymentMethod="truemoney"
      />,
    );

    await user.click(screen.getByRole('combobox', { name: 'สถานะ' }));
    await user.click(await screen.findByRole('option', { name: 'ยกเลิก' }));
    await user.click(screen.getByRole('button', { name: 'บันทึก' }));

    expect(await screen.findByRole('heading', { name: 'คืนเงินเอง' })).toBeInTheDocument();
    expect(screen.getByText(/Beam ไม่รองรับการคืนเงินของ TrueMoney/)).toBeInTheDocument();
    expect(mutateStatus).not.toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: 'กลับไปแก้ไข' }));
    expect(mutateStatus).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'บันทึก' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'บันทึก' }));
    await user.click(await screen.findByRole('button', { name: 'ยืนยันและบันทึก' }));

    await waitFor(() => {
      expect(mutateStatus).toHaveBeenCalledWith({ orderId: 'order-1', status: 'cancelled' });
    });
  });

  // iss-0093: the paid option is the "customer has paid" control and must stay hidden for Beam.
  it.each(['promptpay', 'credit_card', 'truemoney', 'shopeepay'])(
    'hides paid status for a pending %s order',
    async (paymentMethod) => {
      const user = userEvent.setup();
      const view = wrap(
        <AdminOrderStatusEditDialog
          open
          onOpenChange={vi.fn()}
          orderId="order-1"
          currentStatus="pending_payment"
          paymentMethod={paymentMethod}
        />,
      );

      await user.click(screen.getByRole('combobox', { name: 'สถานะ' }));
      expect(screen.queryByRole('option', { name: 'ชำระแล้ว' })).not.toBeInTheDocument();
      expect(screen.getByRole('option', { name: 'กำลังดำเนินการ' })).toBeInTheDocument();
      view.unmount();
    },
  );

  it('still lists paid for a pending COD order', async () => {
    const user = userEvent.setup();
    wrap(
      <AdminOrderStatusEditDialog
        open
        onOpenChange={vi.fn()}
        orderId="order-1"
        currentStatus="pending_payment"
        paymentMethod="cod"
      />,
    );

    await user.click(screen.getByRole('combobox', { name: 'สถานะ' }));
    expect(await screen.findByRole('option', { name: 'ชำระแล้ว' })).toBeInTheDocument();
  });

  it('links to bank transfer confirmation instead of marking a transfer paid', async () => {
    const user = userEvent.setup();
    wrap(
      <AdminOrderStatusEditDialog
        open
        onOpenChange={vi.fn()}
        orderId="order-1"
        currentStatus="pending_payment"
        paymentMethod="bank_transfer"
      />,
    );

    await user.click(screen.getByRole('combobox', { name: 'สถานะ' }));
    await user.click(await screen.findByRole('option', { name: 'ชำระแล้ว' }));
    await user.click(screen.getByRole('button', { name: 'บันทึก' }));

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('กรุณายืนยันการโอนเงินผ่านขั้นตอนที่กำหนด');
    expect(screen.getByRole('link', { name: 'ไปหน้าโอนเงินเข้าบัญชี' })).toHaveAttribute(
      'href',
      '/admin/bank-transfers',
    );
    expect(mutateStatus).not.toHaveBeenCalled();
  });

  it('saves a PromptPay cancellation without a manual refund warning', async () => {
    const user = userEvent.setup();
    wrap(
      <AdminOrderStatusEditDialog
        open
        onOpenChange={vi.fn()}
        orderId="order-1"
        currentStatus="paid"
        paymentMethod="promptpay"
      />,
    );

    await user.click(screen.getByRole('combobox', { name: 'สถานะ' }));
    await user.click(await screen.findByRole('option', { name: 'ยกเลิก' }));
    await user.click(screen.getByRole('button', { name: 'บันทึก' }));

    await waitFor(() => {
      expect(mutateStatus).toHaveBeenCalledWith({ orderId: 'order-1', status: 'cancelled' });
    });
    expect(screen.queryByRole('heading', { name: 'คืนเงินเอง' })).not.toBeInTheDocument();
  });

  it('saves shipping address edits', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    wrap(<AdminOrderShippingEditDialog open onOpenChange={onOpenChange} order={order} />);

    const nameInput = screen.getByLabelText(/ชื่อผู้รับ/);
    await user.clear(nameInput);
    await user.type(nameInput, 'New Name');
    await user.click(screen.getByRole('button', { name: 'บันทึก' }));

    await waitFor(() => {
      expect(mutateShipping).toHaveBeenCalledWith(
        expect.objectContaining({
          orderId: 'order-1',
          fullName: 'New Name',
          phone: '0812345678',
        }),
      );
    });
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('requires a note and submits manual payment confirmation', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    wrap(
      <AdminOrderManualPayDialog
        open
        onOpenChange={onOpenChange}
        order={{ ...order, status: 'pending_payment', paymentMethod: 'promptpay' }}
      />,
    );

    const submitButton = screen.getByRole('button', { name: 'ยืนยันชำระเงินแล้ว' });
    expect(submitButton).toBeDisabled();

    await user.type(screen.getByLabelText(/เหตุผล \/ หมายเหตุ/), 'ลูกค้าโอนนอกระบบ ตรวจสลิปแล้ว');
    await user.type(screen.getByLabelText(/เลขอ้างอิง/), 'SLIP-123');
    expect(submitButton).toBeEnabled();

    await user.click(submitButton);

    await waitFor(() => {
      expect(mutateManualPay).toHaveBeenCalledWith({
        orderId: 'order-1',
        note: 'ลูกค้าโอนนอกระบบ ตรวจสลิปแล้ว',
        externalReference: 'SLIP-123',
      });
    });
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
});
