import React from 'react';
import { ArrowLeft, Sparkles, FileText, Lightbulb, DollarSign } from 'lucide-react';

export type AIDesignerOption = 'drawings' | 'suggestions' | 'pricing';

interface AIDesignerOptionsMenuProps {
  onBack: () => void;
  onSelectOption: (option: AIDesignerOption) => void;
}

export const AIDesignerOptionsMenu: React.FC<AIDesignerOptionsMenuProps> = ({
  onBack,
  onSelectOption,
}) => {
  const options = [
    {
      id: 'drawings' as AIDesignerOption,
      title: 'AI Drawings',
      description: 'Prompt-based drawing and design creation',
      icon: FileText,
      gradient: 'from-emerald-500 to-teal-600',
      hoverGradient: 'from-emerald-400 to-teal-500',
      bgColor: 'bg-emerald-500/10',
      borderColor: 'border-emerald-500/30',
      iconColor: 'text-emerald-400',
    },
    {
      id: 'suggestions' as AIDesignerOption,
      title: 'AI Suggestions',
      description: 'Get AI-powered design suggestions and recommendations',
      icon: Lightbulb,
      gradient: 'from-amber-500 to-orange-600',
      hoverGradient: 'from-amber-400 to-orange-500',
      bgColor: 'bg-amber-500/10',
      borderColor: 'border-amber-500/30',
      iconColor: 'text-amber-400',
    },
    {
      id: 'pricing' as AIDesignerOption,
      title: 'Pricing AI',
      description: 'AI-powered pricing and cost estimation tools',
      icon: DollarSign,
      gradient: 'from-blue-500 to-indigo-600',
      hoverGradient: 'from-blue-400 to-indigo-500',
      bgColor: 'bg-blue-500/10',
      borderColor: 'border-blue-500/30',
      iconColor: 'text-blue-400',
    },
  ];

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
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 shadow-lg shadow-emerald-500/20">
                  <Sparkles className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-white">AI Designer</h1>
                  <p className="text-xs text-slate-400">Choose an AI tool to get started</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="mx-auto max-w-7xl px-6 py-12">
        <div className="mb-12 text-center">
          <h2 className="mb-4 text-4xl font-bold text-white">AI Designer Options</h2>
          <p className="text-lg text-slate-400">
            Select an AI-powered tool to enhance your design workflow
          </p>
        </div>

        {/* Options Grid */}
        <div className="grid gap-6 md:grid-cols-3">
          {options.map((option) => {
            const Icon = option.icon;
            return (
              <button
                key={option.id}
                onClick={() => onSelectOption(option.id)}
                className={`group relative overflow-hidden rounded-2xl border-2 ${option.borderColor} ${option.bgColor} p-8 text-left transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl ${
                  option.id === 'drawings' ? 'hover:shadow-emerald-500/20' : 
                  option.id === 'suggestions' ? 'hover:shadow-amber-500/20' : 
                  'hover:shadow-blue-500/20'
                }`}
              >
                {/* Gradient Background on Hover */}
                <div className={`absolute inset-0 bg-gradient-to-br ${option.gradient} opacity-0 transition-opacity duration-300 group-hover:opacity-10`} />
                
                {/* Content */}
                <div className="relative z-10">
                  {/* Icon */}
                  <div className={`mb-6 flex h-16 w-16 items-center justify-center rounded-xl bg-gradient-to-br ${option.gradient} shadow-lg transition-transform duration-300 group-hover:scale-110 group-hover:shadow-xl`}>
                    <Icon className="h-8 w-8 text-white" />
                  </div>

                  {/* Title */}
                  <h3 className="mb-2 text-2xl font-bold text-white transition-colors group-hover:text-white">
                    {option.title}
                  </h3>

                  {/* Description */}
                  <p className="mb-6 text-slate-400 transition-colors group-hover:text-slate-300">
                    {option.description}
                  </p>

                  {/* Arrow Indicator */}
                  <div className="flex items-center gap-2 text-sm font-medium text-slate-400 transition-all group-hover:translate-x-1 group-hover:text-white">
                    <span>Open</span>
                    <svg
                      className="h-4 w-4 transition-transform group-hover:translate-x-1"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 5l7 7-7 7"
                      />
                    </svg>
                  </div>
                </div>

                {/* Shine Effect */}
                <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/10 to-transparent transition-transform duration-1000 group-hover:translate-x-full" />
              </button>
            );
          })}
        </div>

        {/* Footer Info */}
        <div className="mt-16 text-center">
          <p className="text-sm text-slate-500">
            All AI features are powered by advanced machine learning models
          </p>
        </div>
      </div>
    </div>
  );
};

