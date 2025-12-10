// src/components/InteriorDesigner/InteriorDesignView.tsx
// Main interior design view - combines room selection, materials, catalog, and 3D view
import React, { useState, useCallback } from 'react';
import { RoomSelector, type RoomType } from './RoomSelector';
import { MaterialSelector } from './MaterialSelector';
import { InteriorFurnitureCatalog, type InteriorFurnitureItem } from './InteriorFurnitureCatalog';
import { InteriorRoom3D, type InteriorFurniture3D } from './InteriorRoom3D';
import { X, Palette, Box } from 'lucide-react';

interface InteriorDesignViewProps {
  onBack?: () => void;
  projectId?: string;
}

export const InteriorDesignView: React.FC<InteriorDesignViewProps> = ({ onBack, projectId }) => {
  const [selectedRoom, setSelectedRoom] = useState<RoomType | null>(null);
  const [furniture, setFurniture] = useState<InteriorFurniture3D[]>([]);
  const [selectedFurniture, setSelectedFurniture] = useState<string | null>(null);
  
  // Material states
  const [wallColor, setWallColor] = useState('#FFFFFF');
  const [floorColor, setFloorColor] = useState('#F5F5F5');
  const [ceilingColor, setCeilingColor] = useState('#FFFFFF');
  const [wallTile, setWallTile] = useState<string | null>(null);
  const [floorTile, setFloorTile] = useState<string | null>(null);
  
  // UI states - start with sidebars hidden for more canvas space
  const [showFurnitureCatalog, setShowFurnitureCatalog] = useState(false);
  const [showMaterialSelector, setShowMaterialSelector] = useState(false);

  // Handle furniture selection from catalog
  const handleFurnitureSelect = useCallback((item: InteriorFurnitureItem) => {
    if (!selectedRoom) {
      alert('Please select a room type first');
      return;
    }
    
    // Calculate position based on room type - match InteriorRoom3D dimensions
    const roomDims = {
      kitchen: { width: 5.0, depth: 4.0 },
      bedroom: { width: 4.5, depth: 4.0 },
      hall: { width: 6.0, depth: 5.0 },
      bathroom: { width: 3.0, depth: 2.5 },
    };
    
    const dims = roomDims[selectedRoom];
    const isWallMounted = item.name.toLowerCase().includes('wall');
    
    const newFurniture: InteriorFurniture3D = {
      id: `furniture-${Date.now()}`,
      item,
      position: [
        (Math.random() - 0.5) * dims.width * 50, // Random X in cm
        isWallMounted ? 140 : 0, // Wall cabinets at 140cm, base at 0
        (Math.random() - 0.5) * dims.depth * 50, // Random Z in cm
      ],
      rotation: 0,
      color: item.defaultColor,
    };
    
    setFurniture(prev => [...prev, newFurniture]);
  }, [selectedRoom]);

  // Handle furniture move
  const handleFurnitureMove = useCallback((id: string, position: [number, number, number]) => {
    setFurniture(prev => prev.map(f => 
      f.id === id ? { ...f, position } : f
    ));
  }, []);

  // Handle furniture delete
  const handleFurnitureDelete = useCallback((id: string) => {
    setFurniture(prev => prev.filter(f => f.id !== id));
    setSelectedFurniture(null);
  }, []);

  // Handle furniture select
  const handleFurnitureSelect3D = useCallback((furn: InteriorFurniture3D) => {
    setSelectedFurniture(furn.id);
  }, []);

  return (
    <div className="flex h-screen flex-col bg-white">
      {/* Top Header */}
      <div className="border-b border-gray-200 bg-white px-6 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            {onBack && (
              <button
                onClick={onBack}
                className="p-2 rounded-lg hover:bg-gray-100 text-gray-700"
              >
                <X className="h-5 w-5" />
              </button>
            )}
            <div>
              <h1 className="text-xl font-semibold text-gray-900">Interior Designer</h1>
              <p className="text-sm text-gray-500">Design your room from inside view</p>
            </div>
          </div>
        </div>
      </div>

      {/* Room Selector */}
      <RoomSelector 
        selectedRoom={selectedRoom}
        onRoomSelect={setSelectedRoom}
      />

      {/* Main Content Area - Maximized for canvas */}
      <div className="flex flex-1 overflow-hidden min-h-0">
        {/* Left Sidebar - Materials (Collapsible, narrower) */}
        {showMaterialSelector && (
          <div className="w-64 border-r border-gray-200 flex-shrink-0 overflow-y-auto">
            <MaterialSelector
              selectedWallColor={wallColor}
              selectedFloorColor={floorColor}
              selectedCeilingColor={ceilingColor}
              selectedWallTile={wallTile}
              selectedFloorTile={floorTile}
              onWallColorChange={setWallColor}
              onFloorColorChange={setFloorColor}
              onCeilingColorChange={setCeilingColor}
              onWallTileChange={setWallTile}
              onFloorTileChange={setFloorTile}
            />
          </div>
        )}

        {/* Center - 3D View (Maximized space) */}
        <div className="flex-1 relative min-w-0 min-h-0">
          <InteriorRoom3D
            roomType={selectedRoom}
            furniture={furniture}
            wallColor={wallColor}
            floorColor={floorColor}
            ceilingColor={ceilingColor}
            wallTile={wallTile}
            floorTile={floorTile}
            onFurnitureSelect={handleFurnitureSelect3D}
            onFurnitureMove={handleFurnitureMove}
            onFurnitureDelete={handleFurnitureDelete}
          />
        </div>

        {/* Right Sidebar - Furniture Catalog (Collapsible, narrower) */}
        {showFurnitureCatalog && (
          <div className="w-64 border-l border-gray-200 flex-shrink-0 overflow-y-auto">
            <InteriorFurnitureCatalog
              currentRoom={selectedRoom}
              onSelectItem={handleFurnitureSelect}
              onClose={() => setShowFurnitureCatalog(false)}
            />
          </div>
        )}
      </div>

      {/* Floating Toggle Buttons - Compact, always visible */}
      <div className="absolute top-16 right-4 z-20 flex flex-col gap-2">
        <button
          onClick={() => setShowFurnitureCatalog(!showFurnitureCatalog)}
          className={`px-4 py-2 rounded-lg shadow-lg transition-all text-sm font-medium flex items-center gap-2 ${
            showFurnitureCatalog
              ? 'bg-blue-600 text-white hover:bg-blue-700'
              : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-300'
          }`}
        >
          <Box className="w-4 h-4" />
          {showFurnitureCatalog ? 'Hide Catalog' : 'Show Catalog'}
        </button>
        <button
          onClick={() => setShowMaterialSelector(!showMaterialSelector)}
          className={`px-4 py-2 rounded-lg shadow-lg transition-all text-sm font-medium flex items-center gap-2 ${
            showMaterialSelector
              ? 'bg-blue-600 text-white hover:bg-blue-700'
              : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-300'
          }`}
        >
          <Palette className="w-4 h-4" />
          {showMaterialSelector ? 'Hide Materials' : 'Materials'}
        </button>
      </div>
    </div>
  );
};

