// src/components/Planner5D/DesignWorkspace.tsx
// Main design workspace combining 5D Planner + Cyncly features
import React, { useState, useCallback, useEffect } from 'react';
import { 
  Layout, Box, Eye, Camera, DollarSign, Calendar,
  Grid3x3, Palette, Package, Settings
} from 'lucide-react';
import type { Project, Room, ViewMode, ToolMode, RoomType } from './types';
import { PhotorealisticScene } from '../CynclyRenderer/PhotorealisticScene';
import { TimelineView } from './TimelineView';
import { CostEstimator } from './CostEstimator';
import { MaterialLibrary } from '../CynclyRenderer/MaterialLibrary';
import { FurnitureCatalog } from '../CynclyRenderer/FurnitureCatalog';
import { RoomTypeSelector, ROOM_TYPE_DATA } from './RoomTypeSelector';
import { ColorMaterialPanel } from './ColorMaterialPanel';

interface DesignWorkspaceProps {
  project: Project;
  onProjectUpdate: (project: Project) => void;
  onBack: () => void;
}

export const DesignWorkspace: React.FC<DesignWorkspaceProps> = ({ project, onProjectUpdate, onBack }) => {
  const [viewMode, setViewMode] = useState<ViewMode>('3d');
  const [toolMode, setToolMode] = useState<ToolMode>('select');
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(project.rooms[0] || null);
  const [showMaterials, setShowMaterials] = useState(false);
  const [showCatalog, setShowCatalog] = useState(false);
  const [showTimeline, setShowTimeline] = useState(false);
  const [showCost, setShowCost] = useState(false);
  const [showRoomTypeSelector, setShowRoomTypeSelector] = useState(false);
  const [selectedFurniture, setSelectedFurniture] = useState<string | null>(null);

  const handleRoomUpdate = useCallback((updatedRoom: Room) => {
    const updatedRooms = project.rooms.map(r => 
      r.id === updatedRoom.id ? updatedRoom : r
    );
    onProjectUpdate({ ...project, rooms: updatedRooms });
    // Update selected room if it was the one updated
    if (selectedRoom?.id === updatedRoom.id) {
      setSelectedRoom(updatedRoom);
    }
  }, [project, onProjectUpdate, selectedRoom]);

  const handleCreateRoom = useCallback((roomType?: RoomType) => {
    console.log('handleCreateRoom called with roomType:', roomType);
    if (!roomType) {
      console.log('No roomType provided, showing selector');
      setShowRoomTypeSelector(true);
      return;
    }
    
    const roomData = ROOM_TYPE_DATA[roomType];
    const newRoom: Room = {
      id: `room-${Date.now()}`,
      type: roomType,
      name: roomData.name,
      dimensions: roomData.dimensions,
      items: [],
      materials: [],
      cost: 0,
      schedule: [],
      floorPlan: {
        walls: [],
        doors: [],
        windows: [],
      },
    };
    const updatedRooms = [...project.rooms, newRoom];
    onProjectUpdate({
      ...project,
      rooms: updatedRooms,
    });
    setSelectedRoom(newRoom);
    setShowRoomTypeSelector(false);
  }, [project, onProjectUpdate]);

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      {/* Top Toolbar */}
      <div className="bg-white border-b border-gray-200 px-4 py-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={onBack}
              className="px-3 py-1.5 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
            >
              ← Back
            </button>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">{project.name}</h2>
              <p className="text-xs text-gray-500">{project.type} • {project.rooms.length} rooms</p>
            </div>
          </div>

          {/* View Mode Switcher */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setViewMode('2d')}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                viewMode === '2d'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <Grid3x3 className="w-4 h-4 inline mr-2" />
              2D
            </button>
            <button
              onClick={() => setViewMode('3d')}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                viewMode === '3d'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <Box className="w-4 h-4 inline mr-2" />
              3D
            </button>
            <button
              onClick={() => setViewMode('5d')}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                viewMode === '5d'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <Eye className="w-4 h-4 inline mr-2" />
              5D Walkthrough
            </button>
            <button
              onClick={() => setViewMode('render')}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                viewMode === 'render'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <Camera className="w-4 h-4 inline mr-2" />
              Render
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar - Tools & Catalog */}
        <div className="w-64 bg-white border-r border-gray-200 flex flex-col">
          {/* Tool Selector */}
          <div className="p-4 border-b border-gray-200">
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Tools</h3>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setToolMode('select')}
                className={`p-2 rounded-lg text-xs font-medium transition-colors ${
                  toolMode === 'select'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Select
              </button>
              <button
                onClick={() => setToolMode('wall')}
                className={`p-2 rounded-lg text-xs font-medium transition-colors ${
                  toolMode === 'wall'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Wall
              </button>
              <button
                onClick={() => setToolMode('door')}
                className={`p-2 rounded-lg text-xs font-medium transition-colors ${
                  toolMode === 'door'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Door
              </button>
              <button
                onClick={() => setToolMode('window')}
                className={`p-2 rounded-lg text-xs font-medium transition-colors ${
                  toolMode === 'window'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Window
              </button>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="p-4 border-b border-gray-200 space-y-2">
            <button
              onClick={() => setShowCatalog(!showCatalog)}
              className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                showCatalog
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <Package className="w-4 h-4" />
              Catalog
            </button>
            <button
              onClick={() => setShowMaterials(!showMaterials)}
              className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                showMaterials
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <Palette className="w-4 h-4" />
              Materials
            </button>
            <button
              onClick={() => setShowTimeline(!showTimeline)}
              className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                showTimeline
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <Calendar className="w-4 h-4" />
              Timeline
            </button>
            <button
              onClick={() => setShowCost(!showCost)}
              className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                showCost
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <DollarSign className="w-4 h-4" />
              Cost
            </button>
          </div>

          {/* Room Selector */}
          <div className="flex-1 overflow-y-auto p-4">
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Rooms</h3>
            <div className="space-y-2">
              {project.rooms.map((room) => (
                <button
                  key={room.id}
                  onClick={() => setSelectedRoom(room)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                    selectedRoom?.id === room.id
                      ? 'bg-blue-50 text-blue-900 border border-blue-200'
                      : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <div className="font-medium">{room.name}</div>
                  <div className="text-xs text-gray-500">{room.type}</div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Center - Main Design Area */}
        <div className="flex-1 relative min-w-0">
          {showRoomTypeSelector && (
            <RoomTypeSelector
              onSelect={(roomType) => {
                handleCreateRoom(roomType);
              }}
              onCancel={() => {
                setShowRoomTypeSelector(false);
              }}
            />
          )}
          {!showRoomTypeSelector && selectedRoom ? (
            <PhotorealisticScene
              room={selectedRoom}
              viewMode={viewMode}
              toolMode={toolMode}
              onRoomUpdate={handleRoomUpdate}
              selectedFurniture={selectedFurniture}
              onFurnitureSelect={setSelectedFurniture}
            />
          ) : !showRoomTypeSelector ? (
            <div className="h-full flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-50">
              <div className="text-center max-w-md mx-auto p-8">
                <div className="mb-6">
                  <Layout className="w-20 h-20 text-blue-600 mx-auto mb-4" />
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">Welcome to Your Project</h2>
                  <p className="text-gray-600 mb-6">
                    Start by creating your first room. Choose from kitchen, bedroom, bathroom, living room, and more.
                  </p>
                </div>
                <div className="space-y-4">
                  <button
                    type="button"
                    onClick={() => {
                      console.log('Create room button clicked');
                      setShowRoomTypeSelector(true);
                    }}
                    className="w-full px-6 py-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold text-lg shadow-lg active:scale-95"
                  >
                    + Create Your First Room
                  </button>
                  <p className="text-sm text-gray-500">
                    You can add multiple rooms to your project later
                  </p>
                </div>
              </div>
            </div>
          ) : null}
        </div>

        {/* Right Sidebar - Panels */}
        <div className="w-80 bg-white border-l border-gray-200 flex flex-col">
          {showCatalog && (
            <div className="flex-1 overflow-y-auto">
              <FurnitureCatalog
                roomType={selectedRoom?.type}
                onSelectItem={(item) => {
                  // Add item to room
                  if (selectedRoom) {
                    const newItem = {
                      id: `item-${Date.now()}`,
                      catalogId: item.id,
                      name: item.name,
                      category: item.category as any,
                      position: [0, 0, 0] as [number, number, number],
                      rotation: 0,
                      dimensions: item.dimensions,
                      material: { id: '', name: 'Default', type: 'furniture', texture: '', color: '#FFFFFF', roughness: 0.5, metalness: 0, costPerUnit: 0, unit: 'piece' },
                      cost: item.price,
                      installationTime: 2,
                      phaseId: project.timeline.phases[0]?.id || '',
                    };
                    handleRoomUpdate({
                      ...selectedRoom,
                      items: [...selectedRoom.items, newItem],
                    });
                  }
                }}
              />
            </div>
          )}
          {showMaterials && selectedRoom && (
            <div className="flex-1 overflow-y-auto">
              <ColorMaterialPanel
                room={selectedRoom}
                selectedItem={selectedRoom.items.find(f => f.id === selectedFurniture) || null}
                onWallColorChange={(color) => {
                  const wallMaterial = selectedRoom.materials.find(m => m.type === 'wall') || {
                    id: 'wall-mat',
                    name: 'Wall Material',
                    type: 'wall',
                    texture: '',
                    color: '#FFFFFF',
                    roughness: 0.7,
                    metalness: 0,
                    costPerUnit: 15,
                    unit: 'sqm',
                  };
                  const updatedMaterials = [
                    ...selectedRoom.materials.filter(m => m.type !== 'wall'),
                    { ...wallMaterial, color },
                  ];
                  handleRoomUpdate({ ...selectedRoom, materials: updatedMaterials });
                }}
                onFloorColorChange={(color) => {
                  const floorMaterial = selectedRoom.materials.find(m => m.type === 'floor') || {
                    id: 'floor-mat',
                    name: 'Floor Material',
                    type: 'floor',
                    texture: '',
                    color: '#F5F5F5',
                    roughness: 0.2,
                    metalness: 0,
                    costPerUnit: 35,
                    unit: 'sqm',
                  };
                  const updatedMaterials = [
                    ...selectedRoom.materials.filter(m => m.type !== 'floor'),
                    { ...floorMaterial, color },
                  ];
                  handleRoomUpdate({ ...selectedRoom, materials: updatedMaterials });
                }}
                onFurnitureColorChange={(furnitureId, color) => {
                  const updatedItems = selectedRoom.items.map(item => {
                    if (item.id === furnitureId) {
                      return {
                        ...item,
                        material: { ...item.material, color },
                        color,
                      };
                    }
                    return item;
                  });
                  handleRoomUpdate({ ...selectedRoom, items: updatedItems });
                }}
              />
            </div>
          )}
          {showMaterials && !selectedRoom && (
            <div className="flex-1 overflow-y-auto">
              <MaterialLibrary
                onSelectMaterial={(material) => {
                  console.log('Material selected:', material);
                }}
              />
            </div>
          )}
          {showTimeline && (
            <div className="flex-1 overflow-y-auto">
              <TimelineView
                timeline={project.timeline}
                onTimelineUpdate={(timeline) => {
                  onProjectUpdate({ ...project, timeline });
                }}
              />
            </div>
          )}
          {showCost && (
            <div className="flex-1 overflow-y-auto">
              <CostEstimator
                budget={project.budget}
                rooms={project.rooms}
                onBudgetUpdate={(budget) => {
                  onProjectUpdate({ ...project, budget });
                }}
              />
            </div>
          )}
          {!showCatalog && !showMaterials && !showTimeline && !showCost && (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center text-gray-500">
                <Settings className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p className="text-sm">Select a panel to view</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

