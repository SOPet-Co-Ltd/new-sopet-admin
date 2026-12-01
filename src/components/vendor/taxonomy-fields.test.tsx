import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState, type ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { CategoryField } from './taxonomy-fields';

// jsdom doesn't implement scrollIntoView, which Radix Select calls when opening.
Element.prototype.scrollIntoView = vi.fn();

vi.mock('@/hooks/useTaxonomy', () => ({
  useApprovedCategories: () => ({
    data: [
      { id: 'cat-1', name: 'อาหารสุนัข', slug: 'dog-food', status: 'approved' },
      { id: 'cat-2', name: 'ยารักษาโรคสัตว์', slug: 'vet-meds', status: 'approved' },
    ],
    isLoading: false,
    error: null,
  }),
  useApprovedTags: () => ({ data: [], isLoading: false, error: null }),
  useCreateCategory: () => ({ mutateAsync: vi.fn(), isPending: false, error: null }),
  useCreateTag: () => ({ mutateAsync: vi.fn(), isPending: false, error: null }),
}));

function renderWithQueryClient(ui: ReactNode) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return render(<QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>);
}

function CategoryFieldHarness() {
  const [value, setValue] = useState('cat-1');
  return <CategoryField value={value} onChange={setValue} />;
}

describe('CategoryField', () => {
  it('shows the selected category name in the closed trigger after picking another option', async () => {
    const user = userEvent.setup();
    renderWithQueryClient(<CategoryFieldHarness />);

    const trigger = screen.getByRole('combobox', { name: /หมวดหมู่/i });
    expect(within(trigger).getByText('อาหารสุนัข')).toBeInTheDocument();

    await user.click(trigger);
    await user.click(screen.getByRole('option', { name: 'ยารักษาโรคสัตว์' }));

    expect(within(trigger).getByText('ยารักษาโรคสัตว์')).toBeInTheDocument();
  });
});
