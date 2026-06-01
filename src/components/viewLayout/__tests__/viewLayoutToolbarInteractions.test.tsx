import '@testing-library/jest-dom';
import React, { act } from 'react';
import { render, screen, waitFor, within } from '@testing-library/react';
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
    await user.click(screen.getByRole('button', { name: /dark-theme-toggle/ }));
    expect(document.documentElement).toHaveClass(/theme-dark/);
    await user.click(screen.getByRole('button', { name: /light-theme-toggle/ }));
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

    // Find the help button by its OUIA component ID, since MenuToggle buttons
    // can no longer be reliably found by index with getAllByRole('button')
    const helpButton = document.querySelector('[data-ouia-component-id="help_menu_toggle"]') as HTMLElement;
    expect(helpButton).toBeInTheDocument();
    await user.click(helpButton);

    // Wait for the dropdown to open and then click on the About item
    await waitFor(() => {
      expect(screen.getByText(/view.toolbar.about/)).toBeInTheDocument();
    });
    await user.click(screen.getByText(/view.toolbar.about/));

    expect(screen.getByRole('dialog')).toBeInTheDocument();

    // Find and click the close button scoped within the dialog to avoid matching other buttons
    const dialog = screen.getByRole('dialog');
    const closeButton = within(dialog).getByRole('button', { name: /close/i });
    await user.click(closeButton);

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

    // Find the user dropdown button by its OUIA component ID and text content,
    // since MenuToggle buttons can no longer be reliably found by index with getAllByRole('button')
    const userDropdownButtons = document.querySelectorAll('[data-ouia-component-id="user_dropdown_button"]');
    const userButton = Array.from(userDropdownButtons).find(button => button.textContent?.includes('Dolor sit')) as HTMLElement;
    expect(userButton).toBeInTheDocument();
    await user.click(userButton);

    // Wait for the dropdown to open and then click on the Logout item
    await waitFor(() => {
      expect(screen.getByText(/view.toolbar.logout/)).toBeInTheDocument();
    });
    await user.click(screen.getByText(/view.toolbar.logout/));

    expect(mockLogout).toHaveBeenCalledTimes(1);
  });
});
