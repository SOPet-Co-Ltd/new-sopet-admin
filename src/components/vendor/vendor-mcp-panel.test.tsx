import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { VendorMcpPanel } from './vendor-mcp-panel';

const STORE_ID = '7659fe24-fd2a-41d6-b763-ac9e5f23bfe3';

vi.mock('@/hooks/useVendorStoreId', () => ({
  useVendorStoreId: () => STORE_ID,
}));

vi.mock('@/lib/config', () => ({
  getApiBaseUrl: () => 'https://api.sopet.org',
}));

const mockCatalog = {
  version: '0.1.0',
  domains: [
    {
      domain: 'orders',
      description: 'Orders MCP',
      tools: [
        { name: 'store_list_orders', description: 'List orders' },
        { name: 'vendor_get_payout_summary', description: 'Should not show' },
      ],
    },
  ],
};

function renderPanel() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <VendorMcpPanel />
    </QueryClientProvider>,
  );
}

describe('VendorMcpPanel', () => {
  it('shows single MCP URL with trailing slash and hides excluded tools', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => mockCatalog,
      }),
    );

    renderPanel();

    expect(screen.getByText(`https://api.sopet.org/mcp/vendor/${STORE_ID}/`)).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText('store_list_orders')).toBeInTheDocument();
    });
    expect(screen.queryByText('vendor_get_payout_summary')).not.toBeInTheDocument();

    const snippet = screen.getByText((_, el) =>
      Boolean(el?.tagName === 'PRE' && el.textContent?.includes('sopet-vendor')),
    );
    expect(snippet.textContent).toContain(`https://api.sopet.org/mcp/vendor/${STORE_ID}/`);
    expect(snippet.textContent).toContain('<STORE_API_KEY>');
  });
});
