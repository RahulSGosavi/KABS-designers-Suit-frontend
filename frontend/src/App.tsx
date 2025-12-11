import { useState, useEffect } from 'react';
import { apiService } from './services/api';
import { Login } from './components/Auth/Login';
import { Register } from './components/Auth/Register';
import { MainMenu } from './components/MainMenu';
import { DesignModeProjectManager } from './components/ProjectManager/DesignModeProjectManager';
import { NewDesignModal } from './components/ProjectManager/NewDesignModal';
import { ModernLayout } from './layout/ModernLayout';
import { NewAIDesigner } from './components/NewAIDesigner/NewAIDesigner';
import { ConnectionStatus } from './components/ConnectionStatus';
import { AIDesignerOptionsMenu, type AIDesignerOption } from './components/AIDesigner/AIDesignerOptionsMenu';
import { AIDrawingsManager } from './components/AIDesigner/AIDrawingsManager';
import { AISuggestions } from './components/AIDesigner/AISuggestions';
import { PricingAI } from './components/AIDesigner/PricingAI';

type AuthState = 'login' | 'register' | 'authenticated' | 'loading';
type DesignMode = '2d' | '3d' | 'ai' | 'annotation' | null;
type AppView = 'mainMenu' | 'projectManager' | 'designer' | 'aiDesignMaker' | 'aiDesignerOptions' | 'aiDrawings' | 'aiSuggestions' | 'pricingAI';

function App() {
  const [authState, setAuthState] = useState<AuthState>('loading');
  const [currentView, setCurrentView] = useState<AppView>('mainMenu');
  const [selectedMode, setSelectedMode] = useState<DesignMode>(null);
  const [currentProjectId, setCurrentProjectId] = useState<string | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showAIDrawingModal, setShowAIDrawingModal] = useState(false);

  useEffect(() => {
    // Check if user is already authenticated
    if (apiService.isAuthenticated()) {
      setAuthState('authenticated');
    } else {
      setAuthState('login');
    }
  }, []);

  const handleAuthSuccess = () => {
    setAuthState('authenticated');
    setCurrentView('mainMenu');
  };

  const handleLogout = () => {
    apiService.logout();
    setAuthState('login');
    setCurrentProjectId(null);
    setCurrentView('mainMenu');
    setSelectedMode(null);
  };

  const handleSelectMode = (mode: DesignMode) => {
    setSelectedMode(mode);
    // For AI mode, show options menu first
    if (mode === 'ai') {
      setCurrentView('aiDesignerOptions');
      return;
    }
    // Redirect 3D to AI for now
    if (mode === '3d') {
      setCurrentView('aiDesignMaker');
      return;
    }
    setCurrentView('projectManager');
  };

  const handleAIDesignerOption = (option: AIDesignerOption) => {
    if (option === 'drawings') {
      setCurrentView('aiDrawings');
    } else if (option === 'suggestions') {
      setCurrentView('aiSuggestions');
    } else if (option === 'pricing') {
      setCurrentView('pricingAI');
    }
  };

  const handleBackToAIDesignerOptions = () => {
    setCurrentView('aiDesignerOptions');
  };

  const handleAIDrawingSelect = (projectId: string) => {
    setCurrentProjectId(projectId);
    setCurrentView('aiDesignMaker');
  };

  const handleCreateNewAIDrawing = () => {
    setShowAIDrawingModal(true);
  };

  const handleAIDrawingCreated = (projectId: string) => {
    setCurrentProjectId(projectId);
    setShowAIDrawingModal(false);
    setCurrentView('aiDesignMaker');
  };

  const handleBackToMainMenu = () => {
    setCurrentView('mainMenu');
    setSelectedMode(null);
    setCurrentProjectId(null);
  };

  const handleBackFromAIDesignMaker = () => {
    // If we came from AI mode (via AI Drawings), go back to AI Drawings
    // Otherwise, go back to main menu (for 3D mode or direct access)
    if (selectedMode === 'ai') {
      setCurrentView('aiDrawings');
    } else {
      handleBackToMainMenu();
    }
  };

  const handleSelectProject = (projectId: string) => {
    setCurrentProjectId(projectId);
    setCurrentView('designer');
  };

  const handleBackToProjects = () => {
    setCurrentProjectId(null);
    setCurrentView('projectManager');
  };

  const handleCreateNew = () => {
    setShowCreateModal(true);
  };

  const handleProjectCreated = (projectId: string) => {
    setCurrentProjectId(projectId);
    setShowCreateModal(false);
    setCurrentView('designer');
  };

  if (authState === 'loading') {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-900">
        <div className="text-slate-400">Loading...</div>
      </div>
    );
  }

  if (authState === 'login') {
    return (
      <>
        <Login
          onSuccess={handleAuthSuccess}
          onSwitchToRegister={() => setAuthState('register')}
        />
        <ConnectionStatus />
      </>
    );
  }

  if (authState === 'register') {
    return (
      <>
        <Register
          onSuccess={handleAuthSuccess}
          onSwitchToLogin={() => setAuthState('login')}
        />
        <ConnectionStatus />
      </>
    );
  }

  // Show main menu
  if (currentView === 'mainMenu') {
    return (
      <>
        <MainMenu onSelectMode={handleSelectMode} onLogout={handleLogout} />
        <ConnectionStatus />
      </>
    );
  }

  // Show AI Designer Options Menu
  if (currentView === 'aiDesignerOptions') {
    return (
      <>
        <AIDesignerOptionsMenu onBack={handleBackToMainMenu} onSelectOption={handleAIDesignerOption} />
        <ConnectionStatus />
      </>
    );
  }

  // Show AI Drawings Manager
  if (currentView === 'aiDrawings') {
    return (
      <>
        <AIDrawingsManager 
          onBack={handleBackToAIDesignerOptions}
          onSelectProject={handleAIDrawingSelect}
          onCreateNew={handleCreateNewAIDrawing}
        />
        <NewDesignModal
          isOpen={showAIDrawingModal}
          mode="ai"
          onClose={() => setShowAIDrawingModal(false)}
          onSuccess={handleAIDrawingCreated}
        />
        <ConnectionStatus />
      </>
    );
  }

  // Show AI Suggestions
  if (currentView === 'aiSuggestions') {
    return (
      <>
        <AISuggestions onBack={handleBackToAIDesignerOptions} />
        <ConnectionStatus />
      </>
    );
  }

  // Show Pricing AI
  if (currentView === 'pricingAI') {
    return (
      <>
        <PricingAI onBack={handleBackToAIDesignerOptions} />
        <ConnectionStatus />
      </>
    );
  }

  // Show AI Design Maker (the actual prompt-based drawing interface)
  if (currentView === 'aiDesignMaker' && (selectedMode === 'ai' || selectedMode === '3d')) {
    return (
      <>
        <NewAIDesigner onBack={handleBackFromAIDesignMaker} projectId={currentProjectId || undefined} />
        <ConnectionStatus />
      </>
    );
  }

  // Show project manager
  if (currentView === 'projectManager' && selectedMode) {
    return (
      <>
        <DesignModeProjectManager
          mode={selectedMode}
          onBack={handleBackToMainMenu}
          onSelectProject={handleSelectProject}
          onCreateNew={handleCreateNew}
        />
        <NewDesignModal
          isOpen={showCreateModal}
          mode={selectedMode}
          onClose={() => setShowCreateModal(false)}
          onSuccess={handleProjectCreated}
        />
      </>
    );
  }

  // Show designer (2D, AI, or Annotation based on selected mode)
  // Note: 3D mode is now redirected to AI designer
  if (currentView === 'designer' && currentProjectId && selectedMode) {
    // Default to 2D designer (for 2D, AI, and Annotation modes)
    return (
      <ModernLayout 
        projectId={currentProjectId} 
        onBackToProjects={handleBackToProjects}
        onLogout={handleLogout}
      />
    );
  }

  // Fallback
  return (
    <div className="flex h-screen items-center justify-center bg-slate-900">
      <div className="text-slate-400">Loading...</div>
    </div>
  );
}

export default App;
