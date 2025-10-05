import { AlertTriangle, RefreshCw, Home } from 'lucide-react';

interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  onHome?: () => void;
  fullScreen?: boolean;
}

export default function ErrorState({
  title = 'Something went wrong',
  message,
  onRetry,
  onHome,
  fullScreen = false,
}: ErrorStateProps) {
  const content = (
    <div className="flex flex-col items-center justify-center gap-4 text-center px-4">
      <div className="p-4 bg-red-900/20 rounded-full">
        <AlertTriangle className="w-12 h-12 text-red-400" />
      </div>
      <div>
        <h2 className="text-xl font-bold text-white mb-2">{title}</h2>
        <p className="text-gray-300 max-w-md" role="alert" aria-live="assertive">
          {message}
        </p>
      </div>
      <div className="flex gap-3">
        {onRetry && (
          <button
            onClick={onRetry}
            className="px-6 py-3 bg-cyan-500 text-white font-medium rounded-xl hover:bg-cyan-600 transition-all duration-300 flex items-center gap-2 hover:scale-105 active:scale-95"
            aria-label="Retry action"
          >
            <RefreshCw className="w-4 h-4" />
            Try Again
          </button>
        )}
        {onHome && (
          <button
            onClick={onHome}
            className="px-6 py-3 bg-gray-700 text-white font-medium rounded-xl hover:bg-gray-600 transition-all duration-300 flex items-center gap-2 hover:scale-105 active:scale-95"
            aria-label="Go to home"
          >
            <Home className="w-4 h-4" />
            Home
          </button>
        )}
      </div>
    </div>
  );

  if (fullScreen) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        {content}
      </div>
    );
  }

  return (
    <div className="py-12">
      {content}
    </div>
  );
}
