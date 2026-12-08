import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { StockRow } from './stock-row';

describe('StockRow', () => {
  it('truncates a very long option label instead of letting it overflow into the qty input', () => {
    const longLabel =
      'สี: แดงเข้มสดใสพิเศษ / ไซส์: Extra Extra Large Deluxe Limited Edition Premium Collection';

    render(
      <StockRow
        id="v1"
        label={longLabel}
        sku="SKU-1"
        originalStock={10}
        draftValue="10"
        onChange={vi.fn()}
      />,
    );

    const labelEl = screen.getByText(longLabel);
    // Both classes are required together: `truncate` alone doesn't stop a flex item from
    // overflowing (its default min-width:auto keeps it at full text width) - min-w-0 must
    // sit directly on this element, not just an ancestor, or a long option label visually
    // overlaps the "จำนวนใหม่" qty input next to it.
    expect(labelEl.className).toContain('truncate');
    expect(labelEl.className).toContain('min-w-0');
  });

  // iss-0081: vendors must see a warning when stock is a decimal, not only a red border.
  it('warns when the draft is a decimal', () => {
    render(
      <StockRow
        id="v1"
        label="สี: แดง"
        sku="SKU-1"
        originalStock={10}
        draftValue="1.5"
        onChange={vi.fn()}
      />,
    );

    expect(screen.getByRole('alert')).toHaveTextContent(
      'กรุณาระบุจำนวนสต็อกเป็นจำนวนเต็มตั้งแต่ 0 ขึ้นไป',
    );
    expect(screen.getByLabelText('จำนวนใหม่')).toHaveAttribute('aria-invalid', 'true');
  });

  it('warns when the draft is a trailing decimal point (iss-0081)', () => {
    render(
      <StockRow
        id="v1"
        label="สี: แดง"
        sku="SKU-1"
        originalStock={10}
        draftValue="4."
        onChange={vi.fn()}
      />,
    );

    expect(screen.getByRole('alert')).toHaveTextContent(
      'กรุณาระบุจำนวนสต็อกเป็นจำนวนเต็มตั้งแต่ 0 ขึ้นไป',
    );
  });
});
