// src/layout/Designer3D.tsx
import React, { useState, useCallback, useEffect } from 'react';
import { FurnitureCatalog } from '../components/3DDesigner/FurnitureCatalog';
import type { FurnitureItem } from '../components/3DDesigner/FurnitureCatalog';
import { ImprovedFloorPlanSketch } from '../components/3DDesigner/ImprovedFloorPlanSketch';
import type { Wall } from '../components/3DDesigner/FloorPlanSketch';
import { Scene3D } from '../components/3DDesigner/Scene3D';
import type { Furniture3D } from '../components/3DDesigner/Scene3D';
import { ColorPicker } from '../components/3DDesigner/ColorPicker';
import { MaterialPicker } from '../components/3DDesigner/MaterialPicker';
import { 
  Layout, 
  Box, 
  Palette, 
  Grid3x3, 
  Maximize2,
  X,
  Save,
  Download,
  Upload
} from 'lucide-react';
import { apiService } from '../services/api';


interface Designer3DProps {
  projectId: string;
  onBackToProjects?: () => void;
  onLogout?: () => void;
}

export const Designer3D: React.FC<Designer3DProps> = ({
  projectId,
  onBackToProjects,
  onLogout,
}) => {
  const [viewMode, setViewMode] = useState<'sketch' | '3d'>('sketch');
  const [showCatalog, setShowCatalog] = useState(true);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [walls, setWalls] = useState<Wall[]>([]);
  const [furniture, setFurniture] = useState<Furniture3D[]>([]);
  const [selectedFurniture, setSelectedFurniture] = useState<Furniture3D | null>(null);
  const [selectedColor, setSelectedColor] = useState('#8B7355');
  const [draggedItem, setDraggedItem] = useState<FurnitureItem | null>(null);
  const [wallColor, setWallColor] = useState('#FFFFFF');
  const [floorColor, setFloorColor] = useState('#F5F5F5');
  const [ceilingColor, setCeilingColor] = useState('#FFFFFF');
  
  // Auto-save helper
  const saveProjectData = useCallback(async (data: { walls: Wall[]; furniture: Furniture3D[]; viewMode: 'sketch' | '3d' }) => {
    try {
      await apiService.saveProjectData(projectId, data);
    } catch (error) {
      console.error('Auto-save failed:', error);
    }
  }, [projectId]);
  
  // Persist walls when switching views
  const handleWallsChange = useCallback((newWalls: Wall[]) => {
    setWalls(newWalls);
    // Auto-save when walls change
    saveProjectData({ walls: newWalls, furniture, viewMode });
  }, [furniture, viewMode, saveProjectData]);

  // Load project data
  useEffect(() => {
    const loadProject = async () => {
      try {
        const response = await apiService.getProject(projectId);
        if (response.data?.project) {
          const project = response.data.project;
          if (project.data) {
            const data = project.data;
            if (data.walls) setWalls(data.walls);
            if (data.furniture) setFurniture(data.furniture);
            if (data.viewMode) setViewMode(data.viewMode);
          }
        }
      } catch (error) {
        console.error('Failed to load project:', error);
      }
    };
    loadProject();
  }, [projectId]);

  // Save project data
  const saveProject = useCallback(async () => {
    try {
      const response = await apiService.saveProjectData(projectId, {
        walls,
        furniture,
        viewMode,
      });
      if (response.error) {
        throw new Error(response.error);
      }
      alert('Project saved successfully!');
    } catch (error) {
      console.error('Failed to save project:', error);
      alert('Failed to save project');
    }
  }, [projectId, walls, furniture, viewMode]);

  // Handle furniture selection from catalog
  const handleSelectFurniture = useCallback((item: FurnitureItem) => {
    setDraggedItem(item);
    // In 3D mode, place furniture at center
    if (viewMode === '3d') {
      const newFurniture: Furniture3D = {
        id: `furniture-${Date.now()}`,
        item,
        position: [0, 0, 0],
        rotation: 0,
        color: item.color,
      };
      setFurniture([...furniture, newFurniture]);
    }
  }, [viewMode, furniture]);

  // Handle drag and drop on 3D canvas - improved to handle all catalog items including wall cabinets
  const handleCanvasDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    console.log('Drop event received, viewMode:', viewMode);
    
    // Only handle drops in 3D mode
    if (viewMode !== '3d') {
      console.log('Not in 3D mode, ignoring drop');
      return;
    }
    
    let itemToPlace: FurnitureItem | null = draggedItem;
    
    // Try to get item from drag data - try multiple formats
    if (!itemToPlace) {
      try {
        // Try furniture-item format first
        let dragData = e.dataTransfer.getData('furniture-item');
        console.log('Drag data (furniture-item):', dragData ? 'found' : 'not found');
        if (!dragData) {
          // Try application/json format
          dragData = e.dataTransfer.getData('application/json');
          console.log('Drag data (application/json):', dragData ? 'found' : 'not found');
        }
        if (dragData) {
          itemToPlace = JSON.parse(dragData) as FurnitureItem;
          console.log('Parsed item:', itemToPlace.name);
        }
      } catch (error) {
        console.error('Failed to parse drag data:', error);
        return;
      }
    } else {
      console.log('Using draggedItem:', itemToPlace.name);
    }
    
    if (!itemToPlace) {
      console.warn('No furniture item found in drag data');
      return;
    }
    
    // Get the canvas container to calculate proper drop position
    const canvasContainer = e.currentTarget;
    const rect = canvasContainer.getBoundingClientRect();
    
    // Calculate drop position - convert screen coordinates to 3D world coordinates
    // The canvas is centered, so we need to map screen coords to world coords
    const normalizedX = (e.clientX - rect.left) / rect.width;
    const normalizedZ = (e.clientY - rect.top) / rect.height;
    
    // Convert to world coordinates (assuming a reasonable scene size)
    // Scale factor: 1 screen unit = ~10 meters in world space
    const worldScale = 10; // meters
    const x = (normalizedX - 0.5) * worldScale * 100; // Convert to cm
    const z = (normalizedZ - 0.5) * worldScale * 100; // Convert to cm
    
    // Determine Y position based on item type
    // Wall cabinets should be placed at wall height (140cm = 1.4m)
    const isWallCabinet = itemToPlace.category === 'kitchen' && 
                          itemToPlace.name.toLowerCase().includes('wall');
    const baseY = isWallCabinet ? 140 : 0; // Wall cabinets at 140cm, others at ground
    
    const newFurniture: Furniture3D = {
      id: `furniture-${Date.now()}`,
      item: itemToPlace,
      position: [x, baseY, z],
      rotation: 0,
      color: itemToPlace.color,
    };
    
    const updatedFurniture = [...furniture, newFurniture];
    setFurniture(updatedFurniture);
    setDraggedItem(null);
    
    // Auto-save after adding furniture
    saveProjectData({ walls, furniture: updatedFurniture, viewMode });
    
    console.log('✅ Furniture placed:', itemToPlace.name, 'at position:', [x, baseY, z]);
  }, [draggedItem, viewMode, furniture, walls, saveProjectData]);

  const handleCanvasDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    // Set drop effect to show it's a valid drop zone
    if (viewMode === '3d') {
      e.dataTransfer.dropEffect = 'copy';
    } else {
      e.dataTransfer.dropEffect = 'none';
    }
  }, [viewMode]);
  
  // Also handle click to place furniture when item is selected
  const handleCanvasClick = useCallback((e: React.MouseEvent) => {
    if (viewMode === '3d' && draggedItem) {
      const rect = e.currentTarget.getBoundingClientRect();
      const normalizedX = (e.clientX - rect.left) / rect.width;
      const normalizedZ = (e.clientY - rect.top) / rect.height;
      const worldScale = 10;
      const x = (normalizedX - 0.5) * worldScale * 100;
      const z = (normalizedZ - 0.5) * worldScale * 100;
      
      const isWallCabinet = draggedItem.category === 'kitchen' && 
                            draggedItem.name.toLowerCase().includes('wall');
      const baseY = isWallCabinet ? 140 : 0;
      
      const newFurniture: Furniture3D = {
        id: `furniture-${Date.now()}`,
        item: draggedItem,
        position: [x, baseY, z],
        rotation: 0,
        color: draggedItem.color,
      };
      
      const updatedFurniture = [...furniture, newFurniture];
      setFurniture(updatedFurniture);
      setDraggedItem(null);
      saveProjectData({ walls, furniture: updatedFurniture, viewMode });
    }
  }, [draggedItem, viewMode, furniture, walls, saveProjectData]);

  // Convert 2D sketch to 3D - preserve walls
  const handleConvertTo3D = useCallback(() => {
    saveProjectData({ walls, furniture, viewMode: '3d' });
    setViewMode('3d');
  }, [walls, furniture, saveProjectData]);
  
  // Preserve walls when switching back to sketch
  const handleSwitchToSketch = useCallback(() => {
    saveProjectData({ walls, furniture, viewMode: 'sketch' });
    setViewMode('sketch');
  }, [walls, furniture, saveProjectData]);

  // Handle furniture selection in 3D
  const handleFurnitureSelect = useCallback((furn: Furniture3D) => {
    setSelectedFurniture(furn);
    setSelectedColor(furn.color);
    setShowColorPicker(true);
  }, []);

  // Update furniture color
  const handleColorChange = useCallback((color: string) => {
    if (selectedFurniture) {
      setFurniture(furniture.map(f => 
        f.id === selectedFurniture.id ? { ...f, color } : f
      ));
      setSelectedFurniture({ ...selectedFurniture, color });
    }
  }, [selectedFurniture, furniture]);

  // Handle furniture deletion
  const handleFurnitureDelete = useCallback((id: string) => {
    setFurniture(furniture.filter(f => f.id !== id));
    if (selectedFurniture?.id === id) {
      setSelectedFurniture(null);
      setShowColorPicker(false);
    }
  }, [furniture, selectedFurniture]);
  
  // Handle furniture movement
  const handleFurnitureMove = useCallback((id: string, position: [number, number, number]) => {
    setFurniture(furniture.map(f => 
      f.id === id ? { ...f, position } : f
    ));
    if (selectedFurniture?.id === id) {
      setSelectedFurniture({ ...selectedFurniture, position });
    }
    // Auto-save after moving
    saveProjectData({ walls, furniture: furniture.map(f => 
      f.id === id ? { ...f, position } : f
    ), viewMode });
  }, [furniture, selectedFurniture, walls, viewMode, saveProjectData]);
  
  // Handle furniture rotation
  const handleFurnitureRotate = useCallback((id: string, rotation: number) => {
    setFurniture(furniture.map(f => 
      f.id === id ? { ...f, rotation } : f
    ));
    if (selectedFurniture?.id === id) {
      setSelectedFurniture({ ...selectedFurniture, rotation });
    }
    // Auto-save after rotating
    saveProjectData({ walls, furniture: furniture.map(f => 
      f.id === id ? { ...f, rotation } : f
    ), viewMode });
  }, [furniture, selectedFurniture, walls, viewMode, saveProjectData]);

  return (
    <div className="h-screen flex flex-col bg-slate-900 text-white overflow-hidden">
      {/* Top Bar */}
      <div className="h-14 bg-slate-800 border-b border-slate-700 flex items-center justify-between px-4">
        <div className="flex items-center gap-4">
          <button
            onClick={onBackToProjects}
            className="px-3 py-1.5 text-sm text-slate-300 hover:text-white transition-colors"
          >
            ← Back
          </button>
          <div className="h-6 w-px bg-slate-700" />
          <h1 className="text-lg font-semibold">3D Designer</h1>
        </div>

        <div className="flex items-center gap-2">
          {/* View Mode Toggle */}
          <div className="flex bg-slate-700 rounded-lg p-1">
            <button
              onClick={handleSwitchToSketch}
              className={`px-3 py-1.5 text-sm font-medium rounded transition-colors ${
                viewMode === 'sketch'
                  ? 'bg-cyan-600 text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Grid3x3 className="w-4 h-4 inline mr-2" />
              2D Sketch
            </button>
            <button
              onClick={handleConvertTo3D}
              className={`px-3 py-1.5 text-sm font-medium rounded transition-colors ${
                viewMode === '3d'
                  ? 'bg-cyan-600 text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Box className="w-4 h-4 inline mr-2" />
              3D View
            </button>
          </div>

          <div className="h-6 w-px bg-slate-700" />

          <button
            onClick={saveProject}
            className="px-3 py-1.5 text-sm bg-emerald-600 hover:bg-emerald-700 rounded transition-colors"
          >
            <Save className="w-4 h-4 inline mr-2" />
            Save
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Furniture Catalog - Always visible on left */}
        <div className="w-80 border-r border-slate-700 flex-shrink-0">
          <FurnitureCatalog
            onSelectItem={handleSelectFurniture}
            onClose={() => {}}
          />
        </div>

        {/* Canvas Area */}
        <div 
          className="flex-1 relative"
          onDrop={handleCanvasDrop}
          onDragOver={handleCanvasDragOver}
          onDragEnter={(e) => {
            e.preventDefault();
            e.stopPropagation();
            if (viewMode === '3d') {
              e.dataTransfer.dropEffect = 'copy';
            }
          }}
          onDragLeave={(e) => {
            e.preventDefault();
            e.stopPropagation();
          }}
          onClick={handleCanvasClick}
          style={{ 
            cursor: draggedItem && viewMode === '3d' ? 'crosshair' : 'default',
            position: 'relative',
            zIndex: 1
          }}
        >
          {/* Drop zone indicator for 3D mode */}
          {viewMode === '3d' && draggedItem && (
            <div className="absolute inset-0 z-10 pointer-events-none flex items-center justify-center">
              <div className="bg-cyan-500/20 border-2 border-dashed border-cyan-500 rounded-lg p-8">
                <div className="text-cyan-400 text-lg font-semibold">
                  Drop {draggedItem.name} here
                </div>
              </div>
            </div>
          )}
          {viewMode === 'sketch' ? (
            <ImprovedFloorPlanSketch
              width={Math.max(window.innerWidth - 640, 800)}
              height={window.innerHeight - 56}
              walls={walls}
              onWallsChange={handleWallsChange}
              onConvertTo3D={handleConvertTo3D}
            />
          ) : (
            <Scene3D
              walls={walls}
              furniture={furniture}
              onFurnitureSelect={handleFurnitureSelect}
              onFurnitureMove={handleFurnitureMove}
              onFurnitureRotate={handleFurnitureRotate}
              onFurnitureDelete={handleFurnitureDelete}
              wallColor={wallColor}
              floorColor={floorColor}
              ceilingColor={ceilingColor}
            />
          )}
        </div>

        {/* Color & Material Picker Panel - Always visible on right */}
        <div className="w-80 border-l border-slate-700 bg-slate-800 p-4 flex-shrink-0 overflow-y-auto">
          {selectedFurniture ? (
            <>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-white">Edit Furniture</h2>
                <button
                  onClick={() => {
                    setSelectedFurniture(null);
                  }}
                  className="text-slate-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="mb-4">
                <div className="text-sm text-slate-400 mb-2">Item</div>
                <div className="text-white font-medium">{selectedFurniture.item.name}</div>
              </div>

              <div className="mb-4">
                <ColorPicker
                  selectedColor={selectedColor}
                  onColorChange={handleColorChange}
                />
              </div>

              <div className="mt-4 text-xs text-slate-400">
                Dimensions: {selectedFurniture.item.width} × {selectedFurniture.item.depth} × {selectedFurniture.item.height} cm
              </div>
            </>
          ) : (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-white mb-4">Materials & Colors</h2>
              
              {/* Room Materials */}
              <div className="space-y-4">
                <MaterialPicker
                  type="wall"
                  selectedColor={wallColor}
                  onColorChange={setWallColor}
                />
                
                <MaterialPicker
                  type="floor"
                  selectedColor={floorColor}
                  onColorChange={setFloorColor}
                />
                
                <MaterialPicker
                  type="ceiling"
                  selectedColor={ceilingColor}
                  onColorChange={setCeilingColor}
                />
              </div>
              
              <div className="pt-4 border-t border-slate-700">
                <div className="text-sm text-slate-400 mb-2">Furniture Color</div>
                <ColorPicker
                  selectedColor={selectedColor}
                  onColorChange={setSelectedColor}
                />
                <div className="text-xs text-slate-500 mt-2">
                  Select furniture to apply this color
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

