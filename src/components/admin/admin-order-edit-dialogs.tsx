'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  useMarkAdminOrderPaidManual,
  useUpdateAdminOrderShippingAddress,
  useUpdateAdminOrderStatus,
} from '@/hooks/useAdminOrders';
import { useShippingProviders } from '@/hooks/useShipping';
import { getErrorMessage, isApiError } from '@/lib/api/errors';
import { ORDER_STATUSES } from '@/lib/config';
import { labelOrderStatus, labelPaymentMethod } from '@/lib/i18n/th';
import { isBeamPaymentMethod } from '@/lib/orders/payment-method';
import { formatCurrency } from '@/lib/utils';
import {
  adminOrderShippingFormSchema,
  normalizeThaiPhoneInput,
  type AdminOrderShippingFormValues,
} from '@/lib/validations';
import type { Order } from '@/types';

function orderStatusOptions(currentStatus: string, paymentMethod?: string): readonly string[] {
  const options = (ORDER_STATUSES as readonly string[]).includes(currentStatus)
    ? ORDER_STATUSES
    : [currentStatus, ...ORDER_STATUSES];
  // Beam payment status is set by the webhook. Keep "ชำระแล้ว" only when that is already the status.
  if (isBeamPaymentMethod(paymentMethod) && currentStatus !== 'paid') {
    return options.filter((status) => status !== 'paid');
  }
  return options;
}

const MANUAL_BEAM_REFUND_METHODS = new Set(['truemoney', 'shopeepay']);

const BANK_TRANSFER_CONFIRM_HREF = '/admin/bank-transfers';

function needsBankTransferConfirm(
  currentStatus: string,
  nextStatus: string,
  paymentMethod: string,
) {
  return (
    paymentMethod === 'bank_transfer' &&
    currentStatus === 'pending_payment' &&
    nextStatus === 'paid'
  );
}

function needsManualBeamRefundConfirm(
  currentStatus: string,
  nextStatus: string,
  paymentMethod: string,
): boolean {
  if (nextStatus === currentStatus) return false;
  if (nextStatus !== 'cancelled' && nextStatus !== 'refunded') return false;
  if (currentStatus === 'pending_payment') return false;
  return MANUAL_BEAM_REFUND_METHODS.has(paymentMethod);
}

type AdminOrderStatusEditDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  orderId: string;
  currentStatus: string;
  paymentMethod?: string;
};

function AdminOrderStatusEditForm({
  orderId,
  currentStatus,
  paymentMethod = '',
  onClose,
  onSelectOpenChange,
}: {
  orderId: string;
  currentStatus: string;
  paymentMethod?: string;
  onClose: () => void;
  onSelectOpenChange: (open: boolean) => void;
}) {
  const updateMutation = useUpdateAdminOrderStatus();
  const { data: providers = [] } = useShippingProviders(true);
  const [status, setStatus] = useState(currentStatus);
  const [fulfillmentProvider, setFulfillmentProvider] = useState('');
  const [trackingNumber, setTrackingNumber] = useState('');
  const [trackingUrl, setTrackingUrl] = useState('');
  const [confirmManualRefund, setConfirmManualRefund] = useState(false);
  const [bankTransferNotice, setBankTransferNotice] = useState(false);
  const requiresShipment = status === 'shipped';
  const canSubmitShipment =
    !requiresShipment ||
    (fulfillmentProvider.trim().length > 0 && trackingNumber.trim().length > 0);
  const showBankTransferLink =
    bankTransferNotice ||
    (updateMutation.isError &&
      isApiError(updateMutation.error) &&
      updateMutation.error.code === 'USE_CONFIRM_BANK_TRANSFER');

  async function saveStatus() {
    try {
      await updateMutation.mutateAsync({
        orderId,
        status,
        ...(requiresShipment
          ? {
              fulfillmentProvider: fulfillmentProvider.trim(),
              trackingNumber: trackingNumber.trim(),
              trackingUrl: trackingUrl.trim() || null,
            }
          : {}),
      });
      onClose();
    } catch {
      setConfirmManualRefund(false);
    }
  }

  function handleSave() {
    if (needsBankTransferConfirm(currentStatus, status, paymentMethod)) {
      setBankTransferNotice(true);
      return;
    }
    if (needsManualBeamRefundConfirm(currentStatus, status, paymentMethod)) {
      setConfirmManualRefund(true);
      return;
    }
    void saveStatus();
  }

  if (confirmManualRefund) {
    const methodLabel = labelPaymentMethod(paymentMethod);
    return (
      <>
        <DialogHeader>
          <DialogTitle>คืนเงินเอง</DialogTitle>
          <DialogDescription>
            Beam ไม่รองรับการคืนเงินของ {methodLabel} ระบบจะเปลี่ยนสถานะคำสั่งซื้อให้
            แต่ต้องโอนเงินคืนลูกค้าเอง
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => setConfirmManualRefund(false)}>
            กลับไปแก้ไข
          </Button>
          <Button
            type="button"
            disabled={updateMutation.isPending}
            aria-busy={updateMutation.isPending}
            onClick={() => void saveStatus()}
          >
            {updateMutation.isPending ? 'กำลังบันทึก...' : 'ยืนยันและบันทึก'}
          </Button>
        </DialogFooter>
      </>
    );
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle>แก้ไขสถานะคำสั่งซื้อ</DialogTitle>
        <DialogDescription>
          เปลี่ยนสถานะออเดอร์สำหรับการซัพพอร์ต — การเปลี่ยนบางสถานะมีผลต่อสต็อกและการแจ้งเตือน
        </DialogDescription>
      </DialogHeader>
      <div className="space-y-3">
        <div>
          <Label htmlFor="order-status">สถานะ</Label>
          <Select value={status} onValueChange={setStatus} onOpenChange={onSelectOpenChange}>
            <SelectTrigger id="order-status" className="mt-1.5" aria-label="สถานะ">
              <SelectValue placeholder="เลือกสถานะ" />
            </SelectTrigger>
            <SelectContent position="popper">
              {orderStatusOptions(currentStatus, paymentMethod).map((value) => (
                <SelectItem key={value} value={value}>
                  {labelOrderStatus(value)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        {requiresShipment ? (
          <div className="space-y-3 rounded-lg border border-border bg-surface/50 p-3">
            <div>
              <Label htmlFor="admin-ship-provider" required>
                ผู้ให้บริการขนส่ง
              </Label>
              <Select value={fulfillmentProvider} onValueChange={setFulfillmentProvider}>
                <SelectTrigger
                  id="admin-ship-provider"
                  className="mt-1.5"
                  aria-label="ผู้ให้บริการขนส่ง"
                >
                  <SelectValue placeholder="เลือกผู้ให้บริการขนส่ง" />
                </SelectTrigger>
                <SelectContent position="popper">
                  {providers.map((provider) => (
                    <SelectItem key={provider.id} value={provider.name}>
                      {provider.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {providers.length === 0 ? (
                <p className="mt-1 text-xs text-muted-foreground">
                  ยังไม่มีผู้ให้บริการขนส่งในระบบ กรุณาเพิ่มที่เมนูจัดการขนส่ง
                </p>
              ) : null}
            </div>
            <div>
              <Label htmlFor="admin-ship-tracking" required>
                เลขพัสดุ
              </Label>
              <Input
                id="admin-ship-tracking"
                className="mt-1.5"
                type="text"
                placeholder="เช่น TH123456789"
                value={trackingNumber}
                onChange={(event) => setTrackingNumber(event.target.value)}
                autoComplete="off"
              />
            </div>
            <div>
              <Label htmlFor="admin-ship-url">ลิงก์ติดตาม (ไม่บังคับ)</Label>
              <Input
                id="admin-ship-url"
                className="mt-1.5"
                type="url"
                inputMode="url"
                placeholder="https://track.example.com/..."
                value={trackingUrl}
                onChange={(event) => setTrackingUrl(event.target.value)}
              />
            </div>
          </div>
        ) : null}
        {showBankTransferLink ? (
          <p className="text-sm text-danger" role="alert">
            กรุณายืนยันการโอนเงินผ่านขั้นตอนที่กำหนด{' '}
            <Link href={BANK_TRANSFER_CONFIRM_HREF} className="font-medium underline">
              ไปหน้าโอนเงินเข้าบัญชี
            </Link>
          </p>
        ) : updateMutation.isError ? (
          <p className="text-sm text-danger" role="alert">
            {getErrorMessage(updateMutation.error, 'เปลี่ยนสถานะไม่สำเร็จ')}
          </p>
        ) : null}
      </div>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose}>
          ยกเลิก
        </Button>
        <Button
          type="button"
          disabled={updateMutation.isPending || status === currentStatus || !canSubmitShipment}
          aria-busy={updateMutation.isPending}
          onClick={() => void handleSave()}
        >
          {updateMutation.isPending ? 'กำลังบันทึก...' : 'บันทึก'}
        </Button>
      </DialogFooter>
    </>
  );
}

export function AdminOrderStatusEditDialog({
  open,
  onOpenChange,
  orderId,
  currentStatus,
  paymentMethod,
}: AdminOrderStatusEditDialogProps) {
  const [selectOpen, setSelectOpen] = useState(false);

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) setSelectOpen(false);
        onOpenChange(next);
      }}
    >
      <DialogContent
        onPointerDownOutside={(event) => {
          if (selectOpen) event.preventDefault();
        }}
        onInteractOutside={(event) => {
          if (selectOpen) event.preventDefault();
        }}
        onFocusOutside={(event) => {
          if (selectOpen) event.preventDefault();
        }}
      >
        {open ? (
          <AdminOrderStatusEditForm
            key={`${orderId}-${currentStatus}`}
            orderId={orderId}
            currentStatus={currentStatus}
            paymentMethod={paymentMethod}
            onClose={() => onOpenChange(false)}
            onSelectOpenChange={setSelectOpen}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

type AdminOrderShippingEditDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  order: Order;
};

function AdminOrderShippingEditForm({ order, onClose }: { order: Order; onClose: () => void }) {
  const updateMutation = useUpdateAdminOrderShippingAddress();
  const address = order.shippingAddress;

  const form = useForm<AdminOrderShippingFormValues>({
    resolver: zodResolver(adminOrderShippingFormSchema),
    defaultValues: {
      fullName: address?.fullName ?? '',
      phone: address?.phone ?? '',
      addressLine1: address?.addressLine1 ?? '',
      addressLine2: address?.addressLine2 ?? '',
      tumbon: address?.tumbon ?? '',
      amphoe: address?.amphoe ?? '',
      province: address?.province ?? '',
      postalCode: address?.postalCode ?? '',
    },
  });

  async function onSubmit(values: AdminOrderShippingFormValues) {
    try {
      await updateMutation.mutateAsync({
        orderId: order.id,
        fullName: values.fullName.trim(),
        phone: normalizeThaiPhoneInput(values.phone),
        addressLine1: values.addressLine1.trim(),
        addressLine2: values.addressLine2?.trim() || undefined,
        tumbon: values.tumbon?.trim() || undefined,
        amphoe: values.amphoe.trim(),
        province: values.province.trim(),
        postalCode: values.postalCode.trim(),
      });
      onClose();
    } catch {
      // surfaced via mutation state
    }
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle>แก้ไขที่อยู่จัดส่ง</DialogTitle>
        <DialogDescription>
          แก้ไขที่อยู่บนคำสั่งซื้อนี้เท่านั้น ไม่เปลี่ยนที่อยู่ในบัญชีลูกค้า
        </DialogDescription>
      </DialogHeader>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3" noValidate>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <Label htmlFor="ship-fullName" required>
              ชื่อผู้รับ
            </Label>
            <Input id="ship-fullName" className="mt-1.5" {...form.register('fullName')} />
            {form.formState.errors.fullName ? (
              <p className="mt-1 text-xs text-danger" role="alert">
                {form.formState.errors.fullName.message}
              </p>
            ) : null}
          </div>
          <div>
            <Label htmlFor="ship-phone" required>
              เบอร์โทร
            </Label>
            <Input id="ship-phone" className="mt-1.5" {...form.register('phone')} />
            {form.formState.errors.phone ? (
              <p className="mt-1 text-xs text-danger" role="alert">
                {form.formState.errors.phone.message}
              </p>
            ) : null}
          </div>
        </div>
        <div>
          <Label htmlFor="ship-line1" required>
            ที่อยู่บรรทัด 1
          </Label>
          <Input id="ship-line1" className="mt-1.5" {...form.register('addressLine1')} />
          {form.formState.errors.addressLine1 ? (
            <p className="mt-1 text-xs text-danger" role="alert">
              {form.formState.errors.addressLine1.message}
            </p>
          ) : null}
        </div>
        <div>
          <Label htmlFor="ship-line2">ที่อยู่บรรทัด 2</Label>
          <Input id="ship-line2" className="mt-1.5" {...form.register('addressLine2')} />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <Label htmlFor="ship-tumbon">ตำบล/แขวง</Label>
            <Input id="ship-tumbon" className="mt-1.5" {...form.register('tumbon')} />
          </div>
          <div>
            <Label htmlFor="ship-amphoe" required>
              อำเภอ/เขต
            </Label>
            <Input id="ship-amphoe" className="mt-1.5" {...form.register('amphoe')} />
            {form.formState.errors.amphoe ? (
              <p className="mt-1 text-xs text-danger" role="alert">
                {form.formState.errors.amphoe.message}
              </p>
            ) : null}
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <Label htmlFor="ship-province" required>
              จังหวัด
            </Label>
            <Input id="ship-province" className="mt-1.5" {...form.register('province')} />
            {form.formState.errors.province ? (
              <p className="mt-1 text-xs text-danger" role="alert">
                {form.formState.errors.province.message}
              </p>
            ) : null}
          </div>
          <div>
            <Label htmlFor="ship-postal" required>
              รหัสไปรษณีย์
            </Label>
            <Input id="ship-postal" className="mt-1.5" {...form.register('postalCode')} />
            {form.formState.errors.postalCode ? (
              <p className="mt-1 text-xs text-danger" role="alert">
                {form.formState.errors.postalCode.message}
              </p>
            ) : null}
          </div>
        </div>
        {updateMutation.isError ? (
          <p className="text-sm text-danger" role="alert">
            {getErrorMessage(updateMutation.error, 'บันทึกที่อยู่ไม่สำเร็จ')}
          </p>
        ) : null}
        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose}>
            ยกเลิก
          </Button>
          <Button
            type="submit"
            disabled={updateMutation.isPending}
            aria-busy={updateMutation.isPending}
          >
            {updateMutation.isPending ? 'กำลังบันทึก...' : 'บันทึก'}
          </Button>
        </DialogFooter>
      </form>
    </>
  );
}

export function AdminOrderShippingEditDialog({
  open,
  onOpenChange,
  order,
}: AdminOrderShippingEditDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        {open ? (
          <AdminOrderShippingEditForm
            key={order.id}
            order={order}
            onClose={() => onOpenChange(false)}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

type AdminOrderManualPayDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  order: Order;
};

function AdminOrderManualPayForm({ order, onClose }: { order: Order; onClose: () => void }) {
  const manualPayMutation = useMarkAdminOrderPaidManual();
  const [note, setNote] = useState('');
  const [externalReference, setExternalReference] = useState('');
  const canSubmit = note.trim().length > 0 && !manualPayMutation.isPending;

  async function handleConfirm() {
    try {
      await manualPayMutation.mutateAsync({
        orderId: order.id,
        note: note.trim(),
        externalReference: externalReference.trim() || null,
      });
      onClose();
    } catch {
      // surfaced via mutation state
    }
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle>ยืนยันการชำระเงิน (Manual)</DialogTitle>
        <DialogDescription>
          สำหรับออเดอร์ที่ลูกค้าชำระเงินนอกระบบเว็บไซต์
          ระบบจะอัปเดตทั้งสถานะการชำระเงินและคำสั่งซื้อเป็น &ldquo;ชำระแล้ว&rdquo;
          พร้อมบันทึกประวัติการตรวจสอบ
        </DialogDescription>
      </DialogHeader>
      <div className="space-y-3">
        <div className="space-y-1.5 rounded-lg border border-border bg-surface/50 p-3 text-sm">
          <div className="flex items-center justify-between gap-2">
            <span className="text-muted-foreground">เลขคำสั่งซื้อ</span>
            <span className="font-medium text-ink">{order.orderNumber}</span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-muted-foreground">ช่องทางชำระเงิน</span>
            <span className="font-medium text-ink">{labelPaymentMethod(order.paymentMethod)}</span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-muted-foreground">ยอดรวมสุทธิ</span>
            <span className="font-semibold tabular-nums text-ink">
              {formatCurrency(order.total)}
            </span>
          </div>
        </div>
        <div>
          <Label htmlFor="manual-pay-note" required>
            เหตุผล / หมายเหตุ
          </Label>
          <Input
            id="manual-pay-note"
            className="mt-1.5"
            type="text"
            placeholder="เช่น ลูกค้าโอนนอกระบบ ตรวจสอบสลิปแล้ว"
            value={note}
            onChange={(event) => setNote(event.target.value)}
            maxLength={500}
            autoComplete="off"
          />
        </div>
        <div>
          <Label htmlFor="manual-pay-ref">เลขอ้างอิง (ไม่บังคับ)</Label>
          <Input
            id="manual-pay-ref"
            className="mt-1.5"
            type="text"
            placeholder="เช่น เลขสลิปหรือหมายเลขอ้างอิงการโอน"
            value={externalReference}
            onChange={(event) => setExternalReference(event.target.value)}
            maxLength={120}
            autoComplete="off"
          />
        </div>
        {manualPayMutation.isError ? (
          <p className="text-sm text-danger" role="alert">
            {getErrorMessage(manualPayMutation.error, 'ยืนยันการชำระเงินไม่สำเร็จ')}
          </p>
        ) : null}
      </div>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose}>
          ยกเลิก
        </Button>
        <Button
          type="button"
          disabled={!canSubmit}
          aria-busy={manualPayMutation.isPending}
          onClick={() => void handleConfirm()}
        >
          {manualPayMutation.isPending ? 'กำลังบันทึก...' : 'ยืนยันชำระเงินแล้ว'}
        </Button>
      </DialogFooter>
    </>
  );
}

export function AdminOrderManualPayDialog({
  open,
  onOpenChange,
  order,
}: AdminOrderManualPayDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        {open ? (
          <AdminOrderManualPayForm
            key={order.id}
            order={order}
            onClose={() => onOpenChange(false)}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
