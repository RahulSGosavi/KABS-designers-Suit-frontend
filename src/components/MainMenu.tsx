// src/components/MainMenu.tsx
import React from 'react';
import { Grid3x3, Box, Sparkles, PenTool, LogOut, User } from 'lucide-react';
import { apiService } from '../services/api';

interface MainMenuProps {
  onSelectMode: (mode: '2d' | '3d' | 'ai' | 'annotation') => void;
  onLogout: () => void;
}

export const MainMenu: React.FC<MainMenuProps> = ({ onSelectMode, onLogout }) => {
  const user = apiService.getCurrentUser();

  const designModes = [
    {
      id: '2d' as const,
      title: '2D Design',
      description: 'Create precise floor plans and technical drawings',
      icon: Grid3x3,
      gradient: 'from-cyan-500 to-blue-600',
      hoverGradient: 'from-cyan-400 to-blue-500',
      bgColor: 'bg-cyan-500/10',
      borderColor: 'border-cyan-500/30',
      iconColor: 'text-cyan-400',
    },
    {
      id: '3d' as const,
      title: '3D Designer',
      description: 'Design realistic 3D spaces with furniture and materials',
      icon: Box,
      gradient: 'from-violet-500 to-purple-600',
      hoverGradient: 'from-violet-400 to-purple-500',
      bgColor: 'bg-violet-500/10',
      borderColor: 'border-violet-500/30',
      iconColor: 'text-violet-400',
    },
    {
      id: 'ai' as const,
      title: 'AI Designer',
      description: 'AI-powered design with smart suggestions and prompt-based creation',
      icon: Sparkles,
      gradient: 'from-emerald-500 to-teal-600',
      hoverGradient: 'from-emerald-400 to-teal-500',
      bgColor: 'bg-emerald-500/10',
      borderColor: 'border-emerald-500/30',
      iconColor: 'text-emerald-400',
    },
    {
      id: 'annotation' as const,
      title: 'Annotation',
      description: 'Add annotations, notes, and markups to your designs',
      icon: PenTool,
      gradient: 'from-rose-500 to-pink-600',
      hoverGradient: 'from-rose-400 to-pink-500',
      bgColor: 'bg-rose-500/10',
      borderColor: 'border-rose-500/30',
      iconColor: 'text-rose-400',
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <div className="border-b border-slate-700/50 bg-slate-800/30 backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 shadow-lg shadow-cyan-500/20">
                <Box className="h-5 w-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">KABS Design Tool</h1>
                <p className="text-xs text-slate-400">Professional Design Suite</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              {user && (
                <div className="flex items-center gap-2 rounded-lg bg-slate-800/50 px-3 py-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-cyan-500 to-blue-600">
                    <User className="h-4 w-4 text-white" />
                  </div>
                  <span className="text-sm font-medium text-slate-200">{user.email}</span>
                </div>
              )}
              <button
                onClick={onLogout}
                className="flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-800/50 px-4 py-2 text-sm font-medium text-slate-300 transition-all hover:bg-slate-700/50 hover:text-white"
              >
                <LogOut className="h-4 w-4" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="mx-auto max-w-7xl px-6 py-12">
        <div className="mb-12 text-center">
          <h2 className="mb-4 text-4xl font-bold text-white">Choose Your Design Mode</h2>
          <p className="text-lg text-slate-400">
            Select a mode to start creating your designs
          </p>
        </div>

        {/* Design Mode Cards */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {designModes.map((mode) => {
            const Icon = mode.icon;
            return (
              <button
                key={mode.id}
                onClick={() => onSelectMode(mode.id)}
                className={`group relative overflow-hidden rounded-2xl border-2 ${mode.borderColor} ${mode.bgColor} p-8 text-left transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl ${
                  mode.id === '2d' ? 'hover:shadow-cyan-500/20' : 
                  mode.id === '3d' ? 'hover:shadow-violet-500/20' : 
                  mode.id === 'ai' ? 'hover:shadow-emerald-500/20' : 
                  'hover:shadow-rose-500/20'
                }`}
              >
                {/* Gradient Background on Hover */}
                <div className={`absolute inset-0 bg-gradient-to-br ${mode.gradient} opacity-0 transition-opacity duration-300 group-hover:opacity-10`} />
                
                {/* Content */}
                <div className="relative z-10">
                  {/* Icon */}
                  <div className={`mb-6 flex h-16 w-16 items-center justify-center rounded-xl bg-gradient-to-br ${mode.gradient} shadow-lg transition-transform duration-300 group-hover:scale-110 group-hover:shadow-xl`}>
                    <Icon className="h-8 w-8 text-white" />
                  </div>

                  {/* Title */}
                  <h3 className="mb-2 text-2xl font-bold text-white transition-colors group-hover:text-white">
                    {mode.title}
                  </h3>

                  {/* Description */}
                  <p className="mb-6 text-slate-400 transition-colors group-hover:text-slate-300">
                    {mode.description}
                  </p>

                  {/* Arrow Indicator */}
                  <div className="flex items-center gap-2 text-sm font-medium text-slate-400 transition-all group-hover:translate-x-1 group-hover:text-white">
                    <span>Get Started</span>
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
            Switch between modes anytime • All designs are saved automatically
          </p>
        </div>
      </div>
    </div>
  );
};

