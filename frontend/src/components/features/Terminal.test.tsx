import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { Terminal } from './Terminal';

const mockNavigate = vi.fn();
vi.mock('react-router', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router')>();
  return { ...actual, useNavigate: () => mockNavigate };
});

function mount(open = true, onClose = vi.fn()) {
  return render(
    <MemoryRouter>
      <Terminal open={open} onClose={onClose} />
    </MemoryRouter>,
  );
}

beforeEach(() => { mockNavigate.mockClear(); });

describe('Terminal', () => {
  it('renders when open', () => {
    mount();
    expect(screen.getByRole('dialog', { name: /terminal/i })).toBeInTheDocument();
  });

  it('does not render when closed', () => {
    mount(false);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('shows welcome message on first open', () => {
    mount();
    expect(screen.getByText(/type "help"/i)).toBeInTheDocument();
  });

  it('executes help command', async () => {
    const user = userEvent.setup();
    mount();
    const input = screen.getByRole('textbox', { name: /terminal input/i });
    await user.type(input, 'help{Enter}');
    // The help output contains this exact string; the welcome line does not
    expect(screen.getByText(/show this help message/i)).toBeInTheDocument();
  });

  it('executes whoami command', async () => {
    const user = userEvent.setup();
    mount();
    const input = screen.getByRole('textbox', { name: /terminal input/i });
    await user.type(input, 'whoami{Enter}');
    // The whoami output contains the separator; the welcome banner does not
    expect(screen.getByText(/github.*Firaol-Tesfaye7/i)).toBeInTheDocument();
  });

  it('shows error for unknown command', async () => {
    const user = userEvent.setup();
    mount();
    const input = screen.getByRole('textbox', { name: /terminal input/i });
    await user.type(input, 'nope{Enter}');
    expect(screen.getByText(/command not found/i)).toBeInTheDocument();
  });

  it('clear removes history lines', async () => {
    const user = userEvent.setup();
    mount();
    const input = screen.getByRole('textbox', { name: /terminal input/i });
    await user.type(input, 'help{Enter}');
    await user.type(input, 'clear{Enter}');
    expect(screen.queryByText(/available commands/i)).not.toBeInTheDocument();
  });

  it('navigates and closes on "projects" command', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(<MemoryRouter><Terminal open={true} onClose={onClose} /></MemoryRouter>);
    const input = screen.getByRole('textbox', { name: /terminal input/i });
    await user.type(input, 'projects{Enter}');
    expect(mockNavigate).toHaveBeenCalledWith('/projects');
    expect(onClose).toHaveBeenCalled();
  });

  it('closes on Escape key', async () => {
    const onClose = vi.fn();
    mount(true, onClose);
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalled();
  });

  it('tab-completes a unique prefix', async () => {
    const user = userEvent.setup();
    mount();
    const input = screen.getByRole('textbox', { name: /terminal input/i });
    await user.type(input, 'wh');
    fireEvent.keyDown(input, { key: 'Tab' });
    expect((input as HTMLInputElement).value).toBe('whoami');
  });
});
