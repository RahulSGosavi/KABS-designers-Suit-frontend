// src/components/3DDesigner/FloorPlanSketch.tsx
import React, { useRef, useState, useCallback, useEffect } from 'react';
import { Stage, Layer, Line, Rect, Circle } from 'react-konva';
import { Grid, Maximize2, Minimize2 } from 'lucide-react';

export type Wall = {
  id: string;
  points: number[];
  thickness: number;
  height: number;
};

interface FloorPlanSketchProps {
  width: number;
  height: number;
  onWallsChange: (walls: Wall[]) => void;
  onConvertTo3D: () => void;
}

export const FloorPlanSketch: React.FC<FloorPlanSketchProps> = ({
  width,
  height,
  onWallsChange,
  onConvertTo3D,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [canvasSize, setCanvasSize] = useState({ width, height });

  // Update canvas size when container size changes
  useEffect(() => {
    const updateSize = () => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        setCanvasSize({ width: rect.width, height: rect.height });
      }
    };
    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);
  const [walls, setWalls] = useState<Wall[]>([]);
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentPoints, setCurrentPoints] = useState<number[]>([]);
  const [showGrid, setShowGrid] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const stageRef = useRef<any>(null);

  const handleMouseDown = useCallback((e: any) => {
    const stage = e.target.getStage();
    const point = stage.getPointerPosition();
    
    if (!isDrawing) {
      setIsDrawing(true);
      setCurrentPoints([point.x, point.y]);
    } else {
      // Complete the wall
      const newWall: Wall = {
        id: `wall-${Date.now()}`,
        points: [...currentPoints, point.x, point.y],
        thickness: 20,
        height: 250, // Default wall height in cm
      };
      
      const updatedWalls = [...walls, newWall];
      setWalls(updatedWalls);
      onWallsChange(updatedWalls);
      
      setIsDrawing(false);
      setCurrentPoints([]);
    }
  }, [isDrawing, currentPoints, walls, onWallsChange]);

  const handleMouseMove = useCallback((e: any) => {
    if (isDrawing && currentPoints.length > 0) {
      const stage = e.target.getStage();
      const point = stage.getPointerPosition();
      setCurrentPoints([currentPoints[0], currentPoints[1], point.x, point.y]);
    }
  }, [isDrawing, currentPoints]);

  const handleDoubleClick = useCallback(() => {
    if (isDrawing) {
      setIsDrawing(false);
      setCurrentPoints([]);
    }
  }, [isDrawing]);

  const clearAll = useCallback(() => {
    setWalls([]);
    onWallsChange([]);
  }, [onWallsChange]);

  // Grid lines
  const gridSize = 50;
  const gridLines = [];
  if (showGrid) {
    for (let i = 0; i < canvasSize.width; i += gridSize) {
      gridLines.push(
        <Line
          key={`v-${i}`}
          points={[i, 0, i, canvasSize.height]}
          stroke="#374151"
          strokeWidth={0.5}
          listening={false}
        />
      );
    }
    for (let i = 0; i < canvasSize.height; i += gridSize) {
      gridLines.push(
        <Line
          key={`h-${i}`}
          points={[0, i, canvasSize.width, i]}
          stroke="#374151"
          strokeWidth={0.5}
          listening={false}
        />
      );
    }
  }

  return (
    <div ref={containerRef} className="relative w-full h-full bg-slate-950">
      {/* Toolbar */}
      <div className="absolute top-4 left-4 z-10 flex gap-2">
        <button
          onClick={() => setShowGrid(!showGrid)}
          className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
            showGrid
              ? 'bg-cyan-600 text-white'
              : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
          }`}
        >
          <Grid className="w-4 h-4 inline mr-2" />
          Grid
        </button>
        <button
          onClick={clearAll}
          className="px-3 py-2 rounded-lg text-sm font-medium bg-slate-800 text-slate-300 hover:bg-slate-700 transition-colors"
        >
          Clear
        </button>
        <button
          onClick={onConvertTo3D}
          disabled={walls.length === 0}
          className="px-3 py-2 rounded-lg text-sm font-medium bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          Convert to 3D
        </button>
        <button
          onClick={() => setIsFullscreen(!isFullscreen)}
          className="px-3 py-2 rounded-lg text-sm font-medium bg-slate-800 text-slate-300 hover:bg-slate-700 transition-colors"
        >
          {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
        </button>
      </div>

      {/* Instructions */}
      <div className="absolute top-4 right-4 z-10 bg-slate-900/90 backdrop-blur-sm border border-slate-700 rounded-lg p-3 text-sm text-slate-300">
        <div className="font-medium mb-1">2D Sketch Mode</div>
        <div className="text-xs text-slate-400">
          Click to start a wall, click again to end it
        </div>
        <div className="text-xs text-slate-400 mt-1">
          Double-click to cancel current wall
        </div>
      </div>

      <Stage
        ref={stageRef}
        width={canvasSize.width}
        height={canvasSize.height}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onDblClick={handleDoubleClick}
        className="cursor-crosshair"
      >
        <Layer>
          {/* Grid */}
          {gridLines}
          
          {/* Existing walls */}
          {walls.map((wall) => (
            <Line
              key={wall.id}
              points={wall.points}
              stroke="#60A5FA"
              strokeWidth={wall.thickness}
              lineCap="round"
              lineJoin="round"
              draggable
              onDragEnd={(e) => {
                const updatedWalls = walls.map(w => {
                  if (w.id === wall.id) {
                    const node = e.target;
                    const newPoints = [
                      node.x() + w.points[0],
                      node.y() + w.points[1],
                      node.x() + w.points[2],
                      node.y() + w.points[3],
                    ];
                    return { ...w, points: newPoints };
                  }
                  return w;
                });
                setWalls(updatedWalls);
                onWallsChange(updatedWalls);
              }}
            />
          ))}
          
          {/* Current drawing line */}
          {isDrawing && currentPoints.length === 4 && (
            <Line
              points={currentPoints}
              stroke="#34D399"
              strokeWidth={20}
              lineCap="round"
              dash={[10, 5]}
            />
          )}
        </Layer>
      </Stage>
    </div>
  );
};

