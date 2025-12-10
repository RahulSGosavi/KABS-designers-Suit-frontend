// src/components/3DDesigner/SketchTools.tsx
import React from 'react';
import { 
  Pencil, 
  Square, 
  ChefHat, 
  Box, 
  Grid3x3,
  Move,
  RotateCw,
  ZoomIn,
  ZoomOut,
  Maximize2,
  MousePointer2,
  Gauge,
  DoorOpen,
  SquareStack
} from 'lucide-react';

export type DrawingTool = 'pointer' | 'pencil' | 'rectangle' | 'kitchen-l' | 'kitchen-u' | 'room-rect' | 'room-l' | 'door' | 'window';

interface SketchToolsProps {
  selectedTool: DrawingTool;
  onToolSelect: (tool: DrawingTool) => void;
  onFitToScreen: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  wallThickness: number;
  onWallThicknessChange: (thickness: number) => void;
}

export const SketchTools: React.FC<SketchToolsProps> = ({
  selectedTool,
  onToolSelect,
  onFitToScreen,
  onZoomIn,
  onZoomOut,
  wallThickness,
  onWallThicknessChange,
}) => {
  const tools = [
    { id: 'pointer' as DrawingTool, icon: <MousePointer2 className="w-5 h-5" />, label: 'Pointer' },
    { id: 'pencil' as DrawingTool, icon: <Pencil className="w-5 h-5" />, label: 'Pencil' },
    { id: 'rectangle' as DrawingTool, icon: <Square className="w-5 h-5" />, label: 'Rectangle Wall' },
    { id: 'door' as DrawingTool, icon: <DoorOpen className="w-5 h-5" />, label: 'Door' },
    { id: 'window' as DrawingTool, icon: <SquareStack className="w-5 h-5" />, label: 'Window' },
    { id: 'kitchen-l' as DrawingTool, icon: <ChefHat className="w-5 h-5" />, label: 'L-Shape Kitchen' },
    { id: 'kitchen-u' as DrawingTool, icon: <ChefHat className="w-5 h-5" />, label: 'U-Shape Kitchen' },
    { id: 'room-rect' as DrawingTool, icon: <Box className="w-5 h-5" />, label: 'Rectangular Room' },
    { id: 'room-l' as DrawingTool, icon: <Box className="w-5 h-5" />, label: 'L-Shape Room' },
  ];

  return (
    <div className="flex items-center gap-2 bg-slate-800/90 backdrop-blur-sm border-b border-slate-700 px-4 py-2 overflow-x-auto">
      {/* Drawing Tools */}
      <div className="flex items-center gap-1 border-r border-slate-700 pr-3 mr-3">
        {tools.map((tool) => (
          <button
            key={tool.id}
            onClick={() => onToolSelect(tool.id)}
            className={`flex flex-col items-center gap-1 px-3 py-2 rounded-lg transition-all min-w-[70px] ${
              selectedTool === tool.id
                ? 'bg-cyan-600 text-white'
                : 'text-slate-300 hover:bg-slate-700 hover:text-white'
            }`}
            title={tool.label}
          >
            {tool.icon}
            <span className="text-xs">{tool.label}</span>
          </button>
        ))}
      </div>

      {/* Wall Thickness Adjuster - Sketch style (1-4px) */}
      <div className="flex items-center gap-2 border-r border-slate-700 pr-3 mr-3">
        <Gauge className="w-4 h-4 text-slate-400" />
        <span className="text-sm text-slate-300">Wall:</span>
        <input
          type="range"
          min="1"
          max="4"
          value={wallThickness}
          onChange={(e) => onWallThicknessChange(Number(e.target.value))}
          className="w-24"
        />
        <span className="text-sm text-slate-300 w-12">{wallThickness}px</span>
      </div>

      {/* View Controls */}
      <div className="flex items-center gap-1 border-r border-slate-700 pr-3 mr-3">
        <button
          onClick={onZoomIn}
          className="p-2 text-slate-300 hover:bg-slate-700 hover:text-white rounded-lg transition-colors"
          title="Zoom In"
        >
          <ZoomIn className="w-5 h-5" />
        </button>
        <button
          onClick={onZoomOut}
          className="p-2 text-slate-300 hover:bg-slate-700 hover:text-white rounded-lg transition-colors"
          title="Zoom Out"
        >
          <ZoomOut className="w-5 h-5" />
        </button>
        <button
          onClick={onFitToScreen}
          className="p-2 text-slate-300 hover:bg-slate-700 hover:text-white rounded-lg transition-colors"
          title="Fit to Screen"
        >
          <Maximize2 className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};

