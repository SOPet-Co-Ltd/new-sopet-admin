import { describe, expect, it } from 'vitest';
import {
  formatCustomerShippingCopyText,
  formatShippingAddress,
  getStoreDiscountAmount,
  getStoreOrderTotal,
} from './display';
import type { Order } from '@/types';

function createOrder(overrides: Partial<Order> = {}): Order {
  return {
    id: 'order-1',
    orderNumber: 'ORD-1',
    status: 'paid',
    createdAt: '2026-01-01T00:00:00.000Z',
    subtotal: 600,
    shippingFee: 50,
    discountAmount: 450,
    total: 200,
    paymentMethod: 'truemoney',
    storeShippings: [
      { storeId: 'qa-limit', optionName: 'Kerry', shippingFee: 25 },
      { storeId: 'xhappy', optionName: 'Kerry', shippingFee: 25 },
    ],
    items: [
      {
        id: 'item-1',
        storeId: 'qa-limit',
        productName: 'SHAWN',
        unitPrice: 300,
        quantity: 1,
        subtotal: 300,
        fulfillmentStatus: 'pending',
      },
      {
        id: 'item-2',
        storeId: 'xhappy',
        productName: 'test again',
        unitPrice: 100,
        quantity: 3,
        subtotal: 300,
        fulfillmentStatus: 'pending',
      },
    ],
    shippingAddress: {
      fullName: 'สมชาย ใจดี',
      phone: '0812345678',
      addressLine1: '99 ถนนสุขุมวิท',
      addressLine2: 'อาคาร A',
      tumbon: 'คลองตัน',
      amphoe: 'วัฒนา',
      province: 'กรุงเทพฯ',
      postalCode: '10110',
    },
    ...overrides,
  };
}

describe('formatShippingAddress', () => {
  it('joins address parts with spaces', () => {
    expect(formatShippingAddress(createOrder())).toBe(
      '99 ถนนสุขุมวิท อาคาร A คลองตัน วัฒนา กรุงเทพฯ 10110',
    );
  });
});

describe('formatCustomerShippingCopyText', () => {
  it('formats recipient phone and address as a multi-line block', () => {
    expect(formatCustomerShippingCopyText(createOrder())).toBe(
      ['สมชาย ใจดี', '0812345678', '99 ถนนสุขุมวิท อาคาร A คลองตัน วัฒนา กรุงเทพฯ 10110'].join(
        '\n',
      ),
    );
  });

  it('returns undefined when there is no shipping info', () => {
    expect(
      formatCustomerShippingCopyText(
        createOrder({
          shippingAddress: null,
          guestName: null,
          guestPhone: null,
        }),
      ),
    ).toBeUndefined();
  });
});

describe('getStoreDiscountAmount', () => {
  const order = createOrder();

  it('uses viewerStoreDiscountAmount from vendor detail when present', () => {
    expect(
      getStoreDiscountAmount(createOrder({ viewerStoreDiscountAmount: 325 }), 'qa-limit'),
    ).toBe(325);
    expect(getStoreDiscountAmount(createOrder({ viewerStoreDiscountAmount: 125 }), 'xhappy')).toBe(
      125,
    );
  });

  it('falls back to full-order proration when viewerStoreDiscountAmount is absent', () => {
    expect(getStoreDiscountAmount(order, 'qa-limit')).toBe(225);
    expect(getStoreDiscountAmount(order, 'xhappy')).toBe(225);
  });

  it('computes net total from attributed discount', () => {
    expect(getStoreOrderTotal(createOrder({ viewerStoreDiscountAmount: 325 }), 'qa-limit')).toBe(0);
    expect(getStoreOrderTotal(createOrder({ viewerStoreDiscountAmount: 125 }), 'xhappy')).toBe(200);
  });
});
