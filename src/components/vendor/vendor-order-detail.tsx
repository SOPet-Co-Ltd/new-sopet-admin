'use client';

import type { ReactNode } from 'react';
import { HiOutlineClipboardDocument } from 'react-icons/hi2';
import { VendorOrderWorkflow } from '@/components/vendor/vendor-order-workflow';
import { VendorOrderAuditLog } from '@/components/vendor/vendor-order-audit-log';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardBody, CardHeader } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useToast } from '@/components/ui/toast';
import { labelFulfillmentStatus, labelOrderStatus } from '@/lib/i18n/th';
import {
  formatCustomerShippingCopyText,
  formatShippingAddress,
  getOrderCustomerEmail,
  getOrderCustomerName,
  getOrderCustomerPhone,
  getStoreDiscountAmount,
  getStoreOrderTotal,
  getStoreOrderItems,
  getStoreShipping,
  getUniqueStoreIds,
  isGuestOrder,
  sumItemSubtotals,
} from '@/lib/orders/display';
import { cn, formatCurrency } from '@/lib/utils';
import { formatCombinationLabel } from '@/lib/variants';
import type { Order } from '@/types';
import { PromotionApplicationRows } from '@/components/orders/promotion-application-rows';

export interface VendorOrderDetailProps {
  order: Order;
  storeId?: string;
}

function DetailRow({
  label,
  children,
  copyText,
  onCopy,
  className,
}: {
  label: string;
  children: ReactNode;
  copyText?: string | null;
  onCopy?: (text: string, fieldLabel: string) => void;
  className?: string;
}) {
  const normalized = copyText?.trim();
  const canCopy = Boolean(normalized && normalized !== '—' && onCopy);

  return (
    <div
      className={cn(
        'grid grid-cols-[auto_minmax(0,1fr)_1.75rem] items-start gap-x-3 border-b border-border pb-3 last:border-b-0 last:pb-0',
        className,
      )}
    >
      <span className="pt-0.5 text-sm text-muted">{label}</span>
      <span className="min-w-0 text-right text-sm font-medium break-words text-ink">
        {children}
      </span>
      <div className="flex size-7 shrink-0 items-center justify-center">
        {canCopy ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="size-7 p-0 text-muted hover:text-ink"
            aria-label={`คัดลอก${label}`}
            onClick={() => onCopy?.(normalized!, label)}
          >
            <HiOutlineClipboardDocument className="size-3.5" aria-hidden="true" />
          </Button>
        ) : null}
      </div>
    </div>
  );
}

function MoneyRow({
  label,
  amount,
  tone = 'muted',
}: {
  label: string;
  amount: string;
  tone?: 'muted' | 'success' | 'total';
}) {
  return (
    <div
      className={cn(
        'flex items-baseline justify-between gap-4',
        tone === 'total' && 'border-t border-border pt-3',
      )}
    >
      <span
        className={cn(
          'text-sm',
          tone === 'total' ? 'font-semibold text-ink' : 'text-muted',
          tone === 'success' && 'text-success',
        )}
      >
        {label}
      </span>
      <span
        className={cn(
          'tabular-nums text-sm',
          tone === 'total' && 'text-base font-semibold text-ink',
          tone === 'muted' && 'text-ink',
          tone === 'success' && 'text-success',
        )}
      >
        {amount}
      </span>
    </div>
  );
}

export function VendorOrderDetail({ order, storeId }: VendorOrderDetailProps) {
  const { show } = useToast();
  const storeItems = getStoreOrderItems(order, storeId);
  const storeShipping = getStoreShipping(order, storeId);
  const storeSubtotal = sumItemSubtotals(storeItems);
  const storeDiscount = getStoreDiscountAmount(order, storeId);
  const storePromotionUsages =
    order.promotionUsages?.filter(
      (usage) =>
        usage.scope === 'STORE' && (!storeId || !usage.storeId || usage.storeId === storeId),
    ) ?? [];
  const storeTotal = getStoreOrderTotal(order, storeId);
  const customerPhone = getOrderCustomerPhone(order);
  const customerEmail = getOrderCustomerEmail(order);
  const shippingAddress = formatShippingAddress(order);
  const shippingCopyText = formatCustomerShippingCopyText(order);
  const hasMultipleStores = getUniqueStoreIds(order).length > 1;
  const recipientName = order.shippingAddress?.fullName ?? getOrderCustomerName(order);
  const recipientPhone = order.shippingAddress?.phone ?? customerPhone ?? '—';
  const customerName = getOrderCustomerName(order);

  async function copyText(value: string, fieldLabel: string) {
    try {
      await navigator.clipboard.writeText(value);
      show(`คัดลอก${fieldLabel}แล้ว`, 'success');
    } catch {
      show('ไม่สามารถคัดลอกได้', 'error');
    }
  }

  async function handleCopyAddress() {
    if (!shippingCopyText) return;
    await copyText(shippingCopyText, 'ข้อมูลจัดส่ง');
  }

  return (
    <div className="grid min-w-0 items-start gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,0.85fr)]">
      <div className="min-w-0 space-y-6">
        {/* Next action first — Trust Desk: fulfillment before read-only facts */}
        <VendorOrderWorkflow order={order} storeId={storeId} />

        <Card>
          <CardHeader className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-semibold text-ink">สินค้าในร้านของคุณ</h2>
              <p className="mt-0.5 text-sm text-muted">
                {storeItems.length} รายการ · สถานะคำสั่งซื้อ {labelOrderStatus(order.status)}
              </p>
            </div>
          </CardHeader>
          <CardBody className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="pl-5">สินค้า</TableHead>
                    <TableHead className="text-right">ราคา</TableHead>
                    <TableHead className="text-right">จำนวน</TableHead>
                    <TableHead>สถานะ</TableHead>
                    <TableHead className="pr-5 text-right">รวม</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {storeItems.map((item) => {
                    const optionsLabel =
                      item.variantOptions && Object.keys(item.variantOptions).length > 0
                        ? formatCombinationLabel(item.variantOptions)
                        : '';
                    return (
                      <TableRow key={item.id}>
                        <TableCell className="pl-5 font-medium text-ink">
                          <div>
                            <div className="text-wrap">{item.productName}</div>
                            {optionsLabel ? (
                              <div className="text-xs font-normal text-muted">{optionsLabel}</div>
                            ) : null}
                          </div>
                        </TableCell>
                        <TableCell className="text-right tabular-nums text-muted">
                          {formatCurrency(item.unitPrice)}
                        </TableCell>
                        <TableCell className="text-right tabular-nums text-muted">
                          {item.quantity}
                        </TableCell>
                        <TableCell>
                          <Badge status={item.fulfillmentStatus}>
                            {labelFulfillmentStatus(item.fulfillmentStatus)}
                          </Badge>
                        </TableCell>
                        <TableCell className="pr-5 text-right font-medium tabular-nums text-ink">
                          {formatCurrency(item.subtotal)}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </CardBody>
        </Card>

        <VendorOrderAuditLog orderId={order.id} storeId={storeId} />
      </div>

      <div className="min-w-0 space-y-6 lg:sticky lg:top-4">
        <Card>
          <CardHeader>
            <h2 className="font-display text-lg font-semibold text-ink">สรุปยอดร้านของคุณ</h2>
          </CardHeader>
          <CardBody className="space-y-2.5">
            <MoneyRow label="ยอดสินค้า" amount={formatCurrency(storeSubtotal)} />
            {storeShipping ? (
              <MoneyRow label="ค่าจัดส่ง" amount={formatCurrency(storeShipping.shippingFee)} />
            ) : null}
            {order.promotionApplications &&
            order.promotionApplications.length > 0 ? null : storePromotionUsages.length > 0 ? (
              storePromotionUsages.map((usage) => (
                <MoneyRow
                  key={usage.promotionId ?? usage.code}
                  label={`ส่วนลด (${usage.name ?? usage.code})`}
                  amount={`-${formatCurrency(usage.discountAmount)}`}
                  tone="success"
                />
              ))
            ) : storeDiscount > 0 ? (
              <MoneyRow
                label="ส่วนลด"
                amount={`-${formatCurrency(storeDiscount)}`}
                tone="success"
              />
            ) : null}
            <PromotionApplicationRows applications={order.promotionApplications} />
            <MoneyRow label="รวมสุทธิ" amount={formatCurrency(storeTotal)} tone="total" />
            {hasMultipleStores ? (
              <p className="pt-1 text-xs text-muted text-pretty">
                คำสั่งซื้อนี้มีสินค้าจากหลายร้าน ยอดรวมทั้งคำสั่งซื้อ{' '}
                <span className="tabular-nums font-medium text-ink">
                  {formatCurrency(order.total)}
                </span>
                {order.discountAmount > 0
                  ? ` (ส่วนลดทั้งคำสั่งซื้อ ${formatCurrency(order.discountAmount)})`
                  : null}
                {storeDiscount > 0 && order.discountAmount > storeDiscount
                  ? ' — ส่วนลดแพลตฟอร์มแบ่งตามสัดส่วนยอดสินค้า'
                  : null}
              </p>
            ) : null}
          </CardBody>
        </Card>

        <Card>
          <CardHeader className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-lg font-semibold text-ink">การจัดส่ง</h2>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={!shippingCopyText}
              onClick={() => void handleCopyAddress()}
              aria-label="คัดลอกที่อยู่ลูกค้าทั้งหมด"
            >
              <HiOutlineClipboardDocument className="size-4" aria-hidden="true" />
              คัดลอกทั้งหมด
            </Button>
          </CardHeader>
          <CardBody className="space-y-3">
            <DetailRow label="ผู้รับ" copyText={recipientName} onCopy={copyText}>
              {recipientName}
            </DetailRow>
            <DetailRow
              label="เบอร์โทรผู้รับ"
              copyText={recipientPhone !== '—' ? recipientPhone : null}
              onCopy={copyText}
            >
              {recipientPhone}
            </DetailRow>
            {storeShipping ? (
              <>
                <DetailRow label="วิธีจัดส่ง">{storeShipping.optionName}</DetailRow>
                <DetailRow label="ค่าจัดส่ง">
                  <span className="tabular-nums">{formatCurrency(storeShipping.shippingFee)}</span>
                </DetailRow>
              </>
            ) : null}
            {shippingAddress ? (
              <DetailRow label="ที่อยู่" copyText={shippingAddress} onCopy={copyText}>
                <span className="text-pretty">{shippingAddress}</span>
              </DetailRow>
            ) : null}
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <h2 className="font-display text-lg font-semibold text-ink">ลูกค้า</h2>
          </CardHeader>
          <CardBody className="space-y-3">
            <DetailRow label="ชื่อ" copyText={customerName} onCopy={copyText}>
              <span className="inline-flex flex-wrap items-center justify-end gap-2">
                {customerName}
                {isGuestOrder(order) ? (
                  <Badge status="draft" className="font-normal">
                    ลูกค้าทั่วไป
                  </Badge>
                ) : (
                  <Badge status="published" className="font-normal">
                    สมาชิก
                  </Badge>
                )}
              </span>
            </DetailRow>
            <DetailRow label="เบอร์โทรศัพท์" copyText={customerPhone} onCopy={copyText}>
              {customerPhone ?? '—'}
            </DetailRow>
            {customerEmail ? (
              <DetailRow label="อีเมล" copyText={customerEmail} onCopy={copyText}>
                {customerEmail}
              </DetailRow>
            ) : null}
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
