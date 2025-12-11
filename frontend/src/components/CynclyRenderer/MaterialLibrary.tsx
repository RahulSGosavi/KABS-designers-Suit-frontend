// src/components/CynclyRenderer/MaterialLibrary.tsx
// Professional material library (Cyncly-style)
import React, { useState } from 'react';
import { Search, Grid3x3, Square } from 'lucide-react';
import type { Material } from '../Planner5D/types';

interface MaterialLibraryProps {
  onSelectMaterial: (material: Material) => void;
}

const MATERIALS: Material[] = [
  // Wall Materials
  { id: 'wall-white', name: 'White Paint', type: 'wall', texture: 'smooth', color: '#FFFFFF', roughness: 0.8, metalness: 0, costPerUnit: 15, unit: 'sqm', manufacturer: 'Premium Paints' },
  { id: 'wall-beige', name: 'Beige Paint', type: 'wall', texture: 'smooth', color: '#F5F5DC', roughness: 0.8, metalness: 0, costPerUnit: 15, unit: 'sqm' },
  { id: 'wall-gray', name: 'Gray Paint', type: 'wall', texture: 'smooth', color: '#E5E7EB', roughness: 0.8, metalness: 0, costPerUnit: 15, unit: 'sqm' },
  { id: 'wall-tile-white', name: 'White Tiles', type: 'wall', texture: 'tile', color: '#FFFFFF', roughness: 0.3, metalness: 0, costPerUnit: 45, unit: 'sqm', manufacturer: 'Ceramic Pro' },
  { id: 'wall-tile-beige', name: 'Beige Tiles', type: 'wall', texture: 'tile', color: '#F5F5DC', roughness: 0.3, metalness: 0, costPerUnit: 45, unit: 'sqm' },
  
  // Floor Materials
  { id: 'floor-tile-white', name: 'White Floor Tiles', type: 'floor', texture: 'tile', color: '#F5F5F5', roughness: 0.2, metalness: 0, costPerUnit: 35, unit: 'sqm', manufacturer: 'Tile Master' },
  { id: 'floor-wood-oak', name: 'Oak Wood', type: 'floor', texture: 'wood', color: '#C9A961', roughness: 0.6, metalness: 0, costPerUnit: 85, unit: 'sqm', manufacturer: 'WoodCraft' },
  { id: 'floor-wood-walnut', name: 'Walnut Wood', type: 'floor', texture: 'wood', color: '#5C4033', roughness: 0.6, metalness: 0, costPerUnit: 120, unit: 'sqm' },
  { id: 'floor-marble', name: 'Marble', type: 'floor', texture: 'marble', color: '#F8F8F8', roughness: 0.1, metalness: 0, costPerUnit: 150, unit: 'sqm', manufacturer: 'Marble Elite' },
  
  // Countertop Materials
  { id: 'counter-granite', name: 'Granite', type: 'furniture', texture: 'stone', color: '#8B7355', roughness: 0.2, metalness: 0, costPerUnit: 200, unit: 'sqm' },
  { id: 'counter-quartz', name: 'Quartz', type: 'furniture', texture: 'stone', color: '#F5F5F5', roughness: 0.1, metalness: 0, costPerUnit: 180, unit: 'sqm' },
];

export const MaterialLibrary: React.FC<MaterialLibraryProps> = ({ onSelectMaterial }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<string>('all');

  const filteredMaterials = MATERIALS.filter(m => {
    const matchesSearch = m.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = selectedType === 'all' || m.type === selectedType;
    return matchesSearch && matchesType;
  });

  const types = [
    { id: 'all', name: 'All', icon: <Grid3x3 className="w-4 h-4" /> },
    { id: 'wall', name: 'Walls', icon: <Square className="w-4 h-4" /> },
    { id: 'floor', name: 'Floors', icon: <Square className="w-4 h-4" /> },
    { id: 'furniture', name: 'Countertops', icon: <Square className="w-4 h-4" /> },
  ];

  return (
    <div className="h-full flex flex-col bg-white">
      <div className="p-4 border-b border-gray-200">
        <h3 className="font-semibold text-gray-900 mb-3">Material Library</h3>
        <div className="relative mb-3">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search materials..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div className="flex gap-2">
          {types.map(type => (
            <button
              key={type.id}
              onClick={() => setSelectedType(type.id)}
              className={`flex items-center gap-1 px-2 py-1 rounded text-xs font-medium transition-colors ${
                selectedType === type.id
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {type.icon}
              {type.name}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        <div className="grid grid-cols-2 gap-3">
          {filteredMaterials.map((material) => (
            <button
              key={material.id}
              onClick={() => onSelectMaterial(material)}
              className="p-3 bg-gray-50 rounded-lg border border-gray-200 hover:border-blue-500 hover:bg-blue-50 transition-all text-left"
            >
              <div
                className="w-full h-16 rounded mb-2 border border-gray-300"
                style={{ backgroundColor: material.color }}
              />
              <div className="text-xs font-medium text-gray-900">{material.name}</div>
              <div className="text-xs text-gray-500 mt-1">
                ${material.costPerUnit}/{material.unit}
              </div>
              {material.manufacturer && (
                <div className="text-xs text-gray-400 mt-1">{material.manufacturer}</div>
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

