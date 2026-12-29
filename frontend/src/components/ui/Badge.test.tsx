import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Badge } from './Badge';

describe('Badge', () => {
  it('renders text', () => {
    render(<Badge>Completed</Badge>);
    expect(screen.getByText('Completed')).toBeInTheDocument();
  });

  it('applies green variant', () => {
    render(<Badge variant="green">Done</Badge>);
    expect(screen.getByText('Done').className).toContain('text-[var(--color-green)]');
  });
});
