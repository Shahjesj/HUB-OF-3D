import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertCircle, RotateCcw } from 'lucide-react';

interface Props {
  children: ReactNode;
  fallbackTitle?: string;
  onReset?: () => void;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
    errorInfo: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error, errorInfo: null };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught an unhandled error:', error, errorInfo);
    this.setState({ errorInfo });
  }

  public handleReset = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
    if (this.props.onReset) {
      this.props.onReset();
    }
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="fixed inset-0 z-[200] bg-[#09090b] text-zinc-200 flex flex-col items-center justify-center p-6 select-none font-mono">
          <div className="max-w-md w-full bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-2xl text-center space-y-4">
            <div className="w-12 h-12 rounded-xl bg-red-950/80 border border-red-800/80 flex items-center justify-center mx-auto text-red-400">
              <AlertCircle size={24} />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white tracking-wide">
                {this.props.fallbackTitle || 'Studio Interface Recovered'}
              </h2>
              <p className="text-xs text-zinc-400 mt-1">
                A non-critical rendering issue occurred. Click recover to return to the studio.
              </p>
            </div>
            {this.state.error && (
              <div className="p-2.5 rounded-lg bg-zinc-950 border border-zinc-800 text-[11px] text-red-400 font-mono text-left max-h-32 overflow-y-auto break-all">
                {this.state.error.message || String(this.state.error)}
              </div>
            )}
            <button
              type="button"
              onClick={this.handleReset}
              className="w-full flex items-center justify-center gap-2 py-2 px-4 rounded-xl bg-white hover:bg-zinc-200 text-zinc-950 text-xs font-bold transition cursor-pointer shadow"
            >
              <RotateCcw size={14} />
              Recover Studio
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
