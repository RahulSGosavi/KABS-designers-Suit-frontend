// src/components/ProjectManager/DesignModeProjectManager.tsx
import React, { useState, useEffect } from 'react';
import { FileText, Folder, Save, Plus, ArrowLeft, Search, MoreVertical, Trash2, Copy, Edit } from 'lucide-react';
import { apiService } from '../../services/api';

type DesignMode = '2d' | '3d' | 'ai' | 'annotation';
type TabType = 'draft' | 'saved' | 'folder';

interface DesignModeProjectManagerProps {
  mode: DesignMode;
  onBack: () => void;
  onSelectProject: (projectId: string) => void;
  onCreateNew: () => void;
}

interface Project {
  id: string;
  name: string;
  description?: string;
  design_mode?: string;
  is_draft?: boolean;
  folder_id?: string;
  updated_at?: string;
  created_at?: string;
}

export const DesignModeProjectManager: React.FC<DesignModeProjectManagerProps> = ({
  mode,
  onBack,
  onSelectProject,
  onCreateNew,
}) => {
  const [activeTab, setActiveTab] = useState<TabType>('draft');
  const [projects, setProjects] = useState<Project[]>([]);
  const [filteredProjects, setFilteredProjects] = useState<Project[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);

  useEffect(() => {
    loadProjects();
  }, [mode, activeTab]);

  useEffect(() => {
    filterProjects();
  }, [searchQuery, projects, activeTab]);

  const loadProjects = async () => {
    setLoading(true);
    try {
      const response = await apiService.getProjects();
      if (response.data?.projects) {
        // Filter by design mode
        let filtered = response.data.projects.filter((p: Project) => 
          (p.design_mode || '2d') === mode
        );

        // Filter by tab
        if (activeTab === 'draft') {
          filtered = filtered.filter((p: Project) => p.is_draft === true);
        } else if (activeTab === 'saved') {
          filtered = filtered.filter((p: Project) => !p.is_draft);
        } else if (activeTab === 'folder') {
          // For now, show all projects in folder view
          // Later can implement folder structure
        }

        setProjects(filtered);
        setFilteredProjects(filtered);
      }
    } catch (error) {
      console.error('Failed to load projects:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterProjects = () => {
    if (!searchQuery.trim()) {
      setFilteredProjects(projects);
      return;
    }

    const query = searchQuery.toLowerCase();
    const filtered = projects.filter(
      (p) =>
        p.name.toLowerCase().includes(query) ||
        p.description?.toLowerCase().includes(query)
    );
    setFilteredProjects(filtered);
  };

  const handleDeleteProject = async (projectId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('Are you sure you want to delete this design?')) {
      try {
        await apiService.deleteProject(projectId);
        loadProjects();
      } catch (error) {
        console.error('Failed to delete project:', error);
        alert('Failed to delete project');
      }
    }
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'Never';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const getModeColor = () => {
    switch (mode) {
      case '2d':
        return {
          bg: 'bg-cyan-500/10',
          border: 'border-cyan-500/30',
          text: 'text-cyan-400',
          gradient: 'from-cyan-500 to-blue-600',
        };
      case '3d':
        return {
          bg: 'bg-violet-500/10',
          border: 'border-violet-500/30',
          text: 'text-violet-400',
          gradient: 'from-violet-500 to-purple-600',
        };
      case 'ai':
        return {
          bg: 'bg-emerald-500/10',
          border: 'border-emerald-500/30',
          text: 'text-emerald-400',
          gradient: 'from-emerald-500 to-teal-600',
        };
      case 'annotation':
        return {
          bg: 'bg-rose-500/10',
          border: 'border-rose-500/30',
          text: 'text-rose-400',
          gradient: 'from-rose-500 to-pink-600',
        };
    }
  };

  const modeColors = getModeColor();

  const tabs = [
    { id: 'draft' as TabType, label: 'Draft', icon: FileText, count: projects.filter(p => p.is_draft).length },
    { id: 'saved' as TabType, label: 'Saved', icon: Save, count: projects.filter(p => !p.is_draft).length },
    { id: 'folder' as TabType, label: 'Folder', icon: Folder, count: projects.length },
  ];

  return (
    <div className="flex h-screen flex-col bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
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
              <div className={`rounded-lg ${modeColors.bg} border ${modeColors.border} px-4 py-2`}>
                <h1 className="text-xl font-bold text-white">
                  {mode === '2d' ? '2D Design' : mode === '3d' ? '3D Designer' : mode === 'ai' ? 'AI Designer' : 'Annotation'}
                </h1>
              </div>
            </div>
            <button
              onClick={onCreateNew}
              className={`flex items-center gap-2 rounded-lg bg-gradient-to-r ${modeColors.gradient} px-6 py-2.5 text-sm font-semibold text-white shadow-lg transition-all hover:scale-105 hover:shadow-xl`}
            >
              <Plus className="h-4 w-4" />
              <span>New Design</span>
            </button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-slate-700/50 bg-slate-800/20">
        <div className="mx-auto max-w-7xl px-6">
          <div className="flex gap-2">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`group relative flex items-center gap-2 border-b-2 px-4 py-4 text-sm font-medium transition-all ${
                    isActive
                      ? (mode === '2d' ? 'border-cyan-500 text-white' : 
                         mode === '3d' ? 'border-violet-500 text-white' : 
                         mode === 'ai' ? 'border-emerald-500 text-white' : 
                         'border-rose-500 text-white')
                      : 'border-transparent text-slate-400 hover:border-slate-600 hover:text-slate-300'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{tab.label}</span>
                  {tab.count > 0 && (
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs ${
                        isActive
                          ? (mode === '2d' 
                              ? 'bg-cyan-500/20 text-cyan-400' 
                              : mode === '3d' 
                              ? 'bg-violet-500/20 text-violet-400' 
                              : mode === 'ai'
                              ? 'bg-emerald-500/20 text-emerald-400'
                              : 'bg-rose-500/20 text-rose-400')
                          : 'bg-slate-700 text-slate-500'
                      }`}
                    >
                      {tab.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="border-b border-slate-700/50 bg-slate-800/10 px-6 py-4">
        <div className="mx-auto max-w-7xl">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search designs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-800/50 py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/20"
            />
          </div>
        </div>
      </div>

      {/* Projects Grid */}
      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-7xl px-6 py-6">
          {loading ? (
            <div className="flex h-64 items-center justify-center">
              <div className="text-slate-400">Loading designs...</div>
            </div>
          ) : filteredProjects.length === 0 ? (
            <div className="flex h-64 flex-col items-center justify-center text-center">
              <div className={`mb-4 flex h-16 w-16 items-center justify-center rounded-full ${modeColors.bg}`}>
                <FileText className={`h-8 w-8 ${modeColors.text}`} />
              </div>
              <h3 className="mb-2 text-lg font-semibold text-white">No designs found</h3>
              <p className="mb-6 text-sm text-slate-400">
                {activeTab === 'draft'
                  ? 'You have no draft designs'
                  : activeTab === 'saved'
                  ? 'You have no saved designs'
                  : 'No designs in this folder'}
              </p>
              <button
                onClick={onCreateNew}
                className={`rounded-lg bg-gradient-to-r ${modeColors.gradient} px-6 py-2.5 text-sm font-semibold text-white shadow-lg transition-all hover:scale-105`}
              >
                Create New Design
              </button>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredProjects.map((project) => (
                <div
                  key={project.id}
                  onClick={() => onSelectProject(project.id)}
                  className={`group relative cursor-pointer overflow-hidden rounded-xl border ${modeColors.border} ${modeColors.bg} p-5 transition-all hover:scale-[1.02] hover:shadow-xl ${
                    mode === '2d' ? 'hover:shadow-cyan-500/20' : 
                    mode === '3d' ? 'hover:shadow-violet-500/20' : 
                    mode === 'ai' ? 'hover:shadow-emerald-500/20' : 
                    'hover:shadow-rose-500/20'
                  }`}
                >
                  {/* Thumbnail Placeholder */}
                  <div className={`mb-4 flex h-32 items-center justify-center rounded-lg bg-gradient-to-br ${modeColors.gradient} opacity-20`}>
                    <FileText className={`h-12 w-12 ${modeColors.text} opacity-50`} />
                  </div>

                  {/* Project Info */}
                  <h3 className="mb-1 truncate text-base font-semibold text-white">{project.name}</h3>
                  {project.description && (
                    <p className="mb-3 line-clamp-2 text-sm text-slate-400">{project.description}</p>
                  )}

                  {/* Footer */}
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-500">{formatDate(project.updated_at)}</span>
                    <div className="flex items-center gap-1">
                      {project.is_draft && (
                        <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-xs text-amber-400">
                          Draft
                        </span>
                      )}
                      <button
                        onClick={(e) => handleDeleteProject(project.id, e)}
                        className="rounded-lg p-1.5 text-slate-400 opacity-0 transition-all hover:bg-slate-700 hover:text-red-400 group-hover:opacity-100"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

