import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import VendorApiPage from './page';

const replaceMock = vi.fn();

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: replaceMock }),
  usePathname: () => '/vendor/api',
  useSearchParams: () => new URLSearchParams(''),
}));

vi.mock('@/hooks/useMembershipRole', () => ({
  useCanManageStoreApi: () => ({ canManageApi: true, isLoading: false }),
}));

vi.mock('@/components/vendor/vendor-api-keys-panel', () => ({
  VendorApiKeysPanel: () => <div data-testid="api-keys-panel">keys</div>,
}));

vi.mock('@/components/vendor/vendor-mcp-panel', () => ({
  VendorMcpPanel: () => <div data-testid="mcp-panel">mcp</div>,
}));

describe('VendorApiPage', () => {
  it('renders API Keys and MCP tabs', () => {
    render(<VendorApiPage />);

    expect(screen.getByRole('tab', { name: 'API Keys' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'MCP' })).toBeInTheDocument();
    expect(screen.getByTestId('api-keys-panel')).toBeInTheDocument();
  });

  it('switches to MCP tab via query param', async () => {
    const user = userEvent.setup();
    render(<VendorApiPage />);

    await user.click(screen.getByRole('tab', { name: 'MCP' }));
    expect(replaceMock).toHaveBeenCalledWith('/vendor/api?tab=mcp');
  });
});
