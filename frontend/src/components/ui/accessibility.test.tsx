/**
 * Phase 7 — Accessibility tests
 * Verifies WCAG 2.2 AA concerns: label associations, roles, focus
 * management, error announcements, and semantic structure.
 */
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Input } from './Input';
import { Textarea } from './Textarea';
import { Button } from './Button';
import { Badge } from './Badge';
import { EmptyState } from './EmptyState';
import { StatusBadge } from './StatusBadge';
import { SectionHeading } from './SectionHeading';
import type { ProjectStatus } from '@portfolio/shared';

describe('Input accessibility', () => {
  it('label is programmatically associated with input', () => {
    render(<Input label="Email address" />);
    const input = screen.getByLabelText('Email address');
    expect(input).toBeInTheDocument();
  });

  it('error message is associated via aria-describedby', () => {
    render(<Input label="Name" error="Name is required" />);
    const input = screen.getByLabelText('Name');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    const errorId = input.getAttribute('aria-describedby');
    expect(errorId).toBeTruthy();
    const errorEl = document.getElementById(errorId!);
    expect(errorEl?.textContent).toBe('Name is required');
  });

  it('required indicator is aria-hidden', () => {
    render(<Input label="Name" required />);
    const stars = screen.getAllByText('*');
    stars.forEach((star) => expect(star).toHaveAttribute('aria-hidden', 'true'));
  });

  it('hint is associated via aria-describedby when no error', () => {
    render(<Input label="Username" hint="Must be unique" />);
    const input = screen.getByLabelText('Username');
    const hintId = input.getAttribute('aria-describedby');
    expect(hintId).toBeTruthy();
    expect(document.getElementById(hintId!)?.textContent).toBe('Must be unique');
  });
});

describe('Textarea accessibility', () => {
  it('label is programmatically associated', () => {
    render(<Textarea label="Message" />);
    expect(screen.getByLabelText('Message')).toBeInTheDocument();
  });

  it('shows error with aria-invalid', () => {
    render(<Textarea label="Bio" error="Too long" />);
    expect(screen.getByLabelText('Bio')).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('alert')).toHaveTextContent('Too long');
  });
});

describe('Button accessibility', () => {
  it('loading state sets aria-busy and disables button', () => {
    render(<Button loading>Saving</Button>);
    const btn = screen.getByRole('button');
    expect(btn).toBeDisabled();
    expect(btn).toHaveAttribute('aria-busy', 'true');
  });

  it('disabled state prevents click', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<Button disabled onClick={onClick}>Click</Button>);
    await user.click(screen.getByRole('button'));
    expect(onClick).not.toHaveBeenCalled();
  });

  it('ghost variant still has accessible role', () => {
    render(<Button variant="ghost">Menu</Button>);
    expect(screen.getByRole('button', { name: 'Menu' })).toBeInTheDocument();
  });
});

describe('Badge', () => {
  it('renders as inline text with content', () => {
    render(<Badge variant="green">Completed</Badge>);
    expect(screen.getByText('Completed')).toBeInTheDocument();
  });
});

describe('EmptyState', () => {
  it('renders title as a heading', () => {
    render(<EmptyState title="No results found" />);
    expect(screen.getByRole('heading', { name: 'No results found' })).toBeInTheDocument();
  });

  it('renders action when provided', () => {
    render(<EmptyState title="Empty" action={<Button>Add item</Button>} />);
    expect(screen.getByRole('button', { name: 'Add item' })).toBeInTheDocument();
  });
});

describe('StatusBadge', () => {
  const statuses: ProjectStatus[] = ['COMPLETED', 'IN_PROGRESS', 'ACADEMIC', 'EXPERIMENT', 'CONCEPT'];
  statuses.forEach((s) => {
    it(`renders a visible label for status ${s}`, () => {
      render(<StatusBadge status={s} />);
      // Every status should produce visible text, not just an icon
      expect(document.body.textContent?.length).toBeGreaterThan(0);
    });
  });
});

describe('SectionHeading', () => {
  it('renders title as h2', () => {
    render(<SectionHeading title="Featured projects" />);
    expect(screen.getByRole('heading', { level: 2, name: 'Featured projects' })).toBeInTheDocument();
  });

  it('renders eyebrow as paragraph, not heading', () => {
    render(<SectionHeading eyebrow="Portfolio" title="Projects" />);
    expect(screen.getByText('Portfolio').tagName).toBe('P');
    expect(screen.getByRole('heading', { level: 2 })).toBeInTheDocument();
  });
});
