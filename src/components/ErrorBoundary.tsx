import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Something unexpected happened.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('Meadowbook ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen pixel-canvas flex items-center justify-center p-6">
          <div className="max-w-md w-full pixel-card rounded-lg p-8 text-center">
            <h1 className="font-display text-2xl font-bold text-[#2A1B47]">
              Quick glitch in the arcade
            </h1>
            <p className="mt-3 text-sm text-[#4F3D6E] leading-relaxed">
              We ran into a hiccup loading your workshop data. Refreshing the page usually clears it right up.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 px-5 py-2.5 rounded-lg pixel-btn-primary text-sm font-semibold"
            >
              Reload Workshop
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
