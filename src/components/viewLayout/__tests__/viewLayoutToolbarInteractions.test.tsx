import '@testing-library/jest-dom';
import React, { act } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
jest.mock('../../../hooks/useLoginApi', () => ({
  useLogoutApi: () => ({
    logout: jest.fn()
  }),
  useUserApi: () => ({
    getUser: jest.fn().mockResolvedValue('Dolor sit')
  })
}));
import { AppToolbar as ViewToolbar } from '../viewLayoutToolbar';

describe('ViewToolbar interactions', () => {
  it('should change color theme', async () => {
    const user = userEvent.setup();
    const mockGetUser = jest.fn().mockResolvedValue('Dolor sit');
    const mockLogout = jest.fn();
    const props = {
      useUser: jest.fn().mockReturnValue({ getUser: mockGetUser }),
      useLogout: jest.fn().mockReturnValue({ logout: mockLogout })
    };
    await act(async () => {
      render(<ViewToolbar {...props} />);
    });

    expect(document.documentElement).not.toHaveClass(/theme-dark/);
    await user.click(screen.getByRole('button', { name: /dark theme/ }));
    expect(document.documentElement).toHaveClass(/theme-dark/);
    await user.click(screen.getByRole('button', { name: /light theme/ }));
    expect(document.documentElement).not.toHaveClass(/theme-dark/);
  });

  it('should render About dialog', async () => {
    const user = userEvent.setup();
    const mockGetUser = jest.fn().mockResolvedValue('Dolor sit');
    const mockLogout = jest.fn();
    const props = {
      useUser: jest.fn().mockReturnValue({ getUser: mockGetUser }),
      useLogout: jest.fn().mockReturnValue({ logout: mockLogout })
    };
    await act(async () => {
      render(<ViewToolbar {...props} />);
    });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    // Find the help menu toggle (first plain menu toggle button)
    const menuToggles = document.querySelectorAll('button.pf-v6-c-menu-toggle.pf-m-plain');
    const helpToggle = menuToggles[0]; // First plain toggle is the help menu
    expect(helpToggle).toBeTruthy();
    await user.click(helpToggle!);
    await user.click(screen.getByText(/About/));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Close Dialog' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('should log out', async () => {
    const user = userEvent.setup();
    const mockGetUser = jest.fn().mockResolvedValue('Dolor sit');
    const mockLogout = jest.fn();
    const props = {
      useUser: jest.fn().mockReturnValue({ getUser: mockGetUser }),
      useLogout: jest.fn().mockReturnValue({ logout: mockLogout })
    };
    await act(async () => {
      render(<ViewToolbar {...props} />);
    });
    // Find the user dropdown button (the one containing the username text)
    const userDropdown = screen.getByText('Dolor sit').closest('button');
    expect(userDropdown).toBeTruthy();
    await user.click(userDropdown!);
    await user.click(screen.getByText(/Logout/));
    expect(mockLogout).toHaveBeenCalledTimes(1);
  });
});
