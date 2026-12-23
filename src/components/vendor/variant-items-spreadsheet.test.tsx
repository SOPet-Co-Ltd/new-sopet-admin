import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import type { VariantItem } from '@/lib/variants';
import { VariantItemsSpreadsheet } from './variant-items-spreadsheet';

function StatefulHarness({ initialItems }: { initialItems: VariantItem[] }) {
  const [items, setItems] = useState(initialItems);
  return <VariantItemsSpreadsheet items={items} onChange={setItems} />;
}

const items: VariantItem[] = [
  {
    id: 'v1',
    sku: 'SKU-RED',
    barcode: '8850111111111',
    stockQuantity: 5,
    price: 100,
    options: { สี: 'แดง' },
  },
  { id: 'v2', sku: 'SKU-BLUE', stockQuantity: 0, price: 120, options: { สี: 'น้ำเงิน' } },
];

describe('VariantItemsSpreadsheet', () => {
  it('shows a custom empty message when there are no items', () => {
    const onChange = vi.fn();
    render(
      <VariantItemsSpreadsheet
        items={[]}
        onChange={onChange}
        emptyMessage="ยังไม่มีตัวเลือก — เพิ่มกลุ่มตัวเลือกด้านบน"
      />,
    );

    expect(screen.getByText('ยังไม่มีตัวเลือก — เพิ่มกลุ่มตัวเลือกด้านบน')).toBeInTheDocument();
  });

  it('applies bulk stock and price to every row when only one field is filled in', async () => {
    const onChange = vi.fn();
    render(<VariantItemsSpreadsheet items={items} onChange={onChange} />);

    await userEvent.type(screen.getByLabelText('สต็อก (ทุกรายการ)'), '50');
    await userEvent.click(screen.getByRole('button', { name: 'ใช้กับทุกรายการ' }));

    expect(onChange).toHaveBeenCalledWith([
      { ...items[0], stockQuantity: 50 },
      { ...items[1], stockQuantity: 50 },
    ]);
  });

  it('disables the bulk apply button until at least one bulk field has a value', () => {
    const onChange = vi.fn();
    render(<VariantItemsSpreadsheet items={items} onChange={onChange} />);

    expect(screen.getByRole('button', { name: 'ใช้กับทุกรายการ' })).toBeDisabled();
  });

  it('removes a single row from the desktop table without needing to touch option groups', async () => {
    const onChange = vi.fn();
    render(<VariantItemsSpreadsheet items={items} onChange={onChange} />);

    const table = within(screen.getByRole('table'));
    await userEvent.click(table.getByRole('button', { name: /ลบรายการ.*แดง/ }));

    expect(onChange).toHaveBeenCalledWith([items[1]]);
  });

  it('removes a single row from the mobile card list', async () => {
    const onChange = vi.fn();
    render(<VariantItemsSpreadsheet items={items} onChange={onChange} />);

    const [mobileDeleteButton] = screen.getAllByRole('button', { name: /ลบรายการ.*แดง/ });
    await userEvent.click(mobileDeleteButton!);

    expect(onChange).toHaveBeenCalledWith([items[1]]);
  });

  it('shows an integer warning when bulk stock ends with a decimal point (iss-0081)', async () => {
    const onChange = vi.fn();
    render(<VariantItemsSpreadsheet items={items} onChange={onChange} />);

    await userEvent.type(screen.getByLabelText('สต็อก (ทุกรายการ)'), '4.');

    expect(screen.getByRole('alert')).toHaveTextContent(
      'กรุณาระบุจำนวนสต็อกเป็นจำนวนเต็มตั้งแต่ 0 ขึ้นไป',
    );
    expect(screen.getByRole('button', { name: 'ใช้กับทุกรายการ' })).toBeDisabled();
    expect(onChange).not.toHaveBeenCalled();
  });

  it('shows an integer warning and disables bulk apply when stock is a decimal (iss-0081)', async () => {
    const onChange = vi.fn();
    render(<VariantItemsSpreadsheet items={items} onChange={onChange} />);

    await userEvent.type(screen.getByLabelText('สต็อก (ทุกรายการ)'), '1.5');

    expect(screen.getByRole('alert')).toHaveTextContent(
      'กรุณาระบุจำนวนสต็อกเป็นจำนวนเต็มตั้งแต่ 0 ขึ้นไป',
    );
    expect(screen.getByRole('button', { name: 'ใช้กับทุกรายการ' })).toBeDisabled();
    expect(onChange).not.toHaveBeenCalled();
  });

  it('shows an integer warning on a row stock cell (iss-0081)', async () => {
    const onChange = vi.fn();
    const onStockInvalidChange = vi.fn();
    render(
      <VariantItemsSpreadsheet
        items={items}
        onChange={onChange}
        onStockInvalidChange={onStockInvalidChange}
      />,
    );

    const table = within(screen.getByRole('table'));
    const stockInput = table.getByLabelText('สต็อก — สี: แดง');
    await userEvent.clear(stockInput);
    await userEvent.type(stockInput, '1.5');

    expect(stockInput).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('alert')).toHaveTextContent(
      'กรุณาระบุจำนวนสต็อกเป็นจำนวนเต็มตั้งแต่ 0 ขึ้นไป',
    );
    expect(onStockInvalidChange).toHaveBeenCalledWith(true);
    expect(onChange).not.toHaveBeenCalledWith(
      expect.arrayContaining([expect.objectContaining({ id: 'v1', stockQuantity: 1.5 })]),
    );
  });

  it('does not commit a decimal stock value (iss-0081)', async () => {
    const onChange = vi.fn();
    render(<VariantItemsSpreadsheet items={items} onChange={onChange} />);

    const table = within(screen.getByRole('table'));
    const stockInput = table.getByLabelText('สต็อก — สี: แดง');
    await userEvent.clear(stockInput);
    await userEvent.type(stockInput, '1.5');
    stockInput.blur();

    expect(onChange).not.toHaveBeenCalledWith(
      expect.arrayContaining([expect.objectContaining({ id: 'v1', stockQuantity: 1.5 })]),
    );
    const lastCall = onChange.mock.calls.at(-1);
    if (lastCall) {
      expect(lastCall[0][0].stockQuantity).not.toBe(1.5);
      expect(Number.isInteger(lastCall[0][0].stockQuantity)).toBe(true);
    }
  });

  it('edits a single SKU field from the desktop table', async () => {
    render(<StatefulHarness initialItems={items} />);

    const table = within(screen.getByRole('table'));
    const skuInput = table.getByDisplayValue('SKU-RED');
    await userEvent.clear(skuInput);
    await userEvent.type(skuInput, 'SKU-RED-2');

    expect(table.getByDisplayValue('SKU-RED-2')).toBeInTheDocument();
  });

  it('edits optional barcode from the desktop table', async () => {
    render(<StatefulHarness initialItems={items} />);

    const table = within(screen.getByRole('table'));
    const barcodeInput = table.getByLabelText('บาร์โค้ด — สี: แดง');
    await userEvent.clear(barcodeInput);
    await userEvent.type(barcodeInput, '8850999888777');

    expect(table.getByDisplayValue('8850999888777')).toBeInTheDocument();
  });

  it('edits price below the prior value and keeps it after blur', async () => {
    render(
      <StatefulHarness
        initialItems={[
          { id: 'v1', sku: 'SKU-1', stockQuantity: 5, price: 490, options: { ชนิด: '30 ml' } },
        ]}
      />,
    );

    const table = within(screen.getByRole('table'));
    const priceInput = table.getByLabelText(/ราคา \(บาท\)/);
    await userEvent.clear(priceInput);
    await userEvent.type(priceInput, '400');
    await userEvent.tab();

    expect(table.getByDisplayValue('400')).toBeInTheDocument();
  });

  // iss-0079 — the price field must reject 0 and negative baht before save.
  it('keeps a zero price and shows a Thai validation message', async () => {
    render(
      <StatefulHarness
        initialItems={[
          { id: 'v1', sku: 'SKU-1', stockQuantity: 5, price: 100, options: { สี: 'แดง' } },
        ]}
      />,
    );

    const table = within(screen.getByRole('table'));
    const priceInput = table.getByLabelText(/ราคา \(บาท\)/);
    await userEvent.clear(priceInput);
    await userEvent.type(priceInput, '0');
    await userEvent.tab();

    expect(table.getByDisplayValue('0')).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent('ราคาต้องมากกว่า 0 บาท');
  });

  it('keeps a negative price and shows a Thai validation message', async () => {
    render(
      <StatefulHarness
        initialItems={[
          { id: 'v1', sku: 'SKU-1', stockQuantity: 5, price: 100, options: { สี: 'แดง' } },
        ]}
      />,
    );

    const table = within(screen.getByRole('table'));
    const priceInput = table.getByLabelText(/ราคา \(บาท\)/);
    await userEvent.clear(priceInput);
    await userEvent.type(priceInput, '-5');
    await userEvent.tab();

    expect(table.getByDisplayValue('-5')).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent('ราคาต้องมากกว่า 0 บาท');
  });
});
