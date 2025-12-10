// src/components/Planner5D/MainWorkspace.tsx
// Main entry point for 5D Planner + Cyncly tool
import React, { useState, useCallback } from 'react';
import { ProjectDashboard } from './ProjectDashboard';
import { DesignWorkspace } from './DesignWorkspace';
import type { Project } from './types';

export const MainWorkspace: React.FC = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [currentProject, setCurrentProject] = useState<Project | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);

  const handleCreateProject = useCallback(() => {
    const newProject: Project = {
      id: `project-${Date.now()}`,
      name: 'New Project',
      type: 'residential',
      rooms: [], // Start with no rooms - user will create them
      timeline: {
        phases: [],
        startDate: new Date(),
        endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        duration: 30,
      },
      budget: {
        total: 0,
        materials: 0,
        labor: 0,
        furniture: 0,
        appliances: 0,
        contingency: 0,
        breakdown: [],
      },
      progress: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    setProjects(prev => [...prev, newProject]);
    setCurrentProject(newProject);
    setShowCreateModal(false);
  }, []);

  const handleOpenProject = useCallback((projectId: string) => {
    const project = projects.find(p => p.id === projectId);
    if (project) {
      setCurrentProject(project);
    }
  }, [projects]);

  const handleProjectUpdate = useCallback((updatedProject: Project) => {
    setProjects(prev => prev.map(p => p.id === updatedProject.id ? updatedProject : p));
    setCurrentProject(updatedProject);
  }, []);

  if (currentProject) {
    return (
      <DesignWorkspace
        project={currentProject}
        onProjectUpdate={handleProjectUpdate}
        onBack={() => setCurrentProject(null)}
      />
    );
  }

  return (
    <ProjectDashboard
      projects={projects}
      onCreateProject={handleCreateProject}
      onOpenProject={handleOpenProject}
    />
  );
};

