// src/components/3DDesigner/MaterialPicker.tsx
import React, { useState } from 'react';
import { Palette, Square, Layers, Home } from 'lucide-react';

export type MaterialType = 'wall' | 'floor' | 'ceiling';

interface MaterialPickerProps {
  type: MaterialType;
  selectedColor: string;
  onColorChange: (color: string) => void;
}

// Wall Colors - Various paint colors and textures
const WALL_COLORS = [
  { name: 'Pure White', color: '#FFFFFF', pattern: 'solid' },
  { name: 'Off White', color: '#F5F5F5', pattern: 'solid' },
  { name: 'Cream', color: '#FFFDD0', pattern: 'solid' },
  { name: 'Light Gray', color: '#E5E7EB', pattern: 'solid' },
  { name: 'Warm Beige', color: '#F5E6D3', pattern: 'solid' },
  { name: 'Soft Blue', color: '#E0F2FE', pattern: 'solid' },
  { name: 'Sage Green', color: '#D1FAE5', pattern: 'solid' },
  { name: 'Lavender', color: '#F3E8FF', pattern: 'solid' },
  { name: 'Peach', color: '#FFE5D9', pattern: 'solid' },
  { name: 'Light Yellow', color: '#FEF3C7', pattern: 'solid' },
  { name: 'Light Pink', color: '#FCE7F3', pattern: 'solid' },
  { name: 'Mint', color: '#D1FAE5', pattern: 'solid' },
  { name: 'Sky Blue', color: '#DBEAFE', pattern: 'solid' },
  { name: 'Light Brown', color: '#E5D4C0', pattern: 'solid' },
  { name: 'Charcoal', color: '#374151', pattern: 'solid' },
  { name: 'Navy Blue', color: '#1E3A8A', pattern: 'solid' },
  { name: 'Forest Green', color: '#065F46', pattern: 'solid' },
  { name: 'Burgundy', color: '#7F1D1D', pattern: 'solid' },
  { name: 'Terracotta', color: '#B45309', pattern: 'solid' },
  { name: 'Brick Red', color: '#991B1B', pattern: 'solid' },
];

// Floor Colors - Tiles, wood, carpet patterns
const FLOOR_COLORS = [
  { name: 'White Tile', color: '#FFFFFF', pattern: 'tile' },
  { name: 'Beige Tile', color: '#F5E6D3', pattern: 'tile' },
  { name: 'Gray Tile', color: '#9CA3AF', pattern: 'tile' },
  { name: 'Dark Gray Tile', color: '#4B5563', pattern: 'tile' },
  { name: 'Black Tile', color: '#1F2937', pattern: 'tile' },
  { name: 'Marble White', color: '#F8F9FA', pattern: 'marble' },
  { name: 'Marble Gray', color: '#E5E7EB', pattern: 'marble' },
  { name: 'Oak Wood', color: '#D2B48C', pattern: 'wood' },
  { name: 'Walnut Wood', color: '#5C4033', pattern: 'wood' },
  { name: 'Cherry Wood', color: '#8B4513', pattern: 'wood' },
  { name: 'Pine Wood', color: '#E8D5B7', pattern: 'wood' },
  { name: 'Teak Wood', color: '#C19A6B', pattern: 'wood' },
  { name: 'Bamboo', color: '#F5DEB3', pattern: 'wood' },
  { name: 'Light Carpet', color: '#F3F4F6', pattern: 'carpet' },
  { name: 'Beige Carpet', color: '#E5D4C0', pattern: 'carpet' },
  { name: 'Gray Carpet', color: '#9CA3AF', pattern: 'carpet' },
  { name: 'Dark Carpet', color: '#4B5563', pattern: 'carpet' },
  { name: 'Blue Carpet', color: '#3B82F6', pattern: 'carpet' },
  { name: 'Green Carpet', color: '#10B981', pattern: 'carpet' },
];

// Ceiling Colors
const CEILING_COLORS = [
  { name: 'Pure White', color: '#FFFFFF', pattern: 'solid' },
  { name: 'Off White', color: '#F5F5F5', pattern: 'solid' },
  { name: 'Cream', color: '#FFFDD0', pattern: 'solid' },
  { name: 'Light Gray', color: '#E5E7EB', pattern: 'solid' },
  { name: 'Warm White', color: '#FEF9E7', pattern: 'solid' },
  { name: 'Soft Blue', color: '#E0F2FE', pattern: 'solid' },
  { name: 'Light Yellow', color: '#FEF3C7', pattern: 'solid' },
  { name: 'Sky Blue', color: '#DBEAFE', pattern: 'solid' },
  { name: 'Textured White', color: '#FFFFFF', pattern: 'textured' },
  { name: 'Textured Beige', color: '#F5E6D3', pattern: 'textured' },
];

export const MaterialPicker: React.FC<MaterialPickerProps> = ({
  type,
  selectedColor,
  onColorChange,
}) => {
  const [showCustom, setShowCustom] = useState(false);
  
  const materials = type === 'wall' ? WALL_COLORS : type === 'floor' ? FLOOR_COLORS : CEILING_COLORS;
  const icon = type === 'wall' ? <Square className="w-4 h-4" /> : type === 'floor' ? <Layers className="w-4 h-4" /> : <Home className="w-4 h-4" />;
  const title = type === 'wall' ? 'Wall Color' : type === 'floor' ? 'Floor Material' : 'Ceiling Color';

  return (
    <div className="bg-slate-800 border border-slate-700 rounded-lg p-4">
      <div className="flex items-center gap-2 mb-3">
        {icon}
        <h3 className="text-sm font-medium text-white">{title}</h3>
      </div>
      
      {/* Material Grid */}
      <div className="grid grid-cols-5 gap-2 mb-3 max-h-64 overflow-y-auto">
        {materials.map((material) => (
          <button
            key={material.name}
            onClick={() => onColorChange(material.color)}
            className={`relative w-full aspect-square rounded border-2 transition-all group ${
              selectedColor === material.color
                ? 'border-cyan-500 scale-110 shadow-lg shadow-cyan-500/50'
                : 'border-slate-600 hover:border-slate-500 hover:scale-105'
            }`}
            style={{ backgroundColor: material.color }}
            title={material.name}
          >
            {/* Pattern indicator */}
            {material.pattern !== 'solid' && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className={`w-2 h-2 rounded ${
                  material.pattern === 'tile' ? 'bg-slate-400/30' :
                  material.pattern === 'wood' ? 'bg-slate-600/30' :
                  material.pattern === 'carpet' ? 'bg-slate-500/20' :
                  material.pattern === 'marble' ? 'bg-slate-300/20' :
                  'bg-slate-400/20'
                }`} />
              </div>
            )}
            {/* Tooltip */}
            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-slate-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap z-10">
              {material.name}
            </div>
          </button>
        ))}
      </div>
      
      {/* Custom Color Input */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => setShowCustom(!showCustom)}
          className="px-3 py-1.5 text-xs bg-slate-700 hover:bg-slate-600 text-white rounded transition-colors"
        >
          <Palette className="w-3 h-3 inline mr-1" />
          Custom
        </button>
        {showCustom && (
          <>
            <input
              type="color"
              value={selectedColor}
              onChange={(e) => onColorChange(e.target.value)}
              className="flex-1 h-8 rounded border border-slate-600 cursor-pointer"
            />
            <input
              type="text"
              value={selectedColor}
              onChange={(e) => onColorChange(e.target.value)}
              className="w-24 px-2 py-1 bg-slate-700 border border-slate-600 rounded text-white text-xs"
              placeholder="#000000"
            />
          </>
        )}
      </div>
      
      {/* Current Selection */}
      <div className="mt-3 pt-3 border-t border-slate-700">
        <div className="text-xs text-slate-400 mb-1">Current Selection:</div>
        <div className="flex items-center gap-2">
          <div
            className="w-8 h-8 rounded border-2 border-slate-600"
            style={{ backgroundColor: selectedColor }}
          />
          <span className="text-sm text-white">
            {materials.find(m => m.color === selectedColor)?.name || 'Custom Color'}
          </span>
        </div>
      </div>
    </div>
  );
};

