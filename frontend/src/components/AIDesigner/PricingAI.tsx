import React from 'react';
import { ArrowLeft, DollarSign } from 'lucide-react';

interface PricingAIProps {
  onBack: () => void;
}

export const PricingAI: React.FC<PricingAIProps> = ({ onBack }) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <div className="border-b border-slate-700/50 bg-slate-800/30 backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={onBack}
                className="flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-800/50 px-4 py-2 text-sm font-medium text-slate-300 transition-all hover:bg-slate-700/50 hover:text-white"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back</span>
              </button>
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 shadow-lg shadow-blue-500/20">
                  <DollarSign className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-white">Pricing AI</h1>
                  <p className="text-xs text-slate-400">AI-powered pricing and cost estimation</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="mx-auto max-w-7xl px-6 py-12">
        <div className="flex h-96 flex-col items-center justify-center text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-blue-500/10">
            <DollarSign className="h-8 w-8 text-blue-400" />
          </div>
          <h2 className="mb-2 text-2xl font-bold text-white">Pricing AI</h2>
          <p className="mb-6 text-slate-400">
            AI-powered pricing and cost estimation tools coming soon
          </p>
        </div>
      </div>
    </div>
  );
};

