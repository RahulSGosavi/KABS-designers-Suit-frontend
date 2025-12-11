import React from 'react';
import { NewTemplateRail } from './NewTemplateRail';
import { NewCatalogRail } from './NewCatalogRail';
import { NewViewer } from './NewViewer';
import { NewPromptBar } from './NewPromptBar';
import { NewAssetPanel } from './NewAssetPanel';
import { NewMeasurementsPanel } from './NewMeasurementsPanel';
import { useNewAIDesignerStore } from '../../state/useNewAIDesignerStore';
import { useState, useEffect } from 'react';
import { apiService } from '../../services/api';

interface NewAIDesignerProps {
  onBack: () => void;
  projectId?: string;
}

export const NewAIDesigner: React.FC<NewAIDesignerProps> = ({ onBack, projectId }) => {
  const { variants, selectedVariantId } = useNewAIDesignerStore();
  const [projectName, setProjectName] = useState('New draft');
  const [loadingProject, setLoadingProject] = useState(false);
  const [savingName, setSavingName] = useState(false);

  useEffect(() => {
    if (projectId) {
      // Fetch project details to get the actual name
      setLoadingProject(true);
      apiService.getProject(projectId)
        .then((response) => {
          if (response.data?.project?.name) {
            setProjectName(response.data.project.name);
          } else {
            setProjectName(projectId);
          }
        })
        .catch((error) => {
          console.error('Failed to load project:', error);
          setProjectName(projectId);
        })
        .finally(() => {
          setLoadingProject(false);
        });
    } else {
      setProjectName('New draft');
    }
  }, [projectId]);

  const handleProjectNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setProjectName(e.target.value);
  };

  const handleProjectNameBlur = async () => {
    if (projectId && projectName.trim() && projectName !== 'New draft') {
      setSavingName(true);
      try {
        await apiService.updateProject(projectId, { name: projectName.trim() });
      } catch (error) {
        console.error('Failed to update project name:', error);
      } finally {
        setSavingName(false);
      }
    }
  };

  const handleProjectNameKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.currentTarget.blur();
    }
  };

  return (
    <div className="flex h-screen w-screen bg-slate-900 text-white">
      {/* Left column: templates + measurements */}
      <div className="w-72 shrink-0 flex flex-col border-r border-slate-800 overflow-y-auto">
        <NewTemplateRail />
        <NewMeasurementsPanel />
      </div>

      {/* Main content */}
      <div className="flex flex-1 flex-col min-h-0">
        {/* Top bar */}
        <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3 bg-slate-950">
          <div className="flex items-center gap-3">
            <button
              onClick={onBack}
              className="rounded-md border border-slate-700 px-3 py-1 text-sm hover:border-slate-500 hover:bg-slate-800"
            >
              Back
            </button>
            <div className="text-sm text-slate-300 flex items-center gap-2">
              <span>Project:</span>
              <input
                className="rounded-md border border-slate-700 bg-slate-900 px-2 py-1 text-xs text-white focus:border-cyan-500 focus:outline-none"
                value={loadingProject ? 'Loading...' : projectName}
                onChange={handleProjectNameChange}
                onBlur={handleProjectNameBlur}
                onKeyDown={handleProjectNameKeyDown}
                disabled={loadingProject || savingName}
                placeholder="Project name"
              />
              {savingName && (
                <span className="text-[10px] text-slate-500">Saving...</span>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span>Variants: {variants.length}</span>
            <span>Selected: {selectedVariantId || 'none'}</span>
          </div>
        </div>

        {/* Viewer + right rail */}
        <div className="flex flex-1 overflow-hidden min-h-0">
          <div className="flex flex-1 flex-col min-h-0">
            <NewViewer />
          </div>
          <NewCatalogRail />
        </div>
      </div>

      {/* Chat / Prompt rail on the far right */}
      <NewPromptBar />
      {/* Assets / pricing */}
      <NewAssetPanel />
    </div>
  );
};

