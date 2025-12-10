// src/components/ConnectionStatus.tsx
import React, { useEffect, useState } from 'react';
import { AlertCircle, RefreshCw, Server } from 'lucide-react';
import { apiService } from '../services/api';

interface ConnectionStatusProps {
  onRetry?: () => void;
}

export const ConnectionStatus: React.FC<ConnectionStatusProps> = ({ onRetry }) => {
  const [isChecking, setIsChecking] = useState(false);
  const [isConnected, setIsConnected] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);

  const checkConnection = async () => {
    setIsChecking(true);
    setError(null);
    const result = await apiService.checkHealth();
    setIsConnected(result.connected);
    if (!result.connected) {
      setError(result.error || 'Connection failed');
    }
    setIsChecking(false);
  };

  useEffect(() => {
    checkConnection();
    // Check connection every 10 seconds
    const interval = setInterval(checkConnection, 10000);
    return () => clearInterval(interval);
  }, []);

  if (isConnected === null || isConnected) {
    return null; // Don't show anything if connected or checking
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 max-w-md animate-in slide-in-from-bottom-5">
      <div className="rounded-lg border border-red-500/50 bg-red-500/10 p-4 shadow-lg backdrop-blur-sm">
        <div className="flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-red-400 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <h3 className="mb-1 text-sm font-semibold text-red-400">Backend Server Offline</h3>
            <p className="mb-3 text-xs text-slate-300">
              Cannot connect to the backend server. Please check if the backend service is running and configured correctly.
            </p>
            {error && (
              <p className="mb-3 text-xs text-slate-400 italic">{error}</p>
            )}
            <div className="flex flex-col gap-2">
              {import.meta.env.DEV && (
                <div className="text-xs text-slate-400">
                  <p className="font-medium mb-1">To start the backend server locally:</p>
                  <div className="bg-slate-900/50 rounded p-2 font-mono text-xs">
                    <div className="text-cyan-400"># Python/FastAPI backend:</div>
                    <div className="text-slate-300">cd backend</div>
                    <div className="text-slate-300">uvicorn main:app --reload --port 3001</div>
                    <div className="text-cyan-400 mt-2"># Or Node.js backend:</div>
                    <div className="text-slate-300">cd backend</div>
                    <div className="text-slate-300">npm run dev</div>
                  </div>
                </div>
              )}
              {!import.meta.env.DEV && (
                <div className="text-xs text-slate-400">
                  <p className="font-medium mb-1">Backend Configuration:</p>
                  <div className="bg-slate-900/50 rounded p-2 font-mono text-xs">
                    <div className="text-cyan-400"># Check environment variable:</div>
                    <div className="text-slate-300">VITE_API_URL={import.meta.env.VITE_API_URL || 'Not configured'}</div>
                    <div className="text-cyan-400 mt-2"># Make sure backend service is running</div>
                  </div>
                </div>
              )}
              <div className="flex gap-2">
                <button
                  onClick={checkConnection}
                  disabled={isChecking}
                  className="flex items-center gap-2 rounded bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:bg-slate-700 disabled:opacity-50"
                >
                  <RefreshCw className={`h-3 w-3 ${isChecking ? 'animate-spin' : ''}`} />
                  {isChecking ? 'Checking...' : 'Retry Connection'}
                </button>
                {onRetry && (
                  <button
                    onClick={onRetry}
                    className="rounded bg-red-600 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-red-700"
                  >
                    Retry Action
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

