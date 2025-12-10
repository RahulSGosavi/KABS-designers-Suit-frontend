// src/components/Planner5D/ColorMaterialPanel.tsx
// Easy color/material selection for walls, floors, and furniture
import React, { useState } from 'react';
import { Square, Grid3x3, Palette } from 'lucide-react';
import type { Room, Material, FurnitureItem } from './types';

interface ColorMaterialPanelProps {
  room: Room;
  selectedItem?: FurnitureItem | null;
  onWallColorChange: (color: string) => void;
  onFloorColorChange: (color: string) => void;
  onFurnitureColorChange: (furnitureId: string, color: string) => void;
}

const WALL_COLORS = [
  { name: 'White', color: '#FFFFFF' },
  { name: 'Light Gray', color: '#E5E7EB' },
  { name: 'Beige', color: '#F5F5DC' },
  { name: 'Cream', color: '#FFFDD0' },
  { name: 'Light Blue', color: '#E0F2FE' },
  { name: 'Light Green', color: '#F0FDF4' },
  { name: 'Light Pink', color: '#FCE7F3' },
  { name: 'Light Yellow', color: '#FEF9C3' },
];

const FLOOR_COLORS = [
  { name: 'White Tile', color: '#F5F5F5' },
  { name: 'Gray Tile', color: '#E5E7EB' },
  { name: 'Wood Brown', color: '#D4C5B9' },
  { name: 'Beige Tile', color: '#F5F5DC' },
  { name: 'Dark Wood', color: '#8B7355' },
  { name: 'Light Wood', color: '#E8D5C4' },
  { name: 'Marble White', color: '#F8F8F8' },
  { name: 'Terracotta', color: '#E2725B' },
];

const FURNITURE_COLORS = [
  { name: 'White', color: '#FFFFFF' },
  { name: 'Black', color: '#000000' },
  { name: 'Gray', color: '#808080' },
  { name: 'Brown', color: '#8B4513' },
  { name: 'Beige', color: '#F5F5DC' },
  { name: 'Oak', color: '#C9A961' },
  { name: 'Walnut', color: '#5C4033' },
  { name: 'Red', color: '#DC2626' },
];

export const ColorMaterialPanel: React.FC<ColorMaterialPanelProps> = ({
  room,
  selectedItem,
  onWallColorChange,
  onFloorColorChange,
  onFurnitureColorChange,
}) => {
  const [activeTab, setActiveTab] = useState<'wall' | 'floor' | 'furniture'>('wall');
  
  const wallMaterial = room.materials.find(m => m.type === 'wall');
  const floorMaterial = room.materials.find(m => m.type === 'floor');

  return (
    <div className="h-full flex flex-col bg-white">
      <div className="p-4 border-b border-gray-200">
        <h3 className="font-semibold text-gray-900 mb-3">Colors & Materials</h3>
        
        {/* Tabs */}
        <div className="flex gap-2 mb-4">
          <button
            onClick={() => setActiveTab('wall')}
            className={`flex-1 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
              activeTab === 'wall'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Walls
          </button>
          <button
            onClick={() => setActiveTab('floor')}
            className={`flex-1 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
              activeTab === 'floor'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Floor
          </button>
          <button
            onClick={() => setActiveTab('furniture')}
            className={`flex-1 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
              activeTab === 'furniture'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Furniture
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {activeTab === 'wall' && (
          <div>
            <h4 className="text-sm font-medium text-gray-900 mb-3">Wall Colors</h4>
            <div className="grid grid-cols-4 gap-3">
              {WALL_COLORS.map((color) => (
                <button
                  key={color.name}
                  onClick={() => onWallColorChange(color.color)}
                  className={`aspect-square rounded-lg border-2 transition-all hover:scale-110 ${
                    wallMaterial?.color === color.color
                      ? 'border-blue-600 ring-2 ring-blue-200'
                      : 'border-gray-300 hover:border-gray-400'
                  }`}
                  style={{ backgroundColor: color.color }}
                  title={color.name}
                />
              ))}
            </div>
          </div>
        )}

        {activeTab === 'floor' && (
          <div>
            <h4 className="text-sm font-medium text-gray-900 mb-3">Floor Colors</h4>
            <div className="grid grid-cols-4 gap-3">
              {FLOOR_COLORS.map((color) => (
                <button
                  key={color.name}
                  onClick={() => onFloorColorChange(color.color)}
                  className={`aspect-square rounded-lg border-2 transition-all hover:scale-110 ${
                    floorMaterial?.color === color.color
                      ? 'border-blue-600 ring-2 ring-blue-200'
                      : 'border-gray-300 hover:border-gray-400'
                  }`}
                  style={{ backgroundColor: color.color }}
                  title={color.name}
                />
              ))}
            </div>
          </div>
        )}

        {activeTab === 'furniture' && (
          <div>
            <h4 className="text-sm font-medium text-gray-900 mb-3">Furniture Colors</h4>
            {selectedItem ? (
              <>
                <div className="mb-3 p-2 bg-blue-50 rounded text-xs text-blue-900">
                  Selected: {selectedItem.name}
                </div>
                <div className="grid grid-cols-4 gap-3">
                  {FURNITURE_COLORS.map((color) => (
                    <button
                      key={color.name}
                      onClick={() => onFurnitureColorChange(selectedItem.id, color.color)}
                      className={`aspect-square rounded-lg border-2 transition-all hover:scale-110 ${
                        selectedItem.material.color === color.color
                          ? 'border-blue-600 ring-2 ring-blue-200'
                          : 'border-gray-300 hover:border-gray-400'
                      }`}
                      style={{ backgroundColor: color.color }}
                      title={color.name}
                    />
                  ))}
                </div>
              </>
            ) : (
              <div className="text-center py-8 text-gray-500 text-sm">
                Select a furniture item to change its color
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

