// src/components/ProjectManager/NewDesignModal.tsx
import React, { useState } from 'react';
import { X, Grid3x3, Box, Sparkles, PenTool } from 'lucide-react';
import { apiService } from '../../services/api';

type DesignMode = '2d' | '3d' | 'ai' | 'annotation';

interface NewDesignModalProps {
  isOpen: boolean;
  mode: DesignMode;
  onClose: () => void;
  onSuccess: (projectId: string) => void;
}

export const NewDesignModal: React.FC<NewDesignModalProps> = ({
  isOpen,
  mode,
  onClose,
  onSuccess,
}) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [roomType, setRoomType] = useState<string>('');
  const [isCreating, setIsCreating] = useState(false);

  const allRoomTypes = [
    { value: 'kitchen', label: 'Kitchen' },
    { value: 'bathroom', label: 'Bathroom' },
    { value: 'living', label: 'Living Room' },
    { value: 'bedroom', label: 'Bedroom' },
    { value: 'office', label: 'Office' },
    { value: 'custom', label: 'Custom' },
  ];

  // For AI mode, only show Kitchen and Bathroom
  const roomTypes = mode === 'ai' 
    ? allRoomTypes.filter(type => type.value === 'kitchen' || type.value === 'bathroom')
    : allRoomTypes;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setIsCreating(true);
    try {
      const response = await apiService.createProject({
        name: name.trim(),
        description: description.trim() || undefined,
        data: {
          design_mode: mode,
          room_type: roomType || undefined,
          is_draft: true,
        },
      });

      if (response.data?.project) {
        onSuccess(response.data.project.id);
        // Reset form
        setName('');
        setDescription('');
        setRoomType('');
      } else {
        alert(response.error || 'Failed to create design');
      }
    } catch (error) {
      console.error('Failed to create project:', error);
      alert('Failed to create design');
    } finally {
      setIsCreating(false);
    }
  };

  const getModeConfig = () => {
    switch (mode) {
      case '2d':
        return {
          icon: Grid3x3,
          title: 'New 2D Design',
          gradient: 'from-cyan-500 to-blue-600',
          bg: 'bg-cyan-500/10',
          border: 'border-cyan-500/30',
          text: 'text-cyan-400',
        };
      case '3d':
        return {
          icon: Box,
          title: 'New 3D Design',
          gradient: 'from-violet-500 to-purple-600',
          bg: 'bg-violet-500/10',
          border: 'border-violet-500/30',
          text: 'text-violet-400',
        };
      case 'ai':
        return {
          icon: Sparkles,
          title: 'New AI Design',
          gradient: 'from-emerald-500 to-teal-600',
          bg: 'bg-emerald-500/10',
          border: 'border-emerald-500/30',
          text: 'text-emerald-400',
        };
      case 'annotation':
        return {
          icon: PenTool,
          title: 'New Annotation',
          gradient: 'from-rose-500 to-pink-600',
          bg: 'bg-rose-500/10',
          border: 'border-rose-500/30',
          text: 'text-rose-400',
        };
    }
  };

  const config = getModeConfig();
  const Icon = config.icon;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="relative w-full max-w-md rounded-2xl border border-slate-700 bg-slate-800 shadow-2xl">
        {/* Header */}
        <div className={`border-b border-slate-700 bg-gradient-to-r ${config.gradient} p-6`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${config.bg} border ${config.border}`}>
                <Icon className={`h-6 w-6 ${config.text}`} />
              </div>
              <h2 className="text-xl font-bold text-white">{config.title}</h2>
            </div>
            <button
              onClick={onClose}
              className="rounded-lg p-2 text-white/80 transition-all hover:bg-white/10 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6">
          <div className="space-y-5">
            {/* Name */}
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-300">
                Design Name <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="My Kitchen Design"
                required
                className="w-full rounded-lg border border-slate-700 bg-slate-900/50 px-4 py-3 text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/20"
                autoFocus
              />
            </div>

            {/* Description */}
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-300">
                Description (Optional)
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Add a description for this design..."
                rows={3}
                className="w-full rounded-lg border border-slate-700 bg-slate-900/50 px-4 py-3 text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 resize-none"
              />
            </div>

            {/* Room Type (for 3D and AI) */}
            {(mode === '3d' || mode === 'ai') && (
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Room Type (Optional)
                </label>
                <select
                  value={roomType}
                  onChange={(e) => setRoomType(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-900/50 px-4 py-3 text-white focus:border-cyan-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/20"
                >
                  <option value="">Select room type...</option>
                  {roomTypes.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-sm font-medium text-slate-300 transition-all hover:bg-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!name.trim() || isCreating}
                className={`flex-1 rounded-lg bg-gradient-to-r ${config.gradient} px-4 py-3 text-sm font-semibold text-white shadow-lg transition-all hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100`}
              >
                {isCreating ? 'Creating...' : 'Create Design'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

