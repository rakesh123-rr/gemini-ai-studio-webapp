import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = {
    hasError: false,
    message: '',
  };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-light-background text-light-on-surface flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-light-surface border border-light-outline-variant rounded-lg p-6 flex flex-col gap-3">
            <h1 className="font-headline text-[20px] font-bold text-light-primary">
              Something went wrong
            </h1>
            <p className="text-[13px] text-light-on-surface-variant break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, message: '' });
                window.location.hash = '';
              }}
              className="self-start px-4 py-2 rounded-sm bg-light-primary text-light-on-primary text-[13px] font-semibold hover:bg-light-primary-container cursor-pointer"
            >
              Return to SPARES OUT
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
