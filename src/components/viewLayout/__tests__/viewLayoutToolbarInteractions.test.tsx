import '@testing-library/jest-dom';
import React, { act } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

jest.mock('../../../hooks/useStatusApi', () => ({
  useStatusApi: () => ({
    getStatus: jest.fn().mockResolvedValue({
      server_version: '1.0.0',
      server_id: 'test-server',
      build: 'test-build',
      api_version: '2.0',
      platform: { machine: 'x86_64', os_release: 'Linux' }
    })
  })
}));

import { AppToolbar as ViewToolbar } from '../viewLayoutToolbar';

describe('ViewToolbar interactions', () => {
  const createProps = (logoutFn = jest.fn()) => ({
    useUser: jest.fn().mockReturnValue({ getUser: jest.fn().mockResolvedValue('Dolor sit') }),
    useLogout: jest.fn().mockReturnValue({ logout: logoutFn })
  });

  it('should render color theme toggle', async () => {
    await act(async () => {
      render(<ViewToolbar {...createProps()} />);
    });

    // PF6 renders theme toggles as icon-only buttons with aria-labels
    // Use getByRole to specifically find buttons, avoiding the toggle group container
    const toggleGroup = screen.getByLabelText(/dark theme toggle group/i);
    expect(toggleGroup).toBeTruthy();

    const lightButton = toggleGroup.querySelector('button[aria-label="light theme toggle"]');
    const darkButton = toggleGroup.querySelector('button[aria-label="dark theme toggle"]');
    expect(lightButton).toBeTruthy();
    expect(darkButton).toBeTruthy();

    // Verify initial state: light theme is selected
    expect(lightButton).toHaveClass('pf-m-selected');
    expect(darkButton).not.toHaveClass('pf-m-selected');
  });

  it('should render About dialog', async () => {
    const user = userEvent.setup();
    await act(async () => {
      render(<ViewToolbar {...createProps()} />);
    });

    const helpButton = document.querySelector('[data-ouia-component-id="help_menu_toggle"]') as HTMLElement;
    expect(helpButton).toBeTruthy();
    await user.click(helpButton);

    // PF6 Dropdown renders menu items via Popper portal - wait for render
    await new Promise(r => setTimeout(r, 100));
    const menuItems = document.querySelectorAll('[role="menuitem"]');
    const aboutItem = Array.from(menuItems).find(mi => mi.textContent?.includes('About'));
    expect(aboutItem).toBeTruthy();
    await user.click(aboutItem as HTMLElement);

    // Wait for AboutModal to fetch data and render
    await act(async () => {
      await new Promise(r => setTimeout(r, 500));
    });

    // Verify the About modal is showing with user info
    const modal = document.querySelector('.pf-v6-c-about-modal-box');
    expect(modal).toBeTruthy();
    expect(modal?.textContent).toContain('Dolor sit');
  });

  it('should log out', async () => {
    const user = userEvent.setup();
    const mockLogout = jest.fn();
    await act(async () => {
      render(<ViewToolbar {...createProps(mockLogout)} />);
    });

    const userButton = document.querySelector('[data-ouia-component-id="user_dropdown_button"]') as HTMLElement;
    expect(userButton).toBeTruthy();
    await user.click(userButton);

    // PF6 Dropdown renders menu items via Popper portal - wait for render
    await new Promise(r => setTimeout(r, 100));
    const menuItems = document.querySelectorAll('[role="menuitem"]');
    const logoutItem = Array.from(menuItems).find(mi => mi.textContent?.includes('Logout'));
    expect(logoutItem).toBeTruthy();
    await user.click(logoutItem as HTMLElement);
    expect(mockLogout).toHaveBeenCalledTimes(1);
  });
});
