import '@testing-library/jest-dom';
import React, { act } from 'react';
import { render, screen, within, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
jest.mock('../../../hooks/useStatusApi', () => ({
  useStatusApi: () => ({
    apiCall: jest.fn(),
    callbackError: jest.fn(),
    callbackSuccess: jest.fn(),
    getStatus: jest.fn().mockResolvedValue({
      server_version: '1.0.0',
      platform: { machine: 'x86_64' }
    })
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

    // In PF6, MenuToggle inside Dropdown toggle render prop does not forward
    // custom data-ouia-component-id to the DOM. Use the generated OUIA ID
    // or get the menu toggle buttons by their class + position.
    const menuToggles = document.querySelectorAll('button.pf-v6-c-menu-toggle');
    // menuToggles[0] = help dropdown, [1] = kebab, [2] = user dropdown
    const helpToggle = menuToggles[0];
    await user.click(helpToggle);

    await waitFor(() => {
      expect(within(document.body).getByText(/About/)).toBeInTheDocument();
    });

    await user.click(within(document.body).getByText(/About/));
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

    // menuToggles: [0] = help, [1] = kebab, [2] = user dropdown
    const menuToggles = document.querySelectorAll('button.pf-v6-c-menu-toggle');
    const userToggle = menuToggles[2];
    await user.click(userToggle);

    await waitFor(() => {
      expect(within(document.body).getByText(/Logout/)).toBeInTheDocument();
    });

    await user.click(within(document.body).getByText(/Logout/));
    expect(mockLogout).toHaveBeenCalledTimes(1);
  });
});
