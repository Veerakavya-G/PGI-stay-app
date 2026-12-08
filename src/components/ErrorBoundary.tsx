import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = {
    hasError: false,
    message: '',
  };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application ErrorBoundary caught error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#F7F8F4] dark:bg-[#0D1510] p-6">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#15211A] border border-[#E2E7DC] dark:border-[#24352B] p-6 shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-[#142218] dark:text-[#F2F5F0]">
              Something went wrong
            </h2>
            <p className="text-sm text-[#54665A] dark:text-[#9DB0A2] break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="w-full min-h-[44px] rounded-xl bg-[#1E4D2B] dark:bg-[#3D9A59] text-white font-medium text-sm hover:opacity-95 transition-opacity"
            >
              Reload PGI Stay
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
