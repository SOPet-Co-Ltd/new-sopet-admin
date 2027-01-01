import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { AdminStoreMembersPanel } from './admin-store-members-panel';

const removeMutateAsync = vi.fn();

vi.mock('@/hooks/useTeam', () => ({
  useStoreMembersForStore: () => ({
    data: [
      {
        id: 'm-owner',
        storeId: 'store-1',
        userId: 'u-owner',
        role: 'owner',
        email: 'owner@shop.test',
        fullName: 'Shop Owner',
      },
      {
        id: 'm-staff',
        storeId: 'store-1',
        userId: 'u-staff',
        role: 'staff',
        email: 'staff@shop.test',
        fullName: 'Shop Staff',
      },
    ],
    isLoading: false,
    error: null,
  }),
  useRemoveStoreMember: () => ({
    mutateAsync: removeMutateAsync,
    isPending: false,
    isError: false,
    error: null,
    variables: undefined,
  }),
}));

describe('AdminStoreMembersPanel', () => {
  it('renders store members and shows delete button only for non-owners', () => {
    render(<AdminStoreMembersPanel storeId="store-1" ownerId="u-owner" />);

    expect(screen.getByRole('heading', { name: /สมาชิกทีม \(2\)/ })).toBeInTheDocument();
    expect(screen.getByText('Shop Owner')).toBeInTheDocument();
    expect(screen.getByText('Shop Staff')).toBeInTheDocument();

    const deleteButtons = screen.getAllByRole('button', { name: 'ลบออก' });
    expect(deleteButtons).toHaveLength(1);
  });
});
