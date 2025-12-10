// src/components/3DDesigner/ColorPicker.tsx
import React from 'react';
import { Palette } from 'lucide-react';

interface ColorPickerProps {
  selectedColor: string;
  onColorChange: (color: string) => void;
}

const PRESET_COLORS = [
  '#FFFFFF', '#F3F4F6', '#E5E7EB', '#D1D5DB', '#9CA3AF', '#6B7280',
  '#374151', '#1F2937', '#111827', '#000000',
  '#8B7355', '#A0826D', '#654321', '#8B4513', '#A0522D',
  '#DC2626', '#EA580C', '#D97706', '#CA8A04', '#65A30D',
  '#059669', '#0891B2', '#0284C7', '#2563EB', '#7C3AED',
  '#C026D3', '#DB2777', '#E11D48',
];

export const ColorPicker: React.FC<ColorPickerProps> = ({
  selectedColor,
  onColorChange,
}) => {
  return (
    <div className="bg-slate-800 border border-slate-700 rounded-lg p-4">
      <div className="flex items-center gap-2 mb-3">
        <Palette className="w-4 h-4 text-slate-400" />
        <h3 className="text-sm font-medium text-white">Color</h3>
      </div>
      
      {/* Preset colors */}
      <div className="grid grid-cols-10 gap-2 mb-3">
        {PRESET_COLORS.map((color) => (
          <button
            key={color}
            onClick={() => onColorChange(color)}
            className={`w-8 h-8 rounded border-2 transition-all ${
              selectedColor === color
                ? 'border-cyan-500 scale-110'
                : 'border-slate-600 hover:border-slate-500'
            }`}
            style={{ backgroundColor: color }}
            title={color}
          />
        ))}
      </div>
      
      {/* Custom color input */}
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={selectedColor}
          onChange={(e) => onColorChange(e.target.value)}
          className="w-full h-8 rounded border border-slate-600 cursor-pointer"
        />
        <input
          type="text"
          value={selectedColor}
          onChange={(e) => onColorChange(e.target.value)}
          className="w-24 px-2 py-1 bg-slate-700 border border-slate-600 rounded text-white text-xs"
          placeholder="#000000"
        />
      </div>
    </div>
  );
};

