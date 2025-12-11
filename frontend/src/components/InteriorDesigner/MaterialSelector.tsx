// src/components/InteriorDesigner/MaterialSelector.tsx
import React from 'react';
import { Square, Grid3x3, Palette } from 'lucide-react';

export type MaterialType = 'wall-color' | 'wall-tile' | 'floor-tile' | 'ceiling-color';

interface MaterialSelectorProps {
  selectedWallColor: string;
  selectedFloorColor: string;
  selectedCeilingColor: string;
  selectedWallTile: string | null;
  selectedFloorTile: string | null;
  onWallColorChange: (color: string) => void;
  onFloorColorChange: (color: string) => void;
  onCeilingColorChange: (color: string) => void;
  onWallTileChange: (tile: string | null) => void;
  onFloorTileChange: (tile: string | null) => void;
}

const WALL_COLORS = [
  { name: 'White', color: '#FFFFFF', value: 'white' },
  { name: 'Light Gray', color: '#E5E7EB', value: 'light-gray' },
  { name: 'Beige', color: '#F5F5DC', value: 'beige' },
  { name: 'Cream', color: '#FFFDD0', value: 'cream' },
  { name: 'Light Blue', color: '#E0F2FE', value: 'light-blue' },
  { name: 'Light Green', color: '#F0FDF4', value: 'light-green' },
  { name: 'Light Pink', color: '#FCE7F3', value: 'light-pink' },
  { name: 'Light Yellow', color: '#FEF3C7', value: 'light-yellow' },
  { name: 'Lavender', color: '#E9D5FF', value: 'lavender' },
  { name: 'Mint', color: '#D1FAE5', value: 'mint' },
  { name: 'Peach', color: '#FED7AA', value: 'peach' },
  { name: 'Sky Blue', color: '#DBEAFE', value: 'sky-blue' },
];

const FLOOR_COLORS = [
  { name: 'White Tile', color: '#F5F5F5', value: 'white-tile' },
  { name: 'Gray Tile', color: '#E5E7EB', value: 'gray-tile' },
  { name: 'Wood Brown', color: '#D4C5B9', value: 'wood-brown' },
  { name: 'Beige Tile', color: '#F5F5DC', value: 'beige-tile' },
  { name: 'Dark Wood', color: '#8B7355', value: 'dark-wood' },
  { name: 'Light Wood', color: '#E8D5C4', value: 'light-wood' },
  { name: 'Oak', color: '#C9A961', value: 'oak' },
  { name: 'Walnut', color: '#5C4033', value: 'walnut' },
  { name: 'Marble White', color: '#F8F8F8', value: 'marble-white' },
  { name: 'Marble Gray', color: '#D3D3D3', value: 'marble-gray' },
  { name: 'Terracotta', color: '#CD853F', value: 'terracotta' },
  { name: 'Slate', color: '#708090', value: 'slate' },
];

const WALL_TILES = [
  { id: 'none', name: 'No Tiles', pattern: null },
  { id: 'white-tile', name: 'White Tiles', pattern: 'white-tile', color: '#FFFFFF' },
  { id: 'beige-tile', name: 'Beige Tiles', pattern: 'beige-tile', color: '#F5F5DC' },
  { id: 'gray-tile', name: 'Gray Tiles', pattern: 'gray-tile', color: '#E5E7EB' },
  { id: 'brick', name: 'Brick Pattern', pattern: 'brick', color: '#D4C5B9' },
];

const FLOOR_TILES = [
  { id: 'none', name: 'No Tiles', pattern: null },
  { id: 'white-tile', name: 'White Tiles', pattern: 'white-tile', color: '#F5F5F5' },
  { id: 'gray-tile', name: 'Gray Tiles', pattern: 'gray-tile', color: '#E5E7EB' },
  { id: 'wood', name: 'Wood Pattern', pattern: 'wood', color: '#D4C5B9' },
  { id: 'marble', name: 'Marble Pattern', pattern: 'marble', color: '#F5F5F5' },
];

export const MaterialSelector: React.FC<MaterialSelectorProps> = ({
  selectedWallColor,
  selectedFloorColor,
  selectedCeilingColor,
  onWallColorChange,
  onFloorColorChange,
  onCeilingColorChange,
  selectedWallTile,
  selectedFloorTile,
  onWallTileChange,
  onFloorTileChange,
}) => {
  return (
    <div className="bg-white h-full flex flex-col">
      <div className="px-4 py-3 border-b border-gray-200">
        <h2 className="font-semibold text-gray-900">Materials & Colors</h2>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {/* Wall Colors */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Palette className="w-4 h-4 text-gray-600" />
            <h3 className="text-sm font-medium text-gray-700">Wall Color</h3>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {WALL_COLORS.map((color) => (
              <button
                key={color.value}
                onClick={() => onWallColorChange(color.color)}
                className={`w-full h-12 rounded-lg border-2 transition-all ${
                  selectedWallColor === color.color
                    ? 'border-blue-600 ring-2 ring-blue-200'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
                style={{ backgroundColor: color.color }}
                title={color.name}
              />
            ))}
          </div>
        </div>

        {/* Wall Tiles */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Grid3x3 className="w-4 h-4 text-gray-600" />
            <h3 className="text-sm font-medium text-gray-700">Wall Tiles</h3>
          </div>
          <div className="space-y-2">
            {WALL_TILES.map((tile) => (
              <button
                key={tile.id}
                onClick={() => onWallTileChange(tile.pattern)}
                className={`w-full px-3 py-2 rounded-lg border-2 text-left text-sm transition-all ${
                  selectedWallTile === tile.pattern
                    ? 'border-blue-600 bg-blue-50 text-blue-900'
                    : 'border-gray-200 hover:border-gray-300 text-gray-700'
                }`}
              >
                {tile.name}
              </button>
            ))}
          </div>
        </div>

        {/* Floor Colors/Tiles */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Square className="w-4 h-4 text-gray-600" />
            <h3 className="text-sm font-medium text-gray-700">Floor</h3>
          </div>
          <div className="grid grid-cols-4 gap-2 mb-3">
            {FLOOR_COLORS.map((color) => (
              <button
                key={color.value}
                onClick={() => onFloorColorChange(color.color)}
                className={`w-full h-12 rounded-lg border-2 transition-all ${
                  selectedFloorColor === color.color
                    ? 'border-blue-600 ring-2 ring-blue-200'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
                style={{ backgroundColor: color.color }}
                title={color.name}
              />
            ))}
          </div>
          <div className="space-y-2">
            {FLOOR_TILES.map((tile) => (
              <button
                key={tile.id}
                onClick={() => onFloorTileChange(tile.pattern)}
                className={`w-full px-3 py-2 rounded-lg border-2 text-left text-sm transition-all ${
                  selectedFloorTile === tile.pattern
                    ? 'border-blue-600 bg-blue-50 text-blue-900'
                    : 'border-gray-200 hover:border-gray-300 text-gray-700'
                }`}
              >
                {tile.name}
              </button>
            ))}
          </div>
        </div>

        {/* Ceiling Color */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Square className="w-4 h-4 text-gray-600" />
            <h3 className="text-sm font-medium text-gray-700">Ceiling Color</h3>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {WALL_COLORS.slice(0, 4).map((color) => (
              <button
                key={color.value}
                onClick={() => onCeilingColorChange(color.color)}
                className={`w-full h-12 rounded-lg border-2 transition-all ${
                  selectedCeilingColor === color.color
                    ? 'border-blue-600 ring-2 ring-blue-200'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
                style={{ backgroundColor: color.color }}
                title={color.name}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

