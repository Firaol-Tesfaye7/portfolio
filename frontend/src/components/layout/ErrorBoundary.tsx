import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';
import { AlertTriangle } from 'lucide-react';
import { Button } from '../ui/Button';

interface Props { children: ReactNode; }
interface State { error: Error | null; }

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[ErrorBoundary]', error, info.componentStack);
  }

  render() {
    if (this.state.error) {
      return (
        <div className="flex min-h-[60vh] flex-col items-center justify-center p-8 text-center">
          <div className="mb-4 size-12 rounded-xl bg-[var(--color-red-dim)] flex items-center justify-center">
            <AlertTriangle className="size-6 text-[var(--color-red)]" />
          </div>
          <h2 className="text-lg font-semibold text-[var(--color-ink)]">Something went wrong</h2>
          <p className="mt-2 mb-6 text-sm text-[var(--color-ink-2)] max-w-sm">
            An unexpected error occurred. Try refreshing the page.
          </p>
          <Button
            variant="secondary"
            onClick={() => { this.setState({ error: null }); window.location.reload(); }}
          >
            Reload page
          </Button>
        </div>
      );
    }
    return this.props.children;
  }
}
